import { describe, expect, it } from "vitest";
import { bisectLeft, bisectRight } from "../src/arrays/bisect";

describe("bisectLeft", () => {
  it("returns 0 for an empty array", () => {
    expect(bisectLeft([], 5)).toBe(0);
  });

  it("returns 0 when value is less than every element", () => {
    expect(bisectLeft([2, 4, 6], 1)).toBe(0);
  });

  it("returns arr.length when value is greater than every element", () => {
    expect(bisectLeft([2, 4, 6], 10)).toBe(3);
  });

  it("returns index of first occurrence when value is present", () => {
    expect(bisectLeft([1, 2, 2, 3], 2)).toBe(1);
  });

  it("handles a single-element array: value below element", () => {
    expect(bisectLeft([7], 3)).toBe(0);
  });

  it("handles a single-element array: value equal to element", () => {
    expect(bisectLeft([7], 7)).toBe(0);
  });

  it("handles a single-element array: value above element", () => {
    expect(bisectLeft([7], 9)).toBe(1);
  });

  it("handles all-duplicate array: returns 0", () => {
    expect(bisectLeft([2, 2, 2, 2], 2)).toBe(0);
  });

  it("returns correct index for value between elements", () => {
    expect(bisectLeft([1, 3, 5, 7], 4)).toBe(2);
  });

  it("returns correct index for value equal to first element", () => {
    expect(bisectLeft([1, 2, 3], 1)).toBe(0);
  });

  it("returns correct index for value equal to last element", () => {
    expect(bisectLeft([1, 2, 3], 3)).toBe(2);
  });

  it("works correctly on a large sorted array (10 000 elements)", () => {
    const arr = Array.from({ length: 10_000 }, (_, i) => i * 2); // [0,2,4,...,19998]
    expect(bisectLeft(arr, 9998)).toBe(4999);
    expect(bisectLeft(arr, 9999)).toBe(5000); // between 9998 and 10000
  });

  it("large array: result matches linear scan reference (2^20 elements)", () => {
    const n = 1 << 20; // 1 048 576
    const arr = Array.from({ length: n }, (_, i) => i);
    const target = 999_999;
    const bsResult = bisectLeft(arr, target);
    // linear reference
    let linear = arr.length;
    for (let i = 0; i < arr.length; i++) {
      if ((arr[i] as number) >= target) {
        linear = i;
        break;
      }
    }
    expect(bsResult).toBe(linear);
  });

  it("handles floating-point values correctly", () => {
    expect(bisectLeft([0.1, 0.2, 0.3], 0.2)).toBe(1);
  });

  it("does not mutate the input array", () => {
    const arr = [1, 2, 3, 4] as const;
    const copy = [...arr];
    bisectLeft(arr, 2);
    expect([...arr]).toEqual(copy);
  });

  it("throws TypeError when first argument is not an array (null)", () => {
    expect(() => bisectLeft(null as unknown as number[], 1)).toThrow(TypeError);
  });

  it("throws TypeError when first argument is not an array (object)", () => {
    expect(() => bisectLeft({} as unknown as number[], 1)).toThrow(TypeError);
  });

  it("throws TypeError when first argument is not an array (string)", () => {
    expect(() => bisectLeft("abc" as unknown as number[], 1)).toThrow(TypeError);
  });

  it("throws TypeError when value is NaN", () => {
    expect(() => bisectLeft([1, 2, 3], NaN)).toThrow(TypeError);
  });

  it("throws TypeError when value is Infinity", () => {
    expect(() => bisectLeft([1, 2, 3], Infinity)).toThrow(TypeError);
  });

  it("throws TypeError when value is -Infinity", () => {
    expect(() => bisectLeft([1, 2, 3], -Infinity)).toThrow(TypeError);
  });

  it("throws TypeError when value is a string", () => {
    expect(() => bisectLeft([1, 2, 3], "2" as unknown as number)).toThrow(TypeError);
  });

  it("throws TypeError with descriptive message for non-array", () => {
    expect(() => bisectLeft(42 as unknown as number[], 1)).toThrow(
      /bisectLeft: first argument must be an array/,
    );
  });

  it("throws TypeError with descriptive message for non-finite value", () => {
    expect(() => bisectLeft([1, 2], NaN)).toThrow(
      /bisectLeft: second argument must be a finite number/,
    );
  });
});

