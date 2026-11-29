/**
 * Returns the median value of a numeric array.
 *
 * The median is computed on a sorted copy of the input — the original array
 * is never mutated. For an odd-length array the middle element is returned;
 * for an even-length array the arithmetic mean of the two middle elements is
 * returned using the numerically stable form `lo + (hi - lo) / 2` to avoid
 * potential overflow with very large integers.
 *
 * @example
 * median([3, 1, 2])       // 2
 * median([4, 1, 3, 2])    // 2.5
 * median([-3, -1, -2])    // -2
 * median([0.1, 0.2, 0.3]) // 0.2
 *
 * @param values - A non-empty readonly array of numbers.
 * @returns The median value as a `number`.
 * @throws {RangeError} If `values` is empty.
 *
 * @complexity O(n log n) due to sorting, O(n) space for the sorted copy.
 */
export function median(values: readonly number[]): number {
  if (values.length === 0) {
    throw new RangeError("median requires a non-empty array");
  }

  const sorted = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  if (sorted.length % 2 !== 0) {
    // Odd length — the middle element is the median.
    return sorted[mid] as number;
  }

  // Even length — arithmetic mean of the two middle elements.
  // Use lo + (hi - lo) / 2 to stay numerically stable for large integers.
  const lo = sorted[mid - 1] as number;
  const hi = sorted[mid] as number;
  return lo + (hi - lo) / 2;
}
