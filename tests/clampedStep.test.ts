import { describe, expect, it } from "vitest";
import { clampedStep } from "../src/math/clampedStep";

describe("clampedStep", () => {
  // ---------------------------------------------------------------------------
  // Happy path — integer steps
  // ---------------------------------------------------------------------------

  it("snaps 37 to 25 with step=25 in [0,100]", () => {
    expect(clampedStep(37, 0, 100, 25)).toBe(25);
  });

  it("snaps 63 to 75 with step=25 in [0,100]", () => {
    expect(clampedStep(63, 0, 100, 25)).toBe(75);
  });

  it("snaps 50 to 50 (exact midpoint) with step=25 in [0,100]", () => {
    expect(clampedStep(50, 0, 100, 25)).toBe(50);
  });

  it("returns min when value is below min", () => {
    expect(clampedStep(-5, 0, 100, 10)).toBe(0);
  });

  it("returns max when value is above max", () => {
    expect(clampedStep(105, 0, 100, 10)).toBe(100);
  });

  it("returns exact value when already on a step boundary", () => {
    expect(clampedStep(40, 0, 100, 10)).toBe(40);
  });

  it("returns min when value equals min", () => {
    expect(clampedStep(0, 0, 100, 10)).toBe(0);
  });

  it("returns max when value equals max", () => {
    expect(clampedStep(100, 0, 100, 10)).toBe(100);
  });

  // ---------------------------------------------------------------------------
  // Floating-point steps
  // ---------------------------------------------------------------------------

  it("snaps 1.3 to 1.5 with step=0.5 in [0,2]", () => {
    expect(clampedStep(1.3, 0, 2, 0.5)).toBe(1.5);
  });

  it("suppresses floating-point drift with step=0.1", () => {
    // Without rounding, 3 * 0.1 = 0.30000000000000004
    expect(clampedStep(0.31, 0, 1, 0.1)).toBe(0.3);
  });

  it("suppresses floating-point drift with step=0.3", () => {
    expect(clampedStep(0.61, 0, 3, 0.3)).toBe(0.6);
  });

  it("handles step=0.25 fractional boundary", () => {
    expect(clampedStep(0.9, 0, 2, 0.25)).toBe(1.0);
  });

  // ---------------------------------------------------------------------------
  // Degenerate range: min === max
  // ---------------------------------------------------------------------------

  it("returns min when min === max regardless of value", () => {
    expect(clampedStep(50, 5, 5, 1)).toBe(5);
  });

  it("returns min when min === max and value is far outside range", () => {
    expect(clampedStep(1000, 7, 7, 3)).toBe(7);
  });

  // ---------------------------------------------------------------------------
  // Step larger than range
  // ---------------------------------------------------------------------------

  it("returns min when step is larger than the range and value is low", () => {
    expect(clampedStep(5, 0, 8, 10)).toBe(0);
  });

  it("returns min when step equals range width and value is at midpoint", () => {
    // step=8, range=[0,8]; nearest multiple from min=0 is 0 or 8; both clamped to [0,8]
    // Math.round(4/8)*8 = 0, clamped = 0
    expect(clampedStep(3, 0, 8, 8)).toBe(0);
  });

  // ---------------------------------------------------------------------------
  // Negative ranges
  // ---------------------------------------------------------------------------

  it("handles fully negative range: snaps -7 in [-10,-1] step=3", () => {
    // Multiples from min=-10: -10, -7, -4, -1; -7 is exact
    expect(clampedStep(-7, -10, -1, 3)).toBe(-7);
  });

  it("handles fully negative range: snaps -5 in [-10,-1] step=3", () => {
    // -5 is between -7 and -4; distance to -4 is 1, to -7 is 2 → snaps to -4
    expect(clampedStep(-5, -10, -1, 3)).toBe(-4);
  });

  it("handles range crossing zero", () => {
    expect(clampedStep(-1, -5, 5, 2)).toBe(-2);
  });

  // ---------------------------------------------------------------------------
  // Large values remain O(1)
  // ---------------------------------------------------------------------------

  it("handles very large range with step=1 without looping", () => {
    expect(clampedStep(500000, 0, 1000000, 1)).toBe(500000);
  });

  it("handles very large range with large step", () => {
    expect(clampedStep(750000, 0, 1000000, 250000)).toBe(750000);
  });

  // ---------------------------------------------------------------------------
  // Error cases
  // ---------------------------------------------------------------------------

  it("throws RangeError when step is 0", () => {
    expect(() => clampedStep(5, 0, 10, 0)).toThrowError(RangeError);
  });

  it("throws RangeError message contains 'step' when step <= 0", () => {
    expect(() => clampedStep(5, 0, 10, -1)).toThrow(/step/);
  });

  it("throws RangeError when step is Infinity", () => {
    expect(() => clampedStep(5, 0, 10, Infinity)).toThrowError(RangeError);
  });

  it("throws RangeError when step is NaN", () => {
    expect(() => clampedStep(5, 0, 10, NaN)).toThrowError(RangeError);
  });

  it("throws RangeError when step is negative", () => {
    expect(() => clampedStep(5, 0, 10, -5)).toThrowError(RangeError);
  });

  it("throws RangeError when min > max", () => {
    expect(() => clampedStep(5, 10, 0, 1)).toThrowError(RangeError);
  });

  it("throws RangeError message contains 'min' and 'max' when min > max", () => {
    expect(() => clampedStep(5, 10, 0, 1)).toThrow(/min/);
    expect(() => clampedStep(5, 10, 0, 1)).toThrow(/max/);
  });

  // ---------------------------------------------------------------------------
  // Immutability (pure function — no mutation possible for primitives,
  // but we verify the call does not throw unexpectedly for in-range values)
  // ---------------------------------------------------------------------------

  it("is a pure function: same inputs always yield same output", () => {
    const result1 = clampedStep(37, 0, 100, 25);
    const result2 = clampedStep(37, 0, 100, 25);
    expect(result1).toBe(result2);
  });
});
