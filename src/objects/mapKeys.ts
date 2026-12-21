/**
 * Creates a new plain object by applying `fn` to every own enumerable key of
 * `obj`, using the returned string as the corresponding key in the result.
 *
 * - Iterates keys in insertion order (i.e. `Object.keys` order).
 * - The original object is **never** mutated.
 * - Symbol-keyed properties are silently ignored because `Object.keys` does
 *   not enumerate them.
 * - **Duplicate output keys:** if `fn` maps two different source keys to the
 *   same output key, the last entry in iteration order wins — consistent with
 *   `Object.fromEntries` semantics.
 *
 * @example
 * mapKeys({ a: 1, b: 2 }, k => k.toUpperCase())
 * // { A: 1, B: 2 }
 *
 * mapKeys({ foo_bar: 'x' }, k => k.replace(/_([a-z])/g, (_, c) => c.toUpperCase()))
 * // { fooBar: 'x' }
 *
 * // Duplicate key — last value wins
 * mapKeys({ a: 1, A: 2 }, k => k.toLowerCase())
 * // { a: 2 }
 *
 * @param obj - A plain object whose keys will be transformed. Must not be
 *   `null`, a primitive, or any other non-object value.
 * @param fn  - A mapping function called with `(key, value)` for each own
 *   enumerable entry. Must return a string that becomes the new key.
 * @returns A new `Record<string, V>` with transformed keys and original values.
 * @throws {TypeError} If `obj` is `null` or not of type `'object'`.
 * @throws {TypeError} If `fn` is not a function.
 *
 * @complexity O(n) time and space where n is the number of own enumerable keys.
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
  // Use a null-prototype accumulator to avoid prototype pollution risks when
  // fn returns keys like '__proto__' or 'constructor'.
  const result = Object.create(null) as Record<string, V>;

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i] as string;
    const value = obj[key] as V;
    const newKey = fn(key, value);
    result[newKey] = value;
  }

  // Convert to a regular object so the return type behaves as a plain
  // Record<string, V> (has normal Object.prototype methods available).
  return Object.assign({}, result);
}
