import { describe, expect, it } from "vitest";
import { partition } from "../src/arrays/partition";

describe("partition", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("splits numbers into even and odd", () => {
    const [evens, odds] = partition([1, 2, 3, 4, 5], n => n % 2 === 0);
    expect(evens).toEqual([2, 4]);
    expect(odds).toEqual([1, 3, 5]);
  });

  it("splits strings by length", () => {
    const [long, short] = partition(["a", "bb", "ccc"], s => s.length > 1);
    expect(long).toEqual(["bb", "ccc"]);
    expect(short).toEqual(["a"]);
  });

  it("preserves relative order within each bucket", () => {
    const [pass, fail] = partition([5, 3, 1, 4, 2], n => n > 3);
    expect(pass).toEqual([5, 4]);
    expect(fail).toEqual([3, 1, 2]);
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  it("returns [[], []] for an empty array without invoking predicate", () => {
    let called = false;
    const [pass, fail] = partition([], () => { called = true; return true; });
    expect(pass).toEqual([]);
    expect(fail).toEqual([]);
    expect(called).toBe(false);
  });

  it("returns [all, []] when all elements pass", () => {
    const [pass, fail] = partition([1, 2, 3], () => true);
    expect(pass).toEqual([1, 2, 3]);
    expect(fail).toEqual([]);
  });

  it("returns [[], all] when no elements pass", () => {
    const [pass, fail] = partition([1, 2, 3], () => false);
    expect(pass).toEqual([]);
    expect(fail).toEqual([1, 2, 3]);
  });

  it("handles a single element that passes", () => {
    const [pass, fail] = partition([42], n => n === 42);
    expect(pass).toEqual([42]);
    expect(fail).toEqual([]);
  });

  it("handles a single element that fails", () => {
    const [pass, fail] = partition([42], n => n === 0);
    expect(pass).toEqual([]);
    expect(fail).toEqual([42]);
  });

  // ---------------------------------------------------------------------------
  // Index-aware predicate
  // ---------------------------------------------------------------------------

  it("forwards element index to the predicate", () => {
    const [pass, fail] = partition(["a", "b", "c"], (_el, i) => i % 2 === 0);
    expect(pass).toEqual(["a", "c"]);
    expect(fail).toEqual(["b"]);
  });

  it("forwards the original array reference to the predicate", () => {
    const src = [10, 20, 30];
    let receivedArray: readonly number[] | undefined;
    partition(src, (_el, _i, arr) => { receivedArray = arr; return true; });
    expect(receivedArray).toBe(src);
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the input array", () => {
    const input = [1, 2, 3, 4, 5];
    const copy = [...input];
    partition(input, n => n % 2 === 0);
    expect(input).toEqual(copy);
  });

  it("preserves object reference identity — does not deep-clone elements", () => {
    const a = { id: 1 };
    const b = { id: 2 };
    const c = { id: 3 };
    const [pass, fail] = partition([a, b, c], o => o.id % 2 !== 0);
    expect(pass[0]).toBe(a);
    expect(pass[1]).toBe(c);
    expect(fail[0]).toBe(b);
  });

  it("accepts a readonly (as const) array without widening", () => {
    const src = [1, 2, 3, 4] as const;
    const [pass, fail] = partition(src, n => n > 2);
    expect(pass).toEqual([3, 4]);
    expect(fail).toEqual([1, 2]);
  });

  // ---------------------------------------------------------------------------
  // Return type is a tuple [T[], T[]] — runtime structural check
  // ---------------------------------------------------------------------------

  it("returns exactly a two-element array (tuple)", () => {
    const result = partition([1, 2, 3], n => n > 1);
    expect(result).toHaveLength(2);
    expect(Array.isArray(result[0])).toBe(true);
    expect(Array.isArray(result[1])).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // Invalid arguments
  // ---------------------------------------------------------------------------

  it("throws TypeError when first argument is not an array (string)", () => {
    expect(() =>
      partition("hello" as unknown as string[], () => true),
    ).toThrow(TypeError);
  });

  it("throws TypeError with descriptive message when first arg is not an array", () => {
    expect(() =>
      partition(null as unknown as never[], () => true),
    ).toThrow("partition: expected an array as the first argument");
  });

  it("throws TypeError when first argument is an object", () => {
    expect(() =>
      partition({} as unknown as never[], () => true),
    ).toThrow(TypeError);
  });

  it("throws TypeError when predicate is not a function", () => {
    expect(() =>
      partition([1, 2, 3], null as unknown as () => boolean),
    ).toThrow(TypeError);
  });

  it("throws TypeError with descriptive message when predicate is not a function", () => {
    expect(() =>
      partition([1, 2, 3], 42 as unknown as () => boolean),
    ).toThrow("partition: expected a function as the predicate");
  });

  it("throws TypeError when predicate is a string", () => {
    expect(() =>
      partition([1, 2], "even" as unknown as () => boolean),
    ).toThrow(TypeError);
  });
});
