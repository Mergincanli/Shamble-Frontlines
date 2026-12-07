import { expect, test } from "vitest";
import css from "./economy.css?raw";
import { FONT_STACK } from "./plan.ts";

/** The package's sources as text (Vite's raw import), the tests left out: what the page and the Worker run, and the
 * bench's map that the tests read (bench-map.ts). */
const sources = Object.entries(import.meta.glob<string>("./*.ts", { query: "?raw", import: "default", eager: true })).filter(([name]) => !name.endsWith(".test.ts"));
/** The properties whose value is a colour, or holds one. */
const COLOURED = /^(color|background|background-color|border|border-color|outline|outline-color|accent-color|caret-color)$/;

test("every colour in the stylesheet is a grey: one number for red, green and blue, and no colour by name, hex or other function", () => {
  const greys = [...css.matchAll(/rgb\(([^)]*)\)/g)].map(([, inside]) => inside?.trim().split(/\s+/) ?? []);
  expect(greys.length).toBeGreaterThan(10);
  for (const parts of greys) expect(parts.length === 3 && parts.every((part) => /^\d{1,3}$/.test(part) && part === parts[0] && Number(part) <= 255), parts.join(" ")).toBe(true);
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgba|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(/i);
  const declarations = [...css.matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/g)].filter(([, property]) => COLOURED.test(property ?? ""));
  for (const [declaration, , value] of declarations) expect(value === "inherit" || /rgb\(/.test(value ?? ""), declaration).toBe(true);
  expect(css).toMatch(/color-scheme:\s*light;/);
  expect(css).toMatch(/:focus-visible\s*\{/);
  expect(css).toMatch(/::selection\s*\{/);
  expect(css).toMatch(/button:disabled\s*\{/);
});

test("the stylesheet's type is the plan's font stack, the system's own fonts, and it loads nothing", () => {
  expect([...css.matchAll(/font-family:\s*([^;]+);/g)].map(([, stack]) => stack)).toEqual([FONT_STACK]);
  expect(css).not.toMatch(/@import|@font-face|url\(/i);
});

test("no source sets a style from script: classes only", () => {
  expect(sources.map(([name]) => name).sort()).toEqual(["./bench-map.ts", "./bridge-host.ts", "./buy-menu.ts", "./codes.ts", "./controls.ts", "./main.ts", "./money.ts", "./plan.ts", "./view.ts", "./words.ts", "./worker.ts"]);
  for (const [name, text] of sources) expect(/\.style\b|setAttribute\(\s*["'`]style|cssText/.test(text), name).toBe(false);
});
