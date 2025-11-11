/**
 * @fileoverview Agent (Boid) class implementing Reynolds' flocking algorithm.
 * Demonstrates emergent behavior through three simple rules: separation, alignment, and cohesion.
 * @module entities/Agent
 */

import { AGENT_DEFAULTS, AGENT_VISUALS } from "../config/SimulationConfig.js";
import { Circle } from "../spatial/QuadTree.js";
import * as VectorUtils from "../utils/VectorUtils.js";

/**
 * Agent configuration - shared across all agents
 * Mutable to allow real-time parameter adjustments via UI
 * @private
 */
let config = { ...AGENT_DEFAULTS };

/**
 * Debug visualization flags
 * @private
 */
const debugFlags = {
  showAlignmentCone: false,
  showCohesionCone: false,
  showSeparationCone: false,
};

/**
 * Represents a boid (bird-oid object) in the flocking simulation.
 * Each agent follows three steering behaviors: separation, alignment, and cohesion.
 * Uses quadtree spatial partitioning for efficient neighbor queries.
 */
export class Agent {
  /**
   * Creates a new agent at the specified position
   * @param {number} x - Initial x coordinate
   * @param {number} y - Initial y coordinate
   */
  constructor(x, y) {
    this.position = createVector(x, y);
    this.velocity = this._initializeVelocity();
    this.acceleration = createVector(0, 0);

    this.size = AGENT_VISUALS.WIDTH;
    this.color = this._generateRandomColor();

    // Cache heading to avoid recalculation
    this.cachedHeading = this.velocity.heading();
  }

  /**
   * Initializes velocity with random heading and max magnitude
   * @private
   * @returns {p5.Vector} Initial velocity vector
   */
  _initializeVelocity() {
    const heading = random(0, TWO_PI);
    const velocity = createVector(cos(heading), sin(heading));
    velocity.setMag(config.MAX_VELOCITY);
    return velocity;
  }

  /**
   * Generates a random color for the agent
   * @private
   * @returns {{r: number, g: number, b: number}} RGB color values
   */
  _generateRandomColor() {
    const { COLOR_MIN_RGB, COLOR_MAX_RGB } = AGENT_VISUALS;
    return {
      r: random(COLOR_MIN_RGB, COLOR_MAX_RGB),
      g: random(COLOR_MIN_RGB, COLOR_MAX_RGB),
      b: random(COLOR_MIN_RGB, COLOR_MAX_RGB),
    };
  }

  /**
   * Main behavior method - calculates flocking forces using quadtree optimization
   * @param {QuadTree} quadtree - Spatial partition structure for efficient neighbor queries
   */
  behave(quadtree) {
    const maxRadius = Math.max(
      config.ALIGNMENT_RADIUS,
      config.SEPARATION_RADIUS,
      config.COHESION_RADIUS
    );

    const neighbors = this._queryNeighbors(quadtree, maxRadius);
    this._applyFlockingBehaviors(neighbors);
  }

  /**
   * Queries the quadtree for nearby agents
   * @private
   * @param {QuadTree} quadtree - Spatial partition structure
   * @param {number} radius - Query radius
   * @returns {Agent[]} Array of nearby agents
   */
  _queryNeighbors(quadtree, radius) {
    const range = new Circle(this.position.x, this.position.y, radius);
    return quadtree.query(range);
  }

  /**
   * Calculates and applies all three flocking behaviors in a single pass
   * Optimized to iterate through neighbors only once
   * @private
   * @param {Agent[]} neighbors - Array of nearby agents
   */
  _applyFlockingBehaviors(neighbors) {
    const accumulators = this._initializeAccumulators();

    for (const neighbor of neighbors) {
      if (neighbor === this) continue;

      const neighborData = this._calculateNeighborData(neighbor);
      if (!neighborData.isVisible) continue;

      this._accumulateAlignment(accumulators.alignment, neighbor, neighborData);
      this._accumulateCohesion(accumulators.cohesion, neighbor, neighborData);
      this._accumulateSeparation(
        accumulators.separation,
        neighbor,
        neighborData
      );
    }

    this._applyAccumulatedForces(accumulators);
  }

