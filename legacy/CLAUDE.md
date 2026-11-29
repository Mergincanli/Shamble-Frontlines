# The legacy game (`legacy/`): its rules
The legacy build is frozen: critical fixes only. The four parts below were moved here from the root `CLAUDE.md` on
2026-11-29, their lines unchanged; the root file's rules hold here too, and every command runs from the repository
root. Read first: `docs/START_HERE.md`, then `docs/MODULE_MAP.md`; grep the ONE owning file (targets in START_HERE §6).

## Hard constraints of the legacy game, `legacy/` only (change ONLY through an accepted ADR signed off by Mustafa, never on your own)
- Classic scripts sharing globals in a fixed load order; the game runs by double-clicking index.html (file://).
- Three.js r128 UMD (no CapsuleGeometry). No addons, no post-processing (under review).
- `LinearEncoding` output: authored hex = on-screen colour. No external assets (procedural textures, synthesized audio).
- Persistence only through `KVStore`. `stylizeScene()` runs once; runtime builders call `stylizeOne()` themselves.
- Animation is cosmetic: shots come from `playerFireOrigin()` / fixed chest points. Nothing animated decides a hit.

## Layout
`legacy/`: `shamble-core.js` (engine) ← `shamble-game.js` (gameplay + dispatch + `bootGame`) ← `shamble-editor.js` (authoring, editor.html only)
`legacy/index.html` (player build) · `legacy/editor.html` (authoring build) · `docs/` · `tools/` (verification toolkit, never shipped) · `.claude/`
Layering is hard: core references nothing above it; anything on index.html's live path resolves in core ∪ game, never editor.

## Commands
- Setup (once per machine, Node 22.13+): `cd tools && npm ci`, then inside tools/: `npx --no -- playwright install chromium`
  (the gate's smoke test 5a and pageshot need it)
- Gate: `node tools/gate.mjs [baseRef] [--allow-drop a,b] [--no-smoke]` (checks 1–4 and 5a–5d vs the base ref, default:
  merge-base with main or origin/main, whichever is newer; CI runs it)
- Official battery (JSON): `node tools/battery.js <dir>`
- 3D render: `node tools/preview.js <dir> shot <out.png> <x> <z>` · `menu <out.png>` · `eval <snippet.js>` (Linux: prefix `xvfb-run -a`)
- Headless match: `node tools/preview.js <dir> eval tools/sim.js [--map=tri]` · reachability: `eval tools/reach.js [--map=tri]` ·
  bot scaling: `node --expose-gc tools/preview.js <dir> eval tools/perfbots.js --map=tri --pre=<file.js>` (`--map=tri`: the three-team arena)
- Real pages (DOM + HUD + WebGL): `node tools/pageshot.js <dir> index.html <outPrefix> [--headed] <steps…>` (`--headed`: real GPU; every shot prints its WebGL renderer)
- Map layout validation: `tools/aabbs.js` + `tools/village.py`

## Code rules (file-specific traps load from .claude/rules/)
- Edit with the Edit tool (unique matches). Multi-site mechanical edits: an AST script (acorn), never blind regex.
- Never append a `//` comment inside a dense one-liner: it swallows the rest of the line.
- Place code by its references, not its neighbourhood (the placeCursor incident). Respect temporal dead zones at load.
- No allocation per frame in hot paths. Pool FX, dispose GPU resources on teardown, never dispose pooled/shared materials.
- Dynamic or player-provided text: `textContent`, never `innerHTML`.
- Both pages share head and DOM: edit both identically. War-room UI names (classes, tokens, keyframes) use `wr-`.
- Reports: plain language, scannable, decimals with periods, honest about what was NOT verified.
