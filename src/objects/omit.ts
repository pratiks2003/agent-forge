/**
 * Creates a shallow copy of `obj` with the specified keys removed.
 *
 * Only own enumerable string-keyed properties are considered; prototype-chain
 * properties and symbol-keyed properties are **not** copied to the result.
 * (`Object.keys` skips both — this is intentional and documented behaviour.)
 *
 * @example
 * omit({ a: 1, b: 2, c: 3 }, ['b', 'c']) // { a: 1 }
 * omit({ id: 1, password: 'secret' }, ['password']) // { id: 1 }
 * omit({ x: 10 }, []) // { x: 10 }  (shallow copy, same values)
 *
 * @param obj  - The source object. Must be a non-null object.
 * @param keys - An array of keys to exclude from the returned object.
 *               Keys that do not exist on `obj` are silently ignored.
 *               Duplicate entries in `keys` are handled correctly.
 * @returns A new object of type `Omit<T, K>` containing all own enumerable
 *          string-keyed properties of `obj` except those listed in `keys`.
 * @throws {TypeError} If `obj` is `null`, not an object, or if `keys` is not an array.
 *
 * @complexity O(n) time and space where n = number of own enumerable keys on `obj`.
 */
export function omit<T extends object, K extends keyof T>(
  obj: T,
  keys: readonly K[],
): Omit<T, K> {
  if (obj === null || typeof obj !== "object") {
    throw new TypeError(
      "omit: first argument must be a non-null object, received " +
        (obj === null ? "null" : typeof obj),
    );
  }

  if (!Array.isArray(keys)) {
    throw new TypeError(
      "omit: second argument must be an array, received " + typeof keys,
    );
  }

  // Build a Set for O(1) lookup; cast to string because Object.keys yields strings.
  const omitSet = new Set<string>(keys as unknown as string[]);

  const result = {} as Omit<T, K>;

  const ownKeys = Object.keys(obj) as (keyof T)[];
  for (let i = 0; i < ownKeys.length; i++) {
    const key = ownKeys[i] as string;
    if (!omitSet.has(key)) {
      (result as Record<string, unknown>)[key] = (obj as Record<string, unknown>)[key];
    }
  }

  return result;
}
