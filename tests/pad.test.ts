import { describe, expect, it } from "vitest";
import { padStart, padEnd } from "../src/strings/pad";

describe("padStart", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("zero-pads a numeric string", () => {
    expect(padStart("5", 3, "0")).toBe("005");
  });

  it("pads with default space", () => {
    expect(padStart("hi", 5)).toBe("   hi");
  });

  it("returns input unchanged when input.length >= targetLength", () => {
    expect(padStart("hello", 3)).toBe("hello");
  });

  it("returns input unchanged when input.length === targetLength", () => {
    expect(padStart("abc", 3)).toBe("abc");
  });

  it("pads empty string", () => {
    expect(padStart("", 4, "-")).toBe("----");
  });

  it("targetLength === 0 returns input as-is (even empty string)", () => {
    expect(padStart("", 0, "-")).toBe("");
    expect(padStart("hi", 0)).toBe("hi");
  });

  it("multi-char padString wraps correctly — uneven fit", () => {
    expect(padStart("x", 6, "ab")).toBe("ababax");
  });

  it("single-char padString", () => {
    expect(padStart("7", 4, "0")).toBe("0007");
  });

  it("multi-char padString — exact fit", () => {
    expect(padStart("x", 5, "ab")).toBe("ababx");
  });

  // ---------------------------------------------------------------------------
  // Unicode / emoji (UTF-16 semantics)
  // ---------------------------------------------------------------------------

  it("treats emoji as two code units (UTF-16)", () => {
    // '😀' has length 2 in JS
    const result = padStart("😀", 4, "-");
    expect(result).toBe("--😀");
    expect(result.length).toBe(4);
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the input string", () => {
    const input = "hello";
    const copy = input;
    padStart(input, 10, "*");
    expect(input).toBe(copy);
  });

  // ---------------------------------------------------------------------------
  // RangeError — invalid targetLength
  // ---------------------------------------------------------------------------

  it("throws RangeError for negative targetLength", () => {
    expect(() => padStart("x", -1)).toThrow(RangeError);
  });

  it("throws RangeError for Infinity", () => {
    expect(() => padStart("x", Infinity)).toThrow(RangeError);
  });

  it("throws RangeError for -Infinity", () => {
    expect(() => padStart("x", -Infinity)).toThrow(RangeError);
  });

  it("throws RangeError for NaN", () => {
    expect(() => padStart("x", NaN)).toThrow(RangeError);
  });

  it("throws RangeError for non-integer targetLength (3.7)", () => {
    expect(() => padStart("x", 3.7)).toThrow(RangeError);
  });

  it("throws RangeError with descriptive message", () => {
    expect(() => padStart("x", -5)).toThrow(/targetLength must be a non-negative integer/);
  });

  // ---------------------------------------------------------------------------
  // TypeError — empty padString
  // ---------------------------------------------------------------------------

  it("throws TypeError when padString is explicitly empty", () => {
    expect(() => padStart("x", 5, "")).toThrow(TypeError);
  });

  it("throws TypeError with descriptive message for empty padString", () => {
    expect(() => padStart("x", 5, "")).toThrow(/padString must be a non-empty string/);
  });
});

describe("padEnd", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("pads with default spaces on the right", () => {
    expect(padEnd("hi", 5)).toBe("hi   ");
  });

  it("returns input unchanged when input.length >= targetLength", () => {
    expect(padEnd("hello", 3)).toBe("hello");
  });

  it("returns input unchanged when input.length === targetLength", () => {
    expect(padEnd("abc", 3)).toBe("abc");
  });

  it("pads empty string", () => {
    expect(padEnd("", 4, "-")).toBe("----");
  });

  it("targetLength === 0 returns input as-is", () => {
    expect(padEnd("", 0, "-")).toBe("");
    expect(padEnd("hi", 0)).toBe("hi");
  });

  it("multi-char padString — uneven fit", () => {
    expect(padEnd("x", 5, "abc")).toBe("xabca");
  });

  it("single-char padString", () => {
    expect(padEnd("7", 4, "0")).toBe("7000");
  });

  // ---------------------------------------------------------------------------
  // Unicode / emoji (UTF-16 semantics)
  // ---------------------------------------------------------------------------

  it("treats emoji as two code units (UTF-16)", () => {
    const result = padEnd("😀", 4, "-");
    expect(result).toBe("😀--");
    expect(result.length).toBe(4);
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the input string", () => {
    const input = "hello";
    const copy = input;
    padEnd(input, 10, "*");
    expect(input).toBe(copy);
  });

  // ---------------------------------------------------------------------------
  // RangeError — invalid targetLength
  // ---------------------------------------------------------------------------

  it("throws RangeError for negative targetLength", () => {
    expect(() => padEnd("x", -1)).toThrow(RangeError);
  });

  it("throws RangeError for Infinity", () => {
    expect(() => padEnd("x", Infinity)).toThrow(RangeError);
  });

  it("throws RangeError for NaN", () => {
    expect(() => padEnd("x", NaN)).toThrow(RangeError);
  });

  it("throws RangeError for non-integer targetLength (2.5)", () => {
    expect(() => padEnd("x", 2.5)).toThrow(RangeError);
  });

  it("throws RangeError with descriptive message", () => {
    expect(() => padEnd("x", -1)).toThrow(/targetLength must be a non-negative integer/);
  });

  // ---------------------------------------------------------------------------
  // TypeError — empty padString
  // ---------------------------------------------------------------------------

  it("throws TypeError when padString is explicitly empty", () => {
    expect(() => padEnd("x", 5, "")).toThrow(TypeError);
  });

  it("throws TypeError with descriptive message for empty padString", () => {
    expect(() => padEnd("x", 5, "")).toThrow(/padString must be a non-empty string/);
  });
});
