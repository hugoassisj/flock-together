/**
 * @fileoverview Centralized configuration for the Boids simulation.
 * All configuration constants are defined here to provide a single source of truth.
 * @module config/SimulationConfig
 */

/**
 * Default agent behavior parameters based on Reynolds' Boids algorithm
 * @const {Object}
 */
export const AGENT_DEFAULTS = {
  // Movement properties
  MAX_VELOCITY: 9,
  MIN_VELOCITY: 2.0, // Prevents agents from stopping completely
  MAX_FORCE: 0.15, // Maximum steering force magnitude

  // Flocking behavior weights
  ALIGNMENT_WEIGHT: 0.65,
  COHESION_WEIGHT: 0.35,
  SEPARATION_WEIGHT: 3.2,

  // Perception radii (in pixels)
  ALIGNMENT_RADIUS: 120,
  SEPARATION_RADIUS: 50,
  COHESION_RADIUS: 120,

  // Vision parameters
  FIELD_OF_VIEW: 180, // Degrees - forward-facing vision cone
};

/**
 * Visual appearance constants for agents
 * @const {Object}
 */
export const AGENT_VISUALS = {
  WIDTH: 30,
  HEIGHT: 30,
  DIRECTION_LINE_SIZE: 15,

  // Color range for random agent colors
  COLOR_MIN_RGB: 100,
  COLOR_MAX_RGB: 245,
};

/**
 * QuadTree optimization parameters
 * @const {Object}
 */
export const QUADTREE_CONFIG = {
  CAPACITY: 8, // Max points per node before subdivision
};

/**
 * Force field constants (obstacles and goals)
 * @const {Object}
 */
export const FORCE_DEFAULTS = {
  MIN_SIZE: 20,
  MAX_SIZE: 60,
  DEFAULT_STRENGTH: 50,
  OBSTACLE_RADIUS: 200,
  GOAL_RADIUS: 1200,
};

/**
 * UI layout and styling constants
 * @const {Object}
 */
export const UI_CONFIG = {
  INITIAL_AGENT_COUNT: 100,
  BOTTOM_OFFSET: 80,

  // Performance display
  FPS_GOOD_THRESHOLD: 50,
  FPS_MEDIUM_THRESHOLD: 30,

  // Color codes for UI elements
  COLORS: {
    ALIGNMENT: { r: 100, g: 150, b: 255, alpha: 50 },
    COHESION: { r: 100, g: 255, b: 150, alpha: 50 },
    SEPARATION: { r: 255, g: 100, b: 100, alpha: 50 },
    OBSTACLE: { r: 255, g: 100, b: 100 },
    GOAL: { r: 100, g: 100, b: 255 },
  },
};

/**
 * Canvas and rendering configuration
 * @const {Object}
 */
export const CANVAS_CONFIG = {
  USE_WEBGL: false, // Set to true to enable WebGL rendering
  BACKGROUND_COLOR: 34,
};

/**
 * Slider configuration ranges for UI controls
 * @const {Object}
 */
export const SLIDER_RANGES = {
  VELOCITY: { min: 0, max: 15, step: 0.01 },
  FORCE: { min: 0, max: 5, step: 0.01 },
  ALIGNMENT_WEIGHT: { min: 0, max: 2, step: 0.01 },
  COHESION_WEIGHT: { min: 0, max: 2, step: 0.01 },
  SEPARATION_WEIGHT: { min: 0, max: 5, step: 0.01 },
  ALIGNMENT_RADIUS: { min: 0, max: 400, step: 1 },
  COHESION_RADIUS: { min: 0, max: 400, step: 1 },
  SEPARATION_RADIUS: { min: 0, max: 400, step: 1 },
  FIELD_OF_VIEW: { min: 30, max: 360, step: 5 },
  AGENT_COUNT: { min: 1, max: 500 },
  FORCE_STRENGTH: { min: 10, max: 200 },
};

/**
 * Tool types for mouse interaction
 * @enum {string}
 */
export const TOOL_TYPE = {
  AGENT: "agent",
  OBSTACLE: "obstacle",
  GOAL: "goal",
};

/**
 * Keyboard shortcuts for tool selection
 * @const {Object}
 */
export const KEYBOARD_SHORTCUTS = {
  AGENT: "a",
  OBSTACLE: "q",
  GOAL: "w",
  PAUSE: " ",
};
