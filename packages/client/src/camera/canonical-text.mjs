// The content files' one canonical form, as plain JavaScript that runs in the browser and under Node: the game's
// loader takes a file only when it is byte for byte what its own writer would write, and this is that form for every
// value a content file can hold but one, a minus zero, which it refuses. One copy of the rule: the script that
// rewrites a hand-written file (packages/client/scripts/canonical.mjs) and the camera panel's "copy values" both
// call it. (Its types stand beside it, in canonical-text.d.mts.)

/** A value with every object's keys in the order of their bytes; lists keep their order. A minus zero is refused. */
export function sorted(value) {
  if (Array.isArray(value)) return value.map(sorted);
  if (typeof value === "object" && value !== null) return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sorted(value[key])]));
  if (Object.is(value, -0)) throw new Error("the file holds a minus zero, which this form cannot keep: write 0");
  return value;
}

/** A value's text in canonical form: sorted keys, two spaces, one member a line, a last newline. */
export const canonicalOf = (value) => `${JSON.stringify(sorted(value), null, 2)}\n`;

/** A text in canonical form. Throws on a text that is not JSON. */
export const canonicalText = (text) => canonicalOf(JSON.parse(text));
