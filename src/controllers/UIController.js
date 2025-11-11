/**
 * @fileoverview UI Controller for managing user interface interactions and updates.
 * Handles sliders, buttons, and HUD elements separately from simulation logic.
 * @module controllers/UIController
 */

import {
  AGENT_DEFAULTS,
  SLIDER_RANGES,
  UI_CONFIG,
  KEYBOARD_SHORTCUTS,
} from "../config/SimulationConfig.js";
import { Agent } from "../entities/Agent.js";

/**
 * Manages all UI interactions for the boids simulation
 */
export class UIController {
  /**
   * Creates a new UI controller
   * @param {Function} onAgentCountChange - Callback when agent count slider changes
   * @param {Function} onForceStrengthChange - Callback when force strength changes
   */
  constructor(onAgentCountChange, onForceStrengthChange) {
    this.onAgentCountChange = onAgentCountChange;
    this.onForceStrengthChange = onForceStrengthChange;

    this.agentCountToAdd = UI_CONFIG.INITIAL_AGENT_COUNT;
    this.forceStrength = SLIDER_RANGES.FORCE_STRENGTH.min;

    this.showQuadtree = false;

    this._initializeElements();
    this._attachEventListeners();
    this._initializeSliderValues();
  }

  /**
   * Gets references to all UI elements
   * @private
   */
  _initializeElements() {
    // Buttons
    this.elements = {
      // Collapsible elements
      header: document.getElementById("ui-header"),
      content: document.getElementById("ui-content"),
      collapseIcon: document.getElementById("collapse-icon"),
      panel: document.getElementById("ui"),
      headerPlayPause: document.getElementById("header-play-pause"),

      buttons: {
        populate: document.getElementById("btn-populate"),
        clear: document.getElementById("btn-clear"),
        clearObstacles: document.getElementById("btn-clear-obstacles"),
        clearGoals: document.getElementById("btn-clear-goals"),
        toggle: document.getElementById("btn-toggle"),
        settings: document.getElementById("btn-settings"),
      },

      // Basic controls
      sliders: {
        agentCount: document.getElementById("agent-count-slider"),
        forceStrength: document.getElementById("force-strength-slider"),
      },

      displays: {
        agentCount: document.getElementById("agent-count-display"),
        forceStrength: document.getElementById("force-strength-display"),
      },

      // Advanced controls
      advanced: {
        panel: document.getElementById("advanced-controls"),

        sliders: {
          velocity: document.getElementById("velocity-slider"),
          force: document.getElementById("force-slider"),
          alignmentWeight: document.getElementById("alignment-weight-slider"),
          cohesionWeight: document.getElementById("cohesion-weight-slider"),
          separationWeight: document.getElementById("separation-weight-slider"),
          radiusA: document.getElementById("radius-a-slider"),
          radiusC: document.getElementById("radius-c-slider"),
          radiusS: document.getElementById("radius-s-slider"),
          fieldOfView: document.getElementById("field-of-view-slider"),
        },

        displays: {
          velocity: document.getElementById("velocity-display"),
          force: document.getElementById("force-display"),
          alignmentWeight: document.getElementById("alignment-weight-display"),
          cohesionWeight: document.getElementById("cohesion-weight-display"),
          separationWeight: document.getElementById(
            "separation-weight-display"
          ),
          radiusA: document.getElementById("radius-a-display"),
          radiusC: document.getElementById("radius-c-display"),
          radiusS: document.getElementById("radius-s-display"),
          fieldOfView: document.getElementById("field-of-view-display"),
        },

        checkboxes: {
          showAlignmentCone: document.getElementById("show-alignment-cone"),
          showCohesionCone: document.getElementById("show-cohesion-cone"),
          showSeparationCone: document.getElementById("show-separation-cone"),
          showQuadtree: document.getElementById("show-quadtree-checkbox"),
        },
      },
    };
  }

  /**
   * Attaches event listeners to UI elements
   * @private
   */
  _attachEventListeners() {
    this._attachButtonListeners();
    this._attachBasicSliderListeners();
    this._attachAdvancedSliderListeners();
    this._attachCheckboxListeners();
  }

