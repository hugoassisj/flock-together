import { add, magnitude, setMagnitude } from "./VectorUtils.js";

export function polarization(flock) {
  if (flock.length === 0) return 0;
  const headings = flock.map(({ velocity }) => setMagnitude(velocity, 1));
  return magnitude(headings.reduce(add)) / flock.length;
}
