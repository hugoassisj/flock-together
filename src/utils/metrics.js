import { FLOCK } from "../config/SimulationConfig.js";
import { add, magnitude, setMagnitude } from "./VectorUtils.js";

export function polarization(agents) {
  if (agents.length === 0) return 0;
  const headings = agents.map(({ velocity }) => setMagnitude(velocity, 1));
  return magnitude(headings.reduce(add)) / agents.length;
}

export const flockmatesOf = (agent, quadtree) => quadtree.query(agent.position, FLOCK.MAX_GAP);

export function findFlocks({ agents, quadtree }) {
  const unvisited = new Set(agents);
  const flocks = [];

  for (const first of agents) {
    if (!unvisited.delete(first)) continue;
    const members = [first];
    for (const member of members) {
      const flockmates = flockmatesOf(member, quadtree);
      members.push(...flockmates.filter((agent) => unvisited.delete(agent)));
    }
    if (members.length >= FLOCK.MIN_SIZE) flocks.push(members);
  }
  return flocks;
}
