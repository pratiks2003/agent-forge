import { describe, expect, it } from "vitest";
import { words } from "../src/strings/words";

describe("words", () => {
  // ---------------------------------------------------------------------------
  // Whitespace splitting
  // ---------------------------------------------------------------------------

  it("splits on single spaces", () => {
    expect(words("hello world")).toEqual(["hello", "world"]);
  });

  it("splits on multiple spaces", () => {
    expect(words("foo   bar")).toEqual(["foo", "bar"]);
  });

  it("handles leading and trailing whitespace", () => {
    expect(words("  leading  trailing  ")).toEqual(["leading", "trailing"]);
  });

  it("returns [] for whitespace-only string", () => {
    expect(words("   ")).toEqual([]);
  });

  // ---------------------------------------------------------------------------
  // Underscore / hyphen splitting
  // ---------------------------------------------------------------------------

  it("splits snake_case", () => {
    expect(words("snake_case_value")).toEqual(["snake", "case", "value"]);
  });

  it("splits kebab-case", () => {
    expect(words("kebab-case-value")).toEqual(["kebab", "case", "value"]);
  });

  it("handles consecutive underscores", () => {
    expect(words("foo__bar")).toEqual(["foo", "bar"]);
  });

  it("handles consecutive hyphens", () => {
    expect(words("foo--bar")).toEqual(["foo", "bar"]);
  });

  it("splits ALL_CAPS_CONST", () => {
    expect(words("ALL_CAPS_CONST")).toEqual(["ALL", "CAPS", "CONST"]);
  });

  // ---------------------------------------------------------------------------
  // camelCase / PascalCase
  // ---------------------------------------------------------------------------

  it("splits camelCase", () => {
    expect(words("camelCaseValue")).toEqual(["camel", "Case", "Value"]);
  });

  it("splits PascalCase", () => {
    expect(words("PascalCase")).toEqual(["Pascal", "Case"]);
  });

  // ---------------------------------------------------------------------------
  // Acronym handling
  // ---------------------------------------------------------------------------

  it("handles XMLHttpRequest", () => {
    expect(words("XMLHttpRequest")).toEqual(["XML", "Http", "Request"]);
  });

  it("handles HTMLParser", () => {
    expect(words("HTMLParser")).toEqual(["HTML", "Parser"]);
  });

  it("handles acronym at end — parseHTML", () => {
    expect(words("parseHTML")).toEqual(["parse", "HTML"]);
  });

  // ---------------------------------------------------------------------------
  // Digits
  // ---------------------------------------------------------------------------

  it("treats digit runs as their own token — base64Encode", () => {
    expect(words("base64Encode")).toEqual(["base", "64", "Encode"]);
  });

  // ---------------------------------------------------------------------------
  // Mixed delimiters
  // ---------------------------------------------------------------------------

  it("handles mixed-Case_andMore", () => {
    expect(words("mixed-Case_andMore")).toEqual(["mixed", "Case", "and", "More"]);
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  it("returns [] for empty string", () => {
    expect(words("")).toEqual([]);
  });

  it("returns ['single'] for a single word", () => {
    expect(words("single")).toEqual(["single"]);
  });

  it("returns ['A'] for a single uppercase character", () => {
    expect(words("A")).toEqual(["A"]);
  });

  it("returns ['a'] for a single lowercase character", () => {
    expect(words("a")).toEqual(["a"]);
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the input string", () => {
    const input = "camelCaseValue";
    const copy = input;
    words(input);
    expect(input).toBe(copy);
  });

  it("returns a new array each call", () => {
    const a = words("hello");
    const b = words("hello");
    expect(a).not.toBe(b);
  });

  // ---------------------------------------------------------------------------
  // TypeError for non-string input
  // ---------------------------------------------------------------------------

  it("throws TypeError for a number", () => {
    expect(() => words(42 as unknown as string)).toThrowError(TypeError);
  });

  it("throws TypeError for null", () => {
    expect(() => words(null as unknown as string)).toThrowError(TypeError);
  });

  it("throws TypeError for undefined", () => {
    expect(() => words(undefined as unknown as string)).toThrowError(TypeError);
  });

  it("throws TypeError with a descriptive message", () => {
    expect(() => words(42 as unknown as string)).toThrow(
      /words: argument must be a string/,
    );
  });
});
