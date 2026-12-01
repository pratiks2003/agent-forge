/**
 * Checks whether a string reads the same forwards and backwards.
 *
 * By default the comparison is **case-insensitive** and considers every
 * character (including spaces and punctuation). Pass options to override.
 *
 * @example
 * isPalindrome("racecar")                                        // true
 * isPalindrome("Racecar")                                        // true  (default: case-insensitive)
 * isPalindrome("Racecar", { caseSensitive: true })               // false
 * isPalindrome("A man, a plan, a canal: Panama",
 *   { ignoreNonAlphanumeric: true })                             // true
 * isPalindrome("hello")                                          // false
 * isPalindrome("")                                               // true
 *
 * @param value   - The string to test. Must be a `string`; throws `TypeError` otherwise.
 * @param options - Optional configuration object.
 * @param options.caseSensitive        - When `true`, preserves original casing before
 *   comparison. Defaults to `false` (case-insensitive).
 * @param options.ignoreNonAlphanumeric - When `true`, strips every character that is
 *   not `[A-Za-z0-9]` before comparing. Defaults to `false`.
 * @returns `true` if the (optionally normalised) string is a palindrome, `false` otherwise.
 * @throws {TypeError} When `value` is not a `string`.
 *
 * @complexity O(n) time, O(n) space — where n is the length of `value`.
 */
export function isPalindrome(
  value: string,
  options?: { caseSensitive?: boolean; ignoreNonAlphanumeric?: boolean },
): boolean {
  if (typeof value !== "string") {
    throw new TypeError(
      `isPalindrome: expected a string but received ${typeof value}`,
    );
  }

  const caseSensitive = options?.caseSensitive ?? false;
  const ignoreNonAlphanumeric = options?.ignoreNonAlphanumeric ?? false;

  // Build a normalised copy — never touch the original.
  let normalised = value;

  if (!caseSensitive) {
    normalised = normalised.toLowerCase();
  }

  if (ignoreNonAlphanumeric) {
    normalised = normalised.replace(/[^a-z0-9]/gi, "");
  }

  // O(n) two-pointer palindrome check — avoids building a reversed string.
  const len = normalised.length;
  let lo = 0;
  let hi = len - 1;

  while (lo < hi) {
    if (normalised[lo] !== normalised[hi]) {
      return false;
    }
    lo++;
    hi--;
  }

  return true;
}
