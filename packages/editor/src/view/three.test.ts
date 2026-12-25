// The level tool's three is the client's own (E2 step 1; his Advisor's SCAN-LINES (a): three at exactly the client's
// version, so the lockfile gains no second three). Its 3D view draws with the game's three, at the very version the
// player's page runs, named exactly as the client names it, with its types at the same version; and the lockfile holds
// one three and one set of its types, the ones both packages name.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

type Manifest = { readonly dependencies?: Readonly<Record<string, string>>; readonly devDependencies?: Readonly<Record<string, string>> };
type Lock = { readonly packages: Readonly<Record<string, { readonly version?: string; readonly dependencies?: Readonly<Record<string, string>>; readonly devDependencies?: Readonly<Record<string, string>> }>> };

const repository = new URL("../../../../", import.meta.url);
const read = (file: string): string => readFileSync(new URL(file, repository), "utf8");
const tool = JSON.parse(read("packages/editor/package.json")) as Manifest;
const client = JSON.parse(read("packages/client/package.json")) as Manifest;
const lock = JSON.parse(read("package-lock.json")) as Lock;

describe("the tool's three is the client's", () => {
  test("named at the client's exact version, a dependency, with its types at the same version, a development dependency", () => {
    const version = client.dependencies?.["three"];
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(tool.dependencies?.["three"]).toBe(version);
    expect(client.devDependencies?.["@types/three"]).toBe(version);
    expect(tool.devDependencies?.["@types/three"]).toBe(version);
  });

  test("the lockfile holds one three and one set of its types, at that version, and names them for the tool as its package does", () => {
    const version = client.dependencies?.["three"];
    const installed = (name: string): string[] => Object.keys(lock.packages).filter((key) => key === `node_modules/${name}` || key.endsWith(`/node_modules/${name}`));
    expect(installed("three")).toEqual(["node_modules/three"]);
    expect(installed("@types/three")).toEqual(["node_modules/@types/three"]);
    expect(lock.packages["node_modules/three"]?.version).toBe(version);
    expect(lock.packages["node_modules/@types/three"]?.version).toBe(version);
    expect(lock.packages["packages/editor"]?.dependencies).toEqual(tool.dependencies);
    expect(lock.packages["packages/editor"]?.devDependencies).toEqual(tool.devDependencies);
  });
});
