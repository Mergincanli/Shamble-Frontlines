# The plan's delta for 4d's first pull request, "the sights" (builder V7, 2026-12-02 13:50 Amsterdam)

The plan is `plan-4d.md` revision 11 beside this file (the same blob as at 94055a82), approved by the advisor agent.
This file holds only what changed since: what #84's merge and his message of 2 December settle, the two counts made
at today's head f3ffcc73 (`netcode-architect-count-step1.md`, `engine-architect-recount-step2.md`, beside this
file), and the points that need the advisor agent's ruling before any code. Nothing of 4d is built.

## 1. Settled by him (2026-12-02, in `docs/DECISIONS.md` by script, commit ab2eecd)
#84 merged; 4d on this branch (BRANCH-4D); main taken in once; the sights sized 7,200; the 350 lines of the slopes
step go to him when that step comes (SLOPES-350); PM-0004-39 is his decision; yes to the new wording of PM-0004-20
and -35; ADR 0004's rows not edited; the hidden-tab note is for 4d's close, no condition; Fable 5.2 for the
simulation step (the session reads `claude-fable-5-2`, extra high effort, checked with get_session at 13:44).

## 2. The size, summed again (designed lines, code / tests; every number an estimate from reading)
| Part | Plan (rev. 11) | Counted today | By |
|---|---|---|---|
| Step 1, the simulation's rule | 15 / 170 | 15 / 186 (16 `Intent` literals gain `aim: false`) | rust-reviewer's read; netcode-architect |
| Step 1, the wire, block, endpoint, room | 155 / 170 (starred) | 21 / 55 | netcode-architect (A1, A2, D) |
| FLAG-BITS' tie (placed here at 4c-2's close) | not in the plan | 12 / 38 | netcode-architect (B), engine-architect (H) |
| RULES-FINITE: the room's half | not in the plan | 10 / 30 | netcode-architect (C) |
| RULES-FINITE: `Rules::take`'s half, and PULL-ZERO | not in the plan | 37 / 50 (mine, from `rules.rs:175-260`) | builder |
| Step 2, the page | 415 / 410 | 392 / 407 | engine-architect |
| Step 2, the camera's kind in Rust | 40 / 50 (starred) | 75 / 110 | engine-architect |
| Browser tests (in scope since CI's 16 minutes) | "one short spec" | 0 / 175 | engine-architect (F) |
| The gun's height as content | 65 / 90 | 54 / 102 | rust-reviewer's read 40 / 60; engine-architect 14 / 42 |
| The recordings anew | 60 / 100 (starred) | 18 / 65 | netcode-architect (E) |
| **Sum** | **1,740** | **634 / 1,218 = 1,852** | |
At the soldier's ratio of 3.3: about 6,100 counted lines. engine-architect's own sum, which kept the plan's larger
figures for step 1 and the recordings, is 2,027 designed, about 6,690. Both are under his 7,200. The count's method
stays 4c-2's (`count-4c.mjs`: added lines under `crates` and `packages`; the recordings' written files and the
vectors' data left out; generated types counted), against the base f3ffcc73.

## 3. Points for the advisor agent's ruling (my recommendation first)
1. **The block row's bit for "aiming".** The plan says bit 5 in the state and bit 4 in the block's row. Both counts
   found the hazard: row bit 4 is value 16, the wire's `SOLDIER_SPRINT_LOCKED`, which the row masks out today
   (`block.rs:84-89`; the lock travels in `own_flags` bit 0); with bit 4 "aiming" would be the first flag whose row
   bit differs from its wire bit, and today's pass-through could not hold. **Recommended: row bit 5 (32), the same
   number in the state, on the wire and in the row; bit 4 stays never set in a row.** One numbering, and FLAG-BITS'
   tie stays a plain equality.
2. **FLAG-BITS' form:** a test that reads the Rust constants from source (as `input/move.test.mjs` reads
   `MOVE_REACH`), with `soldiers::ALL_FLAGS` and the room's const tie `SOLDIER_FLAGS == ALL_FLAGS`; `rows.ts`
   exports its constants and `boot.ts` stops reading `& 1`. It lands first, in its own commit, on today's five
   flags. The generated form (55 / 27) would move `LAYOUT_HASH`: not taken.
