import assert from "node:assert/strict";
import { test } from "node:test";
import { seededRandom } from "../scripts/seededRandom.js";
import { QuadTree } from "../src/spatial/QuadTree.js";

const BOUNDS = { x: -30, y: -30, width: 460, height: 260 };

test("a query finds exactly the items a full scan finds", () => {
  const random = seededRandom(1);
  const randomPoint = () => ({ x: random() * 460 - 30, y: random() * 260 - 30 });
  const items = Array.from({ length: 500 }, () => ({ position: randomPoint() }));
  const tree = new QuadTree(BOUNDS);
  for (const item of items) assert.ok(tree.insert(item));

  for (let i = 0; i < 200; i++) {
    const center = randomPoint();
    const radius = random() * 150;
    const expected = items.filter(
      ({ position }) => Math.hypot(position.x - center.x, position.y - center.y) <= radius,
    );
    assert.deepEqual(new Set(tree.query(center, radius)), new Set(expected));
  }
});

test("items outside the bounds are rejected", () => {
  assert.equal(new QuadTree(BOUNDS).insert({ position: { x: -31, y: 0 } }), false);
});

test("more coincident items than a cell holds are all stored", () => {
  const tree = new QuadTree(BOUNDS);
  for (let i = 0; i < 50; i++) tree.insert({ position: { x: 5, y: 5 } });
  assert.equal(tree.query({ x: 5, y: 5 }, 0).length, 50);
});

test("the leaves tile the bounds and none is overfull", () => {
  const random = seededRandom(2);
  const tree = new QuadTree(BOUNDS);
  for (let i = 0; i < 300; i++) {
    tree.insert({ position: { x: random() * 460 - 30, y: random() * 260 - 30 } });
  }

  const area = tree.leaves.reduce((sum, { bounds }) => sum + bounds.width * bounds.height, 0);
  const stored = tree.leaves.reduce((sum, { items }) => sum + items.length, 0);
  assert.ok(Math.abs(area - BOUNDS.width * BOUNDS.height) < 1e-6);
  assert.equal(stored, 300);
  assert.ok(tree.leaves.every(({ items }) => items.length <= 8));
});
