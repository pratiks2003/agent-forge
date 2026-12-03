import { describe, expect, it } from "vitest";
import { countBy } from "../src/arrays/countBy";

describe("countBy", () => {
  // ---------------------------------------------------------------------------
  // Happy path — strings
  // ---------------------------------------------------------------------------

  it("counts strings by first character", () => {
    expect(countBy(["apple", "avocado", "banana"], (s) => s[0] ?? "")).toEqual({
      a: 2,
      b: 1,
    });
  });

  it("counts strings by their length as string key", () => {
    expect(countBy(["a", "bb", "cc", "ddd"], (s) => String(s.length))).toEqual({
      "1": 1,
      "2": 2,
      "3": 1,
    });
  });

  // ---------------------------------------------------------------------------
  // Happy path — numbers
  // ---------------------------------------------------------------------------

  it("counts numbers by odd/even", () => {
    expect(
      countBy([1, 2, 3, 4, 5], (n) => (n % 2 === 0 ? "even" : "odd")),
    ).toEqual({ odd: 3, even: 2 });
  });

  // ---------------------------------------------------------------------------
  // Happy path — objects
  // ---------------------------------------------------------------------------

  it("counts objects by a property", () => {
    const users = [
      { name: "Alice", role: "admin" },
      { name: "Bob", role: "user" },
      { name: "Carol", role: "admin" },
      { name: "Dave", role: "user" },
      { name: "Eve", role: "user" },
    ];
    expect(countBy(users, (u) => u.role)).toEqual({ admin: 2, user: 3 });
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  it("returns {} for an empty array", () => {
    expect(countBy([], (s) => s as string)).toEqual({});
  });

  it("returns a single-key record for a single-element array", () => {
    expect(countBy(["x"], (s) => s)).toEqual({ x: 1 });
  });

  it("returns one entry when all elements map to the same key", () => {
    const arr = ["a", "a", "a", "a"];
    const result = countBy(arr, (s) => s);
    expect(Object.keys(result)).toHaveLength(1);
    expect(result["a"]).toBe(4);
  });

  it("handles prototype-shadowing keys without pollution", () => {
    const keys = ["constructor", "toString", "__proto__", "hasOwnProperty"];
    const result = countBy(keys, (s) => s);
    expect(result["constructor"]).toBe(1);
    expect(result["toString"]).toBe(1);
    expect(result["__proto__"]).toBe(1);
    expect(result["hasOwnProperty"]).toBe(1);
    // The result object itself must not have inherited prototype methods
    // overwritten — it's created with Object.create(null).
    expect(Object.getPrototypeOf(result)).toBeNull();
  });

  it("handles a large array in O(n) without stack overflow", () => {
    const large = Array.from({ length: 100_000 }, (_, i) => i % 10);
    const result = countBy(large, (n) => String(n));
    for (let i = 0; i < 10; i++) {
      expect(result[String(i)]).toBe(10_000);
    }
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the input array", () => {
    const input = ["apple", "banana", "cherry"];
    const copy = [...input];
    countBy(input, (s) => s[0] ?? "");
    expect(input).toEqual(copy);
  });

  it("accepts a readonly / as-const array", () => {
    const input = ["foo", "bar", "foo"] as const;
    const result = countBy(input, (s) => s);
    expect(result["foo"]).toBe(2);
    expect(result["bar"]).toBe(1);
  });

  // ---------------------------------------------------------------------------
  // Invalid inputs — TypeError
  // ---------------------------------------------------------------------------

  it("throws TypeError when arr is not an array (string)", () => {
    expect(() =>
      countBy("not an array" as unknown as string[], (s) => s),
    ).toThrowError(TypeError);
  });

  it("throws TypeError when arr is not an array (null)", () => {
    expect(() =>
      countBy(null as unknown as string[], (s) => s),
    ).toThrowError(TypeError);
  });

  it("throws TypeError with a descriptive message when arr is invalid", () => {
    expect(() =>
      countBy(42 as unknown as number[], (n) => String(n)),
    ).toThrow(/countBy: first argument must be an array/);
  });

  it("throws TypeError when keySelector is not a function", () => {
    expect(() =>
      countBy([1, 2, 3], null as unknown as (n: number) => string),
    ).toThrowError(TypeError);
  });

  it("throws TypeError with a descriptive message when keySelector is invalid", () => {
    expect(() =>
      countBy([1, 2], "not a function" as unknown as (n: number) => string),
    ).toThrow(/countBy: second argument must be a function/);
  });
});