3. **RULES-FINITE and PULL-ZERO ride in step 1** (placed there at 4c-2's close): `Rules::take` refuses a derived
   rule that is not finite, by the rule's name; the room encodes first and marks a snapshot sent only when it was
   written, with a count of the unwritten (`snapshots_unwritten`, asserted 0 by the hostile tests);
   `pull_done_under_m`'s range opens at 0. Before the new flag bit, since a flag missing from the mask would stop
   every snapshot unnoticed today.
4. **`gun_height_m`'s readers in this pull request.** The page's sights camera reads it (the flatten plane at his
   feet plus the gun's height), and `Rules::take` narrows it and refuses a gun above his height
   (`RulesError::GunAboveHead`). `shot::shot_start` stays in "the aim line" with the rest of `shot.rs`, and the
   stand-in's gun bar is raised there with the line (engine-architect). A gap to name in this pull request's text:
   the development line still starts at 1.25 m while the camera's plane is at 1.36 m.
5. **SOURCE-GO applies to this pull request:** `content/source/testlines-table.json` gains the row
   `constants.shot_geometry.gun_height_m`, in a commit of its own; the tool's `constants.` place names its group
   (his Export also holds `constants.hornet.gun_height_m` 1.25), and a test holds the row to 1.36.
6. **The camera's kind, version 2 to 3, no converter** (as CAMERA-VERSION): four numbers and the word `ads_camera`
   from his Export, and one sandbox row, the view margin 0.92 (so six fields, not the read's seven numbers: the
   two turn numbers are in since 4c-2). `write-camera-fields` takes versions 1 and 2, keeps every member (his 5.0
   stays), fills each preset's mode and reach from the old game's tables; tests: a version-1 file and today's file
   both come out as the game's file, byte for byte. The margin's range needs a stated basis (my proposal: closed
   0.5 to 1, a share of the screen's half; no tuning). The panel: one yellow rule a field (engine-architect's list
   D, with one new threshold), six tooltip texts (mine to write, his to change), a three-way choice for the word.
   The Low on `follow.ts` storing numbers for the panel alone is due here.
7. **The recordings:** all three are frozen again (the plan's step 7 names two; `first-loop`'s bundle holds the
   movement kind's version 2 too). `walk`'s aimed stretches are appended after its last walk, so its first 2,400
   hash lines should hold. Shown by a test: `first-loop` and `lane-walk` keep every per-tick hash and their vector
   files byte for byte (the hashes file's first line, which names the content, moves). Frozen once, after the
   rule and the content are both in.
8. **Tests whose inputs start to aim** (`buttons: tick` or the sequence as buttons hold bit 6 on ticks 64 to 127):
   `world.rs` `route()`, the room's `command()`, the hostile floors. Where an expected value moves, the test's
   input is kept and its expectation corrected with the reason; none is thinned.
9. **The ten older "for 4c" follow-ups, walked** (STATUS lines 51, 75, 76 get these words in the next docs commit):
   met by 4c-2: N5, 4A-BYTES-LENGTH, C4, 4B-WORLD-ROOM, 4B-LIMIT-IMPORT; met in part: 4A-NA-4C (the shared
   length stays a constant: open for the change-set that sizes the soldier table by mode), 4A-EA-4C (in this pull
   request `devtools/src/scripts.rs` takes the simulation's button constants, 5 lines), 4A-TE-4C (in this pull
   request the pin of `scripts.rs` to the page, 12 test lines; its sine search and planted divergences go to the
   plant run at the end of Walk); open: E2-2 (its premise is gone: engine-architect asks whether it is obsolete),
   E2-3 (change-set 8); 3B-ONE-PER-TICK met for the jump, open for change-sets 8 and 9.
10. **Where the plan lives.** His lean rules allow no notes folder in git, and the plan's own head says it "goes to
    4d's branch as its first commit". **Recommended: outside git** (`.gate/notes/cs4d-sights/`), with the card's
    pointer to 94055a82, where it is readable for good; this delta rides in the card and the pull request's text.
11. **STATUS line 19, chrome-time's row, says "(not yet opened)"; #83 is merged (f3c0226).** It is the CI lane's
    row. Not touched. Recommended: I remove the row in the next docs commit ("Last merged" names #83 now).
12. **The docs commit ab2eecd is already pushed** (the session's stop hook asks that nothing stays uncommitted),
    before this review: nine DECISIONS entries by script, STATUS's lines. Anything the review finds there is fixed
    in a commit of its own.

## 4. The order of the commits (each green: the gate, the local checks, CI)
Step 1 (Fable 5.2): (a) FLAG-BITS' tie on today's flags; (b) RULES-FINITE both halves and PULL-ZERO's range with
the content step; (c) the rule, the wire's flag and mask, the block's row, the page's reader, the tests by their
ranges, in one commit (a row with bit 5 set and a mask of 31 would be refused); (d) the movement kind's version 3
with `gun_height_m`, `Rules::gun_height`, `GunAboveHead`, the tool's `constants.` place, `soldier.json`, the
generated types; the table's row under `content/source/` in its own commit; (e) the recordings once.
Step 2: (f) the named actions and the right mouse button; (g) the camera's kind at version 3 with the tool and the
presets; (h) the sights camera; (i) the panel; (j) the browser spec and the allocation spec's aimed window.
Then the close: one review pass (rust-reviewer, netcode-architect, engine-architect), CI, the advisor agent, his
Brave check. At the green boundary between steps 1 and 2 he is told in one line (the model is his to change).

## 5. His Brave list, as it stands (each step with its one-sentence reason; nothing a test holds)
1. Hold the right mouse button and walk: he is clearly slower, and Shift does not make him run. (How the aimed
   walk feels is his to judge.)
2. Let the button go with Shift still held: he runs again at once. (The same.)
3. The sights camera with the button held, in each preset, beside Testlines: Foxhole slides toward the cursor, the
   others tip. (Whether it matches his sandbox is his eye's.)
4. Hold the right button in Brave: no menu opens. (A browser behaviour on his own Windows machine.)
Known and not asked: the aim line is the next pull request's; today's development line starts 0.11 m under the
camera's plane.
