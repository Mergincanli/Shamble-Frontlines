/** A finding's weight. A note changes no verdict. */
export type FindingLevel = "fail" | "held" | "warn" | "note";

/** Where a finding belongs: a mark of asset-export-rules.md section 5, the budget row, or the file's own shape. */
export type FindingMark = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "budget" | "file";

/** One finding: its weight, where it belongs, a short id that names its check, and the finding in words. */
export interface Finding {
  readonly level: FindingLevel;
  readonly mark: FindingMark;
  readonly id: string;
  readonly text: string;
}

/**
 * One row of his starting budgets (docs/LOOK_V2.md section 8) as the checker takes it: the upper end of "aim for",
 * "look out above", and what a count above each means. The two levels are data, the Art lead's lean and a default
 * for his veto: above "aim for" warns, above "look out above" fails.
 */
export interface BudgetRow {
  /** The row's name in his table. */
  readonly asset: string;
  readonly aimForMost: number;
  readonly lookOutAbove: number;
  readonly aboveAimFor: "warn" | "fail";
  readonly aboveLookOut: "warn" | "fail";
}

/** What the asset's entry will say, given by the caller until change-set M writes entries. */
export interface CheckOptions {
  /** The asset's budget row, or null to count the triangles and not judge them. */
  readonly budget: BudgetRow | null;
  /** The slot names the entry lists: each material's name must be one of them. */
  readonly slots: readonly string[];
  /** The socket names the entry lists. */
  readonly sockets: readonly string[];
  /** Whether the entry is a held gun's: its list then names grip, support and muzzle. */
  readonly heldGun: boolean;
  /** Where `socket_eject` points and its up, as the entry gives them; without it that socket's frame is not checked. */
  readonly ejectFrame?: { readonly forward: readonly number[]; readonly up: readonly number[] };
  /** The name of mark 6's test box's node: its size is then held to 1.0 by 2.0 by 0.5 m within 1 mm. */
  readonly testBox?: string;
}

/** The file's numbers. The triangles are counted as drawn: a mesh once for every node of the default scene that holds it. */
export interface ModelNumbers {
  readonly triangles: number;
  readonly drawnMeshes: number;
  readonly vertices: number;
  readonly nodes: number;
  readonly meshes: number;
  readonly primitivesPerMeshMost: number;
  readonly materials: number;
  readonly skins: number;
  readonly joints: number;
  readonly images: number;
}

/**
 * A file's result. FAIL: a finding that fails. HELD: none fails, and the file holds something his open Textures call
 * covers. WARN: neither, and a budget warning. PASS: none of these; it says no pass mark passed.
 */
export interface ModelCheck {
  readonly verdict: "PASS" | "WARN" | "FAIL" | "HELD";
  /** Whether the file's document could be read. When not, only the container was checked. */
  readonly read: boolean;
  readonly findings: readonly Finding[];
  readonly numbers: ModelNumbers;
}

/** The marks run here, each with its id in ADR 0005's draft table. */
export const MARKS: readonly (readonly [FindingMark, string])[];
/** A material's prefix is its class (AX-R8). */
export const SLOT_PREFIXES: readonly string[];
/** The sockets every held gun's entry lists (AX-R11; mark 7). */
export const HELD_GUN_SOCKETS: readonly string[];
/** Why a file is HELD: his open call, and the draft check that would refuse the file. */
export const HELD_WHY: string;

/** One GLB file checked. Never throws, whatever the bytes. */
export function checkModel(bytes: Uint8Array, options: CheckOptions): ModelCheck;
