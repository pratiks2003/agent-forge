/**
 * Retries an async function up to `attempts` times before rejecting.
 *
 * @param fn - The async function to invoke. Receives the current attempt index (0-based).
 * @param options - Retry configuration.
 * @param options.attempts - Total number of attempts (must be ≥ 1). Default: 3.
 * @param options.delayMs - Base delay in milliseconds between attempts. Default: 0.
 * @param options.backoff - Multiply `delayMs` by `backoff` after each failure. Default: 1 (constant delay).
 * @returns A Promise that resolves with the first successful return value.
 * @throws {RangeError} If `attempts` is less than 1.
 * @throws {RangeError} If `delayMs` is less than 0.
 * @throws {RangeError} If `backoff` is less than or equal to 0.
 * @throws The error thrown by the last attempt if all attempts are exhausted.
 * @example
 * const data = await retry(() => fetch('/api/data').then(r => r.json()), { attempts: 4, delayMs: 100, backoff: 2 });
 * // O(attempts) invocations of fn
 * @complexity O(attempts) invocations of fn; O(1) additional space.
 */
export function retry<T>(
  fn: (attempt: number) => Promise<T>,
  options?: { attempts?: number; delayMs?: number; backoff?: number },
): Promise<T> {
  const attempts = options?.attempts ?? 3;
  const delayMs = options?.delayMs ?? 0;
  const backoff = options?.backoff ?? 1;

  if (attempts < 1) {
    throw new RangeError(
      `retry: attempts must be >= 1, received ${attempts}`,
    );
  }
  if (delayMs < 0) {
    throw new RangeError(
      `retry: delayMs must be >= 0, received ${delayMs}`,
    );
  }
  if (backoff <= 0) {
    throw new RangeError(
      `retry: backoff must be > 0, received ${backoff}`,
    );
  }

  function sleep(ms: number): Promise<void> {
    return new Promise<void>((resolve) => setTimeout(resolve, ms));
  }

  async function attempt(index: number): Promise<T> {
    try {
      return await fn(index);
    } catch (err) {
      const isLast = index >= attempts - 1;
      if (isLast) {
        throw err;
      }
      const waitMs = delayMs * Math.pow(backoff, index);
      if (waitMs > 0) {
        await sleep(waitMs);
      }
      return attempt(index + 1);
    }
  }

  return attempt(0);
}
