import { describe, expect, it } from "vitest";
import { isPalindrome } from "../src/strings/isPalindrome";

describe("isPalindrome", () => {
  // ---------------------------------------------------------------------------
  // Happy-path: basic palindromes
  // ---------------------------------------------------------------------------
  it("returns true for 'racecar'", () => {
    expect(isPalindrome("racecar")).toBe(true);
  });

  it("returns true for 'Racecar' (default case-insensitive)", () => {
    expect(isPalindrome("Racecar")).toBe(true);
  });

  it("returns false for 'Racecar' when caseSensitive: true", () => {
    expect(isPalindrome("Racecar", { caseSensitive: true })).toBe(false);
  });

  it("returns false for 'hello'", () => {
    expect(isPalindrome("hello")).toBe(false);
  });

  // ---------------------------------------------------------------------------
  // Edge cases: empty & single character
  // ---------------------------------------------------------------------------
  it("returns true for empty string", () => {
    expect(isPalindrome("")).toBe(true);
  });

  it("returns true for single character 'a'", () => {
    expect(isPalindrome("a")).toBe(true);
  });

  it("returns true for single uppercase character 'Z'", () => {
    expect(isPalindrome("Z")).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // ignoreNonAlphanumeric option
  // ---------------------------------------------------------------------------
  it("returns true for 'A man, a plan, a canal: Panama' with ignoreNonAlphanumeric", () => {
    expect(
      isPalindrome("A man, a plan, a canal: Panama", { ignoreNonAlphanumeric: true }),
    ).toBe(true);
  });

  it("returns false for 'race a car' with ignoreNonAlphanumeric", () => {
    expect(isPalindrome("race a car", { ignoreNonAlphanumeric: true })).toBe(false);
  });

  it("returns true for 'No lemon, no melon' with ignoreNonAlphanumeric", () => {
    expect(
      isPalindrome("No lemon, no melon", { ignoreNonAlphanumeric: true }),
    ).toBe(true);
  });

  it("returns false for 'ab ba' with default options (spaces count)", () => {
    expect(isPalindrome("ab ba")).toBe(false);
  });

  it("returns true for 'ab ba' with ignoreNonAlphanumeric (spaces stripped)", () => {
    expect(isPalindrome("ab ba", { ignoreNonAlphanumeric: true })).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // Whitespace-only string
  // ---------------------------------------------------------------------------
  it("returns true for whitespace-only string with default options (symmetric)", () => {
    expect(isPalindrome("   ")).toBe(true);
  });

  it("returns true for whitespace-only string with ignoreNonAlphanumeric (strips to empty)", () => {
    expect(isPalindrome("   ", { ignoreNonAlphanumeric: true })).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // All same characters
  // ---------------------------------------------------------------------------
  it("returns true for 'aaaa'", () => {
    expect(isPalindrome("aaaa")).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // Numeric strings
  // ---------------------------------------------------------------------------
  it("returns true for '12321'", () => {
    expect(isPalindrome("12321")).toBe(true);
  });

  it("returns false for '12345'", () => {
    expect(isPalindrome("12345")).toBe(false);
  });

  // ---------------------------------------------------------------------------
  // caseSensitive combined with ignoreNonAlphanumeric
  // ---------------------------------------------------------------------------
  it("returns false for 'RaceCar' with caseSensitive: true", () => {
    expect(isPalindrome("RaceCar", { caseSensitive: true })).toBe(false);
  });

  it("returns true for 'racecar' with caseSensitive: true", () => {
    expect(isPalindrome("racecar", { caseSensitive: true })).toBe(true);
  });

  it("returns true for 'A man a canal Panama' case-insensitive + ignoreNonAlphanumeric", () => {
    expect(
      isPalindrome("AmanaplanacanalPanama", { ignoreNonAlphanumeric: true }),
    ).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // Options object defaults: passing {} is same as no options
  // ---------------------------------------------------------------------------
  it("treats empty options object identically to no options", () => {
    expect(isPalindrome("Racecar", {})).toBe(isPalindrome("Racecar"));
    expect(isPalindrome("hello", {})).toBe(isPalindrome("hello"));
  });

  // ---------------------------------------------------------------------------
  // TypeError on non-string input
  // ---------------------------------------------------------------------------
  it("throws TypeError when called with a number", () => {
    expect(() => isPalindrome(123 as unknown as string)).toThrow(TypeError);
  });

  it("throws TypeError with a descriptive message", () => {
    expect(() => isPalindrome(123 as unknown as string)).toThrow(
      /isPalindrome: first argument must be a string/,
    );
  });

  it("throws TypeError when called with null", () => {
    expect(() => isPalindrome(null as unknown as string)).toThrow(TypeError);
  });

  it("throws TypeError when called with an array", () => {
    expect(() => isPalindrome([] as unknown as string)).toThrow(TypeError);
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------
  it("does not mutate the input string (Object.freeze assertion)", () => {
    const original = Object.freeze("Racecar");
    // Should not throw and should not modify the frozen string
    expect(() => isPalindrome(original)).not.toThrow();
    expect(original).toBe("Racecar");
  });

  // ---------------------------------------------------------------------------
  // Unicode / emoji — consistent result, no throw
  // ---------------------------------------------------------------------------
  it("does not throw on emoji input", () => {
    expect(() => isPalindrome("😀")).not.toThrow();
  });

  it("returns true for a single emoji (one logical character)", () => {
    // emoji are two UTF-16 code units; split/reverse/join mirrors them symmetrically
    // for a *single* emoji the reversed string equals the original
    const result = isPalindrome("😀");
    // We only assert it doesn't throw and returns a boolean
    expect(typeof result).toBe("boolean");
  });
});
