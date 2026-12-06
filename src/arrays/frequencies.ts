/**
 * Returns a `Map` recording how many times each element appears in `arr`.
 *
 * Elements are compared using the same identity semantics as `Map` keys:
 * - Primitives are compared by value.
 * - Objects are compared by reference (two distinct objects with equal shape
 *   are counted as separate keys).
 * - `NaN` is treated as a single distinct key (consistent with `Map` behaviour,
 *   which uses the SameValueZero algorithm).
 *
 * @example
 * frequencies(['a', 'b', 'a', 'c', 'b', 'b'])
 * // Map { 'a' => 2, 'b' => 3, 'c' => 1 }
 *
 * @param arr - The input array. Elements are used as `Map` keys, so any value
 *   type that supports strict equality works (strings, numbers, booleans,
 *   objects by reference, etc.).
 * @returns A `Map<T, number>` where every key is a distinct element of `arr`
 *   and the associated value is its occurrence count.
 * @throws {TypeError} If `arr` is not an array.
 * @complexity O(n) time, O(k) space where n = arr.length and k = number of
 *   distinct elements.
 */
export function frequencies<T>(arr: readonly T[]): Map<T, number> {
  if (!Array.isArray(arr)) {
    throw new TypeError(
      "frequencies: first argument must be an array, received " + typeof arr,
    );
  }

  const map = new Map<T, number>();

  for (let i = 0; i < arr.length; i++) {
    const element = arr[i] as T;
    const current = map.get(element);
    map.set(element, current === undefined ? 1 : current + 1);
  }

  return map;
}
