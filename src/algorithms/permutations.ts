/**
 * Returns all ordered arrangements (permutations) of the elements in `input`.
 * The original array is never mutated. Order of permutations follows
 * lexicographic-style recursive expansion (fix first element, recurse on rest).
 *
 * **Note on duplicate values**: elements are treated as positional, not by
 * value. `permutations([1, 1, 2])` will produce 6 permutations (3!) even
 * though some appear identical when printed. This is intentional — the
 * function makes no attempt to deduplicate by value.
 *
 * @example
 * permutations([1, 2, 3]);
 * // [
 * //   [1, 2, 3], [1, 3, 2],
 * //   [2, 1, 3], [2, 3, 1],
 * //   [3, 1, 2], [3, 2, 1]
 * // ]
 *
 * @example
 * permutations([]);    // [[]]
 * permutations(['a']); // [['a']]
 *
 * @param input - The source array whose elements will be arranged.
 *   Accepts `readonly T[]` so callers using `as const` need no cast.
 * @returns A new `T[][]` — an array of `n!` sub-arrays each of length `n`.
 * @throws {RangeError} If `input.length` exceeds 10 (11! = 39 916 800 —
 *   too large to materialise silently in a utility library).
 *
 * @complexity Time O(n · n!), Space O(n · n!) for the output.
 */
export function permutations<T>(input: readonly T[]): T[][] {
  if (input.length > 10) {
    throw new RangeError(
      `permutations: input length must be ≤ 10 to prevent combinatorial explosion, received ${input.length}`,
    );
  }

  // Base case: the single permutation of an empty array is [[]].
  if (input.length === 0) {
    return [[]];
  }

  const result: T[][] = [];

  for (let i = 0; i < input.length; i++) {
    // Pick element at index i as the first element.
    const first = input[i] as T;

    // Build the remaining elements without mutating input.
    const rest: T[] = [];
    for (let j = 0; j < input.length; j++) {
      if (j !== i) rest.push(input[j] as T);
    }

    // Recurse on the remaining elements.
    const subPerms = permutations(rest);

    // Prepend `first` to each sub-permutation.
    for (const sub of subPerms) {
      result.push([first, ...sub]);
    }
  }

  return result;
}
