import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { throttle } from "../src/async/throttle";

describe("throttle", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // ---------------------------------------------------------------------------
  // Happy path — first call fires immediately and returns the value
  // ---------------------------------------------------------------------------

  it("fires fn immediately on the first call and returns its value", () => {
    const fn = vi.fn().mockReturnValue(42);
    const throttled = throttle(fn, 200);

    const result = throttled("a");
    expect(fn).toHaveBeenCalledOnce();
    expect(fn).toHaveBeenCalledWith("a");
    expect(result).toBe(42);
  });

  // ---------------------------------------------------------------------------
  // Subsequent calls within the window are dropped
  // ---------------------------------------------------------------------------

  it("drops subsequent calls within the window and returns undefined", () => {
    const fn = vi.fn().mockReturnValue(99);
    const throttled = throttle(fn, 200);

    throttled("first");
    const second = throttled("second");
    const third = throttled("third");

    expect(fn).toHaveBeenCalledOnce();
    expect(fn).toHaveBeenCalledWith("first");
    expect(second).toBeUndefined();
    expect(third).toBeUndefined();
  });

  // ---------------------------------------------------------------------------
  // After intervalMs the next call fires immediately
  // ---------------------------------------------------------------------------

  it("allows a new call after intervalMs has elapsed", () => {
    const fn = vi.fn().mockReturnValue(7);
    const throttled = throttle(fn, 200);

    throttled("a");
    expect(fn).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(199);
    expect(throttled("b")).toBeUndefined();
    expect(fn).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1); // total 200 ms elapsed
    const result = throttled("c");
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenLastCalledWith("c");
    expect(result).toBe(7);
  });

  // ---------------------------------------------------------------------------
  // .cancel() resets state so the very next call fires
  // ---------------------------------------------------------------------------

  it(".cancel() mid-window causes the next call to fire immediately", () => {
    const fn = vi.fn().mockReturnValue(5);
    const throttled = throttle(fn, 500);

    throttled("first");
    expect(fn).toHaveBeenCalledTimes(1);

    // still within window
    expect(throttled("dropped")).toBeUndefined();
    expect(fn).toHaveBeenCalledTimes(1);

    throttled.cancel();

    const result = throttled("after-cancel");
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenLastCalledWith("after-cancel");
    expect(result).toBe(5);
  });

  it(".cancel() with no prior calls is a no-op and does not throw", () => {
    const fn = vi.fn();
    const throttled = throttle(fn, 300);
    expect(() => throttled.cancel()).not.toThrow();
  });

  // ---------------------------------------------------------------------------
  // intervalMs === 0 — every call passes through
  // ---------------------------------------------------------------------------

  it("intervalMs=0 passes every call through immediately", () => {
    const fn = vi.fn((x: number) => x * 2);
    const throttled = throttle(fn, 0);

    expect(throttled(1)).toBe(2);
    expect(throttled(2)).toBe(4);
    expect(throttled(3)).toBe(6);
    expect(fn).toHaveBeenCalledTimes(3);
  });

  // ---------------------------------------------------------------------------
  // fn that throws — error propagates; window is consumed
  // ---------------------------------------------------------------------------

  it("propagates errors from fn and still consumes the window", () => {
    let callCount = 0;
    const fn = (..._args: [string]) => {
      callCount++;
      throw new Error("boom");
    };
    const throttled = throttle(fn, 200);

    expect(() => throttled("x")).toThrow("boom");
    expect(callCount).toBe(1);

    // second call is within window — should be dropped
    expect(throttled("y")).toBeUndefined();
    expect(callCount).toBe(1);
  });

  // ---------------------------------------------------------------------------
  // Arguments are never mutated
  // ---------------------------------------------------------------------------

  it("never mutates the caller's argument array", () => {
    const fn = vi.fn();
    const throttled = throttle(fn, 100);
    const args = ["hello", "world"] as const;
    const copy = [...args];
    throttled(...(args as [string, string]));
    expect(args).toEqual(copy);
  });

  // ---------------------------------------------------------------------------
  // Different argument shapes on successive windows
  // ---------------------------------------------------------------------------

  it("forwards the correct arguments for each window independently", () => {
    const fn = vi.fn();
    const throttled = throttle(fn, 100);

    throttled(1, 2);
    vi.advanceTimersByTime(100);
    throttled(3, 4);

    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenNthCalledWith(1, 1, 2);
    expect(fn).toHaveBeenNthCalledWith(2, 3, 4);
  });

  // ---------------------------------------------------------------------------
  // TypeError — fn is not a function
  // ---------------------------------------------------------------------------

  it("throws TypeError when fn is not a function", () => {
    expect(() => throttle(42 as unknown as () => void, 100)).toThrowError(TypeError);
    expect(() => throttle(42 as unknown as () => void, 100)).toThrow(
      "throttle: fn must be a function",
    );
  });

  it("throws TypeError when fn is null", () => {
    expect(() => throttle(null as unknown as () => void, 100)).toThrowError(TypeError);
  });

  // ---------------------------------------------------------------------------
  // RangeError — negative intervalMs
  // ---------------------------------------------------------------------------

  it("throws RangeError when intervalMs is negative", () => {
    expect(() => throttle(() => {}, -1)).toThrowError(RangeError);
    expect(() => throttle(() => {}, -1)).toThrow(
      "throttle: intervalMs must be >= 0",
    );
  });

  it("does not throw for intervalMs = 0", () => {
    expect(() => throttle(() => {}, 0)).not.toThrow();
  });

  // ---------------------------------------------------------------------------
  // Multiple windows over time
  // ---------------------------------------------------------------------------

  it("correctly cycles through multiple non-overlapping windows", () => {
    const fn = vi.fn((x: string) => x);
    const throttled = throttle(fn, 100);

    expect(throttled("w1")).toBe("w1");
    expect(throttled("dropped")).toBeUndefined();

    vi.advanceTimersByTime(100);
    expect(throttled("w2")).toBe("w2");
    expect(throttled("dropped2")).toBeUndefined();

    vi.advanceTimersByTime(100);
    expect(throttled("w3")).toBe("w3");

    expect(fn).toHaveBeenCalledTimes(3);
  });
});
