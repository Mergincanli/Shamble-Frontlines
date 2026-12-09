# The advisor agent's 8B ruling at step b's green boundary (4d, "the aim line"; 2026-12-05, about 17:45 UTC)

Asked by builder V7 (lane 1), brief `advisor-8b-brief.md` beside this file. Worktree `.gate/cs4c-soldier`, head
81031af2cc5a15fd6b228a856619b11378a29c4b (step b), main 67a3669b. Today is Saturday 5 December 2026 (`date`: 17:39 UTC,
18:39 Amsterdam). CI on the head, read from the check runs: toolchain, gate and smoke all completed / success.

## Verdict: NO
No later step rated second (g, h, j or k, `plan-delta-aim.md:199-202`) can be built before c without changing a
step's content, test or pass mark. Each one's subject is made by first-rated steps (c, d, c2, e, f) that do not exist
in today's tree: no `crates/sim/src/shot.rs`, no `crates/devtools/src/sights_cases.rs`, no
`crates/devtools/vectors/sights-cases.txt`, no `packages/client/src/cast/` (ls), and a grep of `crates/` and
`packages/` for `shot_path`, `shot_start`, `stops_short`, `on_floor`, `facing_toward`, `shotPath`, `stopsShort`,
`facingToward` and `AimLine` finds nothing. Rule 2i is still inline (`crates/sim/src/movement.rs:324-335`) and the
gun's height still has no rule of the simulation (`crates/sim/src/rules.rs:219-221`).

## Each step
- **g (the line, the upright mark, his figure): NO.** Row g is second "only if g adds no simulation arithmetic of its
  own ... every function the vector checks lives in f's files; any part that needs such arithmetic is first"
  (`plan-delta-aim.md:199`). g reads `ShotPath`'s `aim_m`, `stop_m` and `short` and "does no arithmetic of its own"
  (`:396-397`, `:282-283`); those come from f's `cast.ts` (`:197`), which repeats c's rule (`:193`, `:374-376`) held by
  e's vector (`:196`). His figure's turn uses `facingToward` with its keeps (`:101-102`, `:197`), c's and c2's rule
  mirrored. Built before f, g would carry the casts itself (a change of its content, and by its own row a first-rated
  step) or stubs (a change of its tests). It would also skip the count at f's boundary "before g" (`:541-546`), which
  the advisor agent's condition 2 set to catch the size while the upright mark is unbuilt.
- **The picture's change for red (`plan-delta-aim.md:440-456`)** has no row of its own in section 5: its one caller is
  `cast/line.ts` and its tests are `line.ts`'s unit tests for a short and a not-short path (`:447-449`). It is g's
  content and cannot be carved out. Today `plainLines` takes points and a count only (`packages/client/src/picture.ts:143`),
  `PLAIN_LINES_MOST` is 4 (`picture.ts:82`), one material of one colour (`render/three-picture.ts:24`, `:74`).
- **h (the Node heap test): NO.** Its subject is "the whole window of a loop calling the sights' update, against an
  idle control and a planted 64-byte control that must fail" (approved plan, `git show 94055a82:.checkpoints/cs4c-soldier/plan-4d.md`,
  `:233-235`; risk 6, `:311-314`): `AimLine.update` (g) over f's casts, with g's colour write (`plan-delta-aim.md:301`,
  `:443-445`). None exists. Pointed at today's development line (`packages/client/src/app/boot.ts:285-302`) or at
  controls alone, it is a different test with a different window for its pass mark.
- **j (the browser specs): NO.** The vector half reads e's `sights-cases.txt` and its test-only export (approved plan
  `:264-269`), absent; no sights spec is in `packages/e2e/tests/rules/` today (content, query-counts, static-world,
  wasm-rules). "The line only while aiming" has no subject: today's line is the development one, drawn whenever he is
  up, with no aiming term (`boot.ts:295-301`), and g removes it. "CI's allocation reading before and after" is before
  and after step 3's code (approved plan `:235-236`, `:313-314`): the "after" needs c to g.
- **k (STATUS, REPO_MAP at the close): NO.** It records what c to j build (rows for files that do not exist yet).
  One of its edits, #94's "his veto open" words, changes only by citing PLAY-TAB's DECISIONS entry on main
  (`plan-delta-aim.md:469-472`); `docs/DECISIONS.md` on origin/main has no PLAY-TAB line (grep, today).

**No part of a step either.** Half a step changes that step's content: h's harness with its controls but no subject,
j's "before" reading alone, the picture's colour change alone, or the development line's removal ahead of the line
that replaces it. 8B asks for a whole later step unchanged; none qualifies. (Step d is "first (in doubt)", `:194`,
and stays first by his item e, "When in doubt about a rating, Fable 5.2", `:25`.)

This confirms my preview of the re-check (`advisor-recheck.md:253-254`) from today's files, not from the preview.

## Condition
1. Push what is green (done: 81031af2, CI green) and stop with his line, byte for byte from
   `his-words/mustafa-2026-12-03-export-new-and-8b.md:10`, with c:
   "MODEL: the next step c is rated first and waits for Sunday"
2. Nothing here says c starts at midnight or on Opus 5.5. MODEL-FLAG outlasts Sunday ("8B's ask lapses on Sunday;
   MODEL-FLAG does not", `plan-delta-aim.md:36`); the switch to Fable 5.2 and the "go" are his (`:28`: "I change the
   model and say "go"").
3. The card (`.checkpoints/cs4d-aim-line.md`, pushed in 81031af2) still reads "8B ask" as next (`:3`, `:47-51`) and
   "Last pushed: cc36684b (a2); b rides with this card" (`:15`). Overwrite it with this ruling (NO, this file's path),
   the MODEL line as posted, last pushed 81031af2, and c, d, c2, e and f as the first-rated steps waiting for his
   switch; push it alone with `[skip ci]`. Its "while c waits: plan work only, no code" (`:52`) stands.

## Findings
None on the severity scale.

## What I verified myself
- `git rev-parse HEAD origin/main`: 81031af2cc5a15fd6b228a856619b11378a29c4b, 67a3669b33bd0af2bfd9cb9fb3e63fd5254fd0a2.
- `gh api .../commits/81031af2.../check-runs`: toolchain, gate, smoke success on 81031af2.
- ls and grep for every c, e and f file and symbol above: none present.
- Read: `plan-delta-aim.md` whole (revision 8); the approved plan at 94055a82 lines 175-330; `boot.ts:269-330`;
  `stand-in.ts:1-39` (b's bar: `GUN_BAR` y 1.32 to 1.40, `:17`); `picture.ts` plainLines lines; `three-picture.ts`
  plainLines lines; `rules.rs:215-225`; `movement.rs:320-336`; `allocation.spec.ts:30-45` and `:123` (counts only
  `frame` and `follow`); `build-checks.mjs:221` and `build-checks.test.mjs:256` (`"aim-line"` still there);
  his 8B words at `his-words/mustafa-2026-12-03-export-new-and-8b.md:10`; `advisor-recheck.md:240-265`.

## Not verified
- Whether the UPRIGHT-MARK reply has arrived (it bears on g's content, not on this answer).
- I ran no gate and no test: this is a ruling on order, and nothing was built.
- My first git and gh calls ran behind `cd <worktree> &&`, against the working rule "nothing in front"; all were
  read-only. The last ones ran bare.
