import { describe, expect, it } from "vitest";
import { mapEntries } from "../src/objects/mapEntries";

describe("mapEntries", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("transforms both keys and values", () => {
    expect(
      mapEntries({ a: 1, b: 2 }, (k, v) => [k.toUpperCase(), v * 10]),
    ).toEqual({ A: 10, B: 20 });
  });

  it("works when NK differs from K (kebab-case to camelCase)", () => {
    const toCamel = (k: string): string =>
      k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
    expect(
      mapEntries(
        { "foo-bar": 1, "baz-qux": 2 } as Record<string, number>,
        (k, v) => [toCamel(k), v],
      ),
    ).toEqual({ fooBar: 1, bazQux: 2 });
  });

  it("works when NV differs from V (number → string)", () => {
    const result = mapEntries(
      { x: 10, y: 20 } as Record<string, number>,
      (k, v) => [k, String(v)],
    );
    expect(result).toEqual({ x: "10", y: "20" });
  });

  it("returns empty object when given empty object", () => {
    expect(mapEntries({} as Record<string, number>, (k, v) => [k, v])).toEqual(
      {},
    );
  });

  it("returns a single-entry object when obj has exactly one key", () => {
    expect(mapEntries({ only: 42 }, (k, v) => [k + "!", v + 1])).toEqual({
      "only!": 43,
    });
  });

  it("fn is called with the correct key and value for each entry", () => {
    const calls: Array<[string, number]> = [];
    mapEntries({ p: 7, q: 8 } as Record<string, number>, (k, v) => {
      calls.push([k, v]);
      return [k, v];
    });
    expect(calls).toEqual([["p", 7], ["q", 8]]);
  });

  // ---------------------------------------------------------------------------
  // Key collision
  // ---------------------------------------------------------------------------

  it("last entry wins when two keys map to the same new key", () => {
    expect(
      mapEntries({ a: 1, b: 2 } as Record<string, number>, () => ["x", 0]),
    ).toEqual({ x: 0 });
  });

  it("key collision preserves the value of the last source key", () => {
    const result = mapEntries(
      { a: 1, b: 2, c: 3 } as Record<string, number>,
      (_, v) => ["same", v],
    );
    expect(result).toEqual({ same: 3 });
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  it("fn returning empty string key is valid", () => {
    expect(
      mapEntries({ z: 99 }, (_k, v) => ["", v]),
    ).toEqual({ "": 99 });
  });

  it("numeric-string keys are handled transparently", () => {
    const obj = { 1: "one", 2: "two" } as unknown as Record<string, string>;
    const result = mapEntries(obj, (k, v) => [k + "!", v.toUpperCase()]);
    expect(result).toEqual({ "1!": "ONE", "2!": "TWO" });
  });

  it("prototype properties are not included", () => {
    const obj = Object.create({ inherited: true }) as Record<string, number>;
    obj["own"] = 1;
    const result = mapEntries(obj, (k, v) => [k, v]);
    expect(result).toEqual({ own: 1 });
    expect(Object.keys(result)).not.toContain("inherited");
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the input object", () => {
    const input: Record<string, number> = { a: 1, b: 2 };
    const copy = { ...input };
    mapEntries(input, (k, v) => [k.toUpperCase(), v * 10]);
    expect(input).toEqual(copy);
  });

  it("returns a new object reference", () => {
    const input = { a: 1 };
    const result = mapEntries(input, (k, v) => [k, v]);
    expect(result).not.toBe(input);
  });

  // ---------------------------------------------------------------------------
  // TypeError — invalid obj
  // ---------------------------------------------------------------------------

  it("throws TypeError when obj is null", () => {
    expect(() =>
      mapEntries(null as unknown as Record<string, unknown>, (k, v) => [k, v]),
    ).toThrow(TypeError);
  });

  it("throws TypeError with descriptive message when obj is null", () => {
    expect(() =>
      mapEntries(null as unknown as Record<string, unknown>, (k, v) => [k, v]),
    ).toThrow(/mapEntries: first argument must be a non-null object, received null/);
  });

  it("throws TypeError when obj is a string primitive", () => {
    expect(() =>
      mapEntries(
        "hello" as unknown as Record<string, unknown>,
        (k, v) => [k, v],
      ),
    ).toThrow(TypeError);
  });

  it("throws TypeError when obj is a number primitive", () => {
    expect(() =>
      mapEntries(42 as unknown as Record<string, unknown>, (k, v) => [k, v]),
    ).toThrow(TypeError);
  });

  it("throws TypeError with descriptive message when obj is a primitive", () => {
    expect(() =>
      mapEntries(42 as unknown as Record<string, unknown>, (k, v) => [k, v]),
    ).toThrow(/mapEntries: first argument must be a non-null object, received number/);
  });

  // ---------------------------------------------------------------------------
  // TypeError — invalid fn
  // ---------------------------------------------------------------------------

  it("throws TypeError when fn is undefined", () => {
    expect(() =>
      mapEntries(
        { a: 1 },
        undefined as unknown as (k: string, v: number) => [string, number],
      ),
    ).toThrow(TypeError);
  });

  it("throws TypeError with descriptive message when fn is not a function", () => {
    expect(() =>
      mapEntries(
        { a: 1 },
        42 as unknown as (k: string, v: number) => [string, number],
      ),
    ).toThrow(/mapEntries: second argument must be a function, received number/);
  });
});
