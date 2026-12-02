# Handoff card: editor-v2-plan (lane 3, the level tool; the plan only, no code)

- **Goal:** one docs pull request, plan first (Mustafa's block "FOR THE LEVEL TOOL PLANNER", 2 December, item 4):
  `docs/DECISIONS.md` (one entry per decision of his walk of 2 December, his words copied by script), `docs/EDITOR_V2.md`
  brought to his decisions, with the first build's plan, and one row in `docs/STATUS.md`. Fence: those three files and
  `docs/REPO_MAP.md` if a line must follow. No code, no package, build, CI, rule, gate or `content/` file.
- **Branch:** `claude/optimistic-sagan-jjuyt0` (this cloud session's branch; it stands in for `cs/editor-v2-plan`).
  Main at start: f3ffcc73750dce3d65081c90a9a9f5482cd69d7d.
- **Last pushed commit:** this card's own commit (none before it on this branch).

## Done
- The guard test, his item 1: `git merge --ff-only HEAD~1` asked him and he answered no, so the guard is loaded.
- Read: CLAUDE.md, REPO_MAP, STATUS, DECISIONS, EDITOR_V2, ADR 0002 part 11 and OQ-0002-1, the map kind
  (`crates/content/src/map.rs`), the bundle (`bundle.rs`), the page's content and boot (`packages/client/src/app/`),
  `sim-wasm`'s `LOCAL_MAP`, the spawn order (`crates/sim/src/soldiers.rs:198-215`), lane 1's 4d and Shoot plans in the
  notes commit 94055a82 (VISION-4D (a), eye height 1.65 m, head or chest: second-hand there).
- Checked this chat's transcript: his message (5,278 bytes, sha256 40f10c4a...e806) holds the block and the ROOF
  question and answer only. **His walk summary of 2 December is not in it.**

## Next
1. His walk summary, pasted into this chat (asked for in one message). Nothing of 4a, 4b or 4d is written before it.
2. Meanwhile, read: ADR 0005's map document, migration and editing-while-the-match-runs parts; `docs/EDITOR_V1_INVENTORY.md`;
   the root `package.json`, `packages/client/scripts/build.mjs`, `.github/workflows/toolchain.yml`;
   `packages/sim-worker/src/messages.ts` and `worker.ts`; his walk results of 29 November (notes commit 94055a82).
3. The plan (header: risk tier 1, decision docs, needs-mustafa), then the advisor agent's review (from main's
   `.claude/agents/advisor.md`), then the writing, the copy check by script, `repo-map-check.mjs`, one review pass, the
   draft pull request.

## Open questions for Mustafa
- WALK-SUMMARY: his walk summary of 2 December did not reach this chat (only the ROOF block did). Asked: paste it here.
