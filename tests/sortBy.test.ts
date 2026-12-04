import { describe, expect, it } from "vitest";
import { sortBy } from "../src/arrays/sortBy";

describe("sortBy", () => {
  // ---------------------------------------------------------------------------
  // Single key — numeric, ascending (default)
  // ---------------------------------------------------------------------------

  it("single numeric key, ascending order", () => {
    const input = [{ n: 3 }, { n: 1 }, { n: 2 }];
    expect(sortBy(input, [{ selector: (x) => x.n }])).toEqual([
      { n: 1 },
      { n: 2 },
      { n: 3 },
    ]);
  });

  it("single numeric key, explicit asc order", () => {
    const input = [{ n: 5 }, { n: 2 }, { n: 8 }];
    expect(sortBy(input, [{ selector: (x) => x.n, order: "asc" }])).toEqual([
      { n: 2 },
      { n: 5 },
      { n: 8 },
    ]);
  });

  // ---------------------------------------------------------------------------
  // Single key — string, descending
  // ---------------------------------------------------------------------------

  it("single string key, descending order", () => {
    const input = [
      { name: "banana" },
      { name: "apple" },
      { name: "cherry" },
    ];
    expect(
      sortBy(input, [{ selector: (x) => x.name, order: "desc" }]),
    ).toEqual([{ name: "cherry" }, { name: "banana" }, { name: "apple" }]);
  });

  // ---------------------------------------------------------------------------
  // Multiple keys
  // ---------------------------------------------------------------------------

  it("primary key sorts first; secondary key breaks ties", () => {
    const input = [
      { role: "admin", name: "Zara" },
      { role: "user", name: "Alice" },
      { role: "admin", name: "Alice" },
      { role: "user", name: "Bob" },
    ];
    const result = sortBy(input, [
      { selector: (u) => u.role, order: "asc" },
      { selector: (u) => u.name, order: "asc" },
    ]);
    expect(result).toEqual([
      { role: "admin", name: "Alice" },
      { role: "admin", name: "Zara" },
      { role: "user", name: "Alice" },
      { role: "user", name: "Bob" },
    ]);
  });

  it("multiple desc keys each invert correctly", () => {
    const input = [
      { role: "admin", name: "Alice" },
      { role: "user", name: "Bob" },
      { role: "admin", name: "Zara" },
      { role: "user", name: "Alice" },
    ];
    const result = sortBy(input, [
      { selector: (u) => u.role, order: "desc" },
      { selector: (u) => u.name, order: "desc" },
    ]);
    expect(result).toEqual([
      { role: "user", name: "Bob" },
      { role: "user", name: "Alice" },
      { role: "admin", name: "Zara" },
      { role: "admin", name: "Alice" },
    ]);
  });

  // ---------------------------------------------------------------------------
  // Stable sort: equal elements preserve original relative order
  // ---------------------------------------------------------------------------

  it("elements equal across all keys retain original relative order (stable sort)", () => {
    const input = [
      { group: "a", id: 1 },
      { group: "a", id: 2 },
      { group: "a", id: 3 },
    ];
    const result = sortBy(input, [{ selector: (x) => x.group }]);
    expect(result.map((x) => x.id)).toEqual([1, 2, 3]);
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the original array", () => {
    const input = [{ n: 3 }, { n: 1 }, { n: 2 }];
    const original = [...input];
    sortBy(input, [{ selector: (x) => x.n }]);
    expect(input).toEqual(original);
  });

  it("returns a new array reference, not the original", () => {
    const input = [{ n: 1 }];
    const result = sortBy(input, [{ selector: (x) => x.n }]);
    expect(result).not.toBe(input);
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  it("empty array returns a new empty array without throwing", () => {
    const result = sortBy([], [{ selector: (x: number) => x }]);
    expect(result).toEqual([]);
  });

  it("single-element array returns a new array equal in content", () => {
    const input = [{ n: 42 }];
    const result = sortBy(input, [{ selector: (x) => x.n }]);
    expect(result).toEqual([{ n: 42 }]);
    expect(result).not.toBe(input);
  });

  it("array of identical elements returns a new array equal in content", () => {
    const input = [{ n: 5 }, { n: 5 }, { n: 5 }];
    const result = sortBy(input, [{ selector: (x) => x.n }]);
    expect(result).toEqual(input);
    expect(result).not.toBe(input);
  });

  // ---------------------------------------------------------------------------
  // TypeError — invalid arguments
  // ---------------------------------------------------------------------------

  it("throws TypeError with descriptive message when array is not an array", () => {
    expect(() =>
      sortBy("not an array" as unknown as [], [{ selector: (x) => x }]),
    ).toThrow(/sortBy: first argument must be an array/);
  });

  it("throws TypeError when array is null", () => {
    expect(() =>
      sortBy(null as unknown as [], [{ selector: (x) => x }]),
    ).toThrowError(TypeError);
  });

  it("throws TypeError with descriptive message when keys is an empty array", () => {
    expect(() => sortBy([1, 2, 3], [])).toThrow(
      /sortBy: second argument must be a non-empty array/,
    );
  });

  it("throws TypeError with descriptive message when keys is not an array", () => {
    expect(() =>
      sortBy([1, 2, 3], "not an array" as unknown as []),
    ).toThrow(/sortBy: second argument must be a non-empty array/);
  });

  it("throws TypeError when keys is undefined", () => {
    expect(() =>
      sortBy([1], undefined as unknown as []),
    ).toThrowError(TypeError);
  });
});
