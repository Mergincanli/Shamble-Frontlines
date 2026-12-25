// The ids of the entries the page makes (EDITOR_V2.md section 8, E2; in the document since E2b, as the id rule is the
// document's: engine-architect's EA-E2-2): a word for the kind of entry, an underscore and the least whole number from
// 1 that no entry of its list holds, so a new entry's id keeps the game's id rule (rules.ts, `isId`, for a word of
// lower-case letters) and stands once in its list (rules.ts, ID_TAKEN). An id freed by a removal is given again: ids
// are names, not a count of what was made.

/** The first id `word_1`, `word_2`, ... that no entry of `entries` holds. */
export function nextId(entries: readonly { readonly id: string }[], word: string): string {
  const taken = new Set(entries.map(({ id }) => id));
  let count = 1;
  while (taken.has(`${word}_${count}`)) count += 1;
  return `${word}_${count}`;
}
