import { describe, expect, it, vi } from "vitest";
import { mapValues } from "../src/objects/mapValues";

describe("mapValues", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("transforms all values while preserving all keys", () => {
    expect(mapValues({ a: 1, b: 2, c: 3 }, v => v * 2)).toEqual({
      a: 2,
      b: 4,
      c: 6,
    });
  });

  it("passes both value and key to the mapper", () => {
    expect(
      mapValues({ x: "hello", y: "world" }, (v, k) => `${String(k)}:${v}`),
    ).toEqual({ x: "x:hello", y: "y:world" });
  });

  it("returns an empty object when given an empty object", () => {
    const fn = vi.fn();
    expect(mapValues({}, fn)).toEqual({});
    expect(fn).not.toHaveBeenCalled();
  });

  it("does not mutate the source object", () => {
    const source = { a: 1, b: 2 };
    mapValues(source, v => v * 10);
    expect(source).toEqual({ a: 1, b: 2 });
  });

  it("handles heterogeneous value types mapped to a uniform output type", () => {
    const obj: { id: number; name: string; active: boolean } = {
      id: 42,
      name: "Alice",
      active: true,
    };
    const result = mapValues(obj, v => String(v));
    expect(result).toEqual({ id: "42", name: "Alice", active: "true" });
  });

  it("mapper returning undefined still includes the key in the result", () => {
    const result = mapValues({ a: 1, b: 2 }, () => undefined);
    expect(result).toEqual({ a: undefined, b: undefined });
    expect(Object.keys(result)).toEqual(["a", "b"]);
  });

  it("works with numeric-indexed objects (keys coerced to strings by Object.keys)", () => {
    const obj = { 0: "a", 1: "b", 2: "c" };
    expect(mapValues(obj, v => v.toUpperCase())).toEqual({
      0: "A",
      1: "B",
      2: "C",
    });
  });

  it("works with null-prototype objects", () => {
    const obj = Object.assign(Object.create(null) as object, {
      foo: 1,
      bar: 2,
    }) as { foo: number; bar: number };
    expect(mapValues(obj, v => v + 10)).toEqual({ foo: 11, bar: 12 });
  });

  it("ignores inherited prototype properties", () => {
    function Base() {}
    Base.prototype.inherited = 99;
    const obj = Object.create(Base.prototype) as { own: number };
    obj.own = 1;
    const result = mapValues(obj, v => v * 2);
    expect(result).toEqual({ own: 2 });
    expect("inherited" in result).toBe(false);
  });

  it("propagates errors thrown by the mapper", () => {
    expect(() =>
      mapValues({ a: 1 }, () => {
        throw new RangeError("boom");
      }),
    ).toThrow(RangeError);
  });

  it("ignores symbol-keyed properties", () => {
    const sym = Symbol("secret");
    const obj = { a: 1 } as { a: number } & Record<typeof sym, number>;
    obj[sym] = 99;
    const result = mapValues(obj, v => v * 2);
    expect(result).toEqual({ a: 2 });
    expect(Object.getOwnPropertySymbols(result)).toHaveLength(0);
  });

  // ---------------------------------------------------------------------------
  // TypeError — invalid obj
  // ---------------------------------------------------------------------------

  it("throws TypeError when obj is null", () => {
    expect(() => mapValues(null as unknown as object, v => v)).toThrowError(
      TypeError,
    );
  });

  it("throws TypeError with a descriptive message when obj is null", () => {
    expect(() => mapValues(null as unknown as object, v => v)).toThrow(
      /mapValues: first argument must be a non-null object/,
    );
  });

  it("throws TypeError when obj is a number primitive", () => {
    expect(() => mapValues(42 as unknown as object, v => v)).toThrowError(
      TypeError,
    );
  });

  it("throws TypeError when obj is a string primitive", () => {
    expect(() => mapValues("str" as unknown as object, v => v)).toThrowError(
      TypeError,
    );
  });

  // ---------------------------------------------------------------------------
  // TypeError — invalid fn
  // ---------------------------------------------------------------------------

  it("throws TypeError when fn is not a function", () => {
    expect(() =>
      mapValues({ a: 1 }, 42 as unknown as (v: number) => number),
    ).toThrowError(TypeError);
  });

  it("throws TypeError with a descriptive message when fn is not a function", () => {
    expect(() =>
      mapValues({ a: 1 }, null as unknown as (v: number) => number),
    ).toThrow(/mapValues: second argument must be a function/);
  });
});
