import { describe, expect, it } from "vitest";
import { omit } from "../src/objects/omit";

describe("omit", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("omits a single key and returns all remaining pairs", () => {
    const result = omit({ a: 1, b: 2, c: 3 }, ["b"]);
    expect(result).toEqual({ a: 1, c: 3 });
    expect(result).not.toHaveProperty("b");
  });

  it("omits multiple keys and returns only the rest", () => {
    const result = omit({ a: 1, b: 2, c: 3, d: 4 }, ["a", "c"]);
    expect(result).toEqual({ b: 2, d: 4 });
  });

  it("returns a shallow copy when keys array is empty", () => {
    const source = { x: 10, y: 20 };
    const result = omit(source, []);
    expect(result).toEqual({ x: 10, y: 20 });
  });

  it("returns an empty object when all keys are omitted", () => {
    expect(omit({ a: 1 }, ["a"])).toEqual({});
  });

  it("returns an empty object when source is empty and keys list is non-empty", () => {
    // TypeScript: empty object — cast needed to test the runtime boundary
    expect(omit({} as { z?: number }, ["z"])).toEqual({});
  });

  // ---------------------------------------------------------------------------
  // Type inference
  // ---------------------------------------------------------------------------

  it("infers the return type as Omit<T, K> at compile time", () => {
    const source = { id: 1, name: "Alice", password: "secret" };
    const result = omit(source, ["password"]);
    // 'satisfies' proves the type at compile time (not just the value)
    const _typed: Omit<typeof source, "password"> = result satisfies Omit<
      typeof source,
      "password"
    >;
    expect(_typed).toEqual({ id: 1, name: "Alice" });
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the input object", () => {
    const original = { a: 1, b: 2, c: 3 };
    const snapshot = { ...original };
    omit(original, ["a"]);
    expect(original).toEqual(snapshot);
  });

  it("works on a frozen input object without throwing", () => {
    const frozen = Object.freeze({ a: 1, b: 2 });
    expect(() => omit(frozen, ["a"])).not.toThrow();
    expect(omit(frozen, ["a"])).toEqual({ b: 2 });
  });

  it("the returned object is a new reference (shallow copy)", () => {
    const source = { a: 1 };
    const result = omit(source, []);
    expect(result).not.toBe(source);
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  it("silently ignores keys that do not exist on the object", () => {
    const result = omit({ a: 1 }, ["b" as keyof { a: number }]);
    expect(result).toEqual({ a: 1 });
  });

  it("handles duplicate keys in the keys list (idempotent)", () => {
    const result = omit({ a: 1, b: 2, c: 3 }, ["b", "b"]);
    expect(result).toEqual({ a: 1, c: 3 });
  });

  it("preserves keys with undefined values when not omitted", () => {
    const obj = { a: undefined, b: 1 };
    const result = omit(obj, ["b"]);
    expect(result).toHaveProperty("a");
    expect(result.a).toBeUndefined();
  });

  it("omits a key whose value is undefined", () => {
    const obj = { a: undefined, b: 1 };
    const result = omit(obj, ["a"]);
    expect(result).not.toHaveProperty("a");
    expect(result).toEqual({ b: 1 });
  });

  it("does not copy prototype properties", () => {
    const proto = { inherited: true };
    const child = Object.create(proto) as { inherited: boolean; own: number };
    child.own = 42;
    const result = omit(child, []);
    expect(result).toHaveProperty("own", 42);
    expect(result).not.toHaveProperty("inherited");
  });

  it("works with numeric keys — stringified by Object.keys", () => {
    const obj = { 0: "a", 1: "b", 2: "c" };
    const result = omit(obj, [0]);
    expect(result).toEqual({ 1: "b", 2: "c" });
    expect(result).not.toHaveProperty("0");
  });

  it("does not expose symbol-keyed properties in the output", () => {
    const sym = Symbol("secret");
    const obj = Object.assign({ a: 1 }, { [sym]: "hidden" }) as {
      a: number;
    };
    const result = omit(obj, []);
    expect(Object.getOwnPropertySymbols(result)).toHaveLength(0);
    expect(result).toEqual({ a: 1 });
  });

  // ---------------------------------------------------------------------------
  // Error cases
  // ---------------------------------------------------------------------------

  it("throws TypeError when obj is null", () => {
    expect(() => omit(null as unknown as object, [])).toThrowError(TypeError);
  });

  it("throws TypeError with a descriptive message when obj is null", () => {
    expect(() => omit(null as unknown as object, [])).toThrow(
      /omit: first argument must be a non-null object/,
    );
  });

  it("throws TypeError when obj is a string primitive", () => {
    expect(() => omit("hello" as unknown as object, [])).toThrowError(
      TypeError,
    );
  });

  it("throws TypeError when obj is a number", () => {
    expect(() => omit(42 as unknown as object, [])).toThrowError(TypeError);
  });

  it("throws TypeError when obj is undefined", () => {
    expect(() =>
      omit(undefined as unknown as object, []),
    ).toThrowError(TypeError);
  });

  it("throws TypeError when keys is not an array", () => {
    expect(() =>
      omit({ a: 1 }, "a" as unknown as (keyof { a: number })[]),
    ).toThrowError(TypeError);
  });

  it("throws TypeError with descriptive message when keys is not an array", () => {
    expect(() =>
      omit({ a: 1 }, null as unknown as (keyof { a: number })[]),
    ).toThrow(/omit: second argument must be an array/);
  });
});
