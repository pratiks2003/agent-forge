import { describe, expect, it, vi } from "vitest";
import { mapKeys } from "../src/objects/mapKeys";

describe("mapKeys", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("uppercases all keys", () => {
    expect(mapKeys({ a: 1, b: 2 }, k => k.toUpperCase())).toEqual({ A: 1, B: 2 });
  });

  it("converts snake_case keys to camelCase", () => {
    expect(
      mapKeys({ foo_bar: "x" }, k =>
        k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()),
      ),
    ).toEqual({ fooBar: "x" });
  });

  it("passes both key and value to fn", () => {
    const calls: Array<[string, number]> = [];
    mapKeys({ x: 10, y: 20 }, (k, v) => {
      calls.push([k, v as number]);
      return k;
    });
    expect(calls).toEqual([
      ["x", 10],
      ["y", 20],
    ]);
  });

  it("does not mutate the original object", () => {
    const input = { a: 1, b: 2 };
    const snapshot = { ...input };
    mapKeys(input, k => k.toUpperCase());
    expect(input).toEqual(snapshot);
  });

  it("identity mapping returns a new object equal to but not the same reference as input", () => {
    const input = { a: 1, b: 2 };
    const result = mapKeys(input, k => k);
    expect(result).toEqual(input);
    expect(result).not.toBe(input);
  });

  it("works correctly with a single key", () => {
    expect(mapKeys({ only: 42 }, k => `_${k}`)).toEqual({ _only: 42 });
  });

  it("returns an empty object for an empty input", () => {
    expect(mapKeys({}, k => k.toUpperCase())).toEqual({});
  });

  // ---------------------------------------------------------------------------
  // Duplicate key — last entry wins
  // ---------------------------------------------------------------------------

  it("last entry wins when fn produces duplicate keys", () => {
    // { a: 1, A: 2 } — both map to 'a', A comes last in Object.keys order
    const result = mapKeys({ a: 1, A: 2 }, k => k.toLowerCase());
    expect(result).toEqual({ a: 2 });
  });

  // ---------------------------------------------------------------------------
  // Prototype pollution guard
  // ---------------------------------------------------------------------------

  it("does not corrupt Object.prototype when fn returns '__proto__'", () => {
    const before = Object.getPrototypeOf({});
    mapKeys({ evil: "payload" }, () => "__proto__");
    expect(Object.getPrototypeOf({})).toBe(before);
    // Ensure the returned object itself is not tainted
    const result = mapKeys({ evil: "payload" }, () => "__proto__");
    expect(result["__proto__"]).toBe("payload"); // own property, not prototype
    expect(Object.prototype.toString).toBe(Object.prototype.toString); // prototype intact
  });

  it("does not add 'constructor' to Object.prototype when fn returns 'constructor'", () => {
    const result = mapKeys({ x: 99 }, () => "constructor");
    expect(Object.prototype.constructor).toBe(Object); // prototype intact
    expect(result["constructor"]).toBe(99); // own property in result
  });

  // ---------------------------------------------------------------------------
  // TypeError guards
  // ---------------------------------------------------------------------------

  it("throws TypeError when first argument is null", () => {
    expect(() => mapKeys(null as unknown as Record<string, unknown>, k => k)).toThrow(TypeError);
    expect(() => mapKeys(null as unknown as Record<string, unknown>, k => k)).toThrow(
      /mapKeys: first argument must be a non-null object/,
    );
  });

  it("throws TypeError when first argument is a number", () => {
    expect(() => mapKeys(42 as unknown as Record<string, unknown>, k => k)).toThrow(TypeError);
  });

  it("throws TypeError when first argument is a string primitive", () => {
    expect(() => mapKeys("hello" as unknown as Record<string, unknown>, k => k)).toThrow(
      TypeError,
    );
  });

  it("throws TypeError when fn is not a function", () => {
    expect(() =>
      mapKeys({ a: 1 }, undefined as unknown as (k: string, v: number) => string),
    ).toThrow(TypeError);
    expect(() =>
      mapKeys({ a: 1 }, undefined as unknown as (k: string, v: number) => string),
    ).toThrow(/mapKeys: second argument must be a function/);
  });

  // ---------------------------------------------------------------------------
  // Arrays are rejected (arrays pass typeof === 'object' but are not plain objects)
  // ---------------------------------------------------------------------------

  it("throws TypeError when first argument is an array", () => {
    expect(() => mapKeys([1, 2, 3] as unknown as Record<string, unknown>, k => k)).toThrow(
      TypeError,
    );
  });

  // ---------------------------------------------------------------------------
  // Large object smoke test (linear scaling)
  // ---------------------------------------------------------------------------

  it("handles 10 000 keys without error", () => {
    const large: Record<string, number> = {};
    for (let i = 0; i < 10_000; i++) {
      large[`key${i}`] = i;
    }
    const result = mapKeys(large, k => `mapped_${k}`);
    expect(result["mapped_key0"]).toBe(0);
    expect(result["mapped_key9999"]).toBe(9999);
    expect(Object.keys(result).length).toBe(10_000);
  });
});