  /**
   * Initializes accumulators for the three flocking behaviors
   * @private
   * @returns {Object} Accumulator object with alignment, cohesion, and separation data
   */
  _initializeAccumulators() {
    return {
      alignment: { sumX: 0, sumY: 0, count: 0 },
      cohesion: { sumX: 0, sumY: 0, count: 0 },
      separation: { sumX: 0, sumY: 0, count: 0 },
    };
  }

  /**
   * Calculates distance and visibility data for a neighbor
   * @private
   * @param {Agent} neighbor - Neighboring agent
   * @returns {Object} Neighbor data including distance and visibility
   */
  _calculateNeighborData(neighbor) {
    const dx = neighbor.position.x - this.position.x;
    const dy = neighbor.position.y - this.position.y;
    const distSq = dx * dx + dy * dy;

    if (distSq === 0) {
      return { isVisible: false };
    }

    const isVisible = this._isInFieldOfView(dx, dy);

    return {
      isVisible,
      dx,
      dy,
      distSq,
      dist: Math.sqrt(distSq),
    };
  }

  /**
   * Checks if a direction is within the agent's field of view
   * @private
   * @param {number} dx - X component of direction
   * @param {number} dy - Y component of direction
   * @returns {boolean} True if within FOV
   */
  _isInFieldOfView(dx, dy) {
    const angle = Math.atan2(dy, dx);
    const angleDiff = VectorUtils.normalizeAngle(angle - this.cachedHeading);
    const halfFOV = VectorUtils.degreesToRadians(config.FIELD_OF_VIEW / 2);
    return Math.abs(angleDiff) <= halfFOV;
  }

  /**
   * Accumulates alignment force from a neighbor
   * @private
   */
  _accumulateAlignment(accumulator, neighbor, neighborData) {
    if (neighborData.distSq <= config.ALIGNMENT_RADIUS ** 2) {
      accumulator.sumX += neighbor.velocity.x;
      accumulator.sumY += neighbor.velocity.y;
      accumulator.count++;
    }
  }

  /**
   * Accumulates cohesion force from a neighbor
   * @private
   */
  _accumulateCohesion(accumulator, neighbor, neighborData) {
    if (neighborData.distSq <= config.COHESION_RADIUS ** 2) {
      accumulator.sumX += neighbor.position.x;
      accumulator.sumY += neighbor.position.y;
      accumulator.count++;
    }
  }

  /**
   * Accumulates separation force from a neighbor
   * @private
   */
  _accumulateSeparation(accumulator, neighbor, neighborData) {
    if (neighborData.distSq <= config.SEPARATION_RADIUS ** 2) {
      const { dx, dy, dist } = neighborData;
      // Vector pointing away, weighted by inverse distance
      accumulator.sumX += -dx / dist / dist;
      accumulator.sumY += -dy / dist / dist;
      accumulator.count++;
    }
  }

  /**
   * Applies accumulated forces as steering behaviors
   * @private
   */
  _applyAccumulatedForces(accumulators) {
    this._applyAlignmentForce(accumulators.alignment);
    this._applyCohesionForce(accumulators.cohesion);
    this._applySeparationForce(accumulators.separation);
  }

  /**
   * Calculates and applies alignment steering force
   * @private
   */
  _applyAlignmentForce({ sumX, sumY, count }) {
    if (count === 0) return;

    // Average velocity of neighbors
    const avgX = sumX / count;
    const avgY = sumY / count;

    const steeringForce = this._calculateSteeringForce(avgX, avgY);

    this.acceleration.x += steeringForce.x * config.ALIGNMENT_WEIGHT;
    this.acceleration.y += steeringForce.y * config.ALIGNMENT_WEIGHT;
  }

