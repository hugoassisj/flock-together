export const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });

export const subtract = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });

export const scale = ({ x, y }, factor) => ({ x: x * factor, y: y * factor });

export const magnitude = ({ x, y }) => Math.sqrt(x * x + y * y);

export const squaredDistance = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

export const distance = (a, b) => Math.sqrt(squaredDistance(a, b));

export const dot = (a, b) => a.x * b.x + a.y * b.y;

export const fromAngle = (angle, length) => ({
  x: Math.cos(angle) * length,
  y: Math.sin(angle) * length,
});

export const toAngle = ({ x, y }) => Math.atan2(y, x);

export function setMagnitude(vector, length) {
  const current = magnitude(vector);
  return current === 0 ? vector : scale(vector, length / current);
}

export function limit(vector, max) {
  return magnitude(vector) > max ? setMagnitude(vector, max) : vector;
}
