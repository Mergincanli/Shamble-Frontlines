import { expect, test } from "vitest";
import css from "./economy.css?raw";
import { FONT_STACK } from "./plan.ts";

/** The package's sources as text (Vite's raw import), the tests left out: what the page and the Worker run, and the
 * bench's map that the tests read (bench-map.ts). */
const sources = Object.entries(import.meta.glob<string>("./*.ts", { query: "?raw", import: "default", eager: true })).filter(([name]) => !name.endsWith(".test.ts"));
/** The properties whose value is a colour, or holds one. */
const COLOURED = /^(color|background|background-color|border|border-color|outline|outline-color|accent-color|caret-color)$/;
/** The only words a value may hold besides its greys and numbers (the font stack apart, which the next test pins): no
 * colour by name, the browser's own (Canvas, AccentColor), transparent and currentcolor included. */
const WORDS = /^(?:auto|block|center|default|flex|grid|inherit|light|minmax|pointer|solid|space-between|start|tabular-nums|wrap)$/i;

test("every colour in the stylesheet is a grey: one number for red, green and blue, and no colour by name, hex or other function", () => {
  const greys = [...css.matchAll(/rgb\(([^)]*)\)/g)].map(([, inside]) => inside?.trim().split(/\s+/) ?? []);
  expect(greys.length).toBeGreaterThan(10);
  for (const parts of greys) expect(parts.length === 3 && parts.every((part) => /^\d{1,3}$/.test(part) && part === parts[0] && Number(part) <= 255), parts.join(" ")).toBe(true);
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgba|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(/i);
  for (const [declaration, property = "", value = ""] of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/g)) {
    if (COLOURED.test(property)) expect(value === "inherit" || /rgb\(/.test(value), declaration).toBe(true);
    const words = property === "font-family" ? [] : (value.replace(/rgb\([^)]*\)/g, "").match(/\b[a-z][a-z-]*/gi) ?? []);
    for (const word of words) expect(WORDS.test(word), `${declaration} holds ${word}`).toBe(true);
  }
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
