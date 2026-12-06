// The few Node names the tool's tests use, declared by hand as packages/e2e/node-names.d.ts does, so that the tests
// can be type-checked (the test script's second run, tsconfig.test.json) without Node's own type package, which would
// be a new package from the internet. A test that uses another Node name fails that check until this file names it:
// loud, never silent. That check runs without the lib check, because Vite's and Vitest's own type files need Node's
// types. The shipped files' check (tsconfig.json) leaves this file out.
declare module "node:fs" {
  export function readFileSync(path: string | URL, encoding: "utf8"): string;
  export function readdirSync(path: string | URL, options: { recursive: true }): string[];
  export function mkdtempSync(prefix: string): string;
  export function mkdirSync(path: string, options: { recursive: true }): string | undefined;
  export function writeFileSync(path: string, data: string): void;
  export function rmSync(path: string, options: { recursive: true; force: true }): void;
}
declare module "node:os" {
  export function tmpdir(): string;
}
declare module "node:path" {
  const path: { join(...parts: string[]): string };
  export default path;
}
declare module "node:url" {
  export function fileURLToPath(url: string | URL): string;
}
