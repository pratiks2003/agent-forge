import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { retry } from "../src/async/retry";

describe("retry", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // ---------------------------------------------------------------------------
  // Happy path
  // ---------------------------------------------------------------------------

  it("resolves immediately when fn succeeds on the first attempt", async () => {
    const fn = vi.fn().mockResolvedValue(42);
    const result = await retry(fn);
    expect(result).toBe(42);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith(0);
  });

  it("resolves when a later attempt succeeds", async () => {
    let callCount = 0;
    const fn = vi.fn().mockImplementation(() => {
      callCount++;
      if (callCount < 3) return Promise.reject(new Error("fail"));
      return Promise.resolve("ok");
    });
    const promise = retry(fn, { attempts: 3 });
    // No delays (delayMs defaults to 0), so we can await directly
    const result = await promise;
    expect(result).toBe("ok");
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it("rejects with the last error when every attempt fails", async () => {
    const errors = [new Error("e1"), new Error("e2"), new Error("e3")];
    let i = 0;
    const fn = vi.fn().mockImplementation(() => Promise.reject(errors[i++]));
    await expect(retry(fn, { attempts: 3 })).rejects.toThrow("e3");
    expect(fn).toHaveBeenCalledTimes(3);
  });

  // ---------------------------------------------------------------------------
  // Default options
  // ---------------------------------------------------------------------------

  it("defaults attempts to 3", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("fail"));
    await expect(retry(fn)).rejects.toThrow("fail");
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it("defaults delayMs to 0 (no sleep)", async () => {
    const fn = vi.fn().mockResolvedValue(1);
    // If there were a real delay and timers weren't advanced, this would hang
    const result = await retry(fn);
    expect(result).toBe(1);
  });

  it("defaults backoff to 1 (constant delay)", async () => {
    let call = 0;
    const fn = vi.fn().mockImplementation(() => {
      call++;
      if (call < 3) return Promise.reject(new Error("fail"));
      return Promise.resolve("done");
    });
    // delayMs: 100, backoff defaults to 1 — each delay is 100ms
    const promise = retry(fn, { attempts: 3, delayMs: 100 });
    // Advance past both delays
    await vi.runAllTimersAsync();
    const result = await promise;
    expect(result).toBe("done");
  });

  // ---------------------------------------------------------------------------
  // Attempt index passed to fn
  // ---------------------------------------------------------------------------

  it("passes the correct 0-based attempt index to fn", async () => {
    const indices: number[] = [];
    let call = 0;
    const fn = vi.fn().mockImplementation((idx: number) => {
      indices.push(idx);
      call++;
      if (call < 3) return Promise.reject(new Error("fail"));
      return Promise.resolve("ok");
    });
    await retry(fn, { attempts: 3 });
    expect(indices).toEqual([0, 1, 2]);
  });

  // ---------------------------------------------------------------------------
  // Exponential backoff
  // ---------------------------------------------------------------------------

  it("applies exponential backoff: delay between attempt N and N+1 is delayMs * backoff^N", async () => {
    const sleepTimes: number[] = [];
    // Spy on setTimeout to capture delays
    const originalSetTimeout = globalThis.setTimeout;
    const spy = vi.spyOn(globalThis, "setTimeout").mockImplementation(
      (cb: (...args: unknown[]) => void, ms?: number, ...args: unknown[]) => {
        sleepTimes.push(ms ?? 0);
        return originalSetTimeout(cb, 0, ...args);
      },
    );

    let call = 0;
    const fn = vi.fn().mockImplementation(() => {
      call++;
      if (call < 3) return Promise.reject(new Error("fail"));
      return Promise.resolve("ok");
    });

    const promise = retry(fn, { attempts: 3, delayMs: 100, backoff: 2 });
    await vi.runAllTimersAsync();
    await promise;

    spy.mockRestore();
    // attempt 0 fails: delay = 100 * 2^0 = 100
    // attempt 1 fails: delay = 100 * 2^1 = 200
    expect(sleepTimes).toEqual([100, 200]);
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  it("attempts: 1 — calls fn exactly once and propagates the error", async () => {
    const err = new Error("only once");
    const fn = vi.fn().mockRejectedValue(err);
    await expect(retry(fn, { attempts: 1 })).rejects.toThrow("only once");
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("stops retrying after a successful attempt (no extra calls)", async () => {
    let call = 0;
    const fn = vi.fn().mockImplementation(() => {
      call++;
      if (call === 2) return Promise.resolve("success");
      return Promise.reject(new Error("fail"));
    });
    const result = await retry(fn, { attempts: 5 });
    expect(result).toBe("success");
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("forwards non-Error rejection values as-is", async () => {
    const fn = vi.fn().mockRejectedValue("just a string");
    await expect(retry(fn, { attempts: 1 })).rejects.toBe("just a string");
  });

  it("forwards null rejection value as-is", async () => {
    const fn = vi.fn().mockRejectedValue(null);
    await expect(retry(fn, { attempts: 1 })).rejects.toBeNull();
  });

  // ---------------------------------------------------------------------------
  // Validation errors
  // ---------------------------------------------------------------------------

  it("throws RangeError when attempts < 1", () => {
    expect(() => retry(() => Promise.resolve(1), { attempts: 0 })).toThrow(
      RangeError,
    );
    expect(() => retry(() => Promise.resolve(1), { attempts: 0 })).toThrow(
      /attempts must be >= 1/,
    );
  });

  it("throws RangeError when delayMs < 0", () => {
    expect(() => retry(() => Promise.resolve(1), { delayMs: -1 })).toThrow(
      RangeError,
    );
    expect(() => retry(() => Promise.resolve(1), { delayMs: -1 })).toThrow(
      /delayMs must be >= 0/,
    );
  });

  it("throws RangeError when backoff <= 0", () => {
    expect(() => retry(() => Promise.resolve(1), { backoff: 0 })).toThrow(
      RangeError,
    );
    expect(() => retry(() => Promise.resolve(1), { backoff: -1 })).toThrow(
      /backoff must be > 0/,
    );
  });

  // ---------------------------------------------------------------------------
  // Immutability
  // ---------------------------------------------------------------------------

  it("does not mutate the options object", async () => {
    const options = { attempts: 2, delayMs: 0, backoff: 1 };
    const copy = { ...options };
    const fn = vi.fn().mockResolvedValue("ok");
    await retry(fn, options);
    expect(options).toEqual(copy);
  });
});
