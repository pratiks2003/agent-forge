/**
 * Produces a new object whose keys are the result of applying `fn` to every
 * key of `obj`. Values are preserved as-is. If two keys map to the same new
 * key the _last_ entry wins (iteration order is `Object.entries` order).
 *
 * Only own enumerable string keys (as returned by `Object.entries`) are
 * processed. Symbol-keyed properties and inherited properties are silently
 * ignored.
 *
 * @param obj - The plain object whose keys should be transformed. Must not be
 *   `null`, `undefined`, or a non-object primitive.
 * @param fn - A function that receives each key (and its associated value) and
 *   returns the new key string.
 * @returns A new object with transformed keys and original values.
 * @throws {TypeError} If `obj` is `null`, `undefined`, or a non-object primitive.
 *
 * @example
 * mapKeys({ foo_bar: 1, baz_qux: 2 }, k => k.replace(/_([a-z])/g, (_, c) => c.toUpperCase()))
 * // { fooBar: 1, bazQux: 2 }
 *
 * @example
 * mapKeys({ A: 'x', B: 'y' }, k => k.toLowerCase())
 * // { a: 'x', b: 'y' }
 *
 * @complexity O(n) where n is the number of own enumerable keys.
 */
export function mapKeys<V>(
  obj: Readonly<Record<string, V>>,
  fn: (key: string, value: V) => string,
): Record<string, V> {
  if (obj === null || obj === undefined) {
    throw new TypeError(
      "mapKeys: expected a plain object, got " +
        (obj === null ? "null" : "undefined"),
    );
  }

  if (typeof obj !== "object") {
    throw new TypeError(
      "mapKeys: expected a plain object, got " + typeof obj,
    );
  }

  const result: Record<string, V> = {};

  for (const [key, value] of Object.entries(obj)) {
    const newKey = fn(key, value);
    result[newKey] = value;
  }

  return result;
}