  /**
   * Attaches button event listeners
   * @private
   */
  _attachButtonListeners() {
    const { buttons, header, content, collapseIcon, headerPlayPause } =
      this.elements;

    // Collapse/expand panel
    if (header && content && collapseIcon) {
      header.addEventListener("click", (e) => {
        // Don't toggle if clicking on the header play/pause button
        if (e.target.closest("#header-play-pause")) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        this._togglePanelCollapse();
      });
    }

    // Header play/pause button (shown when collapsed)
    if (headerPlayPause) {
      headerPlayPause.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        // Trigger the same callback as the main toggle button
        if (this.toggleCallback) {
          this.toggleCallback();
        }
      });
    }

    if (buttons.settings && this.elements.advanced.panel) {
      buttons.settings.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        this._toggleAdvancedSettings();
      });
    }
  }

  /**
   * Toggles the entire panel collapse state
   * @private
   */
  _togglePanelCollapse() {
    const { content, collapseIcon } = this.elements;
    content.classList.toggle("collapsed");
    collapseIcon.classList.toggle("collapsed");
  }

  /**
   * Toggles advanced settings panel visibility
   * @private
   */
  _toggleAdvancedSettings() {
    const panel = this.elements.advanced.panel;
    panel.classList.toggle("visible");

    const isVisible = panel.classList.contains("visible");
    const icon = isVisible
      ? '<i class="fi fi-rr-angle-up"></i>'
      : '<i class="fi fi-rr-settings"></i>';
    this.elements.buttons.settings.innerHTML = icon + " Advanced Settings";
  }

  /**
   * Attaches basic slider event listeners
   * @private
   */
  _attachBasicSliderListeners() {
    const { sliders, displays } = this.elements;

    if (sliders.agentCount && displays.agentCount) {
      sliders.agentCount.addEventListener("input", (e) => {
        e.stopPropagation();
        this.agentCountToAdd = parseInt(e.target.value);
        displays.agentCount.textContent = this.agentCountToAdd;
        this.onAgentCountChange?.(this.agentCountToAdd);
      });
    }

    if (sliders.forceStrength && displays.forceStrength) {
      sliders.forceStrength.addEventListener("input", (e) => {
        e.stopPropagation();
        this.forceStrength = parseInt(e.target.value);
        displays.forceStrength.textContent = this.forceStrength;
        this.onForceStrengthChange?.(this.forceStrength);
      });
    }
  }

  /**
   * Attaches advanced slider event listeners
   * @private
   */
  _attachAdvancedSliderListeners() {
    const { sliders, displays } = this.elements.advanced;

    this._attachSlider(sliders.velocity, displays.velocity, "MAX_VELOCITY", 2);
    this._attachSlider(sliders.force, displays.force, "MAX_FORCE", 2);
    this._attachSlider(
      sliders.alignmentWeight,
      displays.alignmentWeight,
      "ALIGNMENT_WEIGHT",
      2
    );
    this._attachSlider(
      sliders.cohesionWeight,
      displays.cohesionWeight,
      "COHESION_WEIGHT",
      2
    );
    this._attachSlider(
      sliders.separationWeight,
      displays.separationWeight,
      "SEPARATION_WEIGHT",
      2
    );
    this._attachSlider(
      sliders.radiusA,
      displays.radiusA,
      "ALIGNMENT_RADIUS",
      0
    );
    this._attachSlider(sliders.radiusC, displays.radiusC, "COHESION_RADIUS", 0);
    this._attachSlider(
      sliders.radiusS,
      displays.radiusS,
      "SEPARATION_RADIUS",
      0
    );
    this._attachSlider(
      sliders.fieldOfView,
      displays.fieldOfView,
      "FIELD_OF_VIEW",
      0,
      "°"
    );
  }

  /**
   * Attaches a slider to update agent configuration
   * @private
   */
  _attachSlider(slider, display, configKey, decimals, suffix = "") {
    if (!slider || !display) return;

    slider.addEventListener("input", (e) => {
      e.stopPropagation();
      const value = parseFloat(e.target.value);
      display.textContent = value.toFixed(decimals) + suffix;

      Agent.updateConfiguration({ [configKey]: value });
    });
  }

  /**
   * Attaches checkbox event listeners
   * @private
   */
  _attachCheckboxListeners() {
    const { checkboxes } = this.elements.advanced;

    if (checkboxes.showAlignmentCone) {
      checkboxes.showAlignmentCone.addEventListener("change", (e) => {
        e.stopPropagation();
        Agent.toggleAlignmentCone(e.target.checked);
      });
    }

    if (checkboxes.showCohesionCone) {
      checkboxes.showCohesionCone.addEventListener("change", (e) => {
        e.stopPropagation();
        Agent.toggleCohesionCone(e.target.checked);
      });
    }

    if (checkboxes.showSeparationCone) {
      checkboxes.showSeparationCone.addEventListener("change", (e) => {
        e.stopPropagation();
        Agent.toggleSeparationCone(e.target.checked);
      });
    }

    if (checkboxes.showQuadtree) {
      checkboxes.showQuadtree.addEventListener("change", (e) => {
        e.stopPropagation();
        this.showQuadtree = e.target.checked;
      });
    }
  }

  /**
   * Initializes slider values from defaults
   * @private
   */
  _initializeSliderValues() {
    this._setSliderValue("velocity", AGENT_DEFAULTS.MAX_VELOCITY, 2);
    this._setSliderValue("force", AGENT_DEFAULTS.MAX_FORCE, 2);
    this._setSliderValue("alignmentWeight", AGENT_DEFAULTS.ALIGNMENT_WEIGHT, 2);
    this._setSliderValue("cohesionWeight", AGENT_DEFAULTS.COHESION_WEIGHT, 2);
    this._setSliderValue(
      "separationWeight",
      AGENT_DEFAULTS.SEPARATION_WEIGHT,
      2
    );
    this._setSliderValue("radiusA", AGENT_DEFAULTS.ALIGNMENT_RADIUS, 0);
    this._setSliderValue("radiusC", AGENT_DEFAULTS.COHESION_RADIUS, 0);
    this._setSliderValue("radiusS", AGENT_DEFAULTS.SEPARATION_RADIUS, 0);
    this._setSliderValue("fieldOfView", AGENT_DEFAULTS.FIELD_OF_VIEW, 0, "°");
  }

  /**
   * Sets a slider and display value
   * @private
   */
  _setSliderValue(key, value, decimals, suffix = "") {
    const slider = this.elements.advanced.sliders[key];
    const display = this.elements.advanced.displays[key];

    if (slider && display) {
      slider.value = value;
      display.textContent = value.toFixed(decimals) + suffix;
    }
  }

  /**
   * Registers a button callback
   * @param {string} buttonName - Name of the button
   * @param {Function} callback - Callback function
   */
  onButtonClick(buttonName, callback) {
    const button = this.elements.buttons[buttonName];
    if (button) {
      button.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        callback();
      });

      // Store toggle callback for header button
      if (buttonName === "toggle") {
        this.toggleCallback = callback;
      }
    }
  }

  /**
   * Updates the pause button state
   * @param {boolean} isPaused - Whether simulation is paused
   */
  updatePauseButton(isPaused) {
    const button = this.elements.buttons.toggle;
    if (button) {
      const icon = isPaused
        ? '<i class="fi fi-rr-play"></i>'
        : '<i class="fi fi-rr-pause"></i>';
      const text = isPaused ? " Resume" : " Pause";
      button.innerHTML = icon + text;
    }

    // Update header play/pause button
    const headerButton = this.elements.headerPlayPause;
    if (headerButton) {
      const icon = isPaused
        ? '<i class="fi fi-rr-play"></i>'
        : '<i class="fi fi-rr-pause"></i>';
      headerButton.innerHTML = icon;

      if (isPaused) {
        headerButton.classList.add("paused");
        headerButton.title = "Resume";
      } else {
        headerButton.classList.remove("paused");
        headerButton.title = "Pause";
      }
    }
  }

  /**
   * Renders the HUD (heads-up display) information
   * @param {number} agentCount - Number of active agents
   * @param {number} obstacleCount - Number of obstacles
   * @param {number} goalCount - Number of goals
   * @param {number} fps - Current frame rate
   */
  renderHUD(agentCount, obstacleCount, goalCount, fps) {
    push();

    // Agent count
    fill(220, 200);
    noStroke();
    textSize(13);
    textAlign(RIGHT, TOP);
    text(`Agents: ${agentCount}`, width - 20, 20);

    // FPS with color coding
    const fpsColor = this._getFPSColor(fps);
    fill(fpsColor);
    text(`FPS: ${Math.round(fps)}`, width - 20, 36);

    // Obstacles and goals
    textSize(11);
    fill(255, 100, 100, 180);
    text(`Obstacles: ${obstacleCount}`, width - 20, 54);
    fill(100, 200, 255, 180);
    text(`Goals: ${goalCount}`, width - 20, 68);

    pop();
  }

  /**
   * Gets color for FPS display based on performance
   * @private
   * @param {number} fps - Current frame rate
   * @returns {p5.Color} Color for FPS text
   */
  _getFPSColor(fps) {
    const { FPS_GOOD_THRESHOLD, FPS_MEDIUM_THRESHOLD } = UI_CONFIG;

    if (fps >= FPS_GOOD_THRESHOLD) {
      return color(100, 255, 100);
    } else if (fps >= FPS_MEDIUM_THRESHOLD) {
      return color(255, 200, 100);
    } else {
      return color(255, 100, 100);
    }
  }

  /**
   * Renders the paused indicator
   */
  renderPausedIndicator() {
    push();

    // Semi-transparent overlay
    fill(0, 0, 0, 100);
    noStroke();
    rect(0, 0, width, height);

    // Main PAUSED text
    fill(255, 240);
    noStroke();
    textSize(72);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    text("PAUSED", width / 2, height / 2 - 20);

    // Hint text
    fill(255, 200);
    textSize(24);
    textStyle(NORMAL);
    text("Press SPACE to resume", width / 2, height / 2 + 40);

    pop();
  }

  /**
   * Gets the current agent count to add
   * @returns {number} Agent count
   */
  getAgentCountToAdd() {
    return this.agentCountToAdd;
  }

  /**
   * Gets the current force strength
   * @returns {number} Force strength
   */
  getForceStrength() {
    return this.forceStrength;
  }

  /**
   * Gets whether quadtree visualization is enabled
   * @returns {boolean} Show quadtree flag
   */
  shouldShowQuadtree() {
    return this.showQuadtree;
  }

  /**
   * Checks if a point is inside the UI panel
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @returns {boolean} True if point is inside UI panel
   */
  isPointInsideUI(x, y) {
    const panel = this.elements.panel;
    if (!panel) return false;

    const rect = panel.getBoundingClientRect();
    return (
      x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
    );
  }
}