describe("bisectRight", () => {
  it("returns 0 for an empty array", () => {
    expect(bisectRight([], 5)).toBe(0);
  });

  it("returns 0 when value is less than every element", () => {
    expect(bisectRight([2, 4, 6], 1)).toBe(0);
  });

  it("returns arr.length when value is greater than every element", () => {
    expect(bisectRight([2, 4, 6], 10)).toBe(3);
  });

  it("returns one past the last occurrence when value is present", () => {
    expect(bisectRight([1, 2, 2, 3], 2)).toBe(3);
  });

  it("handles a single-element array: value below element", () => {
    expect(bisectRight([7], 3)).toBe(0);
  });

  it("handles a single-element array: value equal to element", () => {
    expect(bisectRight([7], 7)).toBe(1);
  });

  it("handles a single-element array: value above element", () => {
    expect(bisectRight([7], 9)).toBe(1);
  });

  it("handles all-duplicate array: returns arr.length", () => {
    expect(bisectRight([2, 2, 2, 2], 2)).toBe(4);
  });

  it("returns correct index for value between elements", () => {
    expect(bisectRight([1, 3, 5, 7], 4)).toBe(2);
  });

  it("returns correct index for value equal to first element", () => {
    expect(bisectRight([1, 2, 3], 1)).toBe(1);
  });

  it("returns correct index for value equal to last element", () => {
    expect(bisectRight([1, 2, 3], 3)).toBe(3);
  });

  it("works correctly on a large sorted array (10 000 elements)", () => {
    const arr = Array.from({ length: 10_000 }, (_, i) => i * 2); // [0,2,4,...,19998]
    expect(bisectRight(arr, 9998)).toBe(5000);
    expect(bisectRight(arr, 9999)).toBe(5000); // between 9998 and 10000
  });

  it("large array: result matches linear scan reference (2^20 elements)", () => {
    const n = 1 << 20; // 1 048 576
    const arr = Array.from({ length: n }, (_, i) => i);
    const target = 999_999;
    const bsResult = bisectRight(arr, target);
    // linear reference: first index > target
    let linear = arr.length;
    for (let i = 0; i < arr.length; i++) {
      if ((arr[i] as number) > target) {
        linear = i;
        break;
      }
    }
    expect(bsResult).toBe(linear);
  });

  it("handles floating-point values correctly", () => {
    expect(bisectRight([0.1, 0.2, 0.3], 0.2)).toBe(2);
  });

  it("does not mutate the input array", () => {
    const arr = [1, 2, 3, 4] as const;
    const copy = [...arr];
    bisectRight(arr, 2);
    expect([...arr]).toEqual(copy);
  });

  it("throws TypeError when first argument is not an array (null)", () => {
    expect(() => bisectRight(null as unknown as number[], 1)).toThrow(TypeError);
  });

  it("throws TypeError when first argument is not an array (object)", () => {
    expect(() => bisectRight({} as unknown as number[], 1)).toThrow(TypeError);
  });

  it("throws TypeError when value is NaN", () => {
    expect(() => bisectRight([1, 2, 3], NaN)).toThrow(TypeError);
  });

  it("throws TypeError when value is Infinity", () => {
    expect(() => bisectRight([1, 2, 3], Infinity)).toThrow(TypeError);
  });

  it("throws TypeError when value is -Infinity", () => {
    expect(() => bisectRight([1, 2, 3], -Infinity)).toThrow(TypeError);
  });

  it("throws TypeError when value is a string", () => {
    expect(() => bisectRight([1, 2, 3], "2" as unknown as number)).toThrow(TypeError);
  });

  it("throws TypeError with descriptive message for non-array", () => {
    expect(() => bisectRight(42 as unknown as number[], 1)).toThrow(
      /bisectRight: first argument must be an array/,
    );
  });

  it("throws TypeError with descriptive message for non-finite value", () => {
    expect(() => bisectRight([1, 2], NaN)).toThrow(
      /bisectRight: second argument must be a finite number/,
    );
  });
});
