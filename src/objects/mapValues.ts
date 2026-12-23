/**
 * Creates a new object with the same keys as `obj` but with each value
 * replaced by the result of calling `fn` on that value and its key.
 *
 * Only own enumerable string keys (as returned by `Object.keys`) are
 * processed. Symbol-keyed properties and inherited properties are silently
 * ignored.
 *
 * @param obj - The source plain object. Must not be `null` or a primitive.
 * @param fn - Mapping function receiving `(value, key)` and returning the new value.
 * @returns A new object with identical keys and transformed values.
 * @throws {TypeError} If `obj` is `null`, not an object, or `fn` is not a function.
 *
 * @example
 * mapValues({ a: 1, b: 2, c: 3 }, v => v * 2);
 * // { a: 2, b: 4, c: 6 }
 *
 * @example
 * mapValues({ x: 'hello', y: 'world' }, (v, k) => `${String(k)}:${v}`);
 * // { x: 'x:hello', y: 'y:world' }
 *
 * @complexity O(n) where n is the number of own enumerable keys.
 */
export function mapValues<T extends object, U>(
  obj: T,
  fn: (value: T[keyof T], key: keyof T) => U,
): { [K in keyof T]: U } {
  if (obj === null || typeof obj !== "object") {
    throw new TypeError(
      "mapValues: first argument must be a non-null object, received " +
        (obj === null ? "null" : typeof obj),
    );
  }

  if (typeof fn !== "function") {
    throw new TypeError(
      "mapValues: second argument must be a function, received " + typeof fn,
    );
  }

  const keys = Object.keys(obj) as (keyof T & string)[];
  const result = {} as { [K in keyof T]: U };

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i] as keyof T & string;
    result[key] = fn(obj[key], key);
  }

  return result;
}
