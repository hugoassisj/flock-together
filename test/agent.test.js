import assert from "node:assert/strict";
import { test } from "node:test";
import { AGENT_DEFAULTS } from "../src/config/SimulationConfig.js";
import { Agent } from "../src/entities/Agent.js";
import { magnitude, scale } from "../src/utils/VectorUtils.js";

const EAST = 0;
const SOUTH = Math.PI / 2;
const WORLD = { width: 400, height: 200 };
const NO_RULES = { ALIGNMENT_WEIGHT: 0, COHESION_WEIGHT: 0, SEPARATION_WEIGHT: 0 };

const launch = (x, y, heading, speed) => Agent.launch({ x, y }, heading, speed);

function accelerationFrom(agent, neighbors, overrides) {
  const everyone = { query: () => [agent, ...neighbors] };
  agent.flock(everyone, { ...AGENT_DEFAULTS, ...NO_RULES, ...overrides });
  return agent.acceleration;
}

function assertVector(actual, expected) {
  assert.ok(
    Math.hypot(actual.x - expected.x, actual.y - expected.y) < 1e-9,
    `${JSON.stringify(actual)} should be ${JSON.stringify(expected)}`,
  );
}

test("alignment steers from the current velocity towards the neighbors' heading", () => {
  const agent = launch(100, 100, EAST, 9);
  const acceleration = accelerationFrom(agent, [launch(150, 100, SOUTH, 9)], {
    ALIGNMENT_WEIGHT: 1,
  });
  const component = 0.15 / Math.SQRT2;
  assertVector(acceleration, { x: -component, y: component });
});

test("cohesion steers towards the neighbors and separation away from them", () => {
  const neighbor = launch(130, 100, EAST, 9);
  const cohesion = accelerationFrom(launch(100, 100, EAST, 3), [neighbor], {
    COHESION_WEIGHT: 1,
  });
  const separation = accelerationFrom(launch(100, 100, EAST, 3), [neighbor], {
    SEPARATION_WEIGHT: 2,
  });
  assertVector(cohesion, { x: 0.15, y: 0 });
  assertVector(separation, { x: -0.3, y: 0 });
});

test("a nearer neighbor repels more than a farther one", () => {
  const agent = launch(100, 100, EAST, 3);
  const neighbors = [launch(110, 110, EAST, 3), launch(120, 80, EAST, 3)];
  assert.ok(accelerationFrom(agent, neighbors, { SEPARATION_WEIGHT: 1 }).y < 0);
});

test("a rule ignores neighbors beyond its own radius", () => {
  const acceleration = accelerationFrom(launch(100, 100, EAST, 9), [launch(160, 100, SOUTH, 9)], {
    SEPARATION_WEIGHT: 1,
  });
  assertVector(acceleration, { x: 0, y: 0 });
});

test("a boid sees behind itself only with a full field of view", () => {
  const agent = launch(100, 100, EAST, 9);
  const behind = launch(60, 100, EAST, 9);
  const everyone = { query: () => [agent, behind] };
  const visibleWith = (FIELD_OF_VIEW) =>
    agent
      .visibleNeighbors(everyone, { ...AGENT_DEFAULTS, FIELD_OF_VIEW })
      .map((neighbor) => neighbor.agent);
  assert.deepEqual(visibleWith(180), []);
  assert.deepEqual(visibleWith(360), [behind]);
});

test("speed stays between the minimum and the maximum", () => {
  const fast = launch(100, 100, EAST, 9);
  fast.applyForce({ x: 50, y: 0 });
  fast.move(AGENT_DEFAULTS, WORLD);
  assert.equal(magnitude(fast.velocity), AGENT_DEFAULTS.MAX_VELOCITY);

  const stopped = launch(100, 100, SOUTH, 3);
  stopped.applyForce(scale(stopped.velocity, -1));
  stopped.move(AGENT_DEFAULTS, WORLD);
  assertVector(stopped.velocity, { x: 0, y: AGENT_DEFAULTS.MIN_VELOCITY });
});

test("a boid that leaves past the margin returns on the opposite side", () => {
  const agent = launch(428, 100, EAST, 9);
  agent.move(AGENT_DEFAULTS, WORLD);
  assertVector(agent.position, { x: -23, y: 100 });
});
