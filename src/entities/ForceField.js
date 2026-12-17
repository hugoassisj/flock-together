import { FIELD_TYPES } from "../config/SimulationConfig.js";
import { magnitude, setMagnitude, subtract } from "../utils/VectorUtils.js";

const SMALLEST_MARKER = 10;

export class ForceField {
  constructor(type, position, strength) {
    this.type = type;
    this.position = position;
    this.strength = strength;
  }

  get markerRadius() {
    return SMALLEST_MARKER + this.strength / 10;
  }

  applyTo(agent) {
    const { direction, radius, softening } = FIELD_TYPES[this.type];
    const offset = subtract(this.position, agent.position);
    const distance = magnitude(offset);
    if (distance === 0 || distance > radius) return;

    const force = (direction * this.strength) / Math.max(distance, softening);
    agent.applyForce(setMagnitude(offset, force));
  }
}
