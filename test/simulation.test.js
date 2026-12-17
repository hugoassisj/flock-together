import assert from "node:assert/strict";
import { test } from "node:test";
import { seededRandom } from "../scripts/seededRandom.js";
import { SimulationController } from "../src/controllers/SimulationController.js";
import { Agent } from "../src/entities/Agent.js";
import { ForceField } from "../src/entities/ForceField.js";
import { polarization } from "../src/utils/metrics.js";

function createSimulation({ seed = 1, boids = 100 } = {}) {
  const simulation = new SimulationController({ width: 800, height: 600 }, seededRandom(seed));
  simulation.scatterAgents(boids);
  return simulation;
}

function advance(simulation, steps) {
  for (let step = 0; step < steps; step++) simulation.update();
  return simulation;
}

const positions = ({ flock }) => flock.map(({ position }) => position);

test("the same seed gives the same flight", () => {
  assert.deepEqual(
    positions(advance(createSimulation(), 100)),
    positions(advance(createSimulation(), 100)),
  );
});

test("the order of the boids does not change the flight", () => {
  const forward = createSimulation();
  const reversed = createSimulation();
  reversed.flock.reverse();

  const expected = positions(advance(forward, 10));
  const actual = positions(advance(reversed, 10)).reverse();
  for (const [i, { x, y }] of expected.entries()) {
    assert.ok(Math.hypot(actual[i].x - x, actual[i].y - y) < 1e-6);
  }
});

test("the quadtree always holds every boid in the cell where it is drawn", () => {
  const simulation = createSimulation();
  const assertIndexed = () => {
    const stored = simulation.quadtree.leaves.flatMap(({ items }) => items);
    assert.deepEqual(new Set(stored), new Set(simulation.flock));
    for (const { bounds, items } of simulation.quadtree.leaves) {
      for (const { position } of items) {
        assert.ok(position.x >= bounds.x && position.x <= bounds.x + bounds.width);
        assert.ok(position.y >= bounds.y && position.y <= bounds.y + bounds.height);
      }
    }
  };

  assertIndexed();
  advance(simulation, 150);
  assertIndexed();
  simulation.resize({ width: 300, height: 200 });
  assertIndexed();
  simulation.addAgent({ x: 10, y: 10 });
  assertIndexed();
});

test("a paused simulation stands still", () => {
  const simulation = createSimulation();
  const before = structuredClone(positions(simulation));
  simulation.isPaused = true;
  assert.deepEqual(positions(advance(simulation, 10)), before);
});

test("obstacles push with strength over distance and goals pull with a softened force", () => {
  const forceOf = (type, x) => {
    const agent = Agent.launch({ x, y: 100 }, 0, 9);
    new ForceField(type, { x: 100, y: 100 }, 50).applyTo(agent);
    return agent.acceleration;
  };
  assert.deepEqual(forceOf("obstacle", 200), { x: 0.5, y: 0 });
  assert.deepEqual(forceOf("obstacle", 301), { x: 0, y: 0 });
  assert.ok(Math.abs(forceOf("goal", 200).x + 0.1) < 1e-12);
  assert.ok(Math.abs(forceOf("goal", 1100).x + 0.05) < 1e-12);
});

test("a field can be found by its marker and removed on its own", () => {
  const simulation = createSimulation({ boids: 0 });
  simulation.addField("obstacle", { x: 100, y: 100 }, 50);
  simulation.addField("goal", { x: 300, y: 100 }, 50);
  const obstacle = simulation.fieldAt({ x: 105, y: 100 });
  assert.equal(obstacle.type, "obstacle");
  assert.equal(simulation.fieldAt({ x: 200, y: 100 }), undefined);

  simulation.removeField(obstacle);
  assert.deepEqual(
    simulation.fields.map(({ type }) => type),
    ["goal"],
  );
});

test("polarization is 1 for a shared heading and 0 for opposite ones", () => {
  const flying = (...headings) =>
    headings.map((heading) => Agent.launch({ x: 0, y: 0 }, heading, 4));
  assert.ok(Math.abs(polarization(flying(1, 1, 1)) - 1) < 1e-12);
  assert.ok(polarization(flying(0, Math.PI)) < 1e-12);
  assert.equal(polarization([]), 0);
});
