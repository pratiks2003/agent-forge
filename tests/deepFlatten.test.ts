import { describe, expect, it } from "vitest";
import { deepFlatten } from "../src/arrays/deepFlatten";

describe("deepFlatten", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("flattens a deeply nested array to a single level by default", () => {
    expect(deepFlatten([1, [2, [3, [4]]]])).toEqual([1, 2, 3, 4]);
  });

  it("returns an empty array for an empty input", () => {
    expect(deepFlatten([])).toEqual([]);
  });

  it("returns a flat array unchanged (no nesting)", () => {
    expect(deepFlatten([1, 2, 3])).toEqual([1, 2, 3]);
  });

  it("flattens one level when depth = 1", () => {
    expect(deepFlatten([1, [2, [3]]], 1)).toEqual([1, 2, [3]]);
  });

  it("performs no flattening when depth = 0", () => {
    expect(deepFlatten([1, [2, [3]]], 0)).toEqual([1, [2, [3]]]);
  });

  it("treats explicit Infinity the same as the default", () => {
    expect(deepFlatten([1, [2, [3, [4]]]], Infinity)).toEqual([1, 2, 3, 4]);
  });

  // ---------------------------------------------------------------------------
  // Edge cases — empty / nested empty arrays
  // ---------------------------------------------------------------------------

  it("produces [] from deeply nested empty arrays [[[]]]", () => {
    expect(deepFlatten([[[]]])).toEqual([]);
  });

  it("produces [] from [[], [[]], [[[]]]]", () => {
    expect(deepFlatten([[], [[]], [[[]]]])).toEqual([]);
  });

  it("handles a mix of empty and non-empty nested arrays", () => {
    expect(deepFlatten([[], [1], [[], [2, [3]]]])).toEqual([1, 2, 3]);
  });

  // ---------------------------------------------------------------------------
  // Mixed primitive leaf types
  // ---------------------------------------------------------------------------

  it("preserves mixed primitive leaf types: string, boolean, null", () => {
    expect(deepFlatten([1, "a", true, null])).toEqual([1, "a", true, null]);
  });

  it("preserves falsy values: 0, false, null, undefined, NaN, empty string", () => {
    const result = deepFlatten([0, false, null, undefined, NaN, ""]);
    expect(result).toHaveLength(6);
    expect(result[0]).toBe(0);
    expect(result[1]).toBe(false);
    expect(result[2]).toBeNull();
    expect(result[3]).toBeUndefined();
    expect(result[4]).toBeNaN();
    expect(result[5]).toBe("");
  });

  it("preserves falsy values nested inside arrays", () => {
    expect(deepFlatten([[0], [false, [null]]])).toEqual([0, false, null]);
  });

  // ---------------------------------------------------------------------------
  // Depth boundary tests
  // ---------------------------------------------------------------------------

  it("flattens exactly two levels when depth = 2", () => {
    expect(deepFlatten([1, [2, [3, [4]]]], 2)).toEqual([1, 2, 3, [4]]);
  });

  it("depth = 0 returns a shallow copy, not the same reference", () => {
    const input = [1, [2, [3]]] as const;
    const result = deepFlatten(input, 0);
    expect(result).toEqual([1, [2, [3]]]);
    expect(result).not.toBe(input);
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the input array", () => {
    const input: unknown[] = [1, [2, [3]]];
    const snapshot = JSON.stringify(input);
    deepFlatten(input);
    expect(JSON.stringify(input)).toBe(snapshot);
  });

  it("does not mutate nested arrays inside the input", () => {
    const inner = [3];
    const input: unknown[] = [1, [2, inner]];
    deepFlatten(input);
    expect(inner).toEqual([3]);
  });

  // ---------------------------------------------------------------------------
  // TypeError
  // ---------------------------------------------------------------------------

  it("throws TypeError when first argument is a plain object", () => {
    expect(() => deepFlatten({} as unknown as unknown[])).toThrowError(TypeError);
  });

  it("throws TypeError when first argument is a string", () => {
    expect(() => deepFlatten("hello" as unknown as unknown[])).toThrowError(TypeError);
  });

  it("throws TypeError when first argument is null", () => {
    expect(() => deepFlatten(null as unknown as unknown[])).toThrowError(TypeError);
  });

  it("throws TypeError when first argument is undefined", () => {
    expect(() => deepFlatten(undefined as unknown as unknown[])).toThrowError(TypeError);
  });

  it("throws TypeError with a descriptive message", () => {
    expect(() => deepFlatten(42 as unknown as unknown[])).toThrow(
      /deepFlatten: first argument must be an array/,
    );
  });

  // ---------------------------------------------------------------------------
  // RangeError
  // ---------------------------------------------------------------------------

  it("throws RangeError when depth is negative", () => {
    expect(() => deepFlatten([1, 2], -1)).toThrowError(RangeError);
  });

  it("throws RangeError with a descriptive message for negative depth", () => {
    expect(() => deepFlatten([1, 2], -5)).toThrow(
      /deepFlatten: depth must be a non-negative number/,
    );
  });

  // ---------------------------------------------------------------------------
  // Large / stress
  // ---------------------------------------------------------------------------

  it("handles a 1000-level deep nesting without stack overflow", () => {
    // Build an array nested 1000 levels deep containing the value 42 at the bottom.
    let nested: unknown = [42];
    for (let i = 0; i < 999; i++) {
      nested = [nested];
    }
    const result = deepFlatten(nested as unknown[]);
    expect(result).toEqual([42]);
  });
});
