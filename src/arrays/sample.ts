/**
 * Returns `k` randomly selected distinct elements from `array`.
 * Uses a partial Fisher-Yates shuffle so each element appears at most once.
 *
 * @param array - The source array to sample from.
 * @param k - The number of elements to select. Must be a non-negative integer ≤ array.length.
 * @returns A new array of length `k` containing randomly chosen elements.
 * @throws {TypeError} If `k` is not a finite integer.
 * @throws {RangeError} If `k` is negative or greater than `array.length`.
 *
 * @example
 * sample([1, 2, 3, 4, 5], 3); // e.g. [4, 1, 3]
 * sample(["a", "b", "c"], 0); // []
 * sample([42], 1);             // [42]
 *
 * @complexity O(k) time, O(n) space
 */
export function sample<T>(array: readonly T[], k: number): T[] {
  if (!Number.isFinite(k) || Math.floor(k) !== k) {
    throw new TypeError(
      "sample: k must be a finite integer, received " + k,
    );
  }

  if (k < 0) {
    throw new RangeError(
      "sample: k must be non-negative, received " + k,
    );
  }

  if (k > array.length) {
    throw new RangeError(
      "sample: k (" + k + ") must not exceed array.length (" + array.length + ")",
    );
  }

  // Copy the input to avoid mutating it; partial Fisher-Yates on the copy.
  const copy = array.slice() as T[];
  const len = copy.length;

  for (let i = 0; i < k; i++) {
    // Pick a random index from [i, len - 1]
    const j = i + Math.floor(Math.random() * (len - i));
    // Swap copy[i] and copy[j]
    const tmp = copy[i] as T;
    copy[i] = copy[j] as T;
    copy[j] = tmp;
  }

  return copy.slice(0, k);
}
