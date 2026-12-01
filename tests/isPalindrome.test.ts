import { describe, expect, it } from "vitest";
import { isPalindrome } from "../src/strings/isPalindrome";

describe("isPalindrome", () => {
  // ---------------------------------------------------------------------------
  // Happy path — basic palindromes
  // ---------------------------------------------------------------------------

  it('returns true for "racecar"', () => {
    expect(isPalindrome("racecar")).toBe(true);
  });

  it('returns true for "Racecar" (default case-insensitive)', () => {
    expect(isPalindrome("Racecar")).toBe(true);
  });

  it('returns false for "Racecar" when caseSensitive: true', () => {
    expect(isPalindrome("Racecar", { caseSensitive: true })).toBe(false);
  });

  it('returns false for "hello"', () => {
    expect(isPalindrome("hello")).toBe(false);
  });

  // ---------------------------------------------------------------------------
  // Edge cases — empty / single character
  // ---------------------------------------------------------------------------

  it('returns true for "" (empty string)', () => {
    expect(isPalindrome("")).toBe(true);
  });

  it('returns true for "a" (single character)', () => {
    expect(isPalindrome("a")).toBe(true);
  });

  it('returns true for "A" (single uppercase character, case-insensitive)', () => {
    expect(isPalindrome("A")).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // ignoreNonAlphanumeric option
  // ---------------------------------------------------------------------------

  it('returns true for "A man, a plan, a canal: Panama" with ignoreNonAlphanumeric', () => {
    expect(
      isPalindrome("A man, a plan, a canal: Panama", { ignoreNonAlphanumeric: true }),
    ).toBe(true);
  });

  it('returns false for "race a car" with ignoreNonAlphanumeric', () => {
    expect(isPalindrome("race a car", { ignoreNonAlphanumeric: true })).toBe(false);
  });

  it('returns true for "No lemon, no melon" with ignoreNonAlphanumeric', () => {
    expect(
      isPalindrome("No lemon, no melon", { ignoreNonAlphanumeric: true }),
    ).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // Spaces count by default
  // ---------------------------------------------------------------------------

  it('returns false for "ab ba" (spaces count by default)', () => {
    expect(isPalindrome("ab ba")).toBe(false);
  });

  it('returns true for "ab ba" with ignoreNonAlphanumeric', () => {
    expect(isPalindrome("ab ba", { ignoreNonAlphanumeric: true })).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // Whitespace-only string
  // ---------------------------------------------------------------------------

  it('returns true for "   " (whitespace-only, default options — spaces mirror symmetrically)', () => {
    expect(isPalindrome("   ")).toBe(true);
  });

  it('returns true for "   " with ignoreNonAlphanumeric (stripped to empty string)', () => {
    expect(isPalindrome("   ", { ignoreNonAlphanumeric: true })).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // All same characters
  // ---------------------------------------------------------------------------

  it('returns true for "aaaa"', () => {
    expect(isPalindrome("aaaa")).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // Options defaulting — empty options object behaves like no options
  // ---------------------------------------------------------------------------

  it('passing {} behaves identically to omitting options', () => {
    expect(isPalindrome("Racecar", {})).toBe(isPalindrome("Racecar"));
    expect(isPalindrome("hello", {})).toBe(isPalindrome("hello"));
  });

  // ---------------------------------------------------------------------------
  // caseSensitive with ignoreNonAlphanumeric combined
  // ---------------------------------------------------------------------------

  it('returns false for "A man, a plan, a canal: Panama" when caseSensitive: true and ignoreNonAlphanumeric: true', () => {
    // After stripping: "AmanapLanacanalPanama" — mixed case, not a palindrome
    expect(
      isPalindrome("A man, a plan, a canal: Panama", {
        caseSensitive: true,
        ignoreNonAlphanumeric: true,
      }),
    ).toBe(false);
  });

  // ---------------------------------------------------------------------------
  // TypeError for non-string inputs
  // ---------------------------------------------------------------------------

  it('throws TypeError when called with a number', () => {
    expect(() => isPalindrome(123 as unknown as string)).toThrowError(TypeError);
  });

  it('throws TypeError when called with null', () => {
    expect(() => isPalindrome(null as unknown as string)).toThrowError(TypeError);
  });

  it('throws TypeError when called with undefined', () => {
    expect(() => isPalindrome(undefined as unknown as string)).toThrowError(TypeError);
  });

  it('throws TypeError when called with an array', () => {
    expect(() => isPalindrome([] as unknown as string)).toThrowError(TypeError);
  });

  it('TypeError message contains the actual received type', () => {
    expect(() => isPalindrome(42 as unknown as string)).toThrowError(/number/);
  });

  // ---------------------------------------------------------------------------
  // Immutability — input must not be mutated
  // ---------------------------------------------------------------------------

  it('does not mutate the input string (Object.freeze)', () => {
    const input = Object.freeze("Racecar");
    // Should not throw and should not modify the frozen string
    expect(() => isPalindrome(input)).not.toThrow();
    expect(input).toBe("Racecar");
  });

  // ---------------------------------------------------------------------------
  // Large string — O(n) performance sanity check
  // ---------------------------------------------------------------------------

  it('handles a 100,000-character palindrome without timeout', () => {
    const half = "a".repeat(50_000);
    const palindrome = half + half.split("").reverse().join("");
    expect(isPalindrome(palindrome)).toBe(true);
  });

  it('handles a 100,000-character non-palindrome without timeout', () => {
    const str = "a".repeat(99_999) + "b";
    expect(isPalindrome(str)).toBe(false);
  });
});
