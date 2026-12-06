// The level tool takes the game's own canonical writer, grey rule and shape drawing through the client's exports map:
// imported, never copied (his words of 4 December for L1; engine-architect's M4 on the tool's plan). And the tool's
// type check is CI's: its two tsconfigs carry exactly the flags CI gives the page's own files (toolchain.yml), so the
// test script that CI runs (npm test --workspaces) checks the tool as strictly as the page.
import { readFileSync } from "node:fs";
import * as packageWriter from "@shamble/client/canonical-text";
import * as packageScene from "@shamble/client/scene";
import { describe, expect, test } from "vitest";
import * as gameWriter from "../../client/src/camera/canonical-text.mjs";
import * as gameScene from "../../client/src/render/scene.ts";

type Shape = Parameters<typeof packageScene.solidPoints>[0];
type Point = readonly [number, number, number];

const repository = new URL("../../../", import.meta.url);
const read = (file: string): string => readFileSync(new URL(file, repository), "utf8");

describe("the game's own functions, imported, never copied", () => {
  test("each function the tool takes is the very function of the game's own module", () => {
    // Each is a function first, so that two names both missing (undefined twice) never pass as the same.
    const game = [gameWriter.canonicalOf, gameWriter.canonicalText, gameWriter.sorted, gameScene.greyOf, gameScene.solidPoints, gameScene.solidFaces, gameScene.solidGeometry];
    for (const taken of game) expect(typeof taken).toBe("function");
    // The same object, not an equal one: the exports map leads to the game's own file, so a copy fails here.
    expect(packageWriter.canonicalOf).toBe(gameWriter.canonicalOf);
    expect(packageWriter.canonicalText).toBe(gameWriter.canonicalText);
    expect(packageWriter.sorted).toBe(gameWriter.sorted);
    expect(packageScene.greyOf).toBe(gameScene.greyOf);
    expect(packageScene.solidPoints).toBe(gameScene.solidPoints);
    expect(packageScene.solidFaces).toBe(gameScene.solidFaces);
    expect(packageScene.solidGeometry).toBe(gameScene.solidGeometry);
  });

  test("the writer gives the test scene back byte for byte, and refuses a minus zero", () => {
    const text = read("content/maps/test-scene.json");
    expect(packageWriter.canonicalText(text)).toBe(text);
    expect(packageWriter.canonicalOf(JSON.parse(text))).toBe(text);
    expect(() => packageWriter.canonicalOf({ at: [0, -0, 1] })).toThrow();
  });

  test("the grey rule: the lowest top darkest, the tallest lightest, equal tops lightest", () => {
    expect(packageScene.greyOf(0, 0, 4)).toBe(0x707070);
    expect(packageScene.greyOf(4, 0, 4)).toBe(0xd8d8d8);
    expect(packageScene.greyOf(2, 0, 4)).toBe(0xa4a4a4);
    expect(packageScene.greyOf(2, 2, 2)).toBe(0xd8d8d8);
  });

  test("every shape of the test scene draws whole: a box 12 triangles and a ramp 8, on its own corners, turned outward", () => {
    const map = JSON.parse(read("content/maps/test-scene.json")) as { shapes: Shape[] };
    const counts = { box: 0, ramp: 0 };
    for (const shape of map.shapes) {
      const points = packageScene.solidPoints(shape);
      const geometry = packageScene.solidGeometry(points, packageScene.solidFaces(shape));
      const position = geometry.getAttribute("position");
      const normal = geometry.getAttribute("normal");
      counts[shape.type] += 1;
      expect(position.count, shape.id).toBe(3 * (shape.type === "box" ? 12 : 8));
      // Every drawn corner is one of the shape's own, as f32 holds it.
      const corners: Point[] = points.map(([x, y, z]) => [Math.fround(x), Math.fround(y), Math.fround(z)]);
      const known = new Set(corners.map((corner) => corner.join(",")));
      for (let v = 0; v < position.count; v += 1) {
        expect(known.has([position.getX(v), position.getY(v), position.getZ(v)].join(",")), `${shape.id}, corner ${v}`).toBe(true);
      }
      for (let t = 0; t < position.count; t += 3) {
        const [p, q, r] = [t, t + 1, t + 2].map((v): Point => [position.getX(v), position.getY(v), position.getZ(v)]) as [Point, Point, Point];
        const n: Point = [normal.getX(t), normal.getY(t), normal.getZ(t)];
        const where = `${shape.id}, triangle ${t / 3}`;
        expect(Math.hypot(...n), where).toBeCloseTo(1, 5);
        // Turned as its normal says (the right-hand rule), so the face is drawn from outside.
        expect(dot(cross(sub(q, p), sub(r, p)), n), where).toBeGreaterThan(0);
        // Outward: a box and a ramp are convex, so every corner of the shape lies on the inner side of each face.
        for (const corner of corners) expect(dot(sub(corner, p), n), where).toBeLessThan(1e-4);
        expect(Math.min(...corners.map((corner) => dot(sub(corner, p), n))), where).toBeLessThan(-1e-3);
      }
    }
    // Both kinds drawn, and every shape counted as one of them: how many of each the scene holds is lane 1's to change.
    expect([counts.box > 0, counts.ramp > 0, counts.box + counts.ramp]).toEqual([true, true, map.shapes.length]);
  });
});

