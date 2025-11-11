/**
 * @fileoverview Main entry point for the Boids flocking simulation.
 * Handles p5.js lifecycle methods and coordinates between controllers.
 * @module main
 */

import { SimulationController } from "./controllers/SimulationController.js";
import { UIController } from "./controllers/UIController.js";
import { CANVAS_CONFIG, UI_CONFIG } from "./config/SimulationConfig.js";

// ============================================================================
// Global Controllers
// ============================================================================

let simulation;
let ui;

// ============================================================================
// P5.js Setup
// ============================================================================

/**
 * P5.js setup function - runs once at start
 * Initializes canvas, controllers, and default simulation state
 */
function setup() {
  _initializeCanvas();
  _initializeControllers();
  _initializeSimulation();
}

/**
 * Creates and configures the canvas
 * @private
 */
function _initializeCanvas() {
  if (CANVAS_CONFIG.USE_WEBGL) {
    try {
      createCanvas(windowWidth, windowHeight, WEBGL);
      translate(-width / 2, -height / 2);
    } catch (e) {
      console.warn("WebGL not available, falling back to 2D renderer");
      createCanvas(windowWidth, windowHeight);
    }
  } else {
    createCanvas(windowWidth, windowHeight);
  }
}

/**
 * Initializes simulation and UI controllers
 * @private
 */
function _initializeControllers() {
  simulation = new SimulationController();

  ui = new UIController(
    (count) => {
      /* Agent count changed */
    },
    (strength) => {
      /* Force strength changed */
    }
  );

  _registerUICallbacks();
}

/**
 * Registers callbacks for UI interactions
 * @private
 */
function _registerUICallbacks() {
  ui.onButtonClick("populate", () => {
    const count = ui.getAgentCountToAdd();
    simulation.spawnRandomAgents(count);
  });

  ui.onButtonClick("clear", () => {
    simulation.clearAll();
  });

  ui.onButtonClick("clearObstacles", () => {
    simulation.clearObstacles();
  });

  ui.onButtonClick("clearGoals", () => {
    simulation.clearGoals();
  });

  ui.onButtonClick("toggle", () => {
    const isPaused = simulation.togglePause();
    ui.updatePauseButton(isPaused);
  });
}

/**
 * Initializes the simulation with default agents
 * @private
 */
function _initializeSimulation() {
  simulation.initialize(UI_CONFIG.INITIAL_AGENT_COUNT);
}

// ============================================================================
// P5.js Draw Loop
// ============================================================================

/**
 * P5.js draw function - runs every frame
 * Updates simulation and renders all entities
 */
function draw() {
  background(CANVAS_CONFIG.BACKGROUND_COLOR);

  simulation.update();

  const showQuadtree = ui.shouldShowQuadtree();
  simulation.render(showQuadtree);

  _renderUI();
}

/**
 * Renders UI elements (HUD and paused indicator)
 * @private
 */
function _renderUI() {
  const stats = simulation.getStats();

  ui.renderHUD(
    stats.agentCount,
    stats.obstacleCount,
    stats.goalCount,
    frameRate()
  );

  if (stats.isPaused) {
    ui.renderPausedIndicator();
  }
}

// ============================================================================
// P5.js Event Handlers
// ============================================================================

/**
 * Handles mouse press events
 * Delegates to simulation controller based on current tool
 */
function mousePressed() {
  // Ignore clicks on UI panel
  if (ui.isPointInsideUI(mouseX, mouseY)) {
    return;
  }

  const button = mouseButton === RIGHT ? "right" : "left";
  const forceStrength = ui.getForceStrength();

  simulation.handleMousePress(
    mouseX,
    mouseY,
    forceStrength,
    button,
    UI_CONFIG.BOTTOM_OFFSET
  );

  // Prevent context menu on right-click
  if (mouseButton === RIGHT) {
    return false;
  }
}

/**
 * Handles keyboard press events
 * Delegates to simulation controller for tool selection and pause
 */
function keyPressed() {
  const handled = simulation.handleKeyPress(key);

  if (handled && key === " ") {
    const isPaused = simulation.isPausedState();
    ui.updatePauseButton(isPaused);
  }
}

/**
 * Handles window resize events
 * Recreates canvas with new dimensions
 */
function windowResized() {
  if (CANVAS_CONFIG.USE_WEBGL) {
    resizeCanvas(windowWidth, windowHeight, WEBGL);
  } else {
    resizeCanvas(windowWidth, windowHeight);
  }
}

// ============================================================================
// Make functions globally available to p5.js
// ============================================================================

window.setup = setup;
window.draw = draw;
window.mousePressed = mousePressed;
window.keyPressed = keyPressed;
window.windowResized = windowResized;
