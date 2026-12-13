import { describe, expect, it } from "vitest";
import { stddev } from "../src/math/stddev";

describe("stddev", () => {
  // ---------------------------------------------------------------------------
  // Population variant (default)
  // ---------------------------------------------------------------------------

  it("returns exactly 2 for the canonical example [2,4,4,4,5,5,7,9] (population)", () => {
    expect(stddev([2, 4, 4, 4, 5, 5, 7, 9])).toBe(2);
  });

  it("returns 0 for a single-element array (population)", () => {
    expect(stddev([42])).toBe(0);
  });

  it("returns 0 when all values are identical (population)", () => {
    expect(stddev([7, 7, 7, 7])).toBe(0);
  });

  it("handles negative numbers (population): stddev([-3,-1,1,3]) === sqrt(5)", () => {
    expect(stddev([-3, -1, 1, 3])).toBeCloseTo(Math.sqrt(5), 10);
  });

  it("handles floating-point inputs (population)", () => {
    expect(stddev([0.1, 0.2, 0.3])).toBeCloseTo(
      Math.sqrt(((0.1 - 0.2) ** 2 + (0.2 - 0.2) ** 2 + (0.3 - 0.2) ** 2) / 3),
      10
    );
  });

  it("handles large nearly-equal values without catastrophic cancellation (population)", () => {
    const result = stddev([1e15 + 1, 1e15 - 1]);
    expect(result).toBeCloseTo(1, 10);
  });

  it("explicit 'population' variant matches default", () => {
    const arr = [2, 4, 4, 4, 5, 5, 7, 9];
    expect(stddev(arr, "population")).toBe(stddev(arr));
  });

  // ---------------------------------------------------------------------------
  // Sample variant
  // ---------------------------------------------------------------------------

  it("returns ~2.138 for [2,4,4,4,5,5,7,9] (sample)", () => {
    expect(stddev([2, 4, 4, 4, 5, 5, 7, 9], "sample")).toBeCloseTo(2.1380899352993947, 10);
  });

  it("returns 0 for two identical values (sample)", () => {
    expect(stddev([5, 5], "sample")).toBe(0);
  });

  it("handles negative numbers (sample)", () => {
    expect(stddev([-3, -1, 1, 3], "sample")).toBeCloseTo(Math.sqrt(20 / 3), 10);
  });

  it("sample stddev is larger than population stddev for the same input", () => {
    const arr = [1, 2, 3, 4, 5];
    expect(stddev(arr, "sample")).toBeGreaterThan(stddev(arr, "population"));
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the input array", () => {
    const arr = [3, 1, 4, 1, 5, 9];
    const copy = [...arr];
    stddev(arr);
    expect(arr).toEqual(copy);
  });

  it("accepts a readonly array without mutation", () => {
    const arr: readonly number[] = [1, 2, 3, 4, 5];
    expect(() => stddev(arr)).not.toThrow();
  });

  // ---------------------------------------------------------------------------
  // RangeError — empty array
  // ---------------------------------------------------------------------------

  it("throws RangeError for an empty array", () => {
    expect(() => stddev([])).toThrowError(RangeError);
  });

  it("throws RangeError with a descriptive message for an empty array", () => {
    expect(() => stddev([])).toThrow(/non-empty/);
  });

  // ---------------------------------------------------------------------------
  // RangeError — sample with fewer than 2 elements
  // ---------------------------------------------------------------------------

  it("throws RangeError for sample variant with a single element", () => {
    expect(() => stddev([42], "sample")).toThrowError(RangeError);
  });

  it("throws RangeError with descriptive message for sample variant with single element", () => {
    expect(() => stddev([42], "sample")).toThrow(/sample/);
  });

  // ---------------------------------------------------------------------------
  // TypeError — non-array input
  // ---------------------------------------------------------------------------

  it("throws TypeError when values is not an array (number)", () => {
    expect(() => stddev(42 as unknown as number[])).toThrowError(TypeError);
  });

  it("throws TypeError when values is null", () => {
    expect(() => stddev(null as unknown as number[])).toThrowError(TypeError);
  });

  it("throws TypeError when values is undefined", () => {
    expect(() => stddev(undefined as unknown as number[])).toThrowError(TypeError);
  });

  it("throws TypeError with descriptive message when values is not an array", () => {
    expect(() => stddev("oops" as unknown as number[])).toThrow(/must be an array/);
  });

  // ---------------------------------------------------------------------------
  // TypeError — non-finite elements
  // ---------------------------------------------------------------------------

  it("throws TypeError when an element is NaN", () => {
    expect(() => stddev([1, NaN, 3])).toThrowError(TypeError);
  });

  it("throws TypeError when an element is Infinity", () => {
    expect(() => stddev([1, Infinity, 3])).toThrowError(TypeError);
  });

  it("throws TypeError when an element is -Infinity", () => {
    expect(() => stddev([1, -Infinity, 3])).toThrowError(TypeError);
  });

  it("throws TypeError with descriptive message including index for non-finite element", () => {
    expect(() => stddev([1, 2, NaN])).toThrow(/index 2/);
  });
});