function sub(a: Point, b: Point): Point {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function cross(a: Point, b: Point): Point {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function dot(a: Point, b: Point): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

describe("the tool's type check is CI's", () => {
  /** A command line's TypeScript options as a tsconfig's `compilerOptions` writes them. */
  function optionsOf(flags: string): Record<string, unknown> {
    const words = flags.trim().split(/\s+/);
    const options: Record<string, unknown> = {};
    for (let at = 0; at < words.length; at += 1) {
      const word = words[at]!;
      expect(word, `a flag in ${flags}`).toMatch(/^--[A-Za-z]+$/);
      const next = words[at + 1];
      if (next === undefined || next.startsWith("--")) options[word.slice(2)] = true;
      else {
        options[word.slice(2)] = word === "--lib" || word === "--types" ? next.split(",") : next;
        at += 1;
      }
    }
    return options;
  }

  test("both tsconfigs carry exactly CI's flags for the page's files, both ways, and name their files", () => {
    const workflow = read(".github/workflows/toolchain.yml");
    const strict = /^\s*strict="([^"$`]+)"$/m.exec(workflow)?.[1];
    // CI's page lines take `strict` without its own `--lib es2023`, and add theirs.
    const derived = /^\s*common="\$\{strict% --lib es2023\}"$/m.test(workflow);
    const page = /^\s*npx --no -- tsc --ignoreConfig \$common (--lib \S+ --types vite\/client) \$page$/m.exec(workflow)?.[1];
    const pageTests = /^\s*npx --no -- tsc --ignoreConfig \$common (--lib \S+ --types vite\/client --skipLibCheck) \$page \$page_tests$/m.exec(workflow)?.[1];
    expect([strict !== undefined, derived, page !== undefined, pageTests !== undefined], "CI's strict, common, page and page-tests lines").toEqual([true, true, true, true]);
    expect(strict).toMatch(/ --lib es2023$/);
    const common = strict!.replace(/ --lib es2023$/, "");
    const shipped = JSON.parse(read("packages/editor/tsconfig.json")) as Record<string, unknown>;
    const tests = JSON.parse(read("packages/editor/tsconfig.test.json")) as Record<string, unknown>;
    // Equal objects: every flag of CI's line is in the tsconfig, and every option of the tsconfig is in CI's line.
    expect(shipped["compilerOptions"]).toStrictEqual(optionsOf(`${common} ${page}`));
    expect(tests["compilerOptions"]).toStrictEqual(optionsOf(`${common} ${pageTests}`));
    // The shipped files without the tests and the Node names; the test check with everything.
    expect(shipped).toStrictEqual({ compilerOptions: shipped["compilerOptions"], include: ["src/**/*.ts"], exclude: ["src/**/*.test.ts", "src/node-names.d.ts"] });
    expect(tests).toStrictEqual({ compilerOptions: tests["compilerOptions"], include: ["src/**/*.ts"] });
  });

  test("the tool's test and development scripts, exactly: the test script is the tool's only type check in CI", () => {
    expect((JSON.parse(read("packages/editor/package.json")) as { scripts: unknown }).scripts).toStrictEqual({
      test: "tsc -p tsconfig.json && tsc -p tsconfig.test.json && vitest run",
      dev: "vite --config ../client/vite.config.mjs .",
    });
  });
});
