/**
 * Options for {@link isPalindrome}.
 */
export interface IsPalindromeOptions {
  /**
   * When `true` the comparison respects the original casing.
   * Defaults to `false` (case-insensitive).
   */
  caseSensitive?: boolean;
  /**
   * When `true` every character that is not `[A-Za-z0-9]` is stripped
   * before the palindrome check, enabling natural-language phrases such as
   * `"A man, a plan, a canal: Panama"`.
   * Defaults to `false` (all characters are significant).
   */
  ignoreNonAlphanumeric?: boolean;
}

/**
 * Determines whether `value` reads the same forwards and backwards.
 *
 * By default the check is **case-insensitive** and considers every character
 * (including spaces and punctuation). Pass options to change that behaviour.
 *
 * @param value   - The string to test.
 * @param options - Optional configuration object.
 * @param options.caseSensitive        - Preserve original casing (default `false`).
 * @param options.ignoreNonAlphanumeric - Strip non-alphanumeric characters before
 *                                        comparing (default `false`).
 * @returns `true` if `value` is a palindrome under the chosen settings,
 *          `false` otherwise.
 * @throws {TypeError} When `value` is not a `string`.
 *
 * @example
 * isPalindrome("racecar");                                      // true
 * isPalindrome("Racecar");                                      // true  (case-insensitive by default)
 * isPalindrome("Racecar", { caseSensitive: true });             // false
 * isPalindrome("hello");                                        // false
 * isPalindrome("");                                             // true  (empty string)
 * isPalindrome("A man, a plan, a canal: Panama",
 *              { ignoreNonAlphanumeric: true });                // true
 *
 * @complexity O(n) time, O(n) space — where n is the number of characters in
 *             the (possibly filtered) string.
 */
export function isPalindrome(
  value: string,
  options?: IsPalindromeOptions,
): boolean {
  if (typeof value !== "string") {
    throw new TypeError(
      `isPalindrome: first argument must be a string, received ${typeof value}`,
    );
  }

  const caseSensitive = options?.caseSensitive ?? false;
  const ignoreNonAlphanumeric = options?.ignoreNonAlphanumeric ?? false;

  // Build the normalised string to compare — never mutates `value`.
  let normalised = value;

  if (ignoreNonAlphanumeric) {
    normalised = normalised.replace(/[^A-Za-z0-9]/g, "");
  }

  if (!caseSensitive) {
    normalised = normalised.toLowerCase();
  }

  // O(n) reversal via split/reverse/join — avoids quadratic string concatenation.
  const reversed = normalised.split("").reverse().join("");

  return normalised === reversed;
}