  /**
   * Calculates and applies cohesion steering force
   * @private
   */
  _applyCohesionForce({ sumX, sumY, count }) {
    if (count === 0) return;

    // Center of mass of neighbors
    const centerX = sumX / count;
    const centerY = sumY / count;

    // Desired velocity towards center
    let desiredX = centerX - this.position.x;
    let desiredY = centerY - this.position.y;

    const desired = VectorUtils.setMagnitude(
      desiredX,
      desiredY,
      config.MAX_VELOCITY
    );
    desiredX = desired.x;
    desiredY = desired.y;

    // Steering = Desired - Current
    const steeringX = desiredX - this.velocity.x;
    const steeringY = desiredY - this.velocity.y;

    const limited = VectorUtils.limit(steeringX, steeringY, config.MAX_FORCE);

    this.acceleration.x += limited.x * config.COHESION_WEIGHT;
    this.acceleration.y += limited.y * config.COHESION_WEIGHT;
  }

  /**
   * Calculates and applies separation steering force
   * @private
   */
  _applySeparationForce({ sumX, sumY, count }) {
    if (count === 0) return;

    // Average repulsion vector
    const avgX = sumX / count;
    const avgY = sumY / count;

    const steeringForce = this._calculateSteeringForce(avgX, avgY);

    this.acceleration.x += steeringForce.x * config.SEPARATION_WEIGHT;
    this.acceleration.y += steeringForce.y * config.SEPARATION_WEIGHT;
  }

  /**
   * Calculates steering force from a desired velocity direction
   * @private
   * @param {number} desiredX - X component of desired velocity
   * @param {number} desiredY - Y component of desired velocity
   * @returns {{x: number, y: number}} Steering force limited to max force
   */
  _calculateSteeringForce(desiredX, desiredY) {
    // Set to max velocity
    const desired = VectorUtils.setMagnitude(
      desiredX,
      desiredY,
      config.MAX_VELOCITY
    );

    // Steering = Desired - Current
    const steeringX = desired.x - this.velocity.x;
    const steeringY = desired.y - this.velocity.y;

    // Limit to max force
    return VectorUtils.limit(steeringX, steeringY, config.MAX_FORCE);
  }

  /**
   * Applies a force to the agent's acceleration
   * @param {p5.Vector} force - Force vector to apply
   */
  applyForce(force) {
    this.acceleration.add(force);
  }

  /**
   * Updates agent position and velocity
   */
  update() {
    this._updateVelocity();
    this._enforceMinimumSpeed();
    this._updatePosition();
    this._wrapAroundBounds();
    this._resetAcceleration();
  }

  /**
   * Updates velocity based on acceleration
   * @private
   */
  _updateVelocity() {
    this.velocity.add(this.acceleration);
    this.velocity.limit(config.MAX_VELOCITY);
  }

  /**
   * Ensures agent maintains minimum speed with wandering behavior
   * @private
   */
  _enforceMinimumSpeed() {
    const currentSpeed = this.velocity.mag();

    if (currentSpeed < config.MIN_VELOCITY) {
      // Add small wandering force
      const wanderAngle = this.cachedHeading + random(-0.5, 0.5);
      const wanderForce = createVector(cos(wanderAngle), sin(wanderAngle));
      wanderForce.setMag(0.3);
      this.velocity.add(wanderForce);

      // Ensure minimum speed
      if (this.velocity.mag() < config.MIN_VELOCITY) {
        this.velocity.setMag(config.MIN_VELOCITY);
      }
    }
  }

  /**
   * Updates position based on velocity
   * @private
   */
  _updatePosition() {
    this.position.add(this.velocity);
    this.cachedHeading = this.velocity.heading();
  }

  /**
   * Wraps agent position around canvas edges (toroidal space)
   * @private
   */
  _wrapAroundBounds() {
    const margin = this.size;

    if (this.position.x < -margin) {
      this.position.x = windowWidth + margin;
    } else if (this.position.x > windowWidth + margin) {
      this.position.x = -margin;
    }

    if (this.position.y < -margin) {
      this.position.y = windowHeight + margin;
    } else if (this.position.y > windowHeight + margin) {
      this.position.y = -margin;
    }
  }

