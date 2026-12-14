import { describe, expect, it } from "vitest";
import { clampedMap } from "../src/math/clampedMap";

describe("clampedMap", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("maps mid-point of [0, 10] to mid-point of [0, 100]", () => {
    expect(clampedMap(5, 0, 10, 0, 100)).toBe(50);
  });

  it("maps inMin to outMin exactly", () => {
    expect(clampedMap(0, 0, 1, -1, 1)).toBe(-1);
  });

  it("maps inMax to outMax exactly", () => {
    expect(clampedMap(1, 0, 1, -1, 1)).toBe(1);
  });

  it("maps mid-point of [0, 1] to 0 in [-1, 1]", () => {
    expect(clampedMap(0.5, 0, 1, -1, 1)).toBe(0);
  });

  it("handles negative input ranges", () => {
    expect(clampedMap(-5, -10, 0, 0, 100)).toBe(50);
  });

  it("handles inverted output range", () => {
    expect(clampedMap(0.25, 0, 1, 100, 0)).toBe(75);
  });

  // ---------------------------------------------------------------------------
  // Out-of-range (unclamped)
  // ---------------------------------------------------------------------------

  it("extrapolates above inMax when clamp is false", () => {
    expect(clampedMap(15, 0, 10, 0, 100)).toBe(150);
  });

  it("extrapolates below inMin when clamp is false", () => {
    expect(clampedMap(-5, 0, 10, 0, 100)).toBe(-50);
  });

  // ---------------------------------------------------------------------------
  // Out-of-range (clamped)
  // ---------------------------------------------------------------------------

  it("clamps result to outMax when value exceeds inMax", () => {
    expect(clampedMap(15, 0, 10, 0, 100, true)).toBe(100);
  });

  it("clamps result to outMin when value is below inMin", () => {
    expect(clampedMap(-5, 0, 10, 0, 100, true)).toBe(0);
  });

  // ---------------------------------------------------------------------------
  // Clamped with inverted output range (outMin > outMax)
  // ---------------------------------------------------------------------------

  it("clamps to actual numeric bounds when output range is inverted and value exceeds inMax", () => {
    // outMin=100, outMax=0 → actual bounds [0, 100]
    // value=15 → t=1.5 → mapped = 100 + 1.5 * (0 - 100) = -50 → clamped to 0
    expect(clampedMap(15, 0, 10, 100, 0, true)).toBe(0);
  });

  it("clamps to actual numeric bounds when output range is inverted and value is below inMin", () => {
    // outMin=100, outMax=0 → actual bounds [0, 100]
    // value=-5 → t=-0.5 → mapped = 100 + (-0.5) * (0 - 100) = 150 → clamped to 100
    expect(clampedMap(-5, 0, 10, 100, 0, true)).toBe(100);
  });

  // ---------------------------------------------------------------------------
  // Degenerate input range
  // ---------------------------------------------------------------------------

  it("throws RangeError when inMin === inMax", () => {
    expect(() => clampedMap(5, 3, 3, 0, 100)).toThrowError(RangeError);
  });

  it("throws RangeError with the expected message when inMin === inMax", () => {
    expect(() => clampedMap(5, 3, 3, 0, 100)).toThrow(
      "clampedMap: inMin and inMax must not be equal",
    );
  });

  it("throws when all input range values are 0", () => {
    // inMin === inMax === 0, which is degenerate
    expect(() => clampedMap(0, 0, 0, 0, 1)).toThrowError(RangeError);
  });

  // ---------------------------------------------------------------------------
  // Degenerate output range (outMin === outMax)
  // ---------------------------------------------------------------------------

  it("returns outMin for any value when outMin === outMax", () => {
    expect(clampedMap(5, 0, 10, 42, 42)).toBe(42);
  });

  it("returns outMin for out-of-range value when outMin === outMax", () => {
    expect(clampedMap(999, 0, 10, 7, 7)).toBe(7);
  });

  // ---------------------------------------------------------------------------
  // Boundary values
  // ---------------------------------------------------------------------------

  it("maps value equal to inMin to outMin exactly", () => {
    expect(clampedMap(0, 0, 10, 20, 80)).toBe(20);
  });

  it("maps value equal to inMax to outMax exactly", () => {
    expect(clampedMap(10, 0, 10, 20, 80)).toBe(80);
  });

  it("handles all-zero arguments except inMax", () => {
    // value=0, inMin=0, inMax=1, outMin=0, outMax=0 → degenerate output → 0
    expect(clampedMap(0, 0, 1, 0, 0)).toBe(0);
  });

  it("handles very large numbers without throwing", () => {
    const result = clampedMap(
      Number.MAX_SAFE_INTEGER,
      0,
      Number.MAX_SAFE_INTEGER,
      0,
      1,
    );
    expect(result).toBe(1);
  });

  // ---------------------------------------------------------------------------
  // Immutability — primitive args are pass-by-value in JS, but verify no throw
  // from internal reassignment side-effects
  // ---------------------------------------------------------------------------

  it("does not throw or change behaviour on repeated calls with same args", () => {
    const args: [number, number, number, number, number] = [5, 0, 10, 0, 100];
    const first = clampedMap(...args);
    const second = clampedMap(...args);
    expect(first).toBe(second);
  });
});
