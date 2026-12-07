# Card: the economy scene, buildings and repair (Builder V5, lane 2)

Goal: Mustafa's grey-box economy scene (his paste of 6 December), pull request 3 of 4: three buildings with health
(the bench's value), a scripted damage lever, and a repair bot built by a hold at a building's core and paid by the
rules (his Advisor's ECON-HEALTH (a): building health is a test-bench value; its only rules contact is the RepairTick
pay; no damage rule enters the bridge). First, 2a's rust-reviewer M1.

Branch `claude/optimistic-albattani-mdoonz` (stands in for `cs/economy-scene`). Last pushed commit: this card's; the
last code and docs commit is 4063e892. Plan: approved by the advisor agent on 10 conditions, written in (notes outside
git). Size: his Advisor's BLD-SIZE (b), stop line 1,000 (asked at 913, past the old 840: next time ask at the line,
before the lines exist). Count at 4063e892 against main 0a76213b: 972 (M1 66, bench 222, members and codes 172, native
tests 444, spec 57, docs 11). Every Low of 2a's review goes to the page's pull request, by id in STATUS's row.

## Done
- 2a merged as #105 (main 0a76213b); main taken in by the merge 9a4848bd (never a reset or a force-push).
- STATUS commit 1 (cd646c87); M1 (eebc9c63), red first by four breaks.
- Buildings and repair (ccaaff9d): bench, bridge, codes.ts, native tests, red first by 22 breaks; CI green there.
- The spec's buildings case and its out-of-range reads (5f9a3964): red first by 13 breaks built into the WebAssembly,
  one more for the native bot read past the last (index 256 with a bot at core 0); the scene's 15 browser specs pass.
- STATUS commit 2 (4063e892): 2a's row moved byte for byte to the archive's "In flight"; this row in its place with
  every id; REPO_MAP's three rows. Gate PASS at each step.
- Evidence so far: the five held files unchanged since 306697a5 (no diff, same sha256).
- 8b-2's head (6edc3380) against main ddf117cf touches nothing the bridge binds (economy.rs doc lines, tuning.rs adds
  RespawnTuning, mod.rs a module): the main-in after it needs docs only.

## Next, in order
1. Evidence: cargo test --workspace --locked (running); main 0a76213b's builds against the head's, byte for byte
   (main's worktree .gate/econ-main-0a76213b, building); compare with .gate/compare-builds-2a.mjs.
2. The one review pass (engine-architect, rust-reviewer, test-engineer at extra high effort; brief in the notes).
3. The fix pass (Critical, High; a Medium in the Rust core rides along); stop and ask before a fix passes 1,000.
4. The one main-in before READY (main ddf117cf after #106; 8b-2 too if merged); CI green; the advisor agent's final
   look (it runs the gate); the card out; READY with the count; the summary (15 lines).

## Open questions for Mustafa
none
