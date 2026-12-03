/**
 * Counts the number of elements in `arr` that map to each key
 * produced by `keySelector`.
 *
 * @example
 * countBy(['apple', 'avocado', 'banana'], s => s[0])
 * // { a: 2, b: 1 }
 *
 * countBy([1, 2, 3, 4, 5], n => (n % 2 === 0 ? 'even' : 'odd'))
 * // { odd: 3, even: 2 }
 *
 * @param arr - The input array (not mutated). Accepts `ReadonlyArray<T>`.
 * @param keySelector - Function that maps each element to a string key.
 * @returns A record mapping each key to its occurrence count.
 * @throws {TypeError} When `arr` is not an array.
 * @throws {TypeError} When `keySelector` is not a function.
 * @complexity O(n) time, O(k) space where n = arr.length and k = number of distinct keys.
 */
export function countBy<T>(
  arr: ReadonlyArray<T>,
  keySelector: (item: T) => string,
): Record<string, number> {
  if (!Array.isArray(arr)) {
    throw new TypeError(
      "countBy: first argument must be an array, received " + typeof arr,
    );
  }
  if (typeof keySelector !== "function") {
    throw new TypeError(
      "countBy: second argument must be a function, received " + typeof keySelector,
    );
  }

  // Use Object.create(null) to avoid prototype pollution for keys like
  // 'constructor', 'toString', '__proto__', etc.
  const result = Object.create(null) as Record<string, number>;

  for (let i = 0; i < arr.length; i++) {
    const key = keySelector(arr[i] as T);
    if (Object.prototype.hasOwnProperty.call(result, key)) {
      result[key] += 1;
    } else {
      result[key] = 1;
    }
  }

  return result;
}
