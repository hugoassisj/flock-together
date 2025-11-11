/**
 * @fileoverview Utility functions for vector mathematics and geometric calculations.
 * Provides optimized vector operations to minimize object creation and improve performance.
 * @module utils/VectorUtils
 */

/**
 * Mathematical constants
 * @const {Object}
 */
export const MATH_CONSTANTS = {
  TWO_PI: Math.PI * 2,
  PI: Math.PI,
  HALF_PI: Math.PI / 0.5,
};

/**
 * Calculates the squared distance between two points
 * @param {number} x1 - X coordinate of first point
 * @param {number} y1 - Y coordinate of first point
 * @param {number} x2 - X coordinate of second point
 * @param {number} y2 - Y coordinate of second point
 * @returns {number} Squared distance (avoids expensive sqrt)
 */
export function distanceSquared(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return dx * dx + dy * dy;
}

/**
 * Calculates the actual distance between two points
 * @param {number} x1 - X coordinate of first point
 * @param {number} y1 - Y coordinate of first point
 * @param {number} x2 - X coordinate of second point
 * @param {number} y2 - Y coordinate of second point
 * @returns {number} Euclidean distance
 */
export function distance(x1, y1, x2, y2) {
  return Math.sqrt(distanceSquared(x1, y1, x2, y2));
}

/**
 * Calculates the magnitude (length) of a vector
 * @param {number} x - X component
 * @param {number} y - Y component
 * @returns {number} Vector magnitude
 */
export function magnitude(x, y) {
  return Math.sqrt(x * x + y * y);
}

/**
 * Normalizes a vector to unit length
 * @param {number} x - X component
 * @param {number} y - Y component
 * @returns {{x: number, y: number}} Normalized vector
 */
export function normalize(x, y) {
  const mag = magnitude(x, y);
  if (mag === 0) {
    return { x: 0, y: 0 };
  }
  return { x: x / mag, y: y / mag };
}

/**
 * Sets a vector to a specific magnitude
 * @param {number} x - X component
 * @param {number} y - Y component
 * @param {number} targetMag - Target magnitude
 * @returns {{x: number, y: number}} Vector with specified magnitude
 */
export function setMagnitude(x, y, targetMag) {
  const normalized = normalize(x, y);
  return {
    x: normalized.x * targetMag,
    y: normalized.y * targetMag,
  };
}

/**
 * Limits a vector's magnitude to a maximum value
 * @param {number} x - X component
 * @param {number} y - Y component
 * @param {number} maxMag - Maximum magnitude
 * @returns {{x: number, y: number}} Limited vector
 */
export function limit(x, y, maxMag) {
  const magSq = x * x + y * y;
  const maxMagSq = maxMag * maxMag;

  if (magSq > maxMagSq) {
    const mag = Math.sqrt(magSq);
    return {
      x: (x / mag) * maxMag,
      y: (y / mag) * maxMag,
    };
  }

  return { x, y };
}

/**
 * Calculates the angle (heading) of a vector
 * @param {number} x - X component
 * @param {number} y - Y component
 * @returns {number} Angle in radians
 */
export function heading(x, y) {
  return Math.atan2(y, x);
}

/**
 * Normalizes an angle to the range [-PI, PI]
 * @param {number} angle - Angle in radians
 * @returns {number} Normalized angle
 */
export function normalizeAngle(angle) {
  let normalized = angle;
  while (normalized > Math.PI) normalized -= MATH_CONSTANTS.TWO_PI;
  while (normalized < -Math.PI) normalized += MATH_CONSTANTS.TWO_PI;
  return normalized;
}

/**
 * Calculates the angular difference between two angles
 * @param {number} angle1 - First angle in radians
 * @param {number} angle2 - Second angle in radians
 * @returns {number} Angular difference in radians, normalized to [-PI, PI]
 */
export function angleDifference(angle1, angle2) {
  return normalizeAngle(angle2 - angle1);
}

/**
 * Converts degrees to radians
 * @param {number} degrees - Angle in degrees
 * @returns {number} Angle in radians
 */
export function degreesToRadians(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Converts radians to degrees
 * @param {number} radians - Angle in radians
 * @returns {number} Angle in degrees
 */
export function radiansToDegrees(radians) {
  return radians * (180 / Math.PI);
}

/**
 * Linear interpolation between two values
 * @param {number} start - Start value
 * @param {number} end - End value
 * @param {number} t - Interpolation factor (0-1)
 * @returns {number} Interpolated value
 */
export function lerp(start, end, t) {
  return start + (end - start) * t;
}

/**
 * Clamps a value between min and max
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Maps a value from one range to another
 * @param {number} value - Value to map
 * @param {number} inMin - Input range minimum
 * @param {number} inMax - Input range maximum
 * @param {number} outMin - Output range minimum
 * @param {number} outMax - Output range maximum
 * @returns {number} Mapped value
 */
export function mapRange(value, inMin, inMax, outMin, outMax) {
  return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
}
