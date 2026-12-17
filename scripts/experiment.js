import { pathToFileURL } from "node:url";
import { BODY_LENGTH } from "../src/config/SimulationConfig.js";
import { SimulationController } from "../src/controllers/SimulationController.js";
import { findFlocks, polarization } from "../src/utils/metrics.js";
import { distance } from "../src/utils/VectorUtils.js";
import { markdownTable, mean, publish } from "./report.js";
import { seededRandom } from "./seededRandom.js";

const WORLD = { width: 1400, height: 800 };
const CENTER = { x: WORLD.width / 2, y: WORLD.height / 2 };
const BOIDS = 850;
const RUNS = 30;
const WARM_UP_STEPS = 2000;
const MEASURED_STEPS = 1000;
const STEPS_BETWEEN_SAMPLES = 20;
const FIELD_STRENGTH = 50;
const NEAR_FIELD = 150;

const BONFERRONI_T_18_INTERVALS_29_DF = 3.269;

const CONDITIONS = {
  "All three rules": () => {},
  "Without alignment": ({ settings }) => {
    settings.ALIGNMENT_WEIGHT = 0;
  },
  "Without cohesion": ({ settings }) => {
    settings.COHESION_WEIGHT = 0;
  },
  "Without separation": ({ settings }) => {
    settings.SEPARATION_WEIGHT = 0;
  },
  "With an obstacle": (simulation) => {
    simulation.addField("obstacle", CENTER, FIELD_STRENGTH);
  },
  "With a goal": (simulation) => {
    simulation.addField("goal", CENTER, FIELD_STRENGTH);
  },
};
const [BASELINE] = Object.keys(CONDITIONS);

const METRICS = {
  flocks: { label: "Flocks", decimals: 1, measure: (simulation) => findFlocks(simulation).length },
  orderWithin: { label: "Order within a flock", decimals: 2, measure: orderWithinFlocks },
  orderOverall: {
    label: "Order overall",
    decimals: 2,
    measure: ({ agents }) => polarization(agents),
  },
  touching: { label: "Boids touching (%)", decimals: 1, measure: shareTouching },
  nearCenter: { label: "Boids near the field (%)", decimals: 1, measure: shareNearCenter },
};
const RULE_METRICS = ["flocks", "orderWithin", "orderOverall", "touching"];
const RULE_CONDITIONS = Object.keys(CONDITIONS).slice(0, 4);
const FIELD_METRICS = ["nearCenter", "flocks", "orderWithin"];
const FIELD_CONDITIONS = [BASELINE, "With an obstacle", "With a goal"];

function orderWithinFlocks(simulation) {
  const flocks = findFlocks(simulation);
  return flocks.length === 0 ? 0 : mean(flocks.map(polarization));
}

function shareTouching({ agents, quadtree }) {
  const touching = agents.filter(
    ({ position }) => quadtree.query(position, BODY_LENGTH).length > 1,
  );
  return (100 * touching.length) / agents.length;
}

function shareNearCenter({ agents }) {
  const near = agents.filter(({ position }) => distance(position, CENTER) <= NEAR_FIELD);
  return (100 * near.length) / agents.length;
}

function run(applyCondition, seed) {
  const simulation = new SimulationController(WORLD, seededRandom(seed));
  simulation.scatterAgents(BOIDS);
  applyCondition(simulation);

  for (let step = 0; step < WARM_UP_STEPS; step++) simulation.update();

  const samples = [];
  for (let step = 1; step <= MEASURED_STEPS; step++) {
    simulation.update();
    if (step % STEPS_BETWEEN_SAMPLES === 0) {
      samples.push(mapValues(METRICS, ({ measure }) => measure(simulation)));
    }
  }
  return mapValues(METRICS, (_, name) => mean(samples.map((sample) => sample[name])));
}

function compare(runs, baselineRuns, metric) {
  const differences = runs.map((result, i) => result[metric] - baselineRuns[i][metric]);
  const difference = mean(differences);
  const variance =
    differences.reduce((sum, d) => sum + (d - difference) ** 2, 0) / (differences.length - 1);
  return {
    mean: mean(runs.map((result) => result[metric])),
    difference,
    margin: BONFERRONI_T_18_INTERVALS_29_DF * Math.sqrt(variance / differences.length),
  };
}

function mapValues(object, transform) {
  return Object.fromEntries(
    Object.entries(object).map(([key, value]) => [key, transform(value, key)]),
  );
}

function table(results, conditions, metrics) {
  const rows = conditions.map((condition) => [
    condition === BASELINE && metrics.includes("nearCenter") ? "No field" : condition,
    ...metrics.map((metric) => cell(results[condition][metric], METRICS[metric], condition)),
  ]);
  return markdownTable(["", ...metrics.map((metric) => METRICS[metric].label)], rows);
}

function cell({ mean, difference, margin }, { decimals }, condition) {
  if (condition === BASELINE) return mean.toFixed(decimals);
  const sign = difference < 0 ? "−" : "+";
  return `${mean.toFixed(decimals)} (${sign}${Math.abs(difference).toFixed(decimals)} ± ${margin.toFixed(decimals)})`;
}

export const rulesTable = (results) => table(results, RULE_CONDITIONS, RULE_METRICS);
export const fieldsTable = (results) => table(results, FIELD_CONDITIONS, FIELD_METRICS);

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const seeds = Array.from({ length: RUNS }, (_, i) => i + 1);
  const runs = mapValues(CONDITIONS, (apply) => seeds.map((seed) => run(apply, seed)));
  const results = mapValues(runs, (conditionRuns) =>
    mapValues(METRICS, (_, metric) => compare(conditionRuns, runs[BASELINE], metric)),
  );
  publish("rules", pick(results, RULE_CONDITIONS, RULE_METRICS), rulesTable(results));
  publish("fields", pick(results, FIELD_CONDITIONS, FIELD_METRICS), fieldsTable(results));
}

function pick(results, conditions, metrics) {
  return Object.fromEntries(
    conditions.map((condition) => [
      condition,
      Object.fromEntries(metrics.map((metric) => [metric, results[condition][metric]])),
    ]),
  );
}
