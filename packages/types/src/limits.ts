// A number's limits as a content kind's JSON Schema states them (ADR 0005 CD-3: "minimum and maximum become slider
// limits"). One reader for every field built from a schema: the camera panel's sliders, and the test that holds the
// schemas' ends to the loader's.

/** One end of a number's range: where it lies, and whether the end itself is left out (`exclusive...` in the schema). */
export interface Limit {
  readonly at: number;
  readonly open: boolean;
}

/** A number's two ends. */
export interface Limits {
  readonly low: Limit;
  readonly high: Limit;
}

/** An own property's value, or undefined: nothing a prototype holds is read. */
function own(node: object, key: string): unknown {
  return Object.hasOwn(node, key) ? (node as Readonly<Record<string, unknown>>)[key] : undefined;
}

/** One end of a number schema: the closed keyword's number, else the open one's, or `null` when neither is a finite number. */
function end(schema: object, closed: string, open: string): Limit | null {
  const inside = own(schema, closed);
  if (typeof inside === "number" && Number.isFinite(inside)) return { at: inside, open: false };
  const outside = own(schema, open);
  return typeof outside === "number" && Number.isFinite(outside) ? { at: outside, open: true } : null;
}

/**
 * The limits a number schema states (`{"type": "number", "minimum" | "exclusiveMinimum": ..., "maximum" |
 * "exclusiveMaximum": ...}`), or `null` for anything that is no number schema with two finite ends.
 */
export function numberLimits(schema: unknown): Limits | null {
  if (typeof schema !== "object" || schema === null || Array.isArray(schema) || own(schema, "type") !== "number") return null;
  const low = end(schema, "minimum", "exclusiveMinimum");
  const high = end(schema, "maximum", "exclusiveMaximum");
  return low === null || high === null ? null : { low, high };
}
