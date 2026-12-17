import { BODY_LENGTH, QUADTREE, THEMES } from "../config/SimulationConfig.js";
import { flockmatesOf } from "../utils/metrics.js";
import { magnitude } from "../utils/VectorUtils.js";
import { ColorFader } from "./ColorFader.js";
import { FlockColors } from "./FlockColors.js";

const TAIL_STEPS = 6;
const COLOR_STEP = 8;
const RULES = ["alignment", "cohesion", "separation"];

export class Renderer {
  #p;
  #theme;
  #flockTargets;
  #lonerTarget;
  #paints = new Map();
  #fader = new ColorFader();
  #flockColors = new FlockColors(THEMES.dark.flocks.length);

  constructor(p) {
    this.#p = p;
  }

  render(simulation, { theme, showPerception, showQuadtree, highlightedField }) {
    this.#useTheme(theme);
    this.#p.clear();

    if (showQuadtree) this.#drawCells(simulation.quadtree);
    for (const field of simulation.fields) this.#drawField(field, field === highlightedField);
    if (showPerception && simulation.agents.length > 0) this.#drawPerception(simulation);
    for (const agent of simulation.agents) this.#drawAgent(agent);
  }

  colorFlocks(flocks, quadtree) {
    this.#flockColors.assign(flocks, (agent) => flockmatesOf(agent, quadtree));
  }

  #useTheme(theme) {
    if (theme === this.#theme) return;
    this.#theme = theme;
    this.#flockTargets = theme.flocks.map((color) => this.#channels(color));
    this.#lonerTarget = this.#channels(theme.overlay);
  }

  #channels(value) {
    const p = this.#p;
    const color = p.color(value);
    return [p.red(color), p.green(color), p.blue(color)];
  }

  #paintOf(agent) {
    const target = this.#flockTargets[this.#flockColors.slotOf(agent)] ?? this.#lonerTarget;
    const channels = this.#fader
      .step(agent, target)
      .map((channel) => Math.min(255, Math.round(channel / COLOR_STEP) * COLOR_STEP));
    const key = channels.join();
    if (!this.#paints.has(key)) {
      const body = this.#p.color(...channels);
      this.#paints.set(key, { body, tail: this.#fade(body, 70) });
    }
    return this.#paints.get(key);
  }

  #drawAgent(agent) {
    const p = this.#p;
    const { position, velocity, heading } = agent;
    const { body, tail } = this.#paintOf(agent);

    p.push();
    p.translate(position.x, position.y);
    p.rotate(heading);
    p.noStroke();
    p.fill(tail);
    p.triangle(0, -BODY_LENGTH / 5, 0, BODY_LENGTH / 5, -magnitude(velocity) * TAIL_STEPS, 0);
    p.fill(body);
    p.scale(BODY_LENGTH);
    p.quad(0.6, 0, -0.4, 0.38, -0.2, 0, -0.4, -0.38);
    p.pop();
  }

  #drawField({ type, position, radius, markerRadius }, isHighlighted) {
    const p = this.#p;
    const color = this.#theme[type];

    p.push();
    p.translate(position.x, position.y);
    p.noStroke();
    p.fill(this.#fade(color, isHighlighted ? 36 : 14));
    for (const share of [1, 0.66, 0.33]) p.circle(0, 0, 2 * radius * share);

    p.stroke(color);
    p.strokeWeight(2.5);
    if (isHighlighted) {
      p.noFill();
      p.circle(0, 0, 2 * markerRadius + 12);
    }
    if (type === "goal") this.#drawTarget(markerRadius, color);
    else this.#drawCross(markerRadius, color);
    p.pop();
  }

  #drawTarget(radius, color) {
    const p = this.#p;
    p.noFill();
    p.circle(0, 0, 2 * radius);
    p.fill(color);
    p.circle(0, 0, 0.7 * radius);
  }

  #drawCross(radius, color) {
    const p = this.#p;
    const arm = 0.35 * radius;
    p.fill(color);
    p.circle(0, 0, 2 * radius);
    p.stroke(this.#theme.onField);
    p.line(-arm, -arm, arm, arm);
    p.line(-arm, arm, arm, -arm);
  }

  #drawPerception({ agents: [observer], quadtree, settings }) {
    const p = this.#p;
    const { position, heading } = observer;
    const halfView = (settings.FIELD_OF_VIEW * Math.PI) / 360;

    p.push();
    p.translate(position.x, position.y);
    p.stroke(this.#theme.overlay);
    for (const { offset } of observer.visibleNeighbors(quadtree, settings)) {
      p.line(0, 0, offset.x, offset.y);
    }

    p.rotate(heading);
    p.strokeWeight(2);
    for (const rule of RULES) {
      const diameter = 2 * settings[`${rule.toUpperCase()}_RADIUS`];
      p.stroke(this.#theme[rule]);
      p.fill(this.#fade(this.#theme[rule], 22));
      p.arc(0, 0, diameter, diameter, -halfView, halfView, p.PIE);
    }
    p.pop();
  }

  #drawCells(quadtree) {
    const p = this.#p;
    p.push();
    p.stroke(this.#fade(this.#theme.overlay, 130));
    for (const { bounds, items } of quadtree.leaves) {
      p.fill(this.#fade(this.#theme.alignment, (40 * items.length) / QUADTREE.CAPACITY));
      p.rect(bounds.x, bounds.y, bounds.width, bounds.height);
    }
    p.pop();
  }

  #fade(value, alpha) {
    const color = this.#p.color(value.toString());
    color.setAlpha(alpha);
    return color;
  }
}
