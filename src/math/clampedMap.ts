/**
 * Remaps `value` from the input range [inMin, inMax] to the output range
 * [outMin, outMax], optionally clamping the result so it never exceeds the
 * output range even when `value` is outside the input range.
 *
 * @param value   - The number to remap.
 * @param inMin   - Lower bound of the input range.
 * @param inMax   - Upper bound of the input range.
 * @param outMin  - Lower bound of the output range.
 * @param outMax  - Upper bound of the output range.
 * @param clamp   - When `true` (default `false`), clamps the result to
 *                  [outMin, outMax]. When the output range is inverted
 *                  (`outMin > outMax`), clamping is applied to the actual
 *                  numeric bounds `[outMax, outMin]`.
 * @returns The remapped value.
 * @throws {RangeError} If `inMin === inMax` (degenerate input range).
 * @example
 * clampedMap(5, 0, 10, 0, 100);          // 50
 * clampedMap(15, 0, 10, 0, 100);         // 150  (unclamped)
 * clampedMap(15, 0, 10, 0, 100, true);   // 100  (clamped)
 * clampedMap(0.5, 0, 1, -1, 1);          // 0
 * // O(1)
 */
export function clampedMap(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
  clamp = false,
): number {
  if (inMin === inMax) {
    throw new RangeError(
      "clampedMap: inMin and inMax must not be equal",
    );
  }

  // Degenerate output range: return outMin for any value.
  if (outMin === outMax) {
    return outMin;
  }

  // Normalise value into [0, 1] relative to the input range, then scale into
  // the output range.  Using the two-step form avoids a separate lerp import
  // and keeps the dependency surface minimal.
  const t = (value - inMin) / (inMax - inMin);
  const mapped = outMin + t * (outMax - outMin);

  if (!clamp) {
    return mapped;
  }

  // For inverted output ranges (outMin > outMax) we clamp to the numeric
  // bounds so the result always lies within the actual extent of the range.
  const lo = Math.min(outMin, outMax);
  const hi = Math.max(outMin, outMax);
  return Math.min(Math.max(mapped, lo), hi);
}
