# Step f, the page's copy: design note (Builder V8, 2026-12-06; the delta's row f, revision 8, rated first)

The delta rules the folder, the files and the symbols (`plan-delta-aim.md`, section 4, point 1, and section 5's
row f; engine-architect's read, `engine-architect-read-4d.md`, section 2). This note says how they are built on
step e's text as built (40c6f910; `step-e/advisor-ruling-e.md`), and where f knowingly differs. Nothing is in the
tree yet.

## Files (packages/client/src/cast/; numbers only: no three, no DOM, no Wasm, no runtime import outside the folder)
- `f32.ts`: `add`, `sub`, `mul`, `div`, `sqrt` (each one operation in doubles, then `Math.fround`), `wholeCm`
  (`aim.rs`'s `whole_cm`: not finite is none; scaled by 100 in f32; `Math.trunc`; the remainder compared as it
  is, a half away from zero; Rust's saturating cast to i32 written out). None is NaN, so no object is made.
- `world.ts`: `CastWorld` (typed arrays made once: `min` and `max` as `Float32Array` of 3 a shape in rank by id,
  `form` as `Uint8Array` (box, ramp +x, -x, +z, -z), `count`, `floor` (f32), `box` as `Int32Array` of 6 and
  `hasBox`), `buildCastWorld(map)`, which gives a world or `null`, and `castWorldOf(count)`, the one place the
  arrays are made.
- `cast.ts`: `enterBox`, `enterRamp`, `castRay`, `aimPoint`, `onFloor`, `facingToward`, `shotPath`: the model of
  step e's native test (crates/devtools/tests/sights_cases.rs, `Model`) written in TypeScript, branch for branch,
  without its tags and faults. Each writes into the caller's typed arrays and returns a number or a boolean.
- `check.ts`: `checkCases(text, readMap)`: reads the committed text (the worlds, then every case line, those with
  ` -> `), asks the copy and compares word for word; it answers "" or the first pair that differs, in the words
  the WebAssembly export uses (`this build gives ... and the file has ...`).
- Tests: `f32.test.mjs` (the five operations and the casts `wholeCm` uses, on all 10,072 cases of
  `crates/devtools/vectors/f32-inputs.bin`, by the digests of `f32-expected.txt`), `world.test.ts` (rank by id
  from a shuffled document; minus zero; each refusal), `cast.test.mjs` (the committed text through `checkCases`
  with the page's own `readMap`: "", 2,197 cases, the kinds' counts; the constants equal the header by bits; one
  planted bit named by its line), `fence.test.mjs` (the folder's files import types and siblings only; no file
  holds "WebAssembly" or a `DEV_MARKERS` text).

## Knowing differences from the reads, and choices the reads leave open (each to be ruled before code)
- F1: the tests that read a repository file are `.test.mjs` (the page's packages have no Node types:
  `packages/client/src/app/content-ties.test.mjs:3-4`); `world.test.ts` stays TypeScript.
- F2: the minus-zero case E4 moved here lives in `world.test.ts` (a document built in code with -0 corners gives
  corners of +0 by bits).
- F3: the shadows are not built again in TypeScript (E5: they are the native model's). The copy's own bite is
  the planted bit, and the whole text.
- F4 (no difference, said so that nobody looks for it here): the browser rule spec (`packages/e2e/tests/rules/
  sights.spec.ts`, Chromium and Firefox) is the delta's row j, not f.
- F5: `castWorldOf` is exported so that `check.ts` can fill a solids-only world from its `solid` lines; the page
  calls only `buildCastWorld`.
- F6: **narrowing at the copy's door.** The page will hand the copy `readMovement`'s doubles (1.36, 0.3), and
  `fround(y + 1.36)` is not `fround(y + fround(1.36))` for every y. Row g stays second-rated only if it does no
  rounding, so `shotPath`, `facingToward` and `castRay` narrow every argument that arrives as a plain number (the
  gun's height, the close aim's distance, the reach, the limit) with `Math.fround`, once, at their first line.
  Pinned: `checkCases` hands the two rule values as the content's doubles (the five sets 1.36 / 0.3, 1.36 / 0,
  1.36 / 2, 1 / 0.3, 1.75 / 0.3, found by the line's bits), never as the line's f32, and still gets the text.
- F7: **one parser.** Parse, run and compare live in `check.ts`, a plain module of the folder (types and siblings
  only; the document reader is an argument, so it imports nothing of `app/`), so that row j runs the same module
  in Chromium and Firefox and writes no second parser. Nothing on the page imports it, so no build ships it.
- F8: every two-value answer goes through a typed array the caller or the module made once; no module `let`
  number is written in a call (whether such a store allocates is the engine's; row h measures).
- F9: **`buildCastWorld` fails closed where only a document built in code can reach**, instead of mirroring the
  arithmetic: more than 512 shapes; bounds or a corner not finite as f32; no thickness; a face of the bounds off
  the centimetre grid (the read's rule) **or beyond the aim's reach** (the simulation keeps the part inside the
  reach, `collision.rs`, `aim_box`; every map the loader takes lies inside it already, so the copy gives no world
  there); an id that is not ASCII (the rank by code units is the rank by bytes only for ASCII, which the loader
  holds every id to). The vector's solids-only worlds are filled through `castWorldOf`, so "no box" and a box
  past the reach still reach `aimPoint` and `onFloor` in the cases. The tree's depth is not copied (no tree): a
  map the simulation refuses for it never starts a match.

## What does not change
No file outside `packages/client/src/cast/` but REPO_MAP's rows (and STATUS's row at the step's close). No line
in a file another lane may touch. Nothing on the page calls the copy yet (step g). The folder's files hold no
`DEV_MARKERS` text (the marker list still holds the development line's word until g).

## Size (my read before code)
Code about 600 (f32 45, world 110, cast 320, check 125); tests about 330 (f32 60, world 120, cast 90, fence 60).
About 1,000 to 1,300 counted with comments, against the projection's 2,376 for f at 3.3. Tripwire: at 1,500 I
stop and post the count.
