import assert from "node:assert/strict";
import { test } from "node:test";
import { ColorFader } from "../src/rendering/ColorFader.js";
import { FlockColors } from "../src/rendering/FlockColors.js";

const agents = (count) => Array.from({ length: count }, () => ({}));

function inARow(flocks) {
  const row = flocks.flat();
  return (agent) => {
    const i = row.indexOf(agent);
    return row.slice(Math.max(0, i - 1), i + 2);
  };
}

function survey(colors, flocks, times = 1) {
  for (let i = 0; i < times; i++) colors.assign(flocks, inARow(flocks));
}

function slotsOf(colors, members) {
  return [...new Set(members.map((agent) => colors.slotOf(agent)))];
}

test("flocks get different colors while there are enough colors", () => {
  const colors = new FlockColors(3);
  const flocks = [agents(5), agents(6), agents(7)];
  survey(colors, flocks);
  assert.equal(new Set(flocks.flatMap((flock) => slotsOf(colors, flock))).size, 3);
});

test("a flock keeps its color when a larger one appears", () => {
  const colors = new FlockColors(4);
  const flock = agents(5);
  survey(colors, [flock]);
  const before = slotsOf(colors, flock);
  survey(colors, [agents(9), flock], 50);
  assert.deepEqual(slotsOf(colors, flock), before);
});

test("when flocks merge, the larger one's color spreads from neighbor to neighbor", () => {
  const colors = new FlockColors(4);
  const [larger, smaller] = [agents(8), agents(5)];
  survey(colors, [larger, smaller]);
  const [color] = slotsOf(colors, larger);
  const merged = [[...larger, ...smaller]];
  const converted = () => smaller.filter((agent) => colors.slotOf(agent) === color).length;

  survey(colors, merged);
  assert.equal(converted(), 1);
  survey(colors, merged);
  assert.equal(converted(), 2);
  survey(colors, merged, 3);
  assert.equal(converted(), 5);
});

test("a part that splits off gets a new color only after staying apart", () => {
  const colors = new FlockColors(4);
  const [larger, smaller] = [agents(8), agents(5)];
  survey(colors, [[...larger, ...smaller]]);
  const before = slotsOf(colors, larger);

  survey(colors, [larger, smaller], 7);
  assert.deepEqual(slotsOf(colors, smaller), before);
  survey(colors, [larger, smaller]);
  assert.notDeepEqual(slotsOf(colors, smaller), before);
  assert.deepEqual(slotsOf(colors, larger), before);
});

test("flocks that keep touching and parting do not change color", () => {
  const colors = new FlockColors(4);
  const [larger, smaller] = [agents(8), agents(5)];
  const everyone = [...larger, ...smaller];
  survey(colors, [everyone]);
  const before = slotsOf(colors, everyone);
  for (let i = 0; i < 50; i++) {
    survey(colors, [larger, smaller]);
    survey(colors, [everyone]);
    assert.deepEqual(slotsOf(colors, everyone), before);
  }
});

test("a new flock takes the color that the fewest boids have", () => {
  const colors = new FlockColors(2);
  const [large, small, newcomers] = [agents(9), agents(5), agents(6)];
  survey(colors, [large, small]);
  survey(colors, [large, small, newcomers]);
  assert.deepEqual(slotsOf(colors, newcomers), slotsOf(colors, small));
});

test("a boid that never joined a flock has no flock color", () => {
  assert.equal(new FlockColors(4).slotOf({}), undefined);
});

test("a boid's color moves towards its target in small steps", () => {
  const fader = new ColorFader();
  const agent = {};
  assert.deepEqual(fader.step(agent, [0, 100, 50]), [0, 100, 50]);
  const [red, green, blue] = fader.step(agent, [100, 0, 50]);
  assert.ok(red > 0 && red < 10 && green > 90 && green < 100 && blue === 50);
  for (let i = 0; i < 300; i++) fader.step(agent, [100, 0, 50]);
  assert.ok(Math.abs(fader.step(agent, [100, 0, 50])[0] - 100) < 0.1);
});
