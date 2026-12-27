/**
 * Creates a new object with the same values as `obj` but with each key
 * replaced by the result of calling `fn(key, value)` for that entry.
 *
 * Only own enumerable string keys (as returned by `Object.keys`) are
 * processed. Symbol-keyed properties and inherited properties are silently
 * ignored.
 *
 * **Duplicate keys**: if `fn` maps two different source keys to the same output
 * key, the last entry in `Object.keys` iteration order wins — this is
 * consistent with `Object.fromEntries` semantics.
 *
 * @param obj - The source plain object. Must not be `null` or a primitive.
 * @param fn  - Mapping function receiving `(key, value)` and returning the new
 *              string key to use in the output object.
 * @returns A new `Record<string, V>` with transformed keys and original values.
 * @throws {TypeError} If `obj` is `null`, not an object, or `fn` is not a function.
 *
 * @example
 * mapKeys({ a: 1, b: 2 }, k => k.toUpperCase());
 * // { A: 1, B: 2 }
 *
 * @example
 * mapKeys({ foo_bar: 'x', baz_qux: 'y' }, k =>
 *   k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase())
 * );
 * // { fooBar: 'x', bazQux: 'y' }
 *
 * @example
 * // Duplicate key — last entry wins
 * mapKeys({ a: 1, A: 2 }, k => k.toLowerCase());
 * // { a: 2 }
 *
 * @complexity O(n) where n is the number of own enumerable keys.
 */
export function mapKeys<V>(
  obj: Readonly<Record<string, V>>,
  fn: (key: string, value: V) => string,
): Record<string, V> {
  if (obj === null || typeof obj !== "object") {
    throw new TypeError(
      "mapKeys: first argument must be a non-null object, received " +
        (obj === null ? "null" : typeof obj),
    );
  }

  if (typeof fn !== "function") {
    throw new TypeError(
      "mapKeys: second argument must be a function, received " + typeof fn,
    );
  }

  const keys = Object.keys(obj);
  // Use Object.create(null) during accumulation to avoid prototype pollution,
  // then copy into a plain {} so the return type is a standard Record.
  const safe = Object.create(null) as Record<string, V>;

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i] as string;
    const newKey = fn(key, obj[key] as V);
    safe[newKey] = obj[key] as V;
  }

  // Spread into a fresh plain object to give callers a standard prototype.
  return { ...safe };
}
