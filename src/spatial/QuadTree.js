/**
 * @fileoverview QuadTree spatial partitioning data structure for efficient neighbor queries.
 * Implements recursive spatial subdivision to optimize O(n²) to O(n log n) neighbor searches.
 * @module spatial/QuadTree
 */

import { QUADTREE_CONFIG } from "../config/SimulationConfig.js";

/**
 * Represents a rectangular boundary in 2D space
 */
export class Rectangle {
  /**
   * Creates a rectangular boundary
   * @param {number} x - Center X coordinate
   * @param {number} y - Center Y coordinate
   * @param {number} halfWidth - Half the width (distance from center to edge)
   * @param {number} halfHeight - Half the height (distance from center to edge)
   */
  constructor(x, y, halfWidth, halfHeight) {
    this.x = x;
    this.y = y;
    this.halfWidth = halfWidth;
    this.halfHeight = halfHeight;
  }

  /**
   * Checks if a point is contained within this rectangle
   * @param {{x: number, y: number}} point - Point with position property
   * @returns {boolean} True if point is inside rectangle
   */
  contains(point) {
    const px = point.x ?? point.position.x;
    const py = point.y ?? point.position.y;

    return (
      px >= this.x - this.halfWidth &&
      px <= this.x + this.halfWidth &&
      py >= this.y - this.halfHeight &&
      py <= this.y + this.halfHeight
    );
  }

  /**
   * Checks if this rectangle intersects with another shape
   * @param {Rectangle|Circle} range - Shape to check intersection with
   * @returns {boolean} True if shapes intersect
   */
  intersects(range) {
    if (range instanceof Circle) {
      return range.intersects(this);
    }

    // Rectangle-rectangle intersection
    return !(
      range.x - range.halfWidth > this.x + this.halfWidth ||
      range.x + range.halfWidth < this.x - this.halfWidth ||
      range.y - range.halfHeight > this.y + this.halfHeight ||
      range.y + range.halfHeight < this.y - this.halfHeight
    );
  }
}

/**
 * Represents a circular range in 2D space
 */
export class Circle {
  /**
   * Creates a circular range
   * @param {number} x - Center X coordinate
   * @param {number} y - Center Y coordinate
   * @param {number} radius - Circle radius
   */
  constructor(x, y, radius) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.radiusSquared = radius * radius;
  }

  /**
   * Checks if a point is contained within this circle
   * @param {{x: number, y: number}} point - Point with position property
   * @returns {boolean} True if point is inside circle
   */
  contains(point) {
    const px = point.x ?? point.position.x;
    const py = point.y ?? point.position.y;

    const dx = px - this.x;
    const dy = py - this.y;

    return dx * dx + dy * dy <= this.radiusSquared;
  }

  /**
   * Checks if this circle intersects with a rectangle
   * @param {Rectangle} rect - Rectangle to check intersection with
   * @returns {boolean} True if circle and rectangle intersect
   */
  intersects(rect) {
    const xDist = Math.abs(rect.x - this.x);
    const yDist = Math.abs(rect.y - this.y);

    const { halfWidth, halfHeight } = rect;

    // Circle is too far away
    if (xDist > this.radius + halfWidth || yDist > this.radius + halfHeight) {
      return false;
    }

    // Circle center is inside rectangle bounds
    if (xDist <= halfWidth || yDist <= halfHeight) {
      return true;
    }

    // Check corner distance
    const cornerDistSq = (xDist - halfWidth) ** 2 + (yDist - halfHeight) ** 2;

    return cornerDistSq <= this.radiusSquared;
  }
}

/**
 * QuadTree implementation for spatial partitioning and efficient neighbor queries.
 * Recursively subdivides space into quadrants when capacity is exceeded.
 */
export class QuadTree {
  /**
   * Creates a new QuadTree node
   * @param {Rectangle} boundary - Rectangular boundary of this node
   * @param {number} capacity - Maximum points before subdivision (default from config)
   */
  constructor(boundary, capacity = QUADTREE_CONFIG.CAPACITY) {
    this.boundary = boundary;
    this.capacity = capacity;
    this.points = [];
    this.divided = false;

    // Child quadrants (created on subdivision)
    this.northeast = null;
    this.northwest = null;
    this.southeast = null;
    this.southwest = null;
  }

