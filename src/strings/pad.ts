/**
 * Pads `input` from the left with `padString` until the result reaches
 * `targetLength` characters. If `input.length >= targetLength`, the original
 * string is returned unchanged.
 *
 * Operates on UTF-16 code units, matching native `String.prototype.padStart`
 * semantics. Surrogate pairs (e.g. emoji) each count as **two** code units.
 *
 * @param input        - The string to pad.
 * @param targetLength - The desired total length. Must be a non-negative integer.
 * @param padString    - The string used for padding (default `' '`). Must be
 *                       non-empty when explicitly supplied.
 * @returns A new string of length `Math.max(input.length, targetLength)`.
 * @throws {RangeError} If `targetLength` is negative, non-finite, or non-integer.
 * @throws {TypeError}  If `padString` is explicitly passed as an empty string.
 *
 * @example
 * padStart('5', 3, '0');   // '005'
 * padStart('x', 6, 'ab');  // 'ababax'
 * padStart('', 4, '-');    // '----'
 * padStart('hello', 3);    // 'hello'  (no-op, already long enough)
 *
 * @complexity O(n) where n = targetLength
 */
export function padStart(
  input: string,
  targetLength: number,
  padString: string = " ",
): string {
  validateArgs(targetLength, padString);
  return input.padStart(targetLength, padString);
}

/**
 * Pads `input` from the right with `padString` until the result reaches
 * `targetLength` characters. If `input.length >= targetLength`, the original
 * string is returned unchanged.
 *
 * Operates on UTF-16 code units, matching native `String.prototype.padEnd`
 * semantics. Surrogate pairs (e.g. emoji) each count as **two** code units.
 *
 * @param input        - The string to pad.
 * @param targetLength - The desired total length. Must be a non-negative integer.
 * @param padString    - The string used for padding (default `' '`). Must be
 *                       non-empty when explicitly supplied.
 * @returns A new string of length `Math.max(input.length, targetLength)`.
 * @throws {RangeError} If `targetLength` is negative, non-finite, or non-integer.
 * @throws {TypeError}  If `padString` is explicitly passed as an empty string.
 *
 * @example
 * padEnd('hi', 5);          // 'hi   '
 * padEnd('x', 5, 'abc');    // 'xabca'
 * padEnd('', 4, '-');       // '----'
 * padEnd('hello', 3);       // 'hello'  (no-op, already long enough)
 *
 * @complexity O(n) where n = targetLength
 */
export function padEnd(
  input: string,
  targetLength: number,
  padString: string = " ",
): string {
  validateArgs(targetLength, padString);
  return input.padEnd(targetLength, padString);
}

/**
 * Shared argument validation for `padStart` and `padEnd`.
 *
 * @internal
 */
function validateArgs(targetLength: number, padString: string): void {
  if (!Number.isFinite(targetLength) || Math.floor(targetLength) !== targetLength) {
    throw new RangeError(
      `pad: targetLength must be a non-negative integer, received ${targetLength}`,
    );
  }
  if (targetLength < 0) {
    throw new RangeError(
      `pad: targetLength must be a non-negative integer, received ${targetLength}`,
    );
  }
  if (padString === "") {
    throw new TypeError(
      "pad: padString must be a non-empty string when explicitly supplied",
    );
  }
}
