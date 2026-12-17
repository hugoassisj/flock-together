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

  get radius() {
    return FIELD_TYPES[this.type].radius;
  }

  applyTo(agent) {
    const offset = subtract(this.position, agent.position);
    const distance = magnitude(offset);
    if (distance === 0 || distance > this.radius) return;

    const closeness = 1 - distance / this.radius;
    const pull = FIELD_TYPES[this.type].pull(this.strength, closeness);
    agent.applyForce(setMagnitude(offset, pull));
  }
}
