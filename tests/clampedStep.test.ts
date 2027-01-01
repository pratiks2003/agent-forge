import { describe, expect, it } from "vitest";
import { clampedStep } from "../src/math/clampedStep";

describe("clampedStep", () => {
  // ---------------------------------------------------------------------------
  // Happy-path: integer steps
  // ---------------------------------------------------------------------------
  it("snaps 37 to 25 with step=25", () => {
    expect(clampedStep(37, 0, 100, 25)).toBe(25);
  });

  it("snaps 63 to 75 with step=25", () => {
    expect(clampedStep(63, 0, 100, 25)).toBe(75);
  });

  it("snaps 50 to 50 (exact midpoint) with step=25", () => {
    expect(clampedStep(50, 0, 100, 25)).toBe(50);
  });

  it("returns min when value is below range", () => {
    expect(clampedStep(-5, 0, 100, 10)).toBe(0);
  });

  it("returns max when value is above range", () => {
    expect(clampedStep(105, 0, 100, 10)).toBe(100);
  });

  it("returns value exactly equal to min", () => {
    expect(clampedStep(0, 0, 100, 10)).toBe(0);
  });

  it("returns value exactly equal to max", () => {
    expect(clampedStep(100, 0, 100, 10)).toBe(100);
  });

  it("snaps a value inside the range to the nearest step", () => {
    expect(clampedStep(14, 0, 100, 10)).toBe(10);
    expect(clampedStep(16, 0, 100, 10)).toBe(20);
  });

  // ---------------------------------------------------------------------------
  // Floating-point steps
  // ---------------------------------------------------------------------------
  it("handles non-integer step (0.5)", () => {
    expect(clampedStep(1.3, 0, 2, 0.5)).toBe(1.5);
  });

  it("handles non-integer step (0.1) without drift", () => {
    // Without rounding, raw arithmetic would give 0.30000000000000004
    expect(clampedStep(0.31, 0, 1, 0.1)).toBe(0.3);
  });

  it("handles step=0.25 correctly", () => {
    expect(clampedStep(0.6, 0, 1, 0.25)).toBe(0.5);
    expect(clampedStep(0.7, 0, 1, 0.25)).toBe(0.75);
  });

  // ---------------------------------------------------------------------------
  // Edge: min === max
  // ---------------------------------------------------------------------------
  it("returns min when min === max, value inside", () => {
    expect(clampedStep(5, 5, 5, 1)).toBe(5);
  });

  it("returns min when min === max, value outside", () => {
    expect(clampedStep(99, 5, 5, 1)).toBe(5);
  });

  // ---------------------------------------------------------------------------
  // Edge: step larger than range
  // ---------------------------------------------------------------------------
  it("clamps to min when step > range width", () => {
    // Only valid quantised point from min=0 is 0; next would be 10 which > max=8
    expect(clampedStep(5, 0, 8, 10)).toBe(0);
  });

  // ---------------------------------------------------------------------------
  // Edge: negative ranges
  // ---------------------------------------------------------------------------
  it("works with a fully negative range", () => {
    // multiples of 3 from -10: -10, -7, -4, -1
    expect(clampedStep(-7, -10, -1, 3)).toBe(-7);
    expect(clampedStep(-5, -10, -1, 3)).toBe(-4);
  });

  // ---------------------------------------------------------------------------
  // Edge: large ranges with tiny steps (O(1) check)
  // ---------------------------------------------------------------------------
  it("handles very large ranges with step=1 in O(1)", () => {
    expect(clampedStep(500_000, 0, 1_000_000, 1)).toBe(500_000);
  });

  // ---------------------------------------------------------------------------
  // Edge: min with non-zero offset
  // ---------------------------------------------------------------------------
  it("snaps relative to min, not to 0", () => {
    // min=3, step=4 => valid: 3,7,11,15,...  value=9 => nearest is 7
    expect(clampedStep(9, 3, 20, 4)).toBe(7);
    // value=10 => nearest is 11
    expect(clampedStep(10, 3, 20, 4)).toBe(11);
  });

  // ---------------------------------------------------------------------------
  // Error: invalid step
  // ---------------------------------------------------------------------------
  it("throws RangeError when step is 0", () => {
    expect(() => clampedStep(5, 0, 10, 0)).toThrow(RangeError);
    expect(() => clampedStep(5, 0, 10, 0)).toThrow(/step/);
  });

  it("throws RangeError when step is negative", () => {
    expect(() => clampedStep(5, 0, 10, -1)).toThrow(RangeError);
    expect(() => clampedStep(5, 0, 10, -1)).toThrow(/step/);
  });

  it("throws RangeError when step is Infinity", () => {
    expect(() => clampedStep(5, 0, 10, Infinity)).toThrow(RangeError);
    expect(() => clampedStep(5, 0, 10, Infinity)).toThrow(/step/);
  });

  it("throws RangeError when step is NaN", () => {
    expect(() => clampedStep(5, 0, 10, NaN)).toThrow(RangeError);
    expect(() => clampedStep(5, 0, 10, NaN)).toThrow(/step/);
  });

  // ---------------------------------------------------------------------------
  // Error: min > max
  // ---------------------------------------------------------------------------
  it("throws RangeError when min > max", () => {
    expect(() => clampedStep(5, 10, 0, 1)).toThrow(RangeError);
    expect(() => clampedStep(5, 10, 0, 1)).toThrow(/min/);
    expect(() => clampedStep(5, 10, 0, 1)).toThrow(/max/);
  });

  // ---------------------------------------------------------------------------
  // Purity: inputs not mutated
  // ---------------------------------------------------------------------------
  it("does not mutate its arguments", () => {
    const v = 37;
    const mn = 0;
    const mx = 100;
    const st = 25;
    clampedStep(v, mn, mx, st);
    expect(v).toBe(37);
    expect(mn).toBe(0);
    expect(mx).toBe(100);
    expect(st).toBe(25);
  });
});
