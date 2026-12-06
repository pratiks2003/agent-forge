import { describe, expect, it } from "vitest";
import { frequencies } from "../src/arrays/frequencies";

describe("frequencies", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("returns correct counts for a typical string array", () => {
    const result = frequencies(["a", "b", "a", "c", "b", "b"]);
    expect(result.get("a")).toBe(2);
    expect(result.get("b")).toBe(3);
    expect(result.get("c")).toBe(1);
    expect(result.size).toBe(3);
  });

  it("returns correct counts for a numeric array with duplicates", () => {
    const result = frequencies([1, 2, 2, 3, 3, 3]);
    expect(result.get(1)).toBe(1);
    expect(result.get(2)).toBe(2);
    expect(result.get(3)).toBe(3);
    expect(result.size).toBe(3);
  });

  // ---------------------------------------------------------------------------
  // Edge cases — empty / single element
  // ---------------------------------------------------------------------------

  it("returns an empty Map for an empty array", () => {
    const result = frequencies([]);
    expect(result).toBeInstanceOf(Map);
    expect(result.size).toBe(0);
  });

  it("returns a single-entry Map with count 1 for a single-element array", () => {
    const result = frequencies([42]);
    expect(result.size).toBe(1);
    expect(result.get(42)).toBe(1);
  });

  // ---------------------------------------------------------------------------
  // All identical / all unique
  // ---------------------------------------------------------------------------

  it("returns one entry equal to arr.length when all elements are identical", () => {
    const arr = ["x", "x", "x", "x"];
    const result = frequencies(arr);
    expect(result.size).toBe(1);
    expect(result.get("x")).toBe(arr.length);
  });

  it("returns all counts as 1 when all elements are unique", () => {
    const arr = [1, 2, 3, 4, 5];
    const result = frequencies(arr);
    expect(result.size).toBe(arr.length);
    for (const count of result.values()) {
      expect(count).toBe(1);
    }
  });

  // ---------------------------------------------------------------------------
  // Boolean values
  // ---------------------------------------------------------------------------

  it("counts boolean values as distinct keys", () => {
    const result = frequencies([true, false, true, true, false]);
    expect(result.get(true)).toBe(3);
    expect(result.get(false)).toBe(2);
    expect(result.size).toBe(2);
  });

  // ---------------------------------------------------------------------------
  // Object references
  // ---------------------------------------------------------------------------

  it("treats the same object reference as one key", () => {
    const obj = { id: 1 };
    const result = frequencies([obj, obj, obj]);
    expect(result.size).toBe(1);
    expect(result.get(obj)).toBe(3);
  });

  it("treats two objects with equal shape as separate keys", () => {
    const a = { id: 1 };
    const b = { id: 1 };
    const result = frequencies([a, b, a]);
    expect(result.size).toBe(2);
    expect(result.get(a)).toBe(2);
    expect(result.get(b)).toBe(1);
  });

  // ---------------------------------------------------------------------------
  // NaN
  // ---------------------------------------------------------------------------

  it("treats NaN as a single distinct key (SameValueZero semantics)", () => {
    const result = frequencies([NaN, NaN, 1]);
    expect(result.get(NaN)).toBe(2);
    expect(result.get(1)).toBe(1);
    expect(result.size).toBe(2);
  });

  // ---------------------------------------------------------------------------
  // Invariants
  // ---------------------------------------------------------------------------

  it("sum of all values equals arr.length", () => {
    const arr = ["a", "b", "a", "c", "b", "b", "d"];
    const result = frequencies(arr);
    let total = 0;
    for (const count of result.values()) {
      total += count;
    }
    expect(total).toBe(arr.length);
  });

  it("every entry has a count >= 1 (no zero entries)", () => {
    const result = frequencies(["a", "b", "a"]);
    for (const count of result.values()) {
      expect(count).toBeGreaterThanOrEqual(1);
    }
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the original input array", () => {
    const arr = ["a", "b", "a"];
    const copy = [...arr];
    frequencies(arr);
    expect(arr).toEqual(copy);
  });

  // ---------------------------------------------------------------------------
  // TypeError
  // ---------------------------------------------------------------------------

  it("throws TypeError when called with null", () => {
    expect(() => frequencies(null as unknown as never[])).toThrowError(TypeError);
  });

  it("throws TypeError when called with undefined", () => {
    expect(() => frequencies(undefined as unknown as never[])).toThrowError(TypeError);
  });

  it("throws TypeError when called with a plain string", () => {
    expect(() => frequencies("hello" as unknown as never[])).toThrowError(TypeError);
  });

  it("TypeError message is descriptive", () => {
    expect(() => frequencies(42 as unknown as never[])).toThrow(
      /frequencies: first argument must be an array/,
    );
  });

  // ---------------------------------------------------------------------------
  // Large array smoke test
  // ---------------------------------------------------------------------------

  it("handles a large array (100 000 elements) without timeout or overflow", () => {
    const size = 100_000;
    const arr = Array.from({ length: size }, (_, i) => i % 1_000);
    const result = frequencies(arr);
    expect(result.size).toBe(1_000);
    let total = 0;
    for (const count of result.values()) {
      total += count;
    }
    expect(total).toBe(size);
  });
});
