/**
 * @fileoverview Simulation controller managing the boids flocking system.
 * Handles agent creation, updates, and force field interactions.
 * @module controllers/SimulationController
 */

import { Agent } from "../entities/Agent.js";
import { ForceField } from "../entities/ForceField.js";
import { QuadTree, Rectangle } from "../spatial/QuadTree.js";
import { TOOL_TYPE, UI_CONFIG } from "../config/SimulationConfig.js";

/**
 * Controls the main simulation logic for the boids system
 */
export class SimulationController {
  constructor() {
    this.flock = [];
    this.obstacles = [];
    this.goals = [];

    this.quadtree = null;
    this.isPaused = false;
    this.currentTool = TOOL_TYPE.AGENT;
  }

  /**
   * Initializes the simulation with default agents
   * @param {number} count - Number of initial agents
   */
  initialize(count = UI_CONFIG.INITIAL_AGENT_COUNT) {
    this.spawnRandomAgents(count);
  }

  /**
   * Spawns multiple agents at random positions
   * @param {number} count - Number of agents to spawn
   */
  spawnRandomAgents(count) {
    for (let i = 0; i < count; i++) {
      const x = random(50, windowWidth - 50);
      const y = random(50, windowHeight - 100);
      this.flock.push(new Agent(x, y));
    }
  }

  /**
   * Spawns a single agent at a specific position
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   */
  spawnAgent(x, y) {
    this.flock.push(new Agent(x, y));
  }

  /**
   * Creates an obstacle at the specified position
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @param {number} strength - Force strength
   */
  createObstacle(x, y, strength) {
    this.obstacles.push(ForceField.createObstacle(x, y, strength));
  }

  /**
   * Creates a goal at the specified position
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @param {number} strength - Force strength
   */
  createGoal(x, y, strength) {
    this.goals.push(ForceField.createGoal(x, y, strength));
  }

  /**
   * Deletes a force field (obstacle or goal) at the specified position
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @returns {boolean} True if a force field was deleted
   */
  deleteForceAtPosition(x, y) {
    // Check obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.obstacles[i];
      const d = dist(x, y, obstacle.position.x, obstacle.position.y);

      if (d < obstacle.size) {
        this.obstacles.splice(i, 1);
        return true;
      }
    }

    // Check goals
    for (let i = this.goals.length - 1; i >= 0; i--) {
      const goal = this.goals[i];
      const d = dist(x, y, goal.position.x, goal.position.y);

      if (d < goal.size) {
        this.goals.splice(i, 1);
        return true;
      }
    }

