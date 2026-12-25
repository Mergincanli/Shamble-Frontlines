// His starting budgets in the look brief (docs/LOOK_V2.md section 8) against the checker's copy of them
// (budgets.json). The brief is the one home of his numbers: this test fails when a row or a number of the copy
// differs from the brief's table. Plain JavaScript, so that it reads both files with Node's own module: the page's
// packages have no Node types.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { readBudgets } from "./model-check-run.mjs";

const file = (path) => readFileSync(new URL(`../../../../${path}`, import.meta.url), "utf8");
const BRIEF = file("docs/LOOK_V2.md");
const BUDGETS = file("packages/client/src/assets/budgets.json");

/** A whole number as the brief writes it, with commas between the thousands. */
function numberOf(text) {
  if (!/^[1-9]\d{0,2}(,\d{3})*$/.test(text)) throw new Error(`no number of the table's form: ${text}`);
  return Number(text.replaceAll(",", ""));
}

/** The rows of the table under "His starting numbers" in a brief's text: the asset, both ends of "aim for", and "look out above". */
function tableOf(brief) {
  const lines = brief.split("\n");
  const starts = lines.flatMap((line, at) => (line.startsWith("**His starting numbers**") ? [at] : []));
  if (starts.length !== 1) throw new Error(`${starts.length} paragraphs of his starting numbers, where one is read`);
  const head = lines.findIndex((line, at) => at > starts[0] && line.startsWith("|"));
  if (head === -1 || lines[head] !== "| Asset | Aim for (triangles) | Look out above | Textures |") throw new Error("the table's heading is not the one this test reads");
  const rows = [];
  for (let at = head + 2; at < lines.length && lines[at].startsWith("|"); at += 1) {
    const cells = lines[at].split("|").slice(1, -1).map((cell) => cell.trim());
    const ends = (cells[1] ?? "").split("–");
    if (cells.length !== 4 || ends.length !== 2) throw new Error(`a row that is not the table's form: ${lines[at]}`);
    rows.push({ asset: cells[0], aim_for: [numberOf(ends[0]), numberOf(ends[1])], look_out_above: numberOf(cells[2]) });
  }
  return rows;
}

/** The file's rows without their class names: what the brief's table gives. */
const rowsOf = (text) => JSON.parse(text).rows.map(({ asset, aim_for, look_out_above }) => ({ asset, aim_for, look_out_above }));

test("every row of his table is a row of budgets.json, in his order and with his numbers", () => {
  const table = tableOf(BRIEF);
  expect(table.length).toBe(10);
  expect(rowsOf(BUDGETS)).toEqual(table);
  // What the command takes from the file is those numbers: the upper end of "aim for", and "look out above".
  const read = readBudgets(BUDGETS);
  if (read.problem !== undefined) throw new Error(read.problem);
  expect([...read.rows.values()].map((row) => [row.asset, row.aimForMost, row.lookOutAbove])).toEqual(table.map((row) => [row.asset, row.aim_for[1], row.look_out_above]));
  for (const name of read.rows.keys()) expect(/^[a-z0-9_]+$/.test(name), name).toBe(true);
});

test("the tie bites: a changed number, a row more or a row fewer, in the brief or in the file, is seen", () => {
  const differs = (brief, budgets) => JSON.stringify(tableOf(brief)) !== JSON.stringify(rowsOf(budgets));
  const changed = (text, from, to) => {
    if (!text.includes(from)) throw new Error(`the plant found no ${from}`);
    return text.replace(from, to);
  };
  expect(differs(BRIEF, BUDGETS)).toBe(false);
  expect(differs(changed(BRIEF, "| Weapon | 300–1,500 | 2,500 |", "| Weapon | 300–1,500 | 2,600 |"), BUDGETS)).toBe(true);
  expect(differs(changed(BRIEF, "| Weapon | 300–1,500 | 2,500 |", "| Weapon | 300–1,600 | 2,500 |"), BUDGETS)).toBe(true);
  expect(differs(changed(BRIEF, "| Tree | 1,000–3,000 |", "| Tree | 900–3,000 |"), BUDGETS)).toBe(true);
  expect(differs(changed(BRIEF, "| Rock | 200–1,500 | 3,000 | Shared atlas |", "| Rock | 200–1,500 | 3,000 | Shared atlas |\n| Fence | 100–400 | 800 | Shared atlas |"), BUDGETS)).toBe(true);
  expect(differs(changed(BRIEF, "| Rock | 200–1,500 | 3,000 | Shared atlas |\n", ""), BUDGETS)).toBe(true);
  expect(differs(BRIEF, changed(BUDGETS, '"look_out_above": 8000', '"look_out_above": 8001'))).toBe(true);
  expect(differs(BRIEF, changed(BUDGETS, '"aim_for": [300, 1500]', '"aim_for": [300, 1499]'))).toBe(true);
  expect(differs(BRIEF, changed(BUDGETS, '"asset": "Tree"', '"asset": "Trees"'))).toBe(true);
  // A table this test cannot read is an error, never a silent pass.
  expect(() => tableOf("a brief with no such paragraph")).toThrow();
  expect(() => tableOf(changed(BRIEF, "| Weapon | 300–1,500 | 2,500 |", "| Weapon | 300–1,500 | 2.500 |"))).toThrow();
  expect(() => tableOf(changed(BRIEF, "| Weapon | 300–1,500 | 2,500 |", "| Weapon | 300 to 1,500 | 2,500 |"))).toThrow();
  expect(() => tableOf(changed(BRIEF, "| Asset | Aim for (triangles) |", "| Asset | Look out above |"))).toThrow();
});

test("the two lines' words are the default for his veto, and no row carries a texture number", () => {
  const data = JSON.parse(BUDGETS);
  expect([data.above_aim_for, data.above_look_out]).toEqual(["warn", "fail"]);
  // The table's Textures column is not copied: textures on models are his open call (docs/LOOK_V2.md section 8).
  for (const row of data.rows) expect(Object.keys(row).sort()).toEqual(["aim_for", "asset", "class", "look_out_above"]);
});
