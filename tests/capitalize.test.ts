import { describe, expect, it } from "vitest";
import { capitalize } from "../src/strings/capitalize";

describe("capitalize", () => {
  // ---------------------------------------------------------------------------
  // Sentence mode (default)
  // ---------------------------------------------------------------------------

  it("sentence mode: uppercases the first character only", () => {
    expect(capitalize("hello world")).toBe("Hello world");
  });

  it("sentence mode: preserves the rest of the string as-is", () => {
    expect(capitalize("hELLO wORLD")).toBe("HELLO wORLD");
  });

  it("sentence mode: returns empty string unchanged", () => {
    expect(capitalize("")).toBe("");
  });

  it("sentence mode: handles whitespace-only string", () => {
    expect(capitalize("   ")).toBe("   ");
  });

  it("sentence mode: handles single lowercase character", () => {
    expect(capitalize("a")).toBe("A");
  });

  it("sentence mode: handles single uppercase character unchanged", () => {
    expect(capitalize("A")).toBe("A");
  });

  it("sentence mode: already capitalised string is returned unchanged", () => {
    expect(capitalize("Hello World")).toBe("Hello World");
  });

  it("sentence mode: handles unicode character (ü)", () => {
    expect(capitalize("über alles")).toBe("Über alles");
  });

  it("sentence mode: starts with number — no-op for first char", () => {
    expect(capitalize("1st place")).toBe("1st place");
  });

  it("sentence mode: starts with punctuation — no-op for first char", () => {
    expect(capitalize("!hello")).toBe("!hello");
  });

  it("sentence mode is the default when mode argument is omitted", () => {
    expect(capitalize("hello")).toBe("Hello");
  });

  // ---------------------------------------------------------------------------
  // Title mode
  // ---------------------------------------------------------------------------

  it("title mode: uppercases the first character of every word", () => {
    expect(capitalize("hello world", "title")).toBe("Hello World");
  });

  it("title mode: preserves rest of each word as-is (mixed case)", () => {
    expect(capitalize("hELLO wORLD", "title")).toBe("HELLO WORLD");
  });

  it("title mode: returns empty string unchanged", () => {
    expect(capitalize("", "title")).toBe("");
  });

  it("title mode: handles whitespace-only string", () => {
    expect(capitalize("   ", "title")).toBe("   ");
  });

  it("title mode: handles single word", () => {
    expect(capitalize("hello", "title")).toBe("Hello");
  });

  it("title mode: handles single character", () => {
    expect(capitalize("a", "title")).toBe("A");
  });

  it("title mode: already fully capitalised string is returned unchanged", () => {
    expect(capitalize("Hello World", "title")).toBe("Hello World");
  });

  it("title mode: preserves multiple consecutive spaces between words", () => {
    expect(capitalize("hello   world", "title")).toBe("Hello   World");
  });

  it("title mode: handles leading and trailing spaces", () => {
    expect(capitalize("  hello world  ", "title")).toBe("  Hello World  ");
  });

  it("title mode: handles unicode characters (über alles)", () => {
    expect(capitalize("über alles", "title")).toBe("Über Alles");
  });

  it("title mode: words starting with numbers pass through .toUpperCase() as no-op", () => {
    expect(capitalize("1st 2nd 3rd", "title")).toBe("1st 2nd 3rd");
  });

  it("title mode: words starting with punctuation pass through .toUpperCase() as no-op", () => {
    expect(capitalize("!hello #world", "title")).toBe("!hello #world");
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the input string", () => {
    const input = "hello world";
    const copy = input;
    capitalize(input, "title");
    expect(input).toBe(copy);
  });

  // ---------------------------------------------------------------------------
  // TypeError — invalid text
  // ---------------------------------------------------------------------------

  it("throws TypeError when text is a number", () => {
    expect(() => capitalize(42 as unknown as string)).toThrowError(TypeError);
  });

  it("throws TypeError when text is null", () => {
    expect(() => capitalize(null as unknown as string)).toThrowError(TypeError);
  });

  it("throws TypeError when text is undefined", () => {
    expect(() => capitalize(undefined as unknown as string)).toThrowError(TypeError);
  });

  it("throws TypeError with a descriptive message when text is invalid", () => {
    expect(() => capitalize(123 as unknown as string)).toThrow(
      /capitalize: first argument must be a string/,
    );
  });

  // ---------------------------------------------------------------------------
  // TypeError — invalid mode
  // ---------------------------------------------------------------------------

  it("throws TypeError when mode is an unrecognised string", () => {
    expect(() =>
      capitalize("hello", "upper" as unknown as "sentence" | "title"),
    ).toThrowError(TypeError);
  });

  it("throws TypeError with a descriptive message when mode is invalid", () => {
    expect(() =>
      capitalize("hello", "camel" as unknown as "sentence" | "title"),
    ).toThrow(/capitalize: mode must be/);
  });
});