  /**
   * Resets acceleration for next frame
   * @private
   */
  _resetAcceleration() {
    this.acceleration.mult(0);
  }

  /**
   * Renders the agent and optional debug visualizations
   */
  render() {
    this._renderDebugCones();
    this._renderBody();
  }

  /**
   * Renders debug visualization cones
   * @private
   */
  _renderDebugCones() {
    if (debugFlags.showAlignmentCone) {
      this._drawPerceptionCone(100, 150, 255, 50, config.ALIGNMENT_RADIUS);
    }
    if (debugFlags.showCohesionCone) {
      this._drawPerceptionCone(100, 255, 150, 50, config.COHESION_RADIUS);
    }
    if (debugFlags.showSeparationCone) {
      this._drawPerceptionCone(255, 100, 100, 50, config.SEPARATION_RADIUS);
    }
  }

  /**
   * Renders the agent's body as a triangle
   * @private
   */
  _renderBody() {
    push();
    translate(this.position.x, this.position.y);
    rotate(this.cachedHeading);

    noStroke();
    fill(this.color.r, this.color.g, this.color.b);

    triangle(
      this.size * 0.5,
      0,
      -this.size * 0.33,
      -this.size * 0.33,
      -this.size * 0.33,
      this.size * 0.33
    );

    pop();
  }

  /**
   * Draws a vision cone for debugging
   * @private
   */
  _drawPerceptionCone(r, g, b, alpha, radius) {
    push();
    translate(this.position.x, this.position.y);
    rotate(this.velocity.heading());

    const halfFOV = VectorUtils.degreesToRadians(config.FIELD_OF_VIEW / 2);

    // Draw filled cone
    noStroke();
    fill(r, g, b, alpha * 0.15);
    beginShape();
    vertex(0, 0);
    for (let angle = -halfFOV; angle <= halfFOV; angle += 0.1) {
      vertex(cos(angle) * radius, sin(angle) * radius);
    }
    endShape(CLOSE);

    // Draw outline
    stroke(r, g, b, alpha * 0.6);
    strokeWeight(1);
    drawingContext.setLineDash([5, 5]);
    noFill();

    beginShape();
    for (let angle = -halfFOV; angle <= halfFOV; angle += 0.1) {
      vertex(cos(angle) * radius, sin(angle) * radius);
    }
    endShape();

    // Draw side lines
    line(0, 0, cos(-halfFOV) * radius, sin(-halfFOV) * radius);
    line(0, 0, cos(halfFOV) * radius, sin(halfFOV) * radius);

    drawingContext.setLineDash([]);
    pop();
  }

  // ============================================================================
  // Static Methods - Configuration Management
  // ============================================================================

  /**
   * Updates the shared configuration for all agents
   * @param {Object} newConfig - Configuration object with optional properties
   */
  static updateConfiguration(newConfig) {
    config = { ...config, ...newConfig };

    // Update min velocity based on max velocity
    if (newConfig.MAX_VELOCITY !== undefined) {
      config.MIN_VELOCITY = newConfig.MAX_VELOCITY * 0.3;
    }
  }

  /**
   * Gets the current configuration
   * @returns {Object} Current agent configuration
   */
  static getConfiguration() {
    return { ...config };
  }

  /**
   * Resets configuration to defaults
   */
  static resetConfiguration() {
    config = { ...AGENT_DEFAULTS };
  }

  /**
   * Toggles alignment cone visualization
   * @param {boolean} show - Whether to show the cone
   */
  static toggleAlignmentCone(show) {
    debugFlags.showAlignmentCone = show;
  }

  /**
   * Toggles cohesion cone visualization
   * @param {boolean} show - Whether to show the cone
   */
  static toggleCohesionCone(show) {
    debugFlags.showCohesionCone = show;
  }

  /**
   * Toggles separation cone visualization
   * @param {boolean} show - Whether to show the cone
   */
  static toggleSeparationCone(show) {
    debugFlags.showSeparationCone = show;
  }
}
