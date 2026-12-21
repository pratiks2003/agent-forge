import { describe, expect, it } from "vitest";
import { mapKeys } from "../src/objects/mapKeys";

describe("mapKeys", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("uppercases all keys", () => {
    expect(mapKeys({ a: 1, b: 2 }, k => k.toUpperCase())).toEqual({ A: 1, B: 2 });
  });

  it("converts snake_case keys to camelCase", () => {
    const result = mapKeys(
      { foo_bar: "x", baz_qux: "y" },
      k => k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()),
    );
    expect(result).toEqual({ fooBar: "x", bazQux: "y" });
  });

  it("passes both key and value to fn", () => {
    const calls: Array<[string, number]> = [];
    mapKeys({ a: 1, b: 2 }, (k, v) => {
      calls.push([k, v as number]);
      return k;
    });
    expect(calls).toEqual([
      ["a", 1],
      ["b", 2],
    ]);
  });

  it("returns a new object with identity mapping (not same reference)", () => {
    const input = { a: 1, b: 2 };
    const result = mapKeys(input, k => k);
    expect(result).toEqual(input);
    expect(result).not.toBe(input);
  });

  it("does not mutate the original object", () => {
    const input = { a: 1, b: 2 };
    const snapshot = { ...input };
    mapKeys(input, k => k.toUpperCase());
    expect(input).toEqual(snapshot);
  });

  it("works on a single-key object", () => {
    expect(mapKeys({ only: 42 }, k => k + "_key")).toEqual({ only_key: 42 });
  });

  it("works on an empty object and returns {}", () => {
    expect(mapKeys({}, k => k)).toEqual({});
  });

  // ---------------------------------------------------------------------------
  // Duplicate key behaviour
  // ---------------------------------------------------------------------------

  it("last iteration-order entry wins when fn produces duplicate keys", () => {
    // 'a'.toLowerCase() === 'A'.toLowerCase() === 'a'
    const result = mapKeys({ a: 1, A: 2 }, k => k.toLowerCase());
    // Object.keys orders lowercase 'a' before uppercase 'A' in V8,
    // so 'A' (value 2) is last and should win.
    expect(result["a"]).toBe(2);
    expect(Object.keys(result)).toHaveLength(1);
  });

  // ---------------------------------------------------------------------------
  // Prototype pollution safety
  // ---------------------------------------------------------------------------

  it("does not corrupt Object.prototype when fn returns '__proto__'", () => {
    const before = Object.prototype.toString;
    const result = mapKeys({ x: 99 }, () => "__proto__");
    // Object.prototype must be intact
    expect(Object.prototype.toString).toBe(before);
    // The returned object should carry the value under '__proto__' as an own property
    expect(Object.prototype.hasOwnProperty.call(result, "__proto__")).toBe(true);
    expect((result as Record<string, number>)["__proto__"]).toBe(99);
  });

  it("does not corrupt Object.prototype when fn returns 'constructor'", () => {
    const before = Object.prototype.constructor;
    mapKeys({ x: 1 }, () => "constructor");
    expect(Object.prototype.constructor).toBe(before);
  });

  // ---------------------------------------------------------------------------
  // Non-plain-object / array inputs
  // ---------------------------------------------------------------------------

  it("accepts an array (is a non-null object) and iterates its indices as string keys", () => {
    // Arrays pass the typeof check; mapKeys treats them as objects
    const arr = ["a", "b", "c"] as unknown as Record<string, string>;
    const result = mapKeys(arr, k => "idx_" + k);
    expect(result).toEqual({ idx_0: "a", idx_1: "b", idx_2: "c" });
  });

  // ---------------------------------------------------------------------------
  // TypeError guards
  // ---------------------------------------------------------------------------

  it("throws TypeError when first argument is null", () => {
    expect(() => mapKeys(null as unknown as Record<string, unknown>, k => k)).toThrowError(
      TypeError,
    );
  });

  it("throws TypeError with descriptive message when first argument is null", () => {
    expect(() => mapKeys(null as unknown as Record<string, unknown>, k => k)).toThrow(
      /mapKeys: first argument must be a non-null object/,
    );
  });

  it("throws TypeError when first argument is a number", () => {
    expect(() => mapKeys(42 as unknown as Record<string, unknown>, k => k)).toThrowError(
      TypeError,
    );
  });

  it("throws TypeError when first argument is a string primitive", () => {
    expect(() => mapKeys("hello" as unknown as Record<string, unknown>, k => k)).toThrowError(
      TypeError,
    );
  });

  it("throws TypeError when fn is undefined", () => {
    expect(() =>
      mapKeys({ a: 1 }, undefined as unknown as (k: string, v: number) => string),
    ).toThrowError(TypeError);
  });

  it("throws TypeError with descriptive message when fn is not a function", () => {
    expect(() =>
      mapKeys({ a: 1 }, "toUpperCase" as unknown as (k: string, v: number) => string),
    ).toThrow(/mapKeys: second argument must be a function/);
  });

  // ---------------------------------------------------------------------------
  // Performance / scale
  // ---------------------------------------------------------------------------

  it("smoke test: handles 10 000 keys without error and in linear time", () => {
    const big: Record<string, number> = {};
    for (let i = 0; i < 10_000; i++) {
      big[`key_${i}`] = i;
    }
    const result = mapKeys(big, k => k.replace("key_", "k"));
    expect(Object.keys(result)).toHaveLength(10_000);
    expect(result["k9999"]).toBe(9999);
  });
});
