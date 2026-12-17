import { QUADTREE } from "../config/SimulationConfig.js";
import { magnitude } from "../utils/VectorUtils.js";

const TURN = 2 * Math.PI;
const HEADING_COLORS = 64;
const BOID_SIZE = 16;
const TAIL_STEPS = 5;
const HALO_RADIUS = 200;
const RULES = ["alignment", "cohesion", "separation"];

export class Renderer {
  #p;
  #theme;
  #headingColors;

  constructor(p) {
    this.#p = p;
  }

  render(simulation, { theme, showPerception, showQuadtree, highlightedField }) {
    this.#useTheme(theme);
    this.#p.clear();

    if (showQuadtree) this.#drawCells(simulation.quadtree);
    for (const field of simulation.fields) this.#drawField(field, field === highlightedField);
    if (showPerception && simulation.flock.length > 0) this.#drawPerception(simulation);
    for (const agent of simulation.flock) this.#drawAgent(agent);
  }

  #useTheme(theme) {
    if (theme === this.#theme) return;
    this.#theme = theme;
    this.#headingColors = Array.from({ length: HEADING_COLORS }, (_, i) =>
      this.#blendHeadings(theme.headings, i / HEADING_COLORS),
    );
  }

  #blendHeadings(anchors, turn) {
    const p = this.#p;
    const index = Math.floor(turn * anchors.length);
    const next = (index + 1) % anchors.length;
    const share = turn * anchors.length - index;
    const body = p.lerpColor(p.color(anchors[index]), p.color(anchors[next]), share);
    return { body, tail: this.#fade(body, 70) };
  }

  #drawAgent({ position, velocity, heading }) {
    const p = this.#p;
    const turn = (heading + TURN) / TURN;
    const { body, tail } = this.#headingColors[Math.round(turn * HEADING_COLORS) % HEADING_COLORS];

    p.push();
    p.translate(position.x, position.y);
    p.rotate(heading);
    p.noStroke();
    p.fill(tail);
    p.triangle(0, -BOID_SIZE / 5, 0, BOID_SIZE / 5, -magnitude(velocity) * TAIL_STEPS, 0);
    p.fill(body);
    p.scale(BOID_SIZE);
    p.quad(0.6, 0, -0.4, 0.38, -0.2, 0, -0.4, -0.38);
    p.pop();
  }

  #drawField({ type, position, markerRadius }, isHighlighted) {
    const p = this.#p;
    const color = this.#theme[type];

    p.push();
    p.translate(position.x, position.y);
    p.noStroke();
    p.fill(this.#fade(color, isHighlighted ? 36 : 14));
    for (const share of [1, 0.66, 0.33]) p.circle(0, 0, 2 * HALO_RADIUS * share);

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

  #drawPerception({ flock: [observer], quadtree, settings }) {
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
      p.drawingContext.setLineDash(rule === "cohesion" ? [8, 8] : []);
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
