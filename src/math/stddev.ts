/**
 * Computes the standard deviation of a numeric array.
 *
 * Uses a two-pass algorithm (mean first, then variance) to minimise
 * catastrophic cancellation for large or widely-spaced values.
 *
 * @param values - A non-empty array of finite numbers.
 * @param variant - `"population"` (default) divides by N; `"sample"` divides by N-1 (Bessel's correction).
 * @returns The standard deviation as a non-negative number.
 * @throws {TypeError} If `values` is not an array or contains non-finite numbers.
 * @throws {RangeError} If `values` is empty.
 * @throws {RangeError} If `variant` is `"sample"` and `values` has fewer than 2 elements.
 * @example
 * stddev([2, 4, 4, 4, 5, 5, 7, 9]); // 2
 * stddev([2, 4, 4, 4, 5, 5, 7, 9], "sample"); // ~2.138
 * @complexity O(n)
 */
export function stddev(
  values: readonly number[],
  variant: "population" | "sample" = "population"
): number {
  if (!Array.isArray(values)) {
    throw new TypeError(
      `stddev: values must be an array, received ${typeof values}`
    );
  }

  if (values.length === 0) {
    throw new RangeError(
      "stddev: values must be a non-empty array"
    );
  }

  if (variant === "sample" && values.length < 2) {
    throw new RangeError(
      "stddev: sample standard deviation requires at least 2 elements"
    );
  }

  for (let i = 0; i < values.length; i++) {
    const v = values[i] as number;
    if (!Number.isFinite(v)) {
      throw new TypeError(
        `stddev: all values must be finite numbers, received ${v} at index ${i}`
      );
    }
  }

  const n = values.length;

  // First pass: compute mean
  let sum = 0;
  for (let i = 0; i < n; i++) {
    sum += values[i] as number;
  }
  const mean = sum / n;

  // Second pass: compute sum of squared deviations
  let sumSqDev = 0;
  for (let i = 0; i < n; i++) {
    const diff = (values[i] as number) - mean;
    sumSqDev += diff * diff;
  }

  const denominator = variant === "sample" ? n - 1 : n;
  const variance = sumSqDev / denominator;

  return Math.sqrt(variance);
}
