import { describe, expect, it } from "vitest";
import { clampedLerp } from "../src/math/clampedLerp";

describe("clampedLerp", () => {
  // ---------------------------------------------------------------------------
  // Happy path — normal interpolation within [0, 1]
  // ---------------------------------------------------------------------------

  it("returns midpoint for t = 0.5 on [0, 10]", () => {
    expect(clampedLerp(0, 10, 0.5)).toBe(5);
  });

  it("returns a for t = 0", () => {
    expect(clampedLerp(0, 10, 0)).toBe(0);
  });

  it("returns b for t = 1", () => {
    expect(clampedLerp(0, 10, 1)).toBe(10);
  });

  it("returns exact b (not floating-point drift) for t = 1", () => {
    expect(clampedLerp(0, 1, 1)).toBe(1);
  });

  it("handles negative start value: clampedLerp(-10, 10, 0.25) === -5", () => {
    expect(clampedLerp(-10, 10, 0.25)).toBe(-5);
  });

  it("handles both negative: clampedLerp(-20, -10, 0.5) === -15", () => {
    expect(clampedLerp(-20, -10, 0.5)).toBe(-15);
  });

  it("handles fractional values: clampedLerp(0, 1, 0.3) is close to 0.3", () => {
    expect(clampedLerp(0, 1, 0.3)).toBeCloseTo(0.3);
  });

  // ---------------------------------------------------------------------------
  // Overshoot and undershoot clamping
  // ---------------------------------------------------------------------------

  it("clamps overshoot (t = 1.5) to b for ascending range", () => {
    expect(clampedLerp(0, 10, 1.5)).toBe(10);
  });

  it("clamps undershoot (t = -0.5) to a for ascending range", () => {
    expect(clampedLerp(0, 10, -0.5)).toBe(0);
  });

  it("clamps large overshoot (t = 100) to b", () => {
    expect(clampedLerp(0, 10, 100)).toBe(10);
  });

  it("clamps large undershoot (t = -100) to a", () => {
    expect(clampedLerp(0, 10, -100)).toBe(0);
  });

  // ---------------------------------------------------------------------------
  // Descending range (a > b)
  // ---------------------------------------------------------------------------

  it("descending range: clampedLerp(10, 0, 0.3) === 7", () => {
    expect(clampedLerp(10, 0, 0.3)).toBe(7);
  });

  it("descending range: clamps overshoot to min(a,b) = 0", () => {
    expect(clampedLerp(10, 0, 1.5)).toBe(0);
  });

  it("descending range: clamps undershoot to max(a,b) = 10", () => {
    expect(clampedLerp(10, 0, -0.5)).toBe(10);
  });

  it("descending range: t=0 returns a (10)", () => {
    expect(clampedLerp(10, 0, 0)).toBe(10);
  });

  it("descending range: t=1 returns b (0)", () => {
    expect(clampedLerp(10, 0, 1)).toBe(0);
  });

  // ---------------------------------------------------------------------------
  // Degenerate (zero-width) interval
  // ---------------------------------------------------------------------------

  it("degenerate interval: clampedLerp(5, 5, 99) === 5", () => {
    expect(clampedLerp(5, 5, 99)).toBe(5);
  });

  it("degenerate interval: clampedLerp(5, 5, 0) === 5", () => {
    expect(clampedLerp(5, 5, 0)).toBe(5);
  });

  it("degenerate interval: clampedLerp(0, 0, 0.5) === 0", () => {
    expect(clampedLerp(0, 0, 0.5)).toBe(0);
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate its arguments", () => {
    const a = 0;
    const b = 10;
    const t = 0.5;
    clampedLerp(a, b, t);
    expect(a).toBe(0);
    expect(b).toBe(10);
    expect(t).toBe(0.5);
  });

  // ---------------------------------------------------------------------------
  // TypeError — NaN
  // ---------------------------------------------------------------------------

  it("throws TypeError when a is NaN", () => {
    expect(() => clampedLerp(NaN, 10, 0.5)).toThrowError(TypeError);
  });

  it("throws TypeError when b is NaN", () => {
    expect(() => clampedLerp(0, NaN, 0.5)).toThrowError(TypeError);
  });

  it("throws TypeError when t is NaN", () => {
    expect(() => clampedLerp(0, 10, NaN)).toThrowError(TypeError);
  });

  // ---------------------------------------------------------------------------
  // TypeError — Infinity
  // ---------------------------------------------------------------------------

  it("throws TypeError when a is Infinity", () => {
    expect(() => clampedLerp(Infinity, 10, 0.5)).toThrowError(TypeError);
  });

  it("throws TypeError when b is -Infinity", () => {
    expect(() => clampedLerp(0, -Infinity, 0.5)).toThrowError(TypeError);
  });

  it("throws TypeError when t is Infinity", () => {
    expect(() => clampedLerp(0, 10, Infinity)).toThrowError(TypeError);
  });

  // ---------------------------------------------------------------------------
  // TypeError — non-number runtime values
  // ---------------------------------------------------------------------------

  it("throws TypeError when a is a string", () => {
    expect(() => clampedLerp("0" as unknown as number, 10, 0.5)).toThrowError(TypeError);
  });

  it("throws TypeError when b is null", () => {
    expect(() => clampedLerp(0, null as unknown as number, 0.5)).toThrowError(TypeError);
  });

  it("throws TypeError when t is undefined", () => {
    expect(() => clampedLerp(0, 10, undefined as unknown as number)).toThrowError(TypeError);
  });

  // ---------------------------------------------------------------------------
  // Error messages are descriptive
  // ---------------------------------------------------------------------------

  it("error message for invalid a identifies the argument", () => {
    expect(() => clampedLerp(NaN, 10, 0.5)).toThrow(/argument `a`/);
  });

  it("error message for invalid b identifies the argument", () => {
    expect(() => clampedLerp(0, Infinity, 0.5)).toThrow(/argument `b`/);
  });

  it("error message for invalid t identifies the argument", () => {
    expect(() => clampedLerp(0, 10, NaN)).toThrow(/argument `t`/);
  });
});
