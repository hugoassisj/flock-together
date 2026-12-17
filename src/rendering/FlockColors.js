const SURVEYS_APART_BEFORE_NEW_COLOR = 8;

export class FlockColors {
  #slotCount;
  #identities = new WeakMap();
  #surveysApart = new WeakMap();

  constructor(slotCount) {
    this.#slotCount = slotCount;
  }

  slotOf(agent) {
    return this.#identities.get(agent)?.slot;
  }

  assign(flocks, neighborsOf) {
    const everyone = flocks.flat();
    const claimed = new Set();

    for (const members of flocks.toSorted((a, b) => b.length - a.length)) {
      const shared = this.#sharedIdentity(members);
      const hasLeft = this.#hasLeft(members, claimed.has(shared));

      if (shared && !hasLeft) {
        claimed.add(shared);
        this.#spread(shared, members, neighborsOf);
      } else {
        const identity = { slot: this.#rarestSlot(everyone) };
        claimed.add(identity);
        this.#adopt(identity, members);
      }
    }
  }

  #hasLeft(members, isApart) {
    const change = isApart ? 1 : -1;
    for (const agent of members) {
      const surveys = this.#surveysApart.get(agent) ?? 0;
      this.#surveysApart.set(agent, Math.max(0, surveys + change));
    }
    const isReady = (agent) => this.#surveysApart.get(agent) >= SURVEYS_APART_BEFORE_NEW_COLOR;
    return isApart && members.filter(isReady).length > members.length / 2;
  }

  #spread(identity, members, neighborsOf) {
    const isCarrier = (agent) => this.#identities.get(agent) === identity;
    this.#adopt(
      identity,
      members.filter((agent) => !isCarrier(agent) && neighborsOf(agent).some(isCarrier)),
    );
  }

  #adopt(identity, agents) {
    for (const agent of agents) {
      this.#identities.set(agent, identity);
      this.#surveysApart.set(agent, 0);
    }
  }

  #sharedIdentity(members) {
    const groups = Map.groupBy(members, (agent) => this.#identities.get(agent));
    groups.delete(undefined);
    const [largest] = [...groups].sort(([, a], [, b]) => b.length - a.length);
    return largest?.[0];
  }

  #rarestSlot(agents) {
    const uses = Array(this.#slotCount).fill(0);
    for (const agent of agents) {
      const slot = this.slotOf(agent);
      if (slot !== undefined) uses[slot]++;
    }
    return uses.indexOf(Math.min(...uses));
  }
}
