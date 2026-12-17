import { QUADTREE } from "../config/SimulationConfig.js";
import { squaredDistance } from "../utils/VectorUtils.js";

export class QuadTree {
  #depth;
  #children = [];

  constructor(bounds, depth = 0) {
    this.bounds = bounds;
    this.items = [];
    this.#depth = depth;
  }

  get leaves() {
    return this.#isLeaf ? [this] : this.#children.flatMap((child) => child.leaves);
  }

  insert(item) {
    if (!this.#contains(item.position)) return false;
    if (!this.#isLeaf) return this.#insertIntoChild(item);

    this.items.push(item);
    if (this.items.length > QUADTREE.CAPACITY && this.#depth < QUADTREE.MAX_DEPTH) this.#split();
    return true;
  }

  query(center, radius, found = []) {
    const reach = radius ** 2;
    if (this.#squaredDistanceTo(center) > reach) return found;

    for (const item of this.items) {
      if (squaredDistance(center, item.position) <= reach) found.push(item);
    }
    for (const child of this.#children) child.query(center, radius, found);
    return found;
  }

  get #isLeaf() {
    return this.#children.length === 0;
  }

  #contains(point) {
    return this.#squaredDistanceTo(point) === 0;
  }

  #squaredDistanceTo({ x, y }) {
    const { x: left, y: top, width, height } = this.bounds;
    const dx = Math.max(left - x, 0, x - left - width);
    const dy = Math.max(top - y, 0, y - top - height);
    return dx * dx + dy * dy;
  }

  #insertIntoChild(item) {
    return this.#children.some((child) => child.insert(item));
  }

  #split() {
    const width = this.bounds.width / 2;
    const height = this.bounds.height / 2;
    const { x: left, y: top } = this.bounds;
    const corners = [
      { x: left, y: top },
      { x: left + width, y: top },
      { x: left, y: top + height },
      { x: left + width, y: top + height },
    ];
    this.#children = corners.map(
      (corner) => new QuadTree({ ...corner, width, height }, this.#depth + 1),
    );

    for (const item of this.items) this.#insertIntoChild(item);
    this.items = [];
  }
}
