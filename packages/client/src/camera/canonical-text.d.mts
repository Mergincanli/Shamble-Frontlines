/** A value with every object's keys in the order of their bytes; lists keep their order. A minus zero is refused. */
export function sorted(value: unknown): unknown;
/** A value's text in canonical form: sorted keys, two spaces, one member a line, a last newline. */
export function canonicalOf(value: unknown): string;
/** A text in canonical form. Throws on a text that is not JSON. */
export function canonicalText(text: string): string;