  /**
   * Subdivides this node into four child quadrants
   * @private
   */
  _subdivide() {
    const { x, y, halfWidth, halfHeight } = this.boundary;
    const quarterWidth = halfWidth / 2;
    const quarterHeight = halfHeight / 2;

    const neBoundary = new Rectangle(
      x + quarterWidth,
      y - quarterHeight,
      quarterWidth,
      quarterHeight
    );
    this.northeast = new QuadTree(neBoundary, this.capacity);

    const nwBoundary = new Rectangle(
      x - quarterWidth,
      y - quarterHeight,
      quarterWidth,
      quarterHeight
    );
    this.northwest = new QuadTree(nwBoundary, this.capacity);

    const seBoundary = new Rectangle(
      x + quarterWidth,
      y + quarterHeight,
      quarterWidth,
      quarterHeight
    );
    this.southeast = new QuadTree(seBoundary, this.capacity);

    const swBoundary = new Rectangle(
      x - quarterWidth,
      y + quarterHeight,
      quarterWidth,
      quarterHeight
    );
    this.southwest = new QuadTree(swBoundary, this.capacity);

    this.divided = true;
  }

  /**
   * Inserts a point into the QuadTree
   * @param {Object} point - Point object with a position property (or x, y properties)
   * @returns {boolean} True if insertion was successful
   */
  insert(point) {
    if (!this.boundary.contains(point)) {
      return false;
    }

    if (this.points.length < this.capacity) {
      this.points.push(point);
      return true;
    }

    if (!this.divided) {
      this._subdivide();
    }

    return (
      this.northeast.insert(point) ||
      this.northwest.insert(point) ||
      this.southeast.insert(point) ||
      this.southwest.insert(point)
    );
  }

  /**
   * Queries the QuadTree for all points within a given range
   * @param {Rectangle|Circle} range - Range to search within
   * @param {Array} found - Accumulator array for found points (optional)
   * @returns {Array} Array of points within the range
   */
  query(range, found = []) {
    if (!this.boundary.intersects(range)) {
      return found;
    }

    // Check points in this node
    for (const point of this.points) {
      if (range.contains(point)) {
        found.push(point);
      }
    }

    // Recursively check child nodes
    if (this.divided) {
      this.northwest.query(range, found);
      this.northeast.query(range, found);
      this.southwest.query(range, found);
      this.southeast.query(range, found);
    }

    return found;
  }

  /**
   * Returns the total number of points in the QuadTree
   * @returns {number} Total point count
   */
  size() {
    let count = this.points.length;

    if (this.divided) {
      count += this.northwest.size();
      count += this.northeast.size();
      count += this.southwest.size();
      count += this.southeast.size();
    }

    return count;
  }

  /**
   * Clears all points from the QuadTree
   */
  clear() {
    this.points = [];

    if (this.divided) {
      this.northeast.clear();
      this.northwest.clear();
      this.southeast.clear();
      this.southwest.clear();

      this.divided = false;
      this.northeast = null;
      this.northwest = null;
      this.southeast = null;
      this.southwest = null;
    }
  }

  /**
   * Renders the QuadTree structure for debugging
   * @param {string} strokeColor - Color for boundary lines (default: white with 40% opacity)
   * @param {number} lineWeight - Line thickness (default: 1)
   */
  render(strokeColor = "rgba(255, 255, 255, 0.4)", lineWeight = 1) {
    push();

    noFill();
    stroke(strokeColor);
    strokeWeight(lineWeight);
    rectMode(CENTER);

    rect(
      this.boundary.x,
      this.boundary.y,
      this.boundary.halfWidth * 2,
      this.boundary.halfHeight * 2
    );

    if (this.divided) {
      this.northeast.render(strokeColor, lineWeight);
      this.northwest.render(strokeColor, lineWeight);
      this.southeast.render(strokeColor, lineWeight);
      this.southwest.render(strokeColor, lineWeight);
    }

    // Optionally show points
    if (this.points.length > 0) {
      stroke(255, 200);
      strokeWeight(2);
      for (const pt of this.points) {
        const px = pt.x ?? pt.position.x;
        const py = pt.y ?? pt.position.y;
        point(px, py);
      }
    }

    pop();
  }

  /**
   * Gets the depth of the tree (maximum subdivision levels)
   * @returns {number} Tree depth
   */
  getDepth() {
    if (!this.divided) {
      return 1;
    }

    return (
      1 +
      Math.max(
        this.northwest.getDepth(),
        this.northeast.getDepth(),
        this.southwest.getDepth(),
        this.southeast.getDepth()
      )
    );
  }

  /**
   * Gets statistics about the QuadTree structure
   * @returns {Object} Stats including size, depth, and node count
   */
  getStats() {
    return {
      totalPoints: this.size(),
      maxDepth: this.getDepth(),
      capacity: this.capacity,
      divided: this.divided,
    };
  }
}
