import { describe, expect, it } from "vitest";
import { minMax } from "../src/math/minMax";

describe("minMax", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("returns correct [min, max] for a typical array", () => {
    expect(minMax([3, 1, 4, 1, 5, 9, 2, 6])).toEqual([1, 9]);
  });

  it("returns correct [min, max] for mixed positive/negative values", () => {
    expect(minMax([-7, 0, 7])).toEqual([-7, 7]);
  });

  it("returns [v, v] for a single-element array", () => {
    expect(minMax([42])).toEqual([42, 42]);
  });

  it("returns correct result for all-negative values", () => {
    expect(minMax([-5, -2, -8, -1])).toEqual([-8, -1]);
  });

  it("returns [v, v] when all elements are equal", () => {
    expect(minMax([7, 7, 7])).toEqual([7, 7]);
  });

  it("handles two-element array where first is larger", () => {
    expect(minMax([10, 2])).toEqual([2, 10]);
  });

  it("handles two-element array where first is smaller", () => {
    expect(minMax([2, 10])).toEqual([2, 10]);
  });

  // ---------------------------------------------------------------------------
  // Infinity / -Infinity
  // ---------------------------------------------------------------------------

  it("handles -Infinity and Infinity as valid values", () => {
    expect(minMax([-Infinity, 0, Infinity])).toEqual([-Infinity, Infinity]);
  });

  it("handles array containing only Infinity", () => {
    expect(minMax([Infinity])).toEqual([Infinity, Infinity]);
  });

  it("handles array containing only -Infinity", () => {
    expect(minMax([-Infinity])).toEqual([-Infinity, -Infinity]);
  });

  it("handles mix of -Infinity and regular numbers", () => {
    expect(minMax([-Infinity, -100, 0, 100])).toEqual([-Infinity, 100]);
  });

  // ---------------------------------------------------------------------------
  // NaN propagation
  // ---------------------------------------------------------------------------

  it("propagates NaN when first element is NaN", () => {
    const [mn, mx] = minMax([NaN, 1, 2]);
    expect(mn).toBeNaN();
    expect(mx).toBeNaN();
  });

  it("propagates NaN when NaN is in the middle", () => {
    const [mn, mx] = minMax([1, NaN, 2]);
    expect(mn).toBeNaN();
    expect(mx).toBeNaN();
  });

  it("propagates NaN when last element is NaN", () => {
    const [mn, mx] = minMax([1, 2, NaN]);
    expect(mn).toBeNaN();
    expect(mx).toBeNaN();
  });

  it("propagates NaN for a single-element NaN array", () => {
    const [mn, mx] = minMax([NaN]);
    expect(mn).toBeNaN();
    expect(mx).toBeNaN();
  });

  // ---------------------------------------------------------------------------
  // Boundary numeric values
  // ---------------------------------------------------------------------------

  it("handles Number.MAX_SAFE_INTEGER and Number.MIN_SAFE_INTEGER", () => {
    expect(
      minMax([Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER]),
    ).toEqual([Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]);
  });

  it("handles Number.MAX_VALUE and Number.MIN_VALUE", () => {
    expect(minMax([Number.MAX_VALUE, Number.MIN_VALUE])).toEqual([
      Number.MIN_VALUE,
      Number.MAX_VALUE,
    ]);
  });

  // ---------------------------------------------------------------------------
  // Large array — no stack overflow
  // ---------------------------------------------------------------------------

  it("handles a very large array (100 000 elements) without stack overflow", () => {
    const size = 100_000;
    const arr = Array.from({ length: size }, (_, i) => i);
    expect(minMax(arr)).toEqual([0, size - 1]);
  });

  it("handles large array with known min/max at extremes", () => {
    const arr = Array.from({ length: 50_000 }, () => 5);
    arr[0] = -999;
    arr[arr.length - 1] = 999;
    expect(minMax(arr)).toEqual([-999, 999]);
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the input array", () => {
    const input = [3, 1, 4, 1, 5, 9];
    const copy = [...input];
    minMax(input);
    expect(input).toEqual(copy);
  });

  // ---------------------------------------------------------------------------
  // TypeError — non-array input
  // ---------------------------------------------------------------------------

  it("throws TypeError when argument is null", () => {
    expect(() => minMax(null as unknown as number[])).toThrowError(TypeError);
  });

  it("throws TypeError when argument is undefined", () => {
    expect(() => minMax(undefined as unknown as number[])).toThrowError(TypeError);
  });

  it("throws TypeError when argument is a number", () => {
    expect(() => minMax(42 as unknown as number[])).toThrowError(TypeError);
  });

  it("throws TypeError when argument is an object", () => {
    expect(() => minMax({} as unknown as number[])).toThrowError(TypeError);
  });

  it("throws TypeError with a descriptive message", () => {
    expect(() => minMax("hello" as unknown as number[])).toThrow(
      /minMax: first argument must be an array/,
    );
  });

  // ---------------------------------------------------------------------------
  // RangeError — empty array
  // ---------------------------------------------------------------------------

  it("throws RangeError for an empty array", () => {
    expect(() => minMax([])).toThrowError(RangeError);
  });

  it("throws RangeError with a descriptive message for empty array", () => {
    expect(() => minMax([])).toThrow(
      /minMax: array must contain at least one element/,
    );
  });
});
