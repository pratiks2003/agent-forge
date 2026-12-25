import { describe, expect, it } from "vitest";
import { zip } from "../src/arrays/zip";

describe("zip", () => {
  // ---------------------------------------------------------------------------
  // 1. Equal-length arrays — happy path
  // ---------------------------------------------------------------------------

  it("zips two equal-length arrays of the same type", () => {
    expect(zip([1, 2, 3], [4, 5, 6])).toEqual([
      [1, 4],
      [2, 5],
      [3, 6],
    ]);
  });

  it("zips two equal-length arrays of different types", () => {
    expect(zip([1, 2, 3], ["a", "b", "c"])).toEqual([
      [1, "a"],
      [2, "b"],
      [3, "c"],
    ]);
  });

  it("zips three equal-length arrays", () => {
    expect(zip([1, 2], ["a", "b"], [true, false])).toEqual([
      [1, "a", true],
      [2, "b", false],
    ]);
  });

  // ---------------------------------------------------------------------------
  // 2. Unequal-length arrays — truncation behaviour
  // NOTE: zip truncates to the shorter array; it does NOT pad with undefined.
  // ---------------------------------------------------------------------------

  it("truncates to the shorter array when the first array is shorter", () => {
    // first has 2 elements, second has 4 — result length should be 2
    expect(zip([1, 2], ["a", "b", "c", "d"])).toEqual([
      [1, "a"],
      [2, "b"],
    ]);
  });

  it("truncates to the shorter array when the second array is shorter", () => {
    // first has 5 elements, second has 1 — result length should be 1
    expect(zip([1, 2, 3, 4, 5], [9])).toEqual([[1, 9]]);
  });

  it("truncates when lengths differ by more than one", () => {
    // first has 2 elements, second has 100 — result length should be 2
    const long = Array.from({ length: 100 }, (_, i) => i);
    expect(zip(["x", "y"], long)).toEqual(
      [["x", 0], ["y", 1]]
    );
  });

  it("truncates to the shortest when the middle array is shortest (three arrays)", () => {
    expect(zip([1, 2, 3], ["a"], [true, false, false])).toEqual([[1, "a", true]]);
  });

  // ---------------------------------------------------------------------------
  // 3. Empty inputs
  // NOTE: zip truncates to the shortest, so any empty input yields [].
  // ---------------------------------------------------------------------------

  it("returns an empty array when both inputs are empty", () => {
    expect(zip([], [])).toEqual([]);
  });

  it("returns an empty array when only the first input is empty", () => {
    // truncation: minLen = 0
    expect(zip([], [1, 2, 3])).toEqual([]);
  });

  it("returns an empty array when only the second input is empty", () => {
    // truncation: minLen = 0
    expect(zip([1, 2, 3], [])).toEqual([]);
  });

  // ---------------------------------------------------------------------------
  // 4. Single-element arrays
  // ---------------------------------------------------------------------------

  it("produces a single one-tuple from two single-element arrays", () => {
    expect(zip([42], ["x"])).toEqual([[42, "x"]]);
  });

  // ---------------------------------------------------------------------------
  // 5. Large arrays — spot-check first, middle, and last pair
  // ---------------------------------------------------------------------------

  it("handles 10 000-element arrays and spot-checks first, middle, and last pair", () => {
    const SIZE = 10_000;
    const a = Array.from({ length: SIZE }, (_, i) => i);
    const b = Array.from({ length: SIZE }, (_, i) => i * 2);

    const start = performance.now();
    const result = zip(a, b);
    const elapsed = performance.now() - start;

    expect(result).toHaveLength(SIZE);
    expect(result[0]).toEqual([0, 0]);
    expect(result[Math.floor(SIZE / 2)]).toEqual([SIZE / 2, SIZE]);
    expect(result[SIZE - 1]).toEqual([SIZE - 1, (SIZE - 1) * 2]);
    // smoke-test: should complete well under 100 ms on any modern machine
    expect(elapsed).toBeLessThan(100);
  });

  // ---------------------------------------------------------------------------
  // 6. Mixed value types
  // ---------------------------------------------------------------------------

  it("zips arrays containing strings and numbers", () => {
    expect(zip(["a", "b"], [1, 2])).toEqual([["a", 1], ["b", 2]]);
  });

  it("zips arrays containing null and undefined values", () => {
    expect(zip([null, undefined], [1, 2])).toEqual([
      [null, 1],
      [undefined, 2],
    ]);
  });

  it("preserves object references in result tuples without cloning them", () => {
    const obj = { id: 1 };
    const result = zip([obj], ["ref"]);
    expect(result[0]?.[0]).toBe(obj);
  });

  // ---------------------------------------------------------------------------
  // 7. Immutability — input arrays must not be mutated
  // ---------------------------------------------------------------------------

  it("does not mutate the first input array", () => {
    const a = [1, 2, 3];
    const cloneA = JSON.parse(JSON.stringify(a)) as number[];
    zip(a, ["x", "y", "z"]);
    expect(a).toEqual(cloneA);
  });

  it("does not mutate the second input array", () => {
    const b = ["x", "y", "z"];
    const cloneB = JSON.parse(JSON.stringify(b)) as string[];
    zip([1, 2, 3], b);
    expect(b).toEqual(cloneB);
  });

  it("does not mutate inputs when arrays have unequal lengths", () => {
    const a = [1, 2, 3, 4, 5];
    const b = ["a", "b"];
    const cloneA = [...a];
    const cloneB = [...b];
    zip(a, b);
    expect(a).toEqual(cloneA);
    expect(b).toEqual(cloneB);
  });

  it("accepts a frozen array as input without throwing", () => {
    const frozen = Object.freeze([1, 2, 3]);
    expect(() => zip(frozen, ["a", "b", "c"])).not.toThrow();
  });

  it("mutating an output tuple does not affect the original input arrays", () => {
    const a = [1, 2];
    const b = ["x", "y"];
    const result = zip(a, b);
    (result[0] as unknown[]).push(999);
    expect(a).toEqual([1, 2]);
    expect(b).toEqual(["x", "y"]);
  });

  // ---------------------------------------------------------------------------
  // 8. Return type — result must be a new array, not a reference to either input
  // ---------------------------------------------------------------------------

  it("returns a new array that is not a reference to either input", () => {
    const a = [1, 2];
    const b = [3, 4];
    const result = zip(a, b);
    expect(result).not.toBe(a as unknown);
    expect(result).not.toBe(b as unknown);
  });

  // ---------------------------------------------------------------------------
  // Error cases
  // ---------------------------------------------------------------------------

  it("throws TypeError when called with zero arguments", () => {
    expect(() =>
      (zip as (...args: unknown[][]) => unknown)()
    ).toThrowError(TypeError);
  });

  it("throws TypeError when called with only one array", () => {
    expect(() =>
      (zip as (...args: unknown[][]) => unknown)([1, 2, 3])
    ).toThrowError(TypeError);
  });

  it("TypeError message mentions the minimum-array requirement", () => {
    expect(() =>
      (zip as (...args: unknown[][]) => unknown)([1])
    ).toThrowError("zip requires at least two arrays");
  });
});
