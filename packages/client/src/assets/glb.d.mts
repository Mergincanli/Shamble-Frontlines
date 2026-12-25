/** The header's magic, the four letters "glTF". */
export const GLB_MAGIC: number;
/** The JSON chunk's type. */
export const GLB_JSON: number;
/** The binary chunk's type. */
export const GLB_BIN: number;

/** A JSON object as read: any member may be missing or of any kind, so every read is checked. */
export type GlbRecord = Readonly<Record<string, unknown>>;

/** One problem of the container, by a short id and in words. */
export interface GlbProblem {
  readonly id: "glb-bytes" | "glb-short" | "glb-magic" | "glb-version" | "glb-length" | "glb-chunk" | "glb-json-first" | "glb-utf8" | "glb-json";
  readonly text: string;
}

/** A GLB file as read: `doc` is null when the document could not be read, `bin` when there is no binary chunk. */
export interface GlbFile {
  readonly doc: GlbRecord | null;
  readonly bin: Uint8Array | null;
  readonly problems: readonly GlbProblem[];
}

/** One accessor's rows: `count` rows of `width` numbers each, as stored (a normalised integer is not divided). */
export interface AccessorRows {
  readonly count: number;
  readonly width: number;
  readonly componentType: number;
  readonly normalized: boolean;
  readonly values: Float64Array;
  readonly problem?: undefined;
}

/** Whether a value is a JSON object: neither a list nor null. */
export function isRecord(value: unknown): value is GlbRecord;
/** Whether a value is a place in a list of `length` members. */
export function isIndex(value: unknown, length: number): value is number;
/** A GLB file's JSON document and its binary chunk, with every problem of the container. Never throws. */
export function readGlb(bytes: Uint8Array): GlbFile;
/** One accessor's rows read through its buffer view, or the problem that kept it from being read. Never throws. */
export function accessorRows(doc: GlbRecord, bin: Uint8Array | null, index: unknown): AccessorRows | { readonly problem: string };
