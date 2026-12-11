import { describe, expect, expectTypeOf, it } from "vitest";
import { pick } from "../src/objects/pick";

describe("pick", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("returns a new object with only the specified keys", () => {
    const source = { a: 1, b: 2, c: 3 };
    expect(pick(source, ["a", "c"])).toEqual({ a: 1, c: 3 });
  });

  it("picking all keys returns an object deeply equal to the original", () => {
    const source = { x: 10, y: 20 };
    expect(pick(source, ["x", "y"])).toEqual(source);
  });

  it("picking zero keys returns an empty object", () => {
    const source = { a: 1, b: 2 };
    expect(pick(source, [])).toEqual({});
  });

  it("works with mixed-type values (string, number, boolean, object, null)", () => {
    const source = {
      name: "Alice",
      age: 30,
      active: true,
      meta: { role: "admin" },
      deleted: null,
    };
    const result = pick(source, ["name", "active", "meta", "deleted"]);
    expect(result).toEqual({
      name: "Alice",
      active: true,
      meta: { role: "admin" },
      deleted: null,
    });
  });

  // ---------------------------------------------------------------------------
  // Type narrowing
  // ---------------------------------------------------------------------------

  it("return type is Pick<T, K>", () => {
    const source = { a: 1, b: "hello", c: true };
    const result = pick(source, ["a", "b"]);
    expectTypeOf(result).toEqualTypeOf<{ a: number; b: string }>();
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the source object", () => {
    const source = { a: 1, b: 2, c: 3 };
    const clone = { ...source };
    pick(source, ["a"]);
    expect(source).toEqual(clone);
  });

  it("returns a new object reference (not the same object)", () => {
    const source = { a: 1 };
    expect(pick(source, ["a"])).not.toBe(source);
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  it("silently ignores keys that do not exist on obj", () => {
    const source = { a: 1 };
    // Cast needed to simulate a runtime scenario where extra keys slip through
    const result = pick(source, ["a", "z" as unknown as "a"]);
    expect(result).toEqual({ a: 1 });
    expect(Object.keys(result)).toHaveLength(1);
  });

  it("duplicate keys in the keys array do not duplicate properties", () => {
    const source = { a: 1, b: 2 };
    const result = pick(source, ["a", "a"]);
    expect(result).toEqual({ a: 1 });
    expect(Object.keys(result)).toHaveLength(1);
  });

  it("empty source object returns empty object without error", () => {
    const source = {} as Record<string, never>;
    expect(pick(source, [])).toEqual({});
  });

  it("includes a key whose value is undefined", () => {
    const source: { a: number; b: undefined } = { a: 1, b: undefined };
    const result = pick(source, ["b"]);
    expect(result).toHaveProperty("b");
    expect(result.b).toBeUndefined();
  });

  it("does not copy prototype-inherited properties", () => {
    function Base(this: object) {}
    Base.prototype["inherited"] = 42;
    const source = Object.create(Base.prototype) as { inherited?: number; own: string };
    source.own = "yes";
    const result = pick(source, ["inherited" as keyof typeof source]);
    // inherited exists only on prototype, so it should be silently ignored
    expect(Object.keys(result)).toHaveLength(0);
  });

  it("works with numeric keys", () => {
    const source = { 0: "zero", 1: "one", 2: "two" };
    expect(pick(source, [0, 2])).toEqual({ 0: "zero", 2: "two" });
  });

  // ---------------------------------------------------------------------------
  // TypeError for null / undefined obj
  // ---------------------------------------------------------------------------

  it("throws TypeError when obj is null", () => {
    expect(() => pick(null as unknown as object, [])).toThrowError(TypeError);
  });

  it("throws TypeError when obj is undefined", () => {
    expect(() => pick(undefined as unknown as object, [])).toThrowError(TypeError);
  });

  it("TypeError message mentions null when obj is null", () => {
    expect(() => pick(null as unknown as object, [])).toThrow(/null/);
  });

  it("TypeError message mentions undefined when obj is undefined", () => {
    expect(() => pick(undefined as unknown as object, [])).toThrow(/undefined/);
  });
});
