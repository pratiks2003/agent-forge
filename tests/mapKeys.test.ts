import { describe, expect, it } from "vitest";
import { mapKeys } from "../src/objects/mapKeys";

describe("mapKeys", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("transforms keys via the mapping function", () => {
    expect(mapKeys({ a: 1, b: 2, c: 3 }, k => k.toUpperCase())).toEqual({
      A: 1,
      B: 2,
      C: 3,
    });
  });

  it("identity mapping returns a new object with the same keys", () => {
    const input = { x: 10, y: 20 };
    const result = mapKeys(input, k => k);
    expect(result).toEqual({ x: 10, y: 20 });
  });

  it("lowercases keys", () => {
    expect(mapKeys({ FOO: "a", BAR: "b" }, k => k.toLowerCase())).toEqual({
      foo: "a",
      bar: "b",
    });
  });

  it("uppercases keys", () => {
    expect(mapKeys({ foo: 1, bar: 2 }, k => k.toUpperCase())).toEqual({
      FOO: 1,
      BAR: 2,
    });
  });

  it("converts snake_case keys to camelCase", () => {
    const toCamel = (k: string): string =>
      k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
    expect(
      mapKeys({ foo_bar: 1, baz_qux: 2, hello_world: 3 }, toCamel),
    ).toEqual({ fooBar: 1, bazQux: 2, helloWorld: 3 });
  });

  it("single-key object returns a new single-key object", () => {
    const input = { only: 42 };
    const result = mapKeys(input, k => k + "!");
    expect(result).toEqual({ "only!": 42 });
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  it("empty object returns empty object without calling fn", () => {
    const calls: string[] = [];
    const result = mapKeys({}, (k) => { calls.push(k); return k; });
    expect(result).toEqual({});
    expect(calls).toHaveLength(0);
  });

  it("collision: last entry wins when two keys map to the same new key", () => {
    const result = mapKeys({ a: 1, b: 2, c: 3 }, () => "same");
    expect(result).toEqual({ same: 3 });
  });

  it("fn returning empty string is a valid key; last entry wins under \"\"", () => {
    const result = mapKeys({ x: 10, y: 20 }, () => "");
    expect(result).toEqual({ "": 20 });
  });

  it("prefixes keys using both key and value", () => {
    const result = mapKeys(
      { name: "alice", role: "admin" },
      (k, v) => `${v}_${k}`,
    );
    expect(result).toEqual({ alice_name: "alice", admin_role: "admin" });
  });

  // ---------------------------------------------------------------------------
  // fn receives both key and value
  // ---------------------------------------------------------------------------

  it("fn is called with the correct key and value for each entry", () => {
    const calls: Array<[string, number]> = [];
    mapKeys({ p: 7, q: 8 }, (k, v) => {
      calls.push([k, v]);
      return k;
    });
    expect(calls).toEqual([["p", 7], ["q", 8]]);
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the input object", () => {
    const input: Record<string, number> = { a: 1, b: 2 };
    const copy = { ...input };
    mapKeys(input, k => k.toUpperCase());
    expect(input).toEqual(copy);
  });

  it("returns a new object reference even with identity mapping", () => {
    const input = { a: 1 };
    const result = mapKeys(input, k => k);
    expect(result).not.toBe(input);
  });

  // ---------------------------------------------------------------------------
  // TypeError on invalid obj
  // ---------------------------------------------------------------------------

  it("throws TypeError when obj is null", () => {
    expect(() =>
      mapKeys(null as unknown as Record<string, unknown>, k => k),
    ).toThrow(TypeError);
  });

  it("throws TypeError with descriptive message when obj is null", () => {
    expect(() =>
      mapKeys(null as unknown as Record<string, unknown>, k => k),
    ).toThrow(/mapKeys: expected a plain object, got null/);
  });

  it("throws TypeError when obj is undefined", () => {
    expect(() =>
      mapKeys(undefined as unknown as Record<string, unknown>, k => k),
    ).toThrow(TypeError);
  });

  it("throws TypeError with descriptive message when obj is undefined", () => {
    expect(() =>
      mapKeys(undefined as unknown as Record<string, unknown>, k => k),
    ).toThrow(/mapKeys: expected a plain object, got undefined/);
  });

  it("throws TypeError when obj is a number primitive", () => {
    expect(() =>
      mapKeys(42 as unknown as Record<string, unknown>, k => k),
    ).toThrow(TypeError);
  });

  it("throws TypeError with descriptive message when obj is a primitive", () => {
    expect(() =>
      mapKeys(42 as unknown as Record<string, unknown>, k => k),
    ).toThrow(/mapKeys: expected a plain object, got number/);
  });
});
