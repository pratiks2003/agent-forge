/**
 * Returns the leftmost index at which `value` could be inserted into the
 * already-sorted `arr` and keep it sorted (ties go to the LEFT).
 *
 * @param arr   A sorted array of numbers in ascending order.
 * @param value The value to locate.
 * @returns     Insertion index in [0, arr.length].
 * @example
 * bisectLeft([1, 2, 2, 3], 2); // 1
 * bisectLeft([1, 2, 3], 0);    // 0
 * bisectLeft([1, 2, 3], 9);    // 3
 * @complexity O(log n)
 */
export function bisectLeft(arr: readonly number[], value: number): number {
  if (!Array.isArray(arr)) {
    throw new TypeError(
      "bisectLeft: first argument must be an array, received " + typeof arr,
    );
  }
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(
      "bisectLeft: second argument must be a finite number, received " +
        String(value),
    );
  }

  let lo = 0;
  let hi = arr.length;

  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if ((arr[mid] as number) < value) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }

  return lo;
}

/**
 * Returns the rightmost index at which `value` could be inserted into the
 * already-sorted `arr` and keep it sorted (ties go to the RIGHT).
 *
 * @param arr   A sorted array of numbers in ascending order.
 * @param value The value to locate.
 * @returns     Insertion index in [0, arr.length].
 * @example
 * bisectRight([1, 2, 2, 3], 2); // 3
 * bisectRight([1, 2, 3], 0);    // 0
 * bisectRight([1, 2, 3], 9);    // 3
 * @complexity O(log n)
 */
export function bisectRight(arr: readonly number[], value: number): number {
  if (!Array.isArray(arr)) {
    throw new TypeError(
      "bisectRight: first argument must be an array, received " + typeof arr,
    );
  }
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(
      "bisectRight: second argument must be a finite number, received " +
        String(value),
    );
  }

  let lo = 0;
  let hi = arr.length;

  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if ((arr[mid] as number) <= value) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }

  return lo;
}
