import { BODY_LENGTH, WRAP_MARGIN } from "../config/SimulationConfig.js";
import {
  add,
  dot,
  fromAngle,
  limit,
  magnitude,
  scale,
  setMagnitude,
  subtract,
  toAngle,
} from "../utils/VectorUtils.js";

const STILL = { x: 0, y: 0 };
const ROUNDING = 1e-9;

export class Agent {
  #acceleration = STILL;

  constructor(position, velocity) {
    this.position = position;
    this.velocity = velocity;
  }

  get heading() {
    return toAngle(this.velocity);
  }

  get acceleration() {
    return this.#acceleration;
  }

  visibleNeighbors(quadtree, settings) {
    const { ALIGNMENT_RADIUS, COHESION_RADIUS, SEPARATION_RADIUS, FIELD_OF_VIEW } = settings;
    const radius = Math.max(ALIGNMENT_RADIUS, COHESION_RADIUS, SEPARATION_RADIUS);
    const forward = setMagnitude(this.velocity, 1);
    const edgeOfView = Math.cos((FIELD_OF_VIEW * Math.PI) / 360) - ROUNDING;

    const neighbors = [];
    for (const agent of quadtree.query(this.position, radius)) {
      const offset = subtract(agent.position, this.position);
      const distance = magnitude(offset);
      const isVisible = distance > 0 && dot(forward, offset) >= edgeOfView * distance;
      if (isVisible) neighbors.push({ agent, offset, distance });
    }
    return neighbors;
  }

  flock(quadtree, settings) {
    let alignment = STILL;
    let cohesion = STILL;
    let separation = STILL;

    for (const { agent, offset, distance } of this.visibleNeighbors(quadtree, settings)) {
      if (distance <= settings.ALIGNMENT_RADIUS) alignment = add(alignment, agent.velocity);
      if (distance <= settings.COHESION_RADIUS) cohesion = add(cohesion, offset);
      if (distance <= settings.SEPARATION_RADIUS) {
        const pressure = crowding(distance, settings.SEPARATION_RADIUS);
        separation = add(separation, scale(offset, -pressure / distance));
      }
    }

    this.#steerTowards(alignment, settings.ALIGNMENT_WEIGHT, settings);
    this.#steerTowards(cohesion, settings.COHESION_WEIGHT, settings);
    this.applyForce(scale(separation, settings.SEPARATION_WEIGHT * settings.MAX_FORCE));
  }

  applyForce(force) {
    this.#acceleration = add(this.#acceleration, force);
  }

  move({ MIN_VELOCITY, MAX_VELOCITY }, world) {
    const velocity = limit(add(this.velocity, this.#acceleration), MAX_VELOCITY);
    const slowest = Math.min(MIN_VELOCITY, MAX_VELOCITY);
    const speed = magnitude(velocity);

    if (speed === 0) this.velocity = setMagnitude(this.velocity, slowest);
    else this.velocity = setMagnitude(velocity, Math.max(speed, slowest));

    this.#acceleration = STILL;
    this.position = add(this.position, this.velocity);
    this.wrap(world);
  }

  wrap({ width, height }) {
    this.position = {
      x: wrapCoordinate(this.position.x, width),
      y: wrapCoordinate(this.position.y, height),
    };
  }

  #steerTowards(direction, weight, { MAX_VELOCITY, MAX_FORCE }) {
    if (magnitude(direction) === 0) return;
    const desired = setMagnitude(direction, MAX_VELOCITY);
    const steering = limit(subtract(desired, this.velocity), MAX_FORCE);
    this.applyForce(scale(steering, weight));
  }

  static launch(position, heading, speed) {
    return new Agent(position, fromAngle(heading, speed));
  }
}

function crowding(distance, range) {
  return (range - distance) / (range - BODY_LENGTH);
}

function wrapCoordinate(value, size) {
  const span = size + 2 * WRAP_MARGIN;
  const offset = (value + WRAP_MARGIN) % span;
  return (offset < 0 ? offset + span : offset) - WRAP_MARGIN;
}
