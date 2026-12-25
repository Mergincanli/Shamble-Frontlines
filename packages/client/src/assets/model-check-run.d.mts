import type { BudgetRow, ModelCheck } from "./model-check.mjs";

/** How the command is called. */
export const USAGE: string;
/** The exit codes: 0 for PASS or WARN, 1 for FAIL, 2 for a file that cannot be opened or a wrong call, 3 for HELD. */
export const EXIT: { readonly ok: 0; readonly fail: 1; readonly call: 2; readonly held: 3 };

/** The budget rows by class, from the text of budgets.json; or the problem with that text. */
export function readBudgets(text: string): { readonly rows: ReadonlyMap<string, BudgetRow>; readonly problem?: undefined } | { readonly problem: string };

/** What the command is given: the arguments after the script's name, a way to read a file's bytes (it may throw), and budgets.json's text. */
export interface ModelCheckCall {
  readonly args: readonly string[];
  readonly readFile: (path: string) => Uint8Array;
  readonly budgetsText: string;
}

/** What the command gives back: the lines to print, the exit code, and the check's result (null when nothing was checked). */
export interface ModelCheckRun {
  readonly lines: readonly string[];
  readonly exitCode: 0 | 1 | 2 | 3;
  readonly result: ModelCheck | null;
}

/** The command, with no Node in it. Never throws. */
export function runModelCheck(call: ModelCheckCall): ModelCheckRun;
