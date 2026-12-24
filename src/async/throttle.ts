/**
 * Returns a throttled version of `fn` that is invoked at most once per
 * `intervalMs` milliseconds. The first call within each window executes
 * immediately; subsequent calls during the same window are dropped.
 *
 * @param fn - The function to throttle. Must be a function; throws
 *   `TypeError` otherwise.
 * @param intervalMs - Minimum milliseconds between invocations. Must be >= 0;
 *   throws `RangeError` otherwise.
 * @returns A throttled wrapper with the same signature as `fn` plus a
 *   `.cancel()` method that resets the internal timer so the very next
 *   call is treated as a fresh first call.
 * @throws {TypeError}  If `fn` is not a function.
 * @throws {RangeError} If `intervalMs` is less than 0.
 * @example
 * const log = throttle(console.log, 200);
 * log('a'); // printed immediately
 * log('b'); // dropped — within 200 ms window
 * @complexity O(1) per call
 */
export function throttle<T extends unknown[], R>(
  fn: (...args: T) => R,
  intervalMs: number,
): ((...args: T) => R | undefined) & { cancel(): void } {
  if (typeof fn !== "function") {
    throw new TypeError("throttle: fn must be a function");
  }

  if (intervalMs < 0) {
    throw new RangeError("throttle: intervalMs must be >= 0");
  }

  let lastCalled = -Infinity;
  let timerId: ReturnType<typeof setTimeout> | undefined;

  function throttled(...args: T): R | undefined {
    const now = Date.now();
    const elapsed = now - lastCalled;

    if (elapsed >= intervalMs) {
      lastCalled = now;
      return fn(...args);
    }

    return undefined;
  }

  throttled.cancel = function cancel(): void {
    if (timerId !== undefined) {
      clearTimeout(timerId);
      timerId = undefined;
    }
    lastCalled = -Infinity;
  };

  return throttled;
}
