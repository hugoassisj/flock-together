import { cpus } from "node:os";
import { pathToFileURL } from "node:url";
import { SimulationController } from "../src/controllers/SimulationController.js";
import { squaredDistance } from "../src/utils/VectorUtils.js";
import { markdownTable, publish } from "./report.js";
import { seededRandom } from "./seededRandom.js";

const WORLD = { width: 1400, height: 800 };
const FLOCK_SIZES = [500, 1000, 2000, 5000];
const RUNS = 10;
const WARM_UP_STEPS = 100;
const TIMED_STEPS = 50;

class AllPairsSimulation extends SimulationController {
  createIndex() {
    return {
      insert: () => true,
      query: (center, radius) =>
        this.agents.filter(({ position }) => squaredDistance(position, center) <= radius ** 2),
    };
  }
}

function millisecondsPerStep(Simulation, boids, seed) {
  const simulation = new Simulation(WORLD, seededRandom(seed));
  simulation.scatterAgents(boids);
  for (let step = 0; step < WARM_UP_STEPS; step++) simulation.update();

  const start = performance.now();
  for (let step = 0; step < TIMED_STEPS; step++) simulation.update();
  return (performance.now() - start) / TIMED_STEPS;
}

function summarize(Simulation, boids) {
  const times = Array.from({ length: RUNS }, (_, i) =>
    millisecondsPerStep(Simulation, boids, i + 1),
  ).sort((a, b) => a - b);
  return { median: (times[RUNS / 2 - 1] + times[RUNS / 2]) / 2, min: times[0], max: times.at(-1) };
}

export function benchmarkTable({ rows }) {
  const cell = ({ median, min, max }) =>
    `${median.toFixed(2)} (${min.toFixed(2)}–${max.toFixed(2)})`;
  return markdownTable(
    ["Boids", "Quadtree (ms per step)", "All pairs (ms per step)", "Speedup"],
    rows.map(({ boids, quadtree, allPairs }) => [
      boids,
      cell(quadtree),
      cell(allPairs),
      `${(allPairs.median / quadtree.median).toFixed(1)}×`,
    ]),
  );
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = FLOCK_SIZES.map((boids) => ({
    boids,
    quadtree: summarize(SimulationController, boids),
    allPairs: summarize(AllPairsSimulation, boids),
  }));
  const results = { cpu: cpus()[0].model, node: process.version, rows };
  publish("benchmark", results, benchmarkTable(results));
}
