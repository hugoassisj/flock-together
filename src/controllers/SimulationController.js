import { AGENT_DEFAULTS, WRAP_MARGIN } from "../config/SimulationConfig.js";
import { Agent } from "../entities/Agent.js";
import { ForceField } from "../entities/ForceField.js";
import { QuadTree } from "../spatial/QuadTree.js";
import { distance } from "../utils/VectorUtils.js";

export class SimulationController {
  #random;

  constructor({ width, height }, random = Math.random) {
    this.world = { width, height };
    this.settings = { ...AGENT_DEFAULTS };
    this.isPaused = false;
    this.#random = random;
    this.clear();
  }

  update() {
    if (this.isPaused) return;

    for (const agent of this.agents) {
      agent.flock(this.quadtree, this.settings);
      for (const field of this.fields) field.applyTo(agent);
    }
    for (const agent of this.agents) agent.move(this.settings, this.world);
    this.quadtree = this.createIndex();
  }

  clear() {
    this.agents = [];
    this.fields = [];
    this.quadtree = this.createIndex();
  }

  resize({ width, height }) {
    this.world = { width, height };
    for (const agent of this.agents) agent.wrap(this.world);
    this.quadtree = this.createIndex();
  }

  addAgent(position) {
    const heading = this.#random() * 2 * Math.PI;
    const agent = Agent.launch(position, heading, this.settings.MAX_VELOCITY);
    this.agents.push(agent);
    this.quadtree.insert(agent);
  }

  scatterAgents(count) {
    const { width, height } = this.world;
    for (let i = 0; i < count; i++) {
      this.addAgent({ x: this.#random() * width, y: this.#random() * height });
    }
  }

  addField(type, position, strength) {
    this.fields = [...this.fields, new ForceField(type, position, strength)];
  }

  removeField(field) {
    this.fields = this.fields.filter((other) => other !== field);
  }

  fieldAt(point) {
    return this.fields.findLast(
      ({ position, markerRadius }) => distance(position, point) <= markerRadius,
    );
  }

  createIndex() {
    const { width, height } = this.world;
    const index = new QuadTree({
      x: -WRAP_MARGIN,
      y: -WRAP_MARGIN,
      width: width + 2 * WRAP_MARGIN,
      height: height + 2 * WRAP_MARGIN,
    });
    for (const agent of this.agents) index.insert(agent);
    return index;
  }
}
