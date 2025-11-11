/**
 * @fileoverview Force field entities (obstacles and goals) for the boids simulation.
 * Forces can attract or repel agents using inverse square law physics.
 * @module entities/ForceField
 */

import { FORCE_DEFAULTS, UI_CONFIG } from "../config/SimulationConfig.js";

/**
 * Types of force fields
 * @enum {string}
 */
export const ForceType = {
  ATTRACT: "attract",
  REPEL: "repel",
  NONE: "none",
};

/**
 * Represents an attractive or repulsive force field that affects agents.
 * Uses inverse square law for realistic force falloff.
 */
export class ForceField {
  /**
   * Creates a new force field
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @param {number} size - Visual size of the force field
   * @param {number} radius - Effective radius of influence
   * @param {ForceType} type - Type of force (attract/repel)
   * @param {number} strength - Force strength multiplier
   */
  constructor(x, y, size, radius, type, strength) {
    this.position = createVector(x, y);
    this.size = size;
    this.radius = radius;
    this.type = type;
    this.strength = strength;

    this._initializeVisuals();
  }

  /**
   * Initializes visual properties based on force type
   * @private
   */
  _initializeVisuals() {
    const { COLORS } = UI_CONFIG;

    switch (this.type) {
      case ForceType.ATTRACT:
        this.color = color(COLORS.GOAL.r, COLORS.GOAL.g, COLORS.GOAL.b);
        break;
      case ForceType.REPEL:
        this.color = color(
          COLORS.OBSTACLE.r,
          COLORS.OBSTACLE.g,
          COLORS.OBSTACLE.b
        );
        break;
      default:
        this.color = color(150);
    }
  }

  /**
   * Checks if an agent is within this force field's radius of influence
   * @param {Agent} agent - The agent to check
   * @returns {boolean} True if agent is within radius
   */
  isInRange(agent) {
    const distance = p5.Vector.dist(this.position, agent.position);
    return distance > 0 && distance <= this.radius;
  }

  /**
   * Applies force to an agent based on type and distance
   * Uses inverse square law: F = strength / distance²
   * @param {Agent} agent - The agent to affect
   */
  applyForce(agent) {
    if (!this.isInRange(agent)) return;

    const forceVector = this._calculateForceVector(agent);
    agent.applyForce(forceVector);
  }

  /**
   * Calculates the force vector to apply to an agent
   * @private
   * @param {Agent} agent - The target agent
   * @returns {p5.Vector} Force vector
   */
  _calculateForceVector(agent) {
    const direction = this._calculateDirection(agent);
    const distance = direction.mag();

    if (distance === 0) return createVector(0, 0);

    direction.normalize();

    // Inverse square law with clamping
    const forceMagnitude = this._calculateForceMagnitude(distance);
    direction.mult(forceMagnitude);
    direction.limit(this.strength);

    return direction;
  }

  /**
   * Calculates direction vector based on force type
   * @private
   * @param {Agent} agent - The target agent
   * @returns {p5.Vector} Direction vector
   */
  _calculateDirection(agent) {
    if (this.type === ForceType.REPEL) {
      // Push away from force field
      return p5.Vector.sub(agent.position, this.position);
    } else if (this.type === ForceType.ATTRACT) {
      // Pull towards force field
      return p5.Vector.sub(this.position, agent.position);
    }

    return createVector(0, 0);
  }

  /**
   * Calculates force magnitude using inverse square law
   * @private
   * @param {number} distance - Distance from force field center
   * @returns {number} Force magnitude
   */
  _calculateForceMagnitude(distance) {
    return this.strength / (distance * distance);
  }

  /**
   * Renders the force field and its radius of influence
   */
  render() {
    this._renderInfluenceRadius();
    this._renderCore();
  }

  /**
   * Renders the visual indicator of the force field's radius
   * @private
   */
  _renderInfluenceRadius() {
    push();
    noFill();

    const alpha = 60;
    stroke(red(this.color), green(this.color), blue(this.color), alpha);
    strokeWeight(1);

    translate(this.position.x, this.position.y);
    circle(0, 0, this.radius * 2);

    pop();
  }

  /**
   * Renders the core visual of the force field
   * @private
   */
  _renderCore() {
    push();

    stroke(0);
    strokeWeight(2);
    fill(this.color);

    translate(this.position.x, this.position.y);
    circle(0, 0, this.size);

    pop();
  }

  /**
   * Creates an obstacle (repulsive force field)
   * @static
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @param {number} strength - Force strength
   * @returns {ForceField} New obstacle instance
   */
  static createObstacle(x, y, strength = FORCE_DEFAULTS.DEFAULT_STRENGTH) {
    const size = map(
      strength,
      FORCE_DEFAULTS.DEFAULT_STRENGTH * 0.2,
      FORCE_DEFAULTS.DEFAULT_STRENGTH * 4,
      FORCE_DEFAULTS.MIN_SIZE,
      FORCE_DEFAULTS.MAX_SIZE
    );

    return new ForceField(
      x,
      y,
      size,
      FORCE_DEFAULTS.OBSTACLE_RADIUS,
      ForceType.REPEL,
      strength
    );
  }

  /**
   * Creates a goal (attractive force field)
   * @static
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @param {number} strength - Force strength
   * @returns {ForceField} New goal instance
   */
  static createGoal(x, y, strength = FORCE_DEFAULTS.DEFAULT_STRENGTH) {
    const size = map(
      strength,
      FORCE_DEFAULTS.DEFAULT_STRENGTH * 0.2,
      FORCE_DEFAULTS.DEFAULT_STRENGTH * 4,
      FORCE_DEFAULTS.MIN_SIZE,
      FORCE_DEFAULTS.MAX_SIZE
    );

    return new ForceField(
      x,
      y,
      size,
      FORCE_DEFAULTS.GOAL_RADIUS,
      ForceType.ATTRACT,
      strength
    );
  }
}
