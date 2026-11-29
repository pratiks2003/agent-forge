import { describe, expect, it } from "vitest";
import { median } from "../src/math/median";

describe("median", () => {
  // ---------------------------------------------------------------------------
  // Happy path — odd-length arrays
  // ---------------------------------------------------------------------------

  it("returns the middle element for an odd-length unsorted array", () => {
    expect(median([3, 1, 2])).toBe(2);
  });

  it("returns the middle element for an odd-length already-sorted array", () => {
    expect(median([1, 2, 3])).toBe(2);
  });

  it("returns the middle element for a reverse-sorted odd-length array", () => {
    expect(median([5, 4, 3, 2, 1])).toBe(3);
  });

  it("returns the single element for a one-element array", () => {
    expect(median([42])).toBe(42);
  });

  // ---------------------------------------------------------------------------
  // Happy path — even-length arrays
  // ---------------------------------------------------------------------------

  it("returns the mean of the two middle elements for an even-length array", () => {
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });

  it("returns the mean of two middle elements for an already-sorted even-length array", () => {
    expect(median([1, 2, 3, 4])).toBe(2.5);
  });

  it("returns the mean of two middle elements for a reverse-sorted even-length array", () => {
    expect(median([4, 3, 2, 1])).toBe(2.5);
  });

  it("returns the correct median for a two-element array", () => {
    expect(median([10, 20])).toBe(15);
  });

  // ---------------------------------------------------------------------------
  // Duplicate values
  // ---------------------------------------------------------------------------

  it("returns the value when all elements are identical", () => {
    expect(median([5, 5, 5])).toBe(5);
  });

  it("handles duplicates correctly in an even-length array", () => {
    expect(median([2, 2, 4, 4])).toBe(3);
  });

  // ---------------------------------------------------------------------------
  // Negative numbers
  // ---------------------------------------------------------------------------

  it("handles negative numbers (odd-length)", () => {
    expect(median([-3, -1, -2])).toBe(-2);
  });

  it("handles negative numbers (even-length)", () => {
    expect(median([-4, -3, -2, -1])).toBe(-2.5);
  });

  it("handles a mix of negative and positive numbers", () => {
    expect(median([-2, -1, 0, 1, 2])).toBe(0);
  });

  // ---------------------------------------------------------------------------
  // Floating-point inputs
  // ---------------------------------------------------------------------------

  it("returns the correct median for float inputs (odd-length)", () => {
    expect(median([0.1, 0.3, 0.2])).toBeCloseTo(0.2);
  });

  it("returns the correct median for float inputs (even-length)", () => {
    expect(median([0.1, 0.2, 0.3, 0.4])).toBeCloseTo(0.25);
  });

  // ---------------------------------------------------------------------------
  // Large integers (numerical stability)
  // ---------------------------------------------------------------------------

  it("handles large integers without overflow (even-length)", () => {
    const a = Number.MAX_SAFE_INTEGER - 1;
    const b = Number.MAX_SAFE_INTEGER;
    // lo + (hi - lo) / 2 should give the correct midpoint
    expect(median([b, a])).toBe(a + (b - a) / 2);
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the original array", () => {
    const input = [3, 1, 2];
    const copy = [...input];
    median(input);
    expect(input).toEqual(copy);
  });

  it("does not mutate a readonly (as const) array", () => {
    const input = [5, 3, 4, 1, 2] as const;
    const result = median(input);
    expect(result).toBe(3);
    // Verify original order unchanged
    expect(Array.from(input)).toEqual([5, 3, 4, 1, 2]);
  });

  // ---------------------------------------------------------------------------
  // Error handling
  // ---------------------------------------------------------------------------

  it("throws RangeError for an empty array", () => {
    expect(() => median([])).toThrowError(RangeError);
  });

  it("throws RangeError with a descriptive message for an empty array", () => {
    expect(() => median([])).toThrowError("median requires a non-empty array");
  });
});
