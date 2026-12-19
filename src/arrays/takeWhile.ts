/**
 * Returns a new array containing the leading elements of `arr` for which
 * `predicate` returns `true`, stopping at the first element that fails.
 *
 * @param arr - The source array (never mutated).
 * @param predicate - Called with `(element, index, array)`; iteration halts on the first `false`.
 * @returns A (possibly empty) prefix of `arr`.
 * @example
 * takeWhile([1, 2, 3, 4, 1], n => n < 4); // [1, 2, 3]
 * takeWhile([], n => n > 0);               // []
 * @complexity O(n)
 */
export function takeWhile<T>(
  arr: readonly T[],
  predicate: (el: T, index: number, arr: readonly T[]) => boolean,
): T[] {
  if (!Array.isArray(arr)) {
    throw new TypeError(
      "takeWhile: first argument must be an array, received " + typeof arr,
    );
  }
  if (typeof predicate !== "function") {
    throw new TypeError(
      "takeWhile: second argument must be a function, received " + typeof predicate,
    );
  }

  const result: T[] = [];
  const len = arr.length;

  for (let i = 0; i < len; i++) {
    const el = arr[i] as T;
    if (!predicate(el, i, arr)) {
      break;
    }
    result.push(el);
  }

  return result;
}

/**
 * Returns a new array with the leading elements removed for which
 * `predicate` returns `true`, keeping everything from the first failure onward.
 *
 * @param arr - The source array (never mutated).
 * @param predicate - Called with `(element, index, array)`; iteration halts on the first `false`.
 * @returns A (possibly empty) suffix of `arr`.
 * @example
 * dropWhile([1, 2, 3, 4, 1], n => n < 4); // [4, 1]
 * dropWhile([], n => n > 0);               // []
 * @complexity O(n)
 */
export function dropWhile<T>(
  arr: readonly T[],
  predicate: (el: T, index: number, arr: readonly T[]) => boolean,
): T[] {
  if (!Array.isArray(arr)) {
    throw new TypeError(
      "dropWhile: first argument must be an array, received " + typeof arr,
    );
  }
  if (typeof predicate !== "function") {
    throw new TypeError(
      "dropWhile: second argument must be a function, received " + typeof predicate,
    );
  }

  const len = arr.length;
  let dropUntil = len;

  for (let i = 0; i < len; i++) {
    if (!predicate(arr[i] as T, i, arr)) {
      dropUntil = i;
      break;
    }
  }

  return arr.slice(dropUntil) as T[];
}
