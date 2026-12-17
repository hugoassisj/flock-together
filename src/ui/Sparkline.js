const WINDOW_MS = 30_000;
const SMOOTHING = 0.2;

export class Sparkline {
  #line;
  #max;
  #samples = [];

  constructor(line, { max = 0 } = {}) {
    this.#line = line;
    this.#max = max;
  }

  add(value, time) {
    const previous = this.#samples.at(-1)?.value ?? value;
    const smoothed = previous + SMOOTHING * (value - previous);
    this.#samples.push({ value: smoothed, time });
    if (time - this.#samples[0].time > WINDOW_MS) this.#samples.shift();
  }

  draw(now) {
    const top = this.#max || Math.max(1, ...this.#samples.map(({ value }) => value));
    const points = this.#samples.map(
      ({ value, time }) => `${1 - (now - time) / WINDOW_MS},${0.95 - (0.9 * value) / top}`,
    );
    this.#line.setAttribute("points", points.join(" "));
  }
}
