# Card: the last checks behind Shoot's first half (lane 1, Builder V11)

- **Goal:** the small change-set of `docs/DECISIONS.md:116`, item 6f (BUILT-LAST (b), EASED (a)): the yard's rows from rest, the old
  tuning's import report, the frame cap's table, the SIMD reading, the development reload; and the two owed status lines.
- **Branch:** `claude/last-checks-179811942219224`, from main abb104ef (slopes, #134). His Advisor opens the draft pull request.
- **Plan:** `.gate/notes/last-checks/plan.md` (outside git), APPROVE WITH CONDITIONS (14), `advisor-plan.md` beside it. One read, folded in.
- **Stop line:** 1,000 counted lines (additions in crates and packages, no recordings, vectors or generated files). Sum 665; said in the
  chat: about 1,400 at slopes' factor, about 2,200 at lane 1's older one.
- **The hold (condition 13):** order E, A, C. B starts only if built + 160 x the ratio measured on those three + 80 is at most 1,000.
  Otherwise stop and ask in the chat: moving B out is his Advisor's word.

## Done
- E, the rows from rest: `crates/sim/src/movement_yard.rs`. The switch (`FROM_REST`), the count of eased ticks, one new test
  (`the_rows_hold_from_rest`, 34 walks). Every outcome is the old drive's; only its numbers moved. Five planted defects turn it red.
- D, the SIMD reading, by hand, outside git: four recordings, 0 differences over 8,017 steps, Node only. The side build:
  `RUSTFLAGS=-Ctarget-feature=+simd128 cargo build --release --target wasm32-unknown-unknown -p sim-wasm`, then the bindings tool. SIMD stays off.
- A, the import report: `packages/client/scripts/legacy-report.mjs`, its test, `crates/devtools/vectors/legacy-fates.txt` (400 lines, for
  game-designer's read). All 2,757 values accounted for: of the 725 that count 43 kept, 16 converted, 26 replaced, 54 dropped, 586 wait.
- C, the frame cap's table, in `packages/client/src/app/blend.test.ts`: readings with 0.2 ms of assumed jitter.
- B, the development reload (c28a9a28): the server watches `content/` (`packages/client/vite.config.mjs`, `scripts/content-queue.mjs`), the
  readout says each save's outcome (`src/app/content-watch.ts`). In Chromium: 20 good saves told in 0.22 s at most; 20 broken ones refused in
  0.22 s, the map's in 1.13 s (the tool's crate holds the test scene, so cargo builds it again); lane-walk's hashes equal through 44 rounds of
  saves; the next page load has the saved damage; saving the Worker's source reloads the whole page.
- Counted: 744 of 1,000. The status lines are in `docs/status/lane-1.md` (19,989 of 20,000 bytes).
- Worked in the worktree `.gate/last-checks-rest` (detached; pushed with `git push origin HEAD:claude/last-checks-179811942219224`).

## Next
- Chromium's list on the development build, then one review pass (rust-reviewer, security-auditor, game-designer), one SMALL-FIX pass, CI, the advisor
  agent's look, READY in the chat.
- After this merges: ammo and reload for the SMG (his tap, relayed by his Advisor's session on 24 December; its plan may be
  written while this one is in CI or review; no code before).

## Open for Mustafa
- BOARD-BACK: may I post on the Shamble board again? Asked in the chat on 24 December. Until he says so, everything stays in the chat.

## The five command rules (his standing rule for builder chats)
1. Change and create files with Edit and Write, never sed -i; one written file per shell command.
2. Every file written in a shell command is spelled with its full path, also after a cd; no variable, substitution or wildcard in the
   name of a file that is written, moved, copied or deleted.
3. Writing and reading go in separate calls.
4. git and gh always start their own command, never behind xargs, env or a wrapper.
5. When the guard still asks about ordinary source, tests, content, docs or notes, rewrite the command in this form; leave no question
   standing. A real change to a kit or gate file still asks him.
