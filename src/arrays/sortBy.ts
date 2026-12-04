/**
 * Sorts an array of items by one or more key-selector functions, each with an optional
 * sort direction. Returns a new array — the original is never mutated.
 *
 * String comparisons use Unicode code-point order (`<` / `>`) rather than
 * `localeCompare` to keep behaviour predictable and dependency-free.
 *
 * Callers are responsible for ensuring selectors return a finite `number` or a
 * `string`. Selectors that return `NaN` produce unspecified comparison results.
 *
 * @param array - The input array to sort. Accepts `readonly T[]`; the original
 *                 is never modified.
 * @param keys  - One or more `{ selector, order? }` descriptors. Selectors are
 *                applied left-to-right; later selectors break ties from earlier
 *                ones. `order` defaults to `'asc'`.
 * @returns A new sorted array.
 * @throws {TypeError} If `array` is not an array.
 * @throws {TypeError} If `keys` is not a non-empty array.
 *
 * @example
 * sortBy([{ n: 3 }, { n: 1 }, { n: 2 }], [{ selector: x => x.n }])
 * // => [{ n: 1 }, { n: 2 }, { n: 3 }]
 *
 * @example
 * sortBy(users, [
 *   { selector: u => u.role, order: 'asc' },
 *   { selector: u => u.name, order: 'desc' },
 * ])
 *
 * @complexity O(n log n) time, O(n) space
 */
export function sortBy<T>(
  array: readonly T[],
  keys: ReadonlyArray<{
    selector: (item: T) => string | number;
    order?: "asc" | "desc";
  }>,
): T[] {
  if (!Array.isArray(array)) {
    throw new TypeError(
      "sortBy: first argument must be an array, received " + typeof array,
    );
  }

  if (!Array.isArray(keys) || keys.length === 0) {
    throw new TypeError(
      "sortBy: second argument must be a non-empty array of key descriptors, received " +
        (Array.isArray(keys) ? "empty array" : typeof keys),
    );
  }

  const copy = array.slice();

  copy.sort((a, b) => {
    for (const { selector, order = "asc" } of keys) {
      const aVal = selector(a);
      const bVal = selector(b);

      let cmp = 0;
      if (aVal < bVal) {
        cmp = -1;
      } else if (aVal > bVal) {
        cmp = 1;
      }

      if (cmp !== 0) {
        return order === "desc" ? -cmp : cmp;
      }
    }
    return 0;
  });

  return copy;
}
