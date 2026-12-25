/**
 * Computes the normalized position of `value` within the range [a, b].
 * Returns 0 when value === a, 1 when value === b, and values outside
 * [0, 1] when value is outside the range (unclamped).
 *
 * @param a - Start of the range.
 * @param b - End of the range.
 * @param value - The value to invert.
 * @returns The parameter t such that lerp(a, b, t) === value.
 * @throws {RangeError} If a === b (degenerate range).
 * @example
 * inverseLerp(0, 10, 5);  // 0.5
 * inverseLerp(0, 10, 0);  // 0
 * inverseLerp(0, 10, 10); // 1
 * inverseLerp(0, 10, 15); // 1.5 (extrapolation, unclamped)
 * @complexity O(1)
 */
export function inverseLerp(a: number, b: number, value: number): number {
  if (a === b) {
    throw new RangeError(
      "inverseLerp: a and b must be distinct"
    );
  }

  return (value - a) / (b - a);
}
