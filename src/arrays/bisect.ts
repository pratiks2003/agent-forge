/**
 * Returns the leftmost index at which `value` could be inserted into the
 * already-sorted `arr` and keep it sorted (ties go to the LEFT — bisect-left).
 *
 * All duplicate entries that equal `value` will appear to the **right** of
 * the returned index.
 *
 * @param arr   A sorted array of numbers in ascending order (never mutated).
 * @param value The value to locate. Must be a finite number.
 * @returns     Insertion index in [0, arr.length]. O(log n).
 * @throws {TypeError} If `arr` is not an array.
 * @throws {TypeError} If `value` is not a finite number.
 * @example
 * bisectLeft([1, 2, 2, 3, 5], 2); // 1
 * bisectLeft([1, 2, 2, 3, 5], 4); // 4
 * bisectLeft([], 99);              // 0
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
 * already-sorted `arr` and keep it sorted (ties go to the RIGHT — bisect-right).
 *
 * All duplicate entries that equal `value` will appear to the **left** of
 * the returned index.
 *
 * @param arr   A sorted array of numbers in ascending order (never mutated).
 * @param value The value to locate. Must be a finite number.
 * @returns     Insertion index in [0, arr.length]. O(log n).
 * @throws {TypeError} If `arr` is not an array.
 * @throws {TypeError} If `value` is not a finite number.
 * @example
 * bisectRight([1, 2, 2, 3, 5], 2); // 3
 * bisectRight([1, 2, 2, 3, 5], 6); // 5
 * bisectRight([], 99);              // 0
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
