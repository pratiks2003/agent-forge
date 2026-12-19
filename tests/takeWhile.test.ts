import { describe, expect, it, vi } from "vitest";
import { takeWhile, dropWhile } from "../src/arrays/takeWhile";

describe("takeWhile", () => {
  it("returns leading elements while predicate is true", () => {
    expect(takeWhile([1, 2, 3, 4, 1], (n) => n < 4)).toEqual([1, 2, 3]);
  });

  it("returns empty array for empty input", () => {
    expect(takeWhile([], () => true)).toEqual([]);
  });

  it("returns empty array when first element fails predicate", () => {
    expect(takeWhile([5, 1, 2], (n) => n < 4)).toEqual([]);
  });

  it("returns full shallow copy when all elements pass predicate", () => {
    const input = [1, 2, 3];
    const result = takeWhile(input, () => true);
    expect(result).toEqual([1, 2, 3]);
    expect(result).not.toBe(input);
  });

  it("handles single-element array where element passes", () => {
    expect(takeWhile([7], (n) => n > 0)).toEqual([7]);
  });

  it("handles single-element array where element fails", () => {
    expect(takeWhile([7], (n) => n < 0)).toEqual([]);
  });

  it("passes (element, index, array) correctly to predicate", () => {
    const calls: Array<[number, number, readonly number[]]> = [];
    const arr = [10, 20, 5, 30];
    takeWhile(arr, (el, i, a) => {
      calls.push([el, i, a]);
      return i < 2;
    });
    expect(calls).toEqual([
      [10, 0, arr],
      [20, 1, arr],
      [5, 2, arr],
    ]);
  });

  it("stops early — predicate called only until first failure", () => {
    const spy = vi.fn((n: number) => n < 3);
    takeWhile([1, 2, 5, 4, 1], spy);
    expect(spy).toHaveBeenCalledTimes(3);
  });

  it("works with index-based predicate", () => {
    expect(takeWhile([10, 20, 5, 30], (_, i) => i < 2)).toEqual([10, 20]);
  });

  it("does not mutate a frozen input array", () => {
    const frozen = Object.freeze([1, 2, 3, 4]);
    expect(() => takeWhile(frozen, (n) => n < 3)).not.toThrow();
    expect(frozen).toEqual([1, 2, 3, 4]);
  });

  it("works with union types", () => {
    const arr: Array<string | number> = ["a", "b", 1, "c"];
    const result = takeWhile<string | number>(arr, (el) => typeof el === "string");
    expect(result).toEqual(["a", "b"]);
  });

  it("works with as-const tuple", () => {
    const arr = [1, 2, 3] as const;
    expect(takeWhile(arr, (n) => n < 3)).toEqual([1, 2]);
  });

  it("throws TypeError when first argument is not an array", () => {
    expect(() => takeWhile(null as unknown as number[], () => true)).toThrow(TypeError);
    expect(() => takeWhile("abc" as unknown as number[], () => true)).toThrow(TypeError);
  });

  it("throws TypeError when predicate is not a function", () => {
    expect(() => takeWhile([1, 2], null as unknown as () => boolean)).toThrow(TypeError);
  });
});

describe("dropWhile", () => {
  it("drops leading elements while predicate is true", () => {
    expect(dropWhile([1, 2, 3, 4, 1], (n) => n < 4)).toEqual([4, 1]);
  });

  it("returns empty array for empty input", () => {
    expect(dropWhile([], () => true)).toEqual([]);
  });

  it("returns full shallow copy when first element fails predicate", () => {
    const input = [5, 1, 2];
    const result = dropWhile(input, (n) => n < 4);
    expect(result).toEqual([5, 1, 2]);
    expect(result).not.toBe(input);
  });

  it("returns empty array when all elements pass predicate", () => {
    expect(dropWhile([1, 2, 3], () => true)).toEqual([]);
  });

  it("handles single-element array where element passes", () => {
    expect(dropWhile([7], (n) => n > 0)).toEqual([]);
  });

  it("handles single-element array where element fails", () => {
    expect(dropWhile([7], (n) => n < 0)).toEqual([7]);
  });

  it("passes (element, index, array) correctly to predicate", () => {
    const calls: Array<[number, number, readonly number[]]> = [];
    const arr = [1, 2, 5, 30];
    dropWhile(arr, (el, i, a) => {
      calls.push([el, i, a]);
      return el < 4;
    });
    expect(calls).toEqual([
      [1, 0, arr],
      [2, 1, arr],
      [5, 2, arr],
    ]);
  });

  it("stops early — predicate called only until first failure", () => {
    const spy = vi.fn((n: number) => n < 3);
    dropWhile([1, 2, 5, 4, 1], spy);
    expect(spy).toHaveBeenCalledTimes(3);
  });

  it("works with index-based predicate", () => {
    expect(dropWhile([10, 20, 5, 30], (_, i) => i < 2)).toEqual([5, 30]);
  });

  it("does not mutate a frozen input array", () => {
    const frozen = Object.freeze([1, 2, 3, 4]);
    expect(() => dropWhile(frozen, (n) => n < 3)).not.toThrow();
    expect(frozen).toEqual([1, 2, 3, 4]);
  });

  it("works with union types", () => {
    const arr: Array<string | number> = ["a", "b", 1, "c"];
    const result = dropWhile<string | number>(arr, (el) => typeof el === "string");
    expect(result).toEqual([1, "c"]);
  });

  it("works with as-const tuple", () => {
    const arr = [1, 2, 3] as const;
    expect(dropWhile(arr, (n) => n < 3)).toEqual([3]);
  });

  it("throws TypeError when first argument is not an array", () => {
    expect(() => dropWhile(null as unknown as number[], () => true)).toThrow(TypeError);
    expect(() => dropWhile(42 as unknown as number[], () => true)).toThrow(TypeError);
  });

  it("throws TypeError when predicate is not a function", () => {
    expect(() => dropWhile([1, 2], null as unknown as () => boolean)).toThrow(TypeError);
  });
});

describe("takeWhile + dropWhile reconstruction", () => {
  it("concatenation always reconstructs the original array", () => {
    const cases: Array<[readonly number[], (n: number) => boolean]> = [
      [[1, 2, 3, 4, 1], (n) => n < 4],
      [[], (n) => n > 0],
      [[5, 6, 7], (n) => n < 4],
      [[1, 2, 3], () => true],
      [[10, 20, 5, 30], (_, i) => (i as unknown as boolean, (i as unknown as number) < 2)],
    ];
    for (const [arr, pred] of cases) {
      const reconstructed = [...takeWhile(arr, pred), ...dropWhile(arr, pred)];
      expect(reconstructed).toEqual([...arr]);
    }
  });

  it("reconstruction with index-based predicate", () => {
    const arr = [10, 20, 5, 30];
    const pred = (_: number, i: number) => i < 2;
    expect([...takeWhile(arr, pred), ...dropWhile(arr, pred)]).toEqual(arr);
  });
});
