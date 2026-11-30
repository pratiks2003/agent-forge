/**
 * Returns a new array containing every element that appears in **all** of the
 * provided arrays. Order is determined by the first array; duplicates within
 * the result are removed.
 *
 * @param arrays - Two or more arrays to intersect.
 * @returns A new array of elements present in every input array.
 * @throws {TypeError} When fewer than two arrays are supplied.
 *
 * @example
 * intersection([1, 2, 3], [2, 3, 4]);          // [2, 3]
 * intersection([1, 2, 2, 3], [2, 2, 3], [2]);  // [2]
 *
 * @complexity O(n * m) where n is the length of the first array and m is the
 * number of remaining arrays.
 */
export function intersection<T>(...arrays: [T[], T[], ...T[][]]): T[] {
  if (arrays.length < 2) {
    throw new TypeError(
      "intersection: at least two arrays must be supplied, received " +
        arrays.length,
    );
  }

  const [first, ...rest] = arrays as [T[], ...T[][]];

  // Build Sets for O(1) lookup on each of the remaining arrays
  const restSets = rest.map((arr) => new Set<unknown>(arr));

  const seen = new Set<unknown>();
  const result: T[] = [];

  for (const item of first) {
    // Skip duplicates already added to the result
    if (seen.has(item)) {
      continue;
    }
    // Check membership in every other array
    if (restSets.every((s) => s.has(item))) {
      seen.add(item);
      result.push(item);
    }
  }

  return result;
}
