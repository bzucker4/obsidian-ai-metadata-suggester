// Pure helpers for cleaning AI-suggested tags and matching them to the vault's tags. No Obsidian imports, so they can be unit tested in Node.

// Characters Obsidian does not allow in a tag: matches the "!" and "." in "c++!.v2", keeps letters, digits, "_", "-" and "/".
// https://regex101.com/?regex=%5B%5E%5Cp%7BL%7D%5Cp%7BN%7D_%5C-%2F%5D&flags=gu&testString=c%2B%2B!.v2%20caf%C3%A9_ok%2Fnested-tag
// Built from a string because the project compiles to ES6, which predates the "u" flag that Obsidian's runtime supports.
const INVALID_TAG_CHARS = new RegExp("[^\\p{L}\\p{N}_\\-/]", "gu");

// Runs of spaces: matches the gap in "machine   learning", rejects "machine-learning".
// https://regex101.com/?regex=%5Cs%2B&flags=g&testString=machine%20%20%20learning
const WHITESPACE = /\s+/g;

// A tag made only of digits, which Obsidian does not treat as a tag: matches "2026", rejects "y2026".
// https://regex101.com/?regex=%5E%5Cd%2B%24&testString=2026
const DIGITS_ONLY = /^\d+$/;

// Repeated or edge hyphens and slashes left after cleaning: matches "--" and a leading "/", rejects "a-b/c".
// https://regex101.com/?regex=%5E%5B-%2F%5D%2B%7C%5B-%2F%5D%2B%24&flags=g&testString=%2F-a-b%2Fc-
const EDGE_SEPARATORS = /^[-/]+|[-/]+$/g;

// Leading hash marks: matches "##" in "##todo", rejects "to#do".
// https://regex101.com/?regex=%5E%23%2B&testString=%23%23todo
const LEADING_HASHES = /^#+/;

// Anything that is not a letter or digit: matches "-" and "_" in "Machine-Learning_2", rejects "ML2".
// https://regex101.com/?regex=%5B%5E%5Cp%7BL%7D%5Cp%7BN%7D%5D&flags=gu&testString=Machine-Learning_2
const NON_ALPHANUMERIC = new RegExp("[^\\p{L}\\p{N}]", "gu");

/**
 * Turn an AI-suggested tag into one Obsidian accepts: drops a leading "#", turns spaces into hyphens and removes
 * other characters tags can't hold. Returns "" when nothing usable is left, including tags made only of digits.
 */
export function cleanTag(raw: string): string {
  const tag = raw
    .trim()
    .replace(LEADING_HASHES, "")
    .replace(WHITESPACE, "-")
    .replace(INVALID_TAG_CHARS, "")
    .replace(EDGE_SEPARATORS, "");
  return DIGITS_ONLY.test(tag) ? "" : tag;
}

/** A tag reduced to lowercase letters and digits, so "Machine-Learning" and "machine_learning" compare equal. */
const comparable = (tag: string): string => tag.toLowerCase().replace(NON_ALPHANUMERIC, "");

/**
 * The vault tag that is the same as the suggestion apart from case and separators, or the suggestion itself.
 * Only equal tags match: "ai" never becomes "email", and "js" never becomes "json".
 */
export function matchExistingTag(suggested: string, existing: readonly string[]): string {
  const wanted = comparable(suggested);
  return existing.find((tag) => comparable(tag) === wanted) ?? suggested;
}

/** Clean, match to vault tags, drop empties and duplicates, and keep at most `max`. */
export function prepareTags(raw: readonly unknown[], existing: readonly string[], max: number): string[] {
  const tags = raw
    .map((t) => cleanTag(String(t)))
    .filter((t) => t !== "")
    .map((t) => matchExistingTag(t, existing));
  return [...new Set(tags)].slice(0, max);
}
