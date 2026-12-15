import { describe, expect, it } from "vitest";
import { sample } from "../src/arrays/sample";

describe("sample", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("returns an array of exactly k elements", () => {
    const result = sample([1, 2, 3, 4, 5], 3);
    expect(result).toHaveLength(3);
  });

  it("every result element is a member of the source array", () => {
    const source = [10, 20, 30, 40, 50];
    const result = sample(source, 4);
    for (const el of result) {
      expect(source).toContain(el);
    }
  });

  it("result elements come from distinct indices (no index duplicates)", () => {
    // Use uniquely-valued array to detect index collisions via value uniqueness.
    const source = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const result = sample(source, 10);
    expect(new Set(result).size).toBe(10);
  });

  it("does not mutate the original array", () => {
    const source = [1, 2, 3, 4, 5];
    const original = source.slice();
    sample(source, 3);
    expect(source).toEqual(original);
  });

  // ---------------------------------------------------------------------------
  // Edge cases — valid
  // ---------------------------------------------------------------------------

  it("sample(arr, 0) returns []", () => {
    expect(sample([1, 2, 3], 0)).toEqual([]);
  });

  it("empty array with k = 0 returns []", () => {
    expect(sample([], 0)).toEqual([]);
  });

  it("single-element array with k = 1 returns that element", () => {
    expect(sample([42], 1)).toEqual([42]);
  });

  it("sample(arr, arr.length) returns a full permutation", () => {
    const source = [1, 2, 3, 4, 5];
    const result = sample(source, source.length);
    expect(result).toHaveLength(source.length);
    expect(result.slice().sort((a, b) => a - b)).toEqual(
      source.slice().sort((a, b) => a - b),
    );
  });

  it("works with duplicate values in the source (selects by index)", () => {
    // [1, 1, 2] — selecting k=3 must return all three slots.
    const source = [1, 1, 2];
    const result = sample(source, 3);
    expect(result).toHaveLength(3);
    expect(result.slice().sort()).toEqual([1, 1, 2]);
  });

  it("works on a large array with small k", () => {
    const large = Array.from({ length: 10_000 }, (_, i) => i);
    const result = sample(large, 3);
    expect(result).toHaveLength(3);
    for (const el of result) {
      expect(el).toBeGreaterThanOrEqual(0);
      expect(el).toBeLessThan(10_000);
    }
  });

  it("accepts a readonly / frozen array without throwing", () => {
    const frozen = Object.freeze([10, 20, 30, 40]) as readonly number[];
    expect(() => sample(frozen, 2)).not.toThrow();
    const result = sample(frozen, 2);
    expect(result).toHaveLength(2);
  });

  it("result elements all belong to the source when source has strings", () => {
    const source = ["a", "b", "c", "d"];
    const result = sample(source, 2);
    expect(result).toHaveLength(2);
    for (const el of result) {
      expect(source).toContain(el);
    }
  });

  // ---------------------------------------------------------------------------
  // Statistical smoke test — distribution is not obviously broken
  // ---------------------------------------------------------------------------

  it("over many draws each element is selected at least once", () => {
    const source = [0, 1, 2, 3];
    const seen = new Set<number>();
    for (let i = 0; i < 200; i++) {
      for (const el of sample(source, 2)) {
        seen.add(el);
      }
    }
    expect(seen.size).toBe(source.length);
  });

  // ---------------------------------------------------------------------------
  // TypeError
  // ---------------------------------------------------------------------------

  it("throws TypeError when k is NaN", () => {
    expect(() => sample([1, 2, 3], NaN)).toThrow(TypeError);
  });

  it("throws TypeError when k is Infinity", () => {
    expect(() => sample([1, 2, 3], Infinity)).toThrow(TypeError);
  });

  it("throws TypeError when k is -Infinity", () => {
    expect(() => sample([1, 2, 3], -Infinity)).toThrow(TypeError);
  });

  it("throws TypeError when k is a non-integer finite number", () => {
    expect(() => sample([1, 2, 3], 1.5)).toThrow(TypeError);
  });

  it("throws TypeError with a descriptive message", () => {
    expect(() => sample([1, 2, 3], 2.9)).toThrow(
      /sample: k must be a finite integer/,
    );
  });

  // ---------------------------------------------------------------------------
  // RangeError
  // ---------------------------------------------------------------------------

  it("throws RangeError when k is negative", () => {
    expect(() => sample([1, 2, 3], -1)).toThrow(RangeError);
  });

  it("throws RangeError when k exceeds array.length", () => {
    expect(() => sample([1, 2, 3], 4)).toThrow(RangeError);
  });

  it("throws RangeError with descriptive message for k > length", () => {
    expect(() => sample([1, 2], 5)).toThrow(
      /sample: k \(5\) must not exceed array\.length \(2\)/,
    );
  });

  it("throws RangeError with descriptive message for k < 0", () => {
    expect(() => sample([1, 2, 3], -3)).toThrow(
      /sample: k must be non-negative/,
    );
  });
});
