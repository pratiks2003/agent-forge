/**
 * Returns a new object formed by applying `fn` to every [key, value] pair
 * of `obj`. The callback receives the current key and value and must return
 * a `[newKey, newValue]` tuple.
 *
 * Only own enumerable string keys (as returned by `Object.entries`) are
 * processed. Symbol-keyed properties and inherited properties are silently
 * ignored.
 *
 * If two source keys map to the same new key, the **last** entry wins
 * (iteration order follows `Object.entries` insertion order).
 *
 * @param obj - The source plain object (never mutated). Must not be `null` or
 *   a non-object primitive.
 * @param fn  - Mapping function `(key: K, value: V) => [NK, NV]`. Must be a
 *   function.
 * @returns A new object `Record<NK, NV>` with the transformed entries.
 * @throws {TypeError} If `obj` is `null`, `undefined`, or a non-object primitive.
 * @throws {TypeError} If `fn` is not a function.
 *
 * @example
 * mapEntries({ a: 1, b: 2 }, (k, v) => [k.toUpperCase(), v * 10])
 * // => { A: 10, B: 20 }
 *
 * @example
 * // Key collision — last entry wins
 * mapEntries({ a: 1, b: 2 }, () => ['x', 0])
 * // => { x: 0 }
 *
 * @complexity O(n) where n is the number of own enumerable keys.
 */
export function mapEntries<K extends string, V, NK extends string, NV>(
  obj: Record<K, V>,
  fn: (key: K, value: V) => [NK, NV],
): Record<NK, NV> {
  if (obj === null || obj === undefined) {
    throw new TypeError(
      "mapEntries: first argument must be a non-null object, received " +
        (obj === null ? "null" : "undefined"),
    );
  }

  if (typeof obj !== "object") {
    throw new TypeError(
      "mapEntries: first argument must be a non-null object, received " +
        typeof obj,
    );
  }

  if (typeof fn !== "function") {
    throw new TypeError(
      "mapEntries: second argument must be a function, received " + typeof fn,
    );
  }

  const entries = Object.entries(obj) as [K, V][];
  const mapped: [NK, NV][] = entries.map(([k, v]) => fn(k, v));
  return Object.fromEntries(mapped) as Record<NK, NV>;
}
