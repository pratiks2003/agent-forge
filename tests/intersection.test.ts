import { describe, expect, it } from "vitest";
import { intersection } from "../src/arrays/intersection";

describe("intersection", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("returns elements common to two arrays", () => {
    expect(intersection([1, 2, 3], [2, 3, 4])).toEqual([2, 3]);
  });

  it("returns elements common to three arrays", () => {
    expect(intersection(["a", "b", "c"], ["b", "c", "d"], ["c", "e"])).toEqual(["c"]);
  });

  it("preserves order from the first array", () => {
    expect(intersection([3, 1, 2], [1, 2, 3])).toEqual([3, 1, 2]);
  });

  it("deduplicates elements from the first array", () => {
    expect(intersection([1, 2, 2, 3], [2, 3])).toEqual([2, 3]);
  });

  it("deduplicates across multiple arrays with duplicates", () => {
    expect(intersection([1, 2, 2, 3], [2, 2, 3], [2])).toEqual([2]);
  });

  // ---------------------------------------------------------------------------
  // Empty result
  // ---------------------------------------------------------------------------

  it("returns empty array when no elements are shared", () => {
    expect(intersection([1], [2])).toEqual([]);
  });

  it("returns empty array when any input array is empty", () => {
    expect(intersection([1, 2], [])).toEqual([]);
  });

  it("returns empty array when first array is empty", () => {
    expect(intersection([], [1, 2])).toEqual([]);
  });

  // ---------------------------------------------------------------------------
  // Type coverage
  // ---------------------------------------------------------------------------

  it("works with string elements", () => {
    expect(intersection(["foo", "bar", "baz"], ["bar", "baz", "qux"])).toEqual(["bar", "baz"]);
  });

  it("works with boolean elements", () => {
    expect(intersection([true, false], [false])).toEqual([false]);
  });

  it("works with number elements including zero", () => {
    expect(intersection([0, 1, 2], [0, 2])).toEqual([0, 2]);
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  it("returns all elements when all arrays are identical", () => {
    expect(intersection([1, 2], [1, 2])).toEqual([1, 2]);
  });

  it("handles single-element arrays that match", () => {
    expect(intersection([7], [7], [7])).toEqual([7]);
  });

  it("handles single-element arrays that do not match", () => {
    expect(intersection([7], [8])).toEqual([]);
  });

  it("works with five or more arrays", () => {
    expect(
      intersection([1, 2, 3, 4, 5], [1, 2, 3], [1, 2, 4], [1, 2], [1, 2, 6])
    ).toEqual([1, 2]);
  });

  it("uses strict equality — same reference required for objects", () => {
    const obj = { x: 1 };
    const other = { x: 1 }; // different reference, same shape
    expect(intersection([obj, other], [obj])).toEqual([obj]);
    expect(intersection([obj], [other])).toEqual([]);
  });

  it("element appearing many times across arrays appears once in result", () => {
    const result = intersection([2, 2, 2], [2, 2], [2]);
    expect(result).toEqual([2]);
    expect(result).toHaveLength(1);
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the input arrays", () => {
    const a = [1, 2, 3];
    const b = [2, 3, 4];
    const copyA = [...a];
    const copyB = [...b];
    intersection(a, b);
    expect(a).toEqual(copyA);
    expect(b).toEqual(copyB);
  });

  it("does not mutate when three arrays are supplied", () => {
    const a = ["a", "b"];
    const b = ["b", "c"];
    const c = ["b", "d"];
    const copies = [[...a], [...b], [...c]];
    intersection(a, b, c);
    expect(a).toEqual(copies[0]);
    expect(b).toEqual(copies[1]);
    expect(c).toEqual(copies[2]);
  });

  // ---------------------------------------------------------------------------
  // Runtime TypeError
  // ---------------------------------------------------------------------------

  it("throws TypeError when called with fewer than two arrays via apply", () => {
    expect(() =>
      (intersection as (...args: unknown[][]) => unknown[]).apply(null, [[1, 2, 3]])
    ).toThrowError(TypeError);
  });

  it("TypeError message is descriptive", () => {
    try {
      (intersection as (...args: unknown[][]) => unknown[]).apply(null, [[1]]);
    } catch (err) {
      expect(err).toBeInstanceOf(TypeError);
      expect((err as TypeError).message).toMatch(/at least two arrays/);
    }
  });
});
