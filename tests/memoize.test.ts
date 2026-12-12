import { describe, expect, it, vi } from "vitest";
import { memoize } from "../src/async/memoize";

describe("memoize", () => {
  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("returns the correct result on first call", () => {
    const add = memoize((a: number, b: number) => a + b);
    expect(add(1, 2)).toBe(3);
  });

  it("returns the same result on subsequent calls with identical args", () => {
    const add = memoize((a: number, b: number) => a + b);
    expect(add(1, 2)).toBe(3);
    expect(add(1, 2)).toBe(3);
  });

  // ---------------------------------------------------------------------------
  // Cache hit — original fn not called twice
  // ---------------------------------------------------------------------------

  it("does not invoke the original function on a cache hit", () => {
    const spy = vi.fn((a: number, b: number) => a + b);
    const memoised = memoize(spy);
    memoised(3, 4);
    memoised(3, 4);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("invokes the original function again when arguments differ", () => {
    const spy = vi.fn((a: number, b: number) => a + b);
    const memoised = memoize(spy);
    memoised(1, 2);
    memoised(2, 1);
    expect(spy).toHaveBeenCalledTimes(2);
  });

  // ---------------------------------------------------------------------------
  // .cache map contents
  // ---------------------------------------------------------------------------

  it("exposes a .cache Map on the returned function", () => {
    const memoised = memoize((x: number) => x * 2);
    expect(memoised.cache).toBeInstanceOf(Map);
  });

  it("populates .cache with the correct key and value after a call", () => {
    const memoised = memoize((x: number) => x * 2);
    memoised(5);
    expect(memoised.cache.has(JSON.stringify([5]))).toBe(true);
    expect(memoised.cache.get(JSON.stringify([5]))).toBe(10);
  });

  it("accumulates multiple entries in .cache for distinct argument sets", () => {
    const memoised = memoize((x: number) => x * 3);
    memoised(1);
    memoised(2);
    memoised(3);
    expect(memoised.cache.size).toBe(3);
  });

  // ---------------------------------------------------------------------------
  // Single-argument functions
  // ---------------------------------------------------------------------------

  it("works correctly with a single-argument function", () => {
    const spy = vi.fn((s: string) => s.toUpperCase());
    const memoised = memoize(spy);
    expect(memoised("hello")).toBe("HELLO");
    expect(memoised("hello")).toBe("HELLO");
    expect(spy).toHaveBeenCalledTimes(1);
  });

  // ---------------------------------------------------------------------------
  // Zero-argument functions
  // ---------------------------------------------------------------------------

  it("caches correctly for a zero-argument function", () => {
    let counter = 0;
    const spy = vi.fn(() => ++counter);
    const memoised = memoize(spy);
    expect(memoised()).toBe(1);
    expect(memoised()).toBe(1);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(memoised.cache.has(JSON.stringify([]))).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // Functions returning undefined
  // ---------------------------------------------------------------------------

  it("does not re-invoke fn when the cached result is undefined", () => {
    const spy = vi.fn((_x: number): undefined => undefined);
    const memoised = memoize(spy);
    expect(memoised(42)).toBeUndefined();
    expect(memoised(42)).toBeUndefined();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("stores undefined in .cache and reports cache.has() as true", () => {
    const memoised = memoize((_x: number): undefined => undefined);
    memoised(7);
    const key = JSON.stringify([7]);
    expect(memoised.cache.has(key)).toBe(true);
    expect(memoised.cache.get(key)).toBeUndefined();
  });

  // ---------------------------------------------------------------------------
  // Custom resolver
  // ---------------------------------------------------------------------------

  it("uses the custom resolver to build cache keys", () => {
    const spy = vi.fn((obj: { id: number }) => obj.id * 10);
    const memoised = memoize(spy, (obj) => String(obj.id));
    expect(memoised({ id: 1 })).toBe(10);
    expect(memoised({ id: 1 })).toBe(10);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("resolver returning the same key for different args returns the first result", () => {
    const spy = vi.fn((a: number, _b: number) => a);
    const memoised = memoize(spy, () => "fixed-key");
    expect(memoised(1, 2)).toBe(1);
    expect(memoised(9, 9)).toBe(1); // first result wins
    expect(spy).toHaveBeenCalledTimes(1);
  });

  // ---------------------------------------------------------------------------
  // TypeError on invalid input
  // ---------------------------------------------------------------------------

  it("throws TypeError when fn is not a function (number)", () => {
    expect(() => memoize(42 as unknown as () => void)).toThrowError(
      new TypeError("memoize: fn must be a function"),
    );
  });

  it("throws TypeError when fn is null", () => {
    expect(() => memoize(null as unknown as () => void)).toThrowError(
      new TypeError("memoize: fn must be a function"),
    );
  });

  it("throws TypeError when fn is a plain object", () => {
    expect(() => memoize({} as unknown as () => void)).toThrowError(TypeError);
  });

  // ---------------------------------------------------------------------------
  // Immutability of inputs
  // ---------------------------------------------------------------------------

  it("does not mutate array arguments", () => {
    const memoised = memoize((arr: readonly number[]) => arr.length);
    const input = Object.freeze([1, 2, 3]);
    expect(() => memoised(input)).not.toThrow();
    expect(input).toEqual([1, 2, 3]);
  });

  it("does not mutate object arguments", () => {
    const memoised = memoize((obj: Readonly<{ x: number }>) => obj.x);
    const input = Object.freeze({ x: 42 });
    expect(() => memoised(input)).not.toThrow();
    expect(input).toEqual({ x: 42 });
  });

  it("does not mutate the original function", () => {
    const original = (a: number) => a + 1;
    memoize(original);
    expect((original as unknown as { cache: unknown }).cache).toBeUndefined();
  });
});