    return false;
  }

  /**
   * Clears all entities from the simulation
   */
  clearAll() {
    this.flock = [];
    this.obstacles = [];
    this.goals = [];
  }

  /**
   * Clears all obstacles
   */
  clearObstacles() {
    this.obstacles = [];
  }

  /**
   * Clears all goals
   */
  clearGoals() {
    this.goals = [];
  }

  /**
   * Toggles pause state
   * @returns {boolean} New pause state
   */
  togglePause() {
    this.isPaused = !this.isPaused;
    return this.isPaused;
  }

  /**
   * Sets the current tool for mouse interaction
   * @param {TOOL_TYPE} tool - Tool type
   */
  setTool(tool) {
    this.currentTool = tool;
  }

  /**
   * Gets the current tool
   * @returns {TOOL_TYPE} Current tool type
   */
  getTool() {
    return this.currentTool;
  }

  /**
   * Handles mouse press events
   * @param {number} x - Mouse X coordinate
   * @param {number} y - Mouse Y coordinate
   * @param {number} forceStrength - Strength for force fields
   * @param {string} button - Mouse button ('left' or 'right')
   * @param {number} uiBottomBound - Y coordinate of UI bottom boundary
   */
  handleMousePress(x, y, forceStrength, button, uiBottomBound) {
    // Ignore clicks in UI area
    if (y > windowHeight - uiBottomBound) {
      return;
    }

    // Right click deletes force fields
    if (button === "right") {
      this.deleteForceAtPosition(x, y);
      return;
    }

    // Left click spawns based on current tool
    switch (this.currentTool) {
      case TOOL_TYPE.AGENT:
        this.spawnAgent(x, y);
        break;
      case TOOL_TYPE.OBSTACLE:
        this.createObstacle(x, y, forceStrength);
        break;
      case TOOL_TYPE.GOAL:
        this.createGoal(x, y, forceStrength);
        break;
    }
  }

  /**
   * Handles keyboard events
   * @param {string} key - Key that was pressed
   * @returns {boolean} True if key was handled
   */
  handleKeyPress(key) {
    switch (key.toLowerCase()) {
      case "a":
        this.setTool(TOOL_TYPE.AGENT);
        return true;
      case "q":
        this.setTool(TOOL_TYPE.OBSTACLE);
        return true;
      case "w":
        this.setTool(TOOL_TYPE.GOAL);
        return true;
      case " ":
        this.togglePause();
        return true;
      default:
        return false;
    }
  }

  /**
   * Updates the simulation for one frame
   */
  update() {
    if (this.isPaused) return;

    this._buildQuadTree();
    this._updateAgents();
  }

  /**
   * Builds the quadtree for spatial partitioning
   * @private
   */
  _buildQuadTree() {
    const boundary = new Rectangle(
      width / 2,
      height / 2,
      width / 2,
      height / 2
    );

    this.quadtree = new QuadTree(boundary);

    for (const agent of this.flock) {
      this.quadtree.insert(agent);
    }
  }

  /**
   * Updates all agents with flocking behavior
   * @private
   */
  _updateAgents() {
    for (const agent of this.flock) {
      // Apply flocking behaviors
      agent.behave(this.quadtree);

      // Apply force fields BEFORE update
      this._applyForceFieldsToAgent(agent);

      // Update agent with accumulated forces
      agent.update();
    }
  }

  /**
   * Applies force fields to a single agent
   * @private
   * @param {Agent} agent - The agent to apply forces to
   */
  _applyForceFieldsToAgent(agent) {
    for (const obstacle of this.obstacles) {
      obstacle.applyForce(agent);
    }

    for (const goal of this.goals) {
      goal.applyForce(agent);
    }
  }

  /**
   * Renders all simulation entities
   * @param {boolean} showQuadtree - Whether to show quadtree visualization
   */
  render(showQuadtree = false) {
    // Render agents
    for (const agent of this.flock) {
      agent.render();
    }

    // Render force fields
    for (const obstacle of this.obstacles) {
      obstacle.render();
    }

    for (const goal of this.goals) {
      goal.render();
    }

    // Render quadtree if enabled
    if (showQuadtree && this.quadtree) {
      this.quadtree.render();
    }
  }

  /**
   * Gets simulation statistics
   * @returns {Object} Stats including counts
   */
  getStats() {
    return {
      agentCount: this.flock.length,
      obstacleCount: this.obstacles.length,
      goalCount: this.goals.length,
      isPaused: this.isPaused,
      currentTool: this.currentTool,
    };
  }

  /**
   * Gets the current pause state
   * @returns {boolean} True if paused
   */
  isPausedState() {
    return this.isPaused;
  }

  /**
   * Gets all agents
   * @returns {Agent[]} Array of agents
   */
  getAgents() {
    return this.flock;
  }

  /**
   * Gets all obstacles
   * @returns {ForceField[]} Array of obstacles
   */
  getObstacles() {
    return this.obstacles;
  }

  /**
   * Gets all goals
   * @returns {ForceField[]} Array of goals
   */
  getGoals() {
    return this.goals;
  }

  /**
   * Gets the quadtree (if built)
   * @returns {QuadTree|null} Current quadtree or null
   */
  getQuadTree() {
    return this.quadtree;
  }
}
