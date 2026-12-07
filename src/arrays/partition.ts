/**
 * Splits `array` into two groups: the first contains every element for which
 * `predicate` returns `true`; the second contains the rest.
 *
 * @param array - The source array (never mutated). Accepts `readonly T[]`.
 * @param predicate - A function that tests each element, receiving the element,
 *   its index, and the original array — matching the standard `Array.prototype`
 *   callback signature.
 * @returns A tuple `[passing, failing]` where both sub-arrays preserve the
 *   original relative order of their elements.
 *
 * @example
 * partition([1, 2, 3, 4, 5], n => n % 2 === 0); // [[2, 4], [1, 3, 5]]
 * partition(['a', 'bb', 'ccc'], s => s.length > 1); // [['bb', 'ccc'], ['a']]
 *
 * @throws {TypeError} If `array` is not an array.
 * @throws {TypeError} If `predicate` is not a function.
 *
 * @complexity O(n) time, O(n) space
 */
export function partition<T>(
  array: readonly T[],
  predicate: (element: T, index: number, array: readonly T[]) => boolean,
): [T[], T[]] {
  if (!Array.isArray(array)) {
    throw new TypeError(
      "partition: expected an array as the first argument",
    );
  }

  if (typeof predicate !== "function") {
    throw new TypeError(
      "partition: expected a function as the predicate",
    );
  }

  const passing: T[] = [];
  const failing: T[] = [];

  for (let i = 0; i < array.length; i++) {
    const element = array[i] as T;
    if (predicate(element, i, array)) {
      passing.push(element);
    } else {
      failing.push(element);
    }
  }

  return [passing, failing];
}
