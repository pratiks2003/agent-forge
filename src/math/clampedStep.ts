/**
 * Snaps `value` to the nearest multiple of `step` that lies within [min, max].
 *
 * The algorithm offsets `value` by `min`, divides by `step`, rounds to the
 * nearest integer, then scales back and re-adds `min`. The result is then
 * clamped to `[min, max]` to guard against floating-point overshoot.
 *
 * To suppress IEEE-754 drift (e.g. `0.1 + 0.2 = 0.30000000000000004`) the
 * output is rounded to the same number of decimal places as `step`.
 *
 * @param value - The raw input value.
 * @param min   - Lower bound of the allowed range (inclusive).
 * @param max   - Upper bound of the allowed range (inclusive).
 * @param step  - Positive quantisation interval.
 * @returns The snapped, clamped value.
 * @throws {RangeError} if `step` is not a finite positive number.
 * @throws {RangeError} if `min` is greater than `max`.
 * @example
 * clampedStep(37, 0, 100, 25);   // 25
 * clampedStep(63, 0, 100, 25);   // 75
 * clampedStep(-5, 0, 100, 10);   // 0
 * clampedStep(105, 0, 100, 10);  // 100
 * clampedStep(1.3, 0, 2, 0.5);   // 1.5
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
      `clampedStep: min must be <= max, received min=${min} max=${max}`,
    );
  }

  // Degenerate range: only one valid value.
  if (min === max) {
    return min;
  }

  // Snap to nearest multiple of step relative to min.
  const snapped = Math.round((value - min) / step) * step + min;

  // Clamp to [min, max] to handle boundary overshoot.
  const clamped = Math.min(Math.max(snapped, min), max);

  // Determine decimal precision of step to suppress floating-point drift.
  const stepStr = step.toString();
  const dotIndex = stepStr.indexOf(".");
  const decimals = dotIndex === -1 ? 0 : stepStr.length - dotIndex - 1;

  return decimals > 0 ? parseFloat(clamped.toFixed(decimals)) : clamped;
}
