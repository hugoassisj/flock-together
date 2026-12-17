import { polarization } from "../utils/metrics.js";
import { Sparkline } from "./Sparkline.js";

const SAMPLE_MS = 100;
const SAMPLES_PER_TEXT_UPDATE = 4;

export class StatsCard {
  #element;
  #flocksLine;
  #syncLine;
  #flightTime = 0;
  #lastFrame = performance.now();
  #sinceSample = SAMPLE_MS;
  #sampleCount = 0;

  constructor(element) {
    this.#element = element;
    this.#flocksLine = new Sparkline(element.querySelector("polyline.flocks"));
    this.#syncLine = new Sparkline(element.querySelector("polyline.sync"), { max: 1 });
  }

  render(simulation, readings) {
    const now = performance.now();
    const elapsed = now - this.#lastFrame;
    this.#lastFrame = now;
    this.#sinceSample += elapsed;
    if (!simulation.isPaused) this.#flightTime += elapsed;

    if (this.#sinceSample >= SAMPLE_MS) {
      this.#sinceSample = 0;
      this.#sample(simulation, readings);
    }
    this.#flocksLine.draw(this.#flightTime);
    this.#syncLine.draw(this.#flightTime);
  }

  #sample({ agents, isPaused }, { flockCount, fps }) {
    const sync = polarization(agents);

    if (!isPaused) {
      this.#flocksLine.add(flockCount, this.#flightTime);
      this.#syncLine.add(sync, this.#flightTime);
    }
    if (this.#sampleCount++ % SAMPLES_PER_TEXT_UPDATE > 0) return;
    this.#show("count", agents.length);
    this.#show("flocks", flockCount);
    this.#show("sync", `${Math.round(100 * sync)}%`);
    this.#show("fps", Math.round(fps));
  }

  #show(stat, value) {
    this.#element.querySelector(`[data-stat=${stat}]`).textContent = value;
  }
}
