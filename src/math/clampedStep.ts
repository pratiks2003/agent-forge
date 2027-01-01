/**
 * Snaps `value` to the nearest multiple of `step` that lies within [min, max].
 *
 * The algorithm offsets the value by `min`, quantises it to the nearest
 * multiple of `step` via `Math.round`, re-adds `min`, then clamps to
 * `[min, max]`.  Floating-point drift (e.g. `0.1 + 0.2 !== 0.3`) is
 * mitigated by rounding the result to the same number of decimal places as
 * `step` before the final clamp.
 *
 * @param value - The raw input value.
 * @param min   - Lower bound of the allowed range (inclusive).
 * @param max   - Upper bound of the allowed range (inclusive).
 * @param step  - Positive quantisation interval.
 * @returns The snapped, clamped value.
 * @throws {RangeError} if `step` is not a finite positive number.
 * @throws {RangeError} if `min` is greater than `max`.
 * @example
 * clampedStep(37, 0, 100, 25); // 25
 * clampedStep(63, 0, 100, 25); // 75
 * clampedStep(-5, 0, 100, 10); // 0
 * clampedStep(105, 0, 100, 10); // 100
 * @complexity O(1)
 */
export function clampedStep(
  value: number,
  min: number,
  max: number,
  step: number,
): number {
  if (!Number.isFinite(step) || step <= 0) {
    throw new RangeError(
      `clampedStep: step must be a finite positive number, received ${step}`,
    );
  }
  if (min > max) {
    throw new RangeError(
      `clampedStep: min must be <= max, received min=${min}, max=${max}`,
    );
  }

  // Degenerate range: only one valid value.
  if (min === max) {
    return min;
  }

  // Snap to the nearest multiple of step relative to min.
  const snapped = Math.round((value - min) / step) * step + min;

  // Mitigate IEEE-754 drift by rounding to the decimal precision of step.
  const decimals = decimalPlaces(step);
  const rounded =
    decimals === 0 ? snapped : parseFloat(snapped.toFixed(decimals));

  // Clamp to [min, max].
  return Math.min(Math.max(rounded, min), max);
}

/**
 * Returns the number of decimal places in a finite number's string
 * representation, capped at 20 to stay within `toFixed` limits.
 *
 * @param n - A finite number.
 * @returns The count of decimal places (0 for integers).
 * @complexity O(1)
 */
function decimalPlaces(n: number): number {
  const str = n.toFixed(20).replace(/\.?0+$/, "");
  const dot = str.indexOf(".");
  return dot === -1 ? 0 : str.length - dot - 1;
}
