const SHARE_PER_FRAME = 0.04;

export class ColorFader {
  #shown = new WeakMap();

  step(agent, target) {
    const current = this.#shown.get(agent) ?? target;
    const next = current.map((channel, i) => channel + SHARE_PER_FRAME * (target[i] - channel));
    this.#shown.set(agent, next);
    return next;
  }
}
