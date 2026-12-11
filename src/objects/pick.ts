/**
 * Creates a shallow copy of `obj` containing only the keys listed in `keys`.
 *
 * Keys in `keys` that do not exist as own enumerable properties on `obj` are
 * silently ignored — they never cause an error and are never added to the
 * result with an `undefined` value.
 *
 * @example
 * pick({ a: 1, b: 2, c: 3 }, ['a', 'c'])
 * // { a: 1, c: 3 }
 *
 * pick({ name: 'Alice', age: 30, role: 'admin' }, ['name', 'role'])
 * // { name: 'Alice', role: 'admin' }
 *
 * pick({ x: 10 }, []) // {}
 *
 * @param obj  - The source object to pick from. Must not be `null` or `undefined`.
 * @param keys - A readonly array of keys to include in the returned object.
 *               Duplicate keys and keys absent from `obj` are both no-ops.
 * @returns A new `Pick<T, K>` object with only the specified key-value pairs
 *          copied from `obj`. The source object is never mutated.
 * @throws {TypeError} If `obj` is `null` or `undefined`.
 *
 * @complexity O(k) time and space where k = `keys.length`.
 */
export function pick<T extends object, K extends keyof T>(
  obj: T,
  keys: readonly K[],
): Pick<T, K> {
  if (obj === null || obj === undefined) {
    throw new TypeError(
      "pick: first argument must not be null or undefined, received " +
        (obj === null ? "null" : "undefined"),
    );
  }

  const result = {} as Pick<T, K>;

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i] as K;
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      result[key] = obj[key];
    }
  }

  return result;
}
