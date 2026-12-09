/**
 * Recursively flattens a nested array to an arbitrary depth,
 * returning a new flat array containing all leaf values.
 *
 * The implementation uses an explicit stack rather than recursion to avoid
 * call-stack overflow on deeply nested inputs.
 *
 * @param arr - The (possibly nested) array to flatten.
 * @param depth - Maximum recursion depth (default: Infinity). Must be >= 0.
 * @returns A new flat array of all leaf elements up to `depth` levels deep.
 * @throws {TypeError} If `arr` is not an array.
 * @throws {RangeError} If `depth` is negative.
 * @example
 * deepFlatten([1, [2, [3, [4]]]])       // [1, 2, 3, 4]
 * deepFlatten([1, [2, [3]]], 1)          // [1, 2, [3]]
 * deepFlatten([1, [2, [3]]], 0)          // [1, [2, [3]]]
 * deepFlatten([])                        // []
 * @complexity O(n) where n is the total number of leaf and intermediate nodes.
 */
export function deepFlatten<T>(arr: readonly unknown[], depth: number = Infinity): T[] {
  if (!Array.isArray(arr)) {
    throw new TypeError(
      "deepFlatten: first argument must be an array, received " + typeof arr,
    );
  }

  if (depth < 0) {
    throw new RangeError(
      "deepFlatten: depth must be a non-negative number, received " + depth,
    );
  }

  const result: T[] = [];

  // Each stack entry holds the array to process and the remaining depth.
  // We iterate in reverse so that we process elements left-to-right when
  // popping from the stack.
  const stack: Array<{ items: readonly unknown[]; remainingDepth: number }> = [
    { items: arr, remainingDepth: depth },
  ];

  while (stack.length > 0) {
    // stack.length > 0 guarantees pop() returns a defined value.
    const entry = stack.pop()!;
    const { items, remainingDepth } = entry;

    // Process elements in reverse order so that left-to-right order is
    // preserved when re-pushing to the stack.
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i];

      if (Array.isArray(item) && remainingDepth > 0) {
        stack.push({ items: item, remainingDepth: remainingDepth - 1 });
      } else {
        result.push(item as T);
      }
    }
  }

  return result;
}
