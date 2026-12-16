/**
 * Splits a string into an array of constituent words, respecting camelCase,
 * PascalCase, snake_case, kebab-case, whitespace boundaries, and digit runs.
 *
 * Splitting rules applied in order:
 * 1. Whitespace sequences are treated as delimiters.
 * 2. Underscore (`_`) and hyphen (`-`) are treated as delimiters.
 * 3. Transitions from a lowercase letter (or digit) to an uppercase letter
 *    mark a word boundary (camelCase / PascalCase).
 * 4. Sequences of uppercase letters followed by an uppercase+lowercase pair
 *    are treated as an acronym token (e.g. `"XMLHttp"` → `["XML", "Http"]`).
 * 5. Transitions between letter runs and digit runs are boundaries.
 * 6. Empty tokens are filtered out.
 *
 * @param input - The string to tokenise.
 * @returns A new array of word strings extracted from `input`.
 * @throws {TypeError} If `input` is not a string.
 *
 * @example
 * words("hello world");        // ["hello", "world"]
 * words("camelCaseValue");     // ["camel", "Case", "Value"]
 * words("PascalCase");         // ["Pascal", "Case"]
 * words("snake_case_value");   // ["snake", "case", "value"]
 * words("kebab-case-value");   // ["kebab", "case", "value"]
 * words("XMLHttpRequest");     // ["XML", "Http", "Request"]
 * words("HTMLParser");         // ["HTML", "Parser"]
 * words("base64Encode");       // ["base", "64", "Encode"]
 * words("");                   // []
 *
 * @complexity O(n) where n is the number of characters in `input`.
 */
export function words(input: string): string[] {
  if (typeof input !== "string") {
    throw new TypeError(
      `words: argument must be a string, received ${typeof input}`,
    );
  }

  if (input.length === 0) {
    return [];
  }

  // The regex matches one token at a time:
  //   [A-Z]+(?=[A-Z][a-z])  — acronym run before a capitalised word (e.g. "XML" in "XMLHttp")
  //   [A-Z]?[a-z]+          — a lowercase word, optionally starting with one uppercase letter
  //   [A-Z]+                — an all-caps run (e.g. "HTML" at the end)
  //   [0-9]+                — a digit run
  const TOKEN_RE = /[A-Z]+(?=[A-Z][a-z])|[A-Z]?[a-z]+|[A-Z]+|[0-9]+/g;

  return input.match(TOKEN_RE) ?? [];
}
