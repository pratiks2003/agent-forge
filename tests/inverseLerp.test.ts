import { describe, expect, it } from "vitest";
import { inverseLerp } from "../src/math/inverseLerp";

describe("inverseLerp", () => {
  // ---------------------------------------------------------------------------
  // Basic cases
  // ---------------------------------------------------------------------------

  it("returns 0 when value === a", () => {
    expect(inverseLerp(0, 10, 0)).toBe(0);
  });

  it("returns 1 when value === b", () => {
    expect(inverseLerp(0, 10, 10)).toBe(1);
  });

  it("returns 0.5 for the midpoint of a range", () => {
    expect(inverseLerp(0, 10, 5)).toBe(0.5);
  });

  it("returns 0.25 for a quarter of the range", () => {
    expect(inverseLerp(0, 100, 25)).toBe(0.25);
  });

  it("returns 0.75 for three quarters of the range", () => {
    expect(inverseLerp(0, 100, 75)).toBe(0.75);
  });

  // ---------------------------------------------------------------------------
  // Extrapolation (unclamped)
  // ---------------------------------------------------------------------------

  it("returns a value > 1 when value is above b (extrapolation above)", () => {
    expect(inverseLerp(0, 10, 15)).toBe(1.5);
  });

  it("returns a value > 1 for larger extrapolation above", () => {
    expect(inverseLerp(0, 10, 20)).toBe(2);
  });

  it("returns a negative value when value is below a (extrapolation below)", () => {
    expect(inverseLerp(0, 10, -5)).toBe(-0.5);
  });

  // ---------------------------------------------------------------------------
  // Negative ranges
  // ---------------------------------------------------------------------------

  it("works correctly with negative ranges: midpoint", () => {
    expect(inverseLerp(-10, -2, -6)).toBe(0.5);
  });

  it("works correctly with negative ranges: start", () => {
    expect(inverseLerp(-10, -2, -10)).toBe(0);
  });

  it("works correctly with negative ranges: end", () => {
    expect(inverseLerp(-10, -2, -2)).toBe(1);
  });

  // ---------------------------------------------------------------------------
  // Descending range (a > b)
  // ---------------------------------------------------------------------------

  it("returns 0 when value === a in a descending range", () => {
    expect(inverseLerp(10, 0, 10)).toBe(0);
  });

  it("returns 1 when value === b in a descending range", () => {
    expect(inverseLerp(10, 0, 0)).toBe(1);
  });

  it("returns 0.3 for inverseLerp(10, 0, 7) — descending range", () => {
    expect(inverseLerp(10, 0, 7)).toBeCloseTo(0.3, 10);
  });

  it("returns 0.5 for the midpoint of a descending range", () => {
    expect(inverseLerp(10, 0, 5)).toBe(0.5);
  });

  // ---------------------------------------------------------------------------
  // Floating-point ranges and values
  // ---------------------------------------------------------------------------

  it("works with floating-point ranges: midpoint", () => {
    expect(inverseLerp(0.0, 1.0, 0.5)).toBe(0.5);
  });

  it("works with floating-point ranges: quarter point", () => {
    expect(inverseLerp(0.0, 1.0, 0.25)).toBe(0.25);
  });

  it("works with non-unit floating-point ranges", () => {
    expect(inverseLerp(1.5, 4.5, 3.0)).toBeCloseTo(0.5, 10);
  });

  // ---------------------------------------------------------------------------
  // Large numbers (numerical stability)
  // ---------------------------------------------------------------------------

  it("remains numerically stable with very large numbers", () => {
    expect(inverseLerp(0, 1e15, 5e14)).toBeCloseTo(0.5, 10);
  });

  it("works with large negative to large positive range", () => {
    expect(inverseLerp(-1e12, 1e12, 0)).toBeCloseTo(0.5, 10);
  });

  // ---------------------------------------------------------------------------
  // Non-finite inputs (NaN / Infinity propagation)
  // ---------------------------------------------------------------------------

  it("propagates NaN when value is NaN", () => {
    expect(inverseLerp(0, 10, NaN)).toBeNaN();
  });

  it("propagates NaN when a is NaN", () => {
    expect(inverseLerp(NaN, 10, 5)).toBeNaN();
  });

  it("propagates NaN when b is NaN", () => {
    expect(inverseLerp(0, NaN, 5)).toBeNaN();
  });

  it("propagates Infinity when value is Infinity", () => {
    expect(inverseLerp(0, 10, Infinity)).toBe(Infinity);
  });

  it("propagates -Infinity when value is -Infinity", () => {
    expect(inverseLerp(0, 10, -Infinity)).toBe(-Infinity);
  });

  // ---------------------------------------------------------------------------
  // RangeError when a === b
  // ---------------------------------------------------------------------------

  it("throws RangeError when a === b", () => {
    expect(() => inverseLerp(5, 5, 5)).toThrowError(RangeError);
  });

  it("throws RangeError with descriptive message when a === b", () => {
    expect(() => inverseLerp(5, 5, 3)).toThrow(
      "inverseLerp: a and b must be distinct"
    );
  });

  it("throws RangeError when a === b === 0", () => {
    expect(() => inverseLerp(0, 0, 0)).toThrowError(RangeError);
  });

  // ---------------------------------------------------------------------------
  // Purity / immutability
  // ---------------------------------------------------------------------------

  it("does not mutate its arguments (purity check)", () => {
    const a = 0;
    const b = 10;
    const value = 5;
    inverseLerp(a, b, value);
    expect(a).toBe(0);
    expect(b).toBe(10);
    expect(value).toBe(5);
  });
});
