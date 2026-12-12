/**
 * Wraps a pure function and caches its return value for each unique
 * combination of arguments (serialised with JSON.stringify by default).
 *
 * **Key-serialisation caveat:** The default resolver uses `JSON.stringify(args)`,
 * which means object arguments with the same keys in different insertion orders
 * produce different cache keys (e.g. `{a:1,b:2}` ≠ `{b:2,a:1}`). Supply a
 * custom `resolver` when order-independent keying is required.
 *
 * @param fn - The pure function to memoise. Must be a function; throws
 *   `TypeError` otherwise.
 * @param resolver - Optional custom cache-key function. Receives the same
 *   arguments as `fn` and must return a unique string key. Defaults to
 *   `(...args) => JSON.stringify(args)`.
 * @returns A memoised version of `fn` with an attached `.cache` Map.
 * @throws {TypeError} If `fn` is not a function.
 * @example
 * const expensiveAdd = memoize((a: number, b: number) => a + b);
 * expensiveAdd(1, 2); // 3  — computed
 * expensiveAdd(1, 2); // 3  — served from cache
 * @complexity O(1) amortised per cached call; O(k) for the first call
 *   where k is the cost of serialising the argument list.
 */
export function memoize<A extends unknown[], R>(
  fn: (...args: A) => R,
  resolver?: (...args: A) => string,
): ((...args: A) => R) & { cache: Map<string, R> } {
  if (typeof fn !== "function") {
    throw new TypeError("memoize: fn must be a function");
  }

  const cache = new Map<string, R>();

  function memoised(...args: A): R {
    const key =
      resolver !== undefined
        ? resolver(...args)
        : JSON.stringify(args);

    if (cache.has(key)) {
      return cache.get(key) as R;
    }

    const result = fn(...args);
    cache.set(key, result);
    return result;
  }

  memoised.cache = cache;

  return memoised;
}
