import { describe, expect, it } from "vitest";
import { permutations } from "../src/algorithms/permutations";

describe("permutations", () => {
  // ---------------------------------------------------------------------------
  // Edge cases — empty and single-element input
  // ---------------------------------------------------------------------------

  it("returns [[]] for an empty array", () => {
    expect(permutations([])).toEqual([[]]);
  });

  it("returns [[42]] for a single-element array", () => {
    expect(permutations([42])).toEqual([[42]]);
  });

  it("returns [[\"a\"]] for a single-element string array", () => {
    expect(permutations(["a"])).toEqual([["a"]]);
  });

  // ---------------------------------------------------------------------------
  // Two elements
  // ---------------------------------------------------------------------------

  it("returns exactly 2 results for a 2-element array", () => {
    const result = permutations([1, 2]);
    expect(result).toHaveLength(2);
    expect(result).toContainEqual([1, 2]);
    expect(result).toContainEqual([2, 1]);
  });

  // ---------------------------------------------------------------------------
  // Three elements — count, uniqueness and completeness
  // ---------------------------------------------------------------------------

  it("returns exactly 6 results for a 3-element array", () => {
    expect(permutations([1, 2, 3])).toHaveLength(6);
  });

  it("all results for [1,2,3] are unique (by JSON.stringify set)", () => {
    const result = permutations([1, 2, 3]);
    const unique = new Set(result.map((p) => JSON.stringify(p)));
    expect(unique.size).toBe(6);
  });

  it("every sub-array for [1,2,3] contains all three values", () => {
    const result = permutations([1, 2, 3]);
    for (const perm of result) {
      expect(perm).toHaveLength(3);
      expect(perm).toContain(1);
      expect(perm).toContain(2);
      expect(perm).toContain(3);
    }
  });

  // ---------------------------------------------------------------------------
  // Four elements
  // ---------------------------------------------------------------------------

  it("returns exactly 24 results for a 4-element array", () => {
    expect(permutations([1, 2, 3, 4])).toHaveLength(24);
  });

  // ---------------------------------------------------------------------------
  // Generic types — strings and objects
  // ---------------------------------------------------------------------------

  it("works with string elements", () => {
    const result = permutations(["x", "y", "z"]);
    expect(result).toHaveLength(6);
    for (const perm of result) {
      expect(perm).toContain("x");
      expect(perm).toContain("y");
      expect(perm).toContain("z");
    }
  });

  it("preserves object references (no deep copy)", () => {
    const a = { id: 1 };
    const b = { id: 2 };
    const result = permutations([a, b]);
    expect(result).toHaveLength(2);
    // Every object in the output must be the exact same reference.
    for (const perm of result) {
      for (const item of perm) {
        expect(item === a || item === b).toBe(true);
      }
    }
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the original input array", () => {
    const input = [1, 2, 3];
    permutations(input);
    expect(input).toEqual([1, 2, 3]);
  });

  it("sub-arrays do not share references with each other", () => {
    const result = permutations([1, 2, 3]);
    for (let i = 0; i < result.length; i++) {
      for (let j = i + 1; j < result.length; j++) {
        expect(result[i]).not.toBe(result[j]);
      }
    }
  });

  // ---------------------------------------------------------------------------
  // Readonly input support
  // ---------------------------------------------------------------------------

  it("accepts a readonly array (as const)", () => {
    const input = [1, 2, 3] as const;
    const result = permutations(input);
    expect(result).toHaveLength(6);
  });

  // ---------------------------------------------------------------------------
  // Duplicate values — positional treatment
  // ---------------------------------------------------------------------------

  it("treats duplicate values positionally, returning n! results", () => {
    const result = permutations([1, 1, 2]);
    expect(result).toHaveLength(6);
  });

  // ---------------------------------------------------------------------------
  // Large input — n = 10 (boundary — must succeed)
  // ---------------------------------------------------------------------------

  it("returns 3628800 results for a 10-element array without throwing", () => {
    const input = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const result = permutations(input);
    expect(result).toHaveLength(3_628_800);
  });

  // ---------------------------------------------------------------------------
  // RangeError — n > 10
  // ---------------------------------------------------------------------------

  it("throws RangeError when input has 11 elements", () => {
    expect(() => permutations([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10])).toThrowError(
      RangeError,
    );
  });

  it("throws RangeError with a descriptive message", () => {
    expect(() => permutations([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10])).toThrow(
      /permutations: input length must be/,
    );
  });

  it("throws RangeError before doing any work (n = 11)", () => {
    const input = Array.from({ length: 11 }, (_, i) => i);
    expect(() => permutations(input)).toThrowError(RangeError);
  });
});
