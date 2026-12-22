/**
 * Returns the minimum and maximum values of a numeric array in a single O(n) pass.
 *
 * Unlike calling `Math.min(...values)` and `Math.max(...values)` separately, this
 * function:
 * - Traverses the array only once (O(n) time, O(1) extra space).
 * - Avoids the `RangeError` caused by spreading very large arrays as function
 *   arguments (V8 stack-argument limit).
 * - Propagates `NaN`: if any element is `NaN`, both tuple members are `NaN`.
 *
 * @param values - A non-empty readonly array of numbers.
 * @returns A tuple `[min, max]` where the first element is the minimum and the
 *   second is the maximum value found in `values`.
 * @throws {TypeError}  If `values` is not an array.
 * @throws {RangeError} If `values` is empty.
 *
 * @example
 * minMax([3, 1, 4, 1, 5, 9, 2, 6]); // [1, 9]
 * minMax([-7, 0, 7]);                // [-7, 7]
 * minMax([42]);                      // [42, 42]
 * minMax([-Infinity, 0, Infinity]);  // [-Infinity, Infinity]
 * minMax([NaN, 1, 2]);               // [NaN, NaN]
 *
 * @complexity O(n) time, O(1) extra space where n = values.length
 */
export function minMax(values: readonly number[]): [number, number] {
  if (!Array.isArray(values)) {
    throw new TypeError(
      "minMax: first argument must be an array, received " + typeof values,
    );
  }

  if (values.length === 0) {
    throw new RangeError(
      "minMax: array must contain at least one element",
    );
  }

  let min = values[0] as number;
  let max = values[0] as number;

  for (let i = 1; i < values.length; i++) {
    const v = values[i] as number;
    // NaN comparisons always return false, so once NaN is encountered
    // neither branch updates min/max — but we detect it explicitly to
    // propagate NaN to both outputs as specified.
    if (Number.isNaN(v)) {
      return [NaN, NaN];
    }
    if (v < min) min = v;
    if (v > max) max = v;
  }

  // Also handle the case where the first element itself is NaN.
  if (Number.isNaN(min)) {
    return [NaN, NaN];
  }

  return [min, max];
}
