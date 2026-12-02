/**
 * Capitalizes text according to the chosen mode.
 *
 * - `"sentence"` (default) — uppercases the first character of the whole string.
 * - `"title"` — uppercases the first character of every whitespace-delimited word.
 *
 * The function never mutates its input and always returns a string.
 *
 * @param text - The string to capitalize.
 * @param mode - `"sentence"` | `"title"` (default `"sentence"`).
 * @returns The capitalized string.
 * @throws {TypeError} if `text` is not a string or `mode` is not a recognized value.
 *
 * @example
 * capitalize("hello world");           // "Hello world"
 * capitalize("hello world", "title");  // "Hello World"
 * capitalize("");                       // ""
 *
 * @complexity O(n) where n is the number of characters in `text`.
 */
export function capitalize(
  text: string,
  mode: "sentence" | "title" = "sentence",
): string {
  if (typeof text !== "string") {
    throw new TypeError(
      `capitalize: first argument must be a string, received ${typeof text}`,
    );
  }

  if (mode !== "sentence" && mode !== "title") {
    throw new TypeError(
      `capitalize: mode must be "sentence" or "title", received ${String(mode)}`,
    );
  }

  if (text.length === 0) {
    return "";
  }

  if (mode === "sentence") {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  // title mode: capitalize the first character of each whitespace-delimited token
  return text.replace(/\S+/g, (word) => word.charAt(0).toUpperCase() + word.slice(1));
}
