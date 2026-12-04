# Handoff card: netcode-judge (Netcode Builder 2: the judge of the netcode proof test, and B3)
Updated 2026-12-04 13:05 UTC. One file, at most 60 lines, overwritten (main's rule of 29 Nov). Board add-on active.

## Goal
Keep `npt-judge` right for the netcode proof test's runs, and build B3: what PM-0001-30's container run needs (the
Rust parts, then one run script), needed by R3 on Sun 13 Dec.

## Branch and last pushed commit
- Branch `claude/practical-ride-igo41n`, worked in the worktree `.gate/netcode-judge` (never the main folder, never a
  push to another branch, no pull request: the netcode chat takes this branch in on Mustafa's word, after R1's run).
- Last pushed code commit: 66ade630ba7d1a8d3d31ec5833c9c42674a6a0c9 (B3 part D), on netcode head fb89b68c.
- The plan, one notes file by his PLAN-HOME (b): `.checkpoints/netcode-judge/plan-b3.md` (sections 1-13).

## Done (every Rust part of B3 is built; each its own commit)
- A 545dab98 (221 lines), B 0ec0d0ef (380), E 55fb531f (69), C ea41cbca (130), S b9619329 (5), the fifth header
  field 31ef2cac, 1ee1c044 (the late-command id out of the server again), D 66ade630 (527): the build at 1,354.
- The judge's `all-ran` rule, 54ddb5e2 (229 lines, counted apart by his ALL-RAN-SIZE): the whole piece 1,583.
- The follow-ups, f6beb0d4: handed off 1 Dec; his Advisor checks that commit after R1's run.

## His decisions of 4 Dec (block 2 of 3 Dec, pasted again)
- BUILD-STOP: the build's stop moves from 1,500 to 1,660 for the run script alone (its own stop 300); nothing else
  may use the new room. Build the script, then one review pass, one fix pass, the hand-off.
- FAULT-ID-HOME stays the netcode chat's; the script is built without the late-command run. Trailers name no model.

## Next
1. Now: the script `ops/runs/c-b3-pm-0001-30.mjs` (plan-b3.md section 12), its `--dry`, and a short uncounted set
   (a 300-tick recording per entry, with a manifest the script writes under `.gate/`: section 12's `--ticks/--set`
   by another mechanism). The counted go WAITS for WALLCLOCK-COPIES below: a systematic INVALID would burn a go.
2. Then: one review pass (netcode-architect with the Rust points, security-auditor, test-engineer: it reads every
   line of 54ddb5e2 too), one fix pass, `check.mjs` whole, GitHub's checks, the advisor agent's read, the hand-off.
3. The hand-off names: what goes beyond the netcode chat's first answer (the two extra counts, the decoder site, the
   settings' way into the core: its yes of 2 Dec); `TickRow` at clippy's size limit; the whole check at 12 of 13
   until the netcode chat changes `ops/tests/r1sh.test.mjs:253`'s pin (40; Settings now holds 47 fields); part B's
   cut cases in part D's tests; no room-log guard in netreplay; the bite run's own guard sums (section 12 changed).

## Rules that bind every step
- Files: only those the netcode chat names (1 and 2 Dec), `crates/judge/`, `marks/`, one `ops/runs/c-*.mjs`,
  `results/c-b3-pm-0001-30/`. No Cargo file, no kit file, no number in marks.json. Nothing loosened to fit.
- Sizes: a part past 1.3 times its plan stops; the build stops at 1,660 (the new room is the script's alone); every
  report gives both numbers: the build against 1,660, and the whole piece with the rule.
- The session's model and advisor tool: as he set them on 4 Dec, until Sunday. The advisor tool is an extra whose
  advice cannot be read back: the advisor agent's recorded reads stay. Agents at xhigh, never max, 2 at a time.
- Commit trailers name no model: "Co-Authored-By: Claude <noreply@anthropic.com>" plus the Claude-Session line.
- Shell writes name every written file by its full literal path, or use Write and Edit. git and gh start their own
  command. To him: at most 15 lines a message. `.checkpoints/netcode-judge/moved-table.mjs`: never run.
- Checks from `spikes/netcode-proof/`: `cargo test -p <crate> --locked` (npt-server, npt-lab also with `--features
  bites`), clippy with `-D warnings` on both builds, `cargo fmt --check`; from the root `check.mjs` whole.

## Open questions for Mustafa (asked 4 Dec)
- **WALLCLOCK-COPIES:** the wall-clock fault can never be shown under `all-ran` as worded. Part E's logs: the bitten
  WebTransport run has about 1,000 refused commands against 178 accepted (994, 1,003, 1,000 in three runs; 0 in its
  WebSocket twin and in the clean run). They are the replay's redundant copies, whose aim the fault changes again on
  each copy, so the room refuses them as changed copies of an accepted command; part A counts that kind. Under
  `all-ran` the fault run is INVALID, and the judge then reads the whole mark INVALID (an Invalid fault comes
  before NOT-RUN). The 2 Dec `all-ran` plan protected the late-command fault and missed this one: my miss.
  (a) The netcode chat changes the fault's site in `crates/server/src/pump.rs` (its file): one wall-clock read per
  command sequence, kept for every copy of it in a small fixed ring, bites build only; `all-ran` and the twin check
  stay word for word [my recommendation]. (b) No wall-clock fault run in this container: the mark reads INVALID here
  until (a). Leaving the changed-copy kind out of part A's refused count would also fix it, but it narrows what
  `all-ran` counts: a loosening, not recommended, not done.
- **FAULT-ID-HOME:** the netcode chat's to decide (his word of 4 Dec); until then no late-command run.
