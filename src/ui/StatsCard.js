import { polarization } from "../utils/metrics.js";

const REFRESH_MS = 250;
const SAMPLES = 120;

export class StatsCard {
  #count;
  #fps;
  #sync;
  #chart;
  #history = [];
  #lastRefresh = 0;

  constructor(element) {
    this.#count = element.querySelector("[data-stat=count]");
    this.#fps = element.querySelector("[data-stat=fps]");
    this.#sync = element.querySelector("[data-stat=sync]");
    this.#chart = element.querySelector("polyline");
  }

  render({ flock, isPaused }, fps) {
    const now = performance.now();
    if (now - this.#lastRefresh < REFRESH_MS) return;
    this.#lastRefresh = now;

    const sync = polarization(flock);
    this.#count.textContent = flock.length;
    this.#fps.textContent = Math.round(fps);
    this.#sync.textContent = `${Math.round(100 * sync)}%`;
    if (!isPaused) this.#plot(sync);
  }

  #plot(sync) {
    this.#history = [...this.#history, sync].slice(-SAMPLES);
    const points = this.#history.map((value, i) => `${i / (SAMPLES - 1)},${1 - value}`);
    this.#chart.setAttribute("points", points.join(" "));
  }
}
