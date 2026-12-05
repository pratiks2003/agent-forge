import { lerp } from "./lerp";

/**
 * Linearly interpolates between `a` and `b` by factor `t`,
 * then clamps the result to the closed interval [min(a,b), max(a,b)].
 *
 * Unlike the unbounded `lerp`, this function guarantees the output never
 * escapes the interval defined by `a` and `b`, making it safe to use with
 * spring physics, easing functions, or any source that may produce `t`
 * values outside `[0, 1]`.
 *
 * @param a - Start value.
 * @param b - End value.
 * @param t - Interpolation factor (any real number; values outside [0,1] are clamped).
 * @returns The interpolated value, guaranteed to lie within [min(a,b), max(a,b)].
 * @throws {TypeError} If any argument is not a finite number.
 *
 * @example
 * clampedLerp(0, 10, 0.5);  // 5
 * clampedLerp(0, 10, 1.5);  // 10  (overshoot clamped)
 * clampedLerp(0, 10, -0.2); // 0   (undershoot clamped)
 * clampedLerp(10, 0, 0.3);  // 7   (descending range)
 *
 * @complexity O(1)
 */
export function clampedLerp(a: number, b: number, t: number): number {
  if (typeof a !== "number" || !Number.isFinite(a)) {
    throw new TypeError(
      `clampedLerp: argument \`a\` must be a finite number, received ${a}`
    );
  }
  if (typeof b !== "number" || !Number.isFinite(b)) {
    throw new TypeError(
      `clampedLerp: argument \`b\` must be a finite number, received ${b}`
    );
  }
  if (typeof t !== "number" || !Number.isFinite(t)) {
    throw new TypeError(
      `clampedLerp: argument \`t\` must be a finite number, received ${t}`
    );
  }

  const interpolated = lerp(a, b, t);
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return Math.min(Math.max(interpolated, lo), hi);
}
