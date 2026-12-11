# Card: "the trigger", Shoot's first pull request of four (lane 1: Builder V10; goal: his GUN-FIRST (a), GUN-SIZE (a))
_Overwritten, never appended. Written 2026-12-11 16:07 UTC: the summary with the six text points (P1 to P6) of the advisor agent's look at 65692afa. Branch `claude/sleepy-feynman-9iu1ee` (draft #123); last pushed 65692afa15f2d6d21b0a84b19d963bb44042bdbe._
Next: the card's next version holds what the shot's plan carries; the commit after it takes the card out and is the final head, with 65692afa's tree. Open questions for Mustafa: none; his typed go for the final head is to come.
## The summary for #123 (his Advisor posts it): the trigger, Shoot's first half, pull request 1 of 4
- Merges only on Mustafa's typed go for its exact head: it changes `content/source/` (8 SMG rows in
  `testlines-table.json`), changes what he feels (fire ends a sprint) and records his words in DECISIONS.
- What it does: the left mouse button is fire; his SMG's state runs in the simulation: the gap between two shots
  (0.072 s), the wait after a sprint (0.15 s), a click kept when at most 0.15 s of the gap is left (for his SMG,
  every click in it). Fire ends a sprint. No shot leaves yet: nothing is cast, drawn or heard before the shot.
- Built: the weapon kind; `content/weapons/smg.json` from his saved Export (build 4c34e750, exported 26 November:
  range 55 m, spread at rest 0), with the sights' spread 0 by his SPREAD-SIGHTS (b) in place of the Export's 0.06 and
  the keep's 0.15 s by his SANDBOX-RULES; the simulation's weapon, 10 bytes a row; `OwnWeapon` on the wire (protocol
  2); fire's press pacer of 2; the `ready` byte (row e is split: the darker aim line comes with the shot); the
  readout's gun line; the `shoot` recording. The shot reads first the range, the two spreads and the fold's kept aim.
- DECISIONS, by script: his answer on the newer Export; GUN-SIZE's pointer; MAIN-LINE, GUN-ORDER, GUN-WORK.
- Evidence: 4,732 of 6,600 lines; 610 release tests passed; the `shoot` recording read back tick by tick (345 shots;
  held fire, 278 in 600 ticks); hostile runs with his gun, 438,946 shots in 1,600,246 ticks (simulation) and 538,332 in
  2,199,567 (room), never two shots on ticks in a row, never a sprint while fire is held; `fire.spec.ts` on e7c3573a
  (in CI, Chrome, each head): held fire stopped the sprint while held (33 ticks), one click 6; the development readout
  before and after a sprint fire ended: `waits: 0 · last wait: none yet`, then `waits: 1 · last wait: 5 ticks`.
- Review, one pass on f1041f3f: rust-reviewer and engine-architect APPROVE, netcode-architect REVISE. Fixed in 8556687:
  NA-T2 (Medium: two clicks the server runs in one tick, its catch-up after a late packet, fired once; the second is
  now kept a tick into the gap); NA-T1 (High: fire's pacer of 2 is his 3B-PACER-255; lane 1's line now says so, his
  to set; its finder's look: fixed); RR-2 (Medium: the allocation test had no gun); RR-1 (Low: two comments); E3 (Low,
  security: the S2 line's "only"). NC-6 stays open. The advisor agent's look at 65692afa: M1, below.
- Double-click rule's limits (M1, Medium, the advisor agent's probe; no code change): a rule, not an equivalence.
  Two cases fire twice on time and once caught up: a gun with no wait after a sprint, sprinted into the double click;
  and a gun whose gap is more than its keep plus one tick and less than its keep plus two ticks, when the first click
  lands in the last part of a gap or of a wait (with a 0.15 s keep, gaps of 0.184 to 0.216 s: his Export's rifle,
  0.2 s, is one). His SMG and the test gun meet neither (every start state of gap, wait and kept bit checked). The
  shot's plan carries one line for them in lane 1's status; the pull request that brings such a gun handles it.
- Where the build left the plan: a press every tick fires at a hold's rate (34 shots to 33); a replay feeds the
  readout; his gun in the 2,000,000-command hostile runs; one line of lane 3's `play-copy.test.ts`; DECISIONS before
  the review; the double-click rule, planned for the shot, came in the fix pass.
- Not verified: the fire spec in Firefox (Firefox runs the rule and replay specs only); on a production page only the
  sprint's end shows; the effort the agents ran at (each call passed extra high).
- Defaults for his veto: fire on the left button; holding fire ends a sprint; the key diagram's eighth box "LMB"; fire
  in the air as on the ground; firing does not slow a walk; `ready` is 1 between two shots; bloom's three numbers at
  0; the kept click's 0.15 s is the gun's own number, with his word as its source. Fire's pacer (his 3B-PACER-255):
  (a) at most 2 clicks of fire wait their turn and one more is dropped and counted (a third inside one tick, or three
  that one page stall hands over at once), as built and recommended; (b) 255 as other buttons (a burst could fire
  8.5 s with nothing held); (c) another number (a constant, its tests, and the `shoot` recording remade).
- Lows, not carried: no build rule keeps the gun's latch out of production (none is there); "six numbers have a reader
  so far" in two comments; `testlines.mjs` points at the decisions file, not its archive; `GunRows` restates the
  latch; `reload` lacks doc comments; a touch or pen press fires (TOUCH-AIM); the version doc could name button 7;
  `OwnWeapon.gun` decodes any byte; the content fuzz; `bundle.rs:159` is unreachable; a comment in
  `hostile_posts.rs:299`; `world.rs`'s `let _`; the debug run's thin margin on candidates (1.19, before the fix); lane
  1's pacer line says "holds 2" (once "at most 255") and "his to set" (not "when due"); the archived CAST-COPY line
  keeps "his to change at merge" (his 7e; his answer is in ADR-WORDS); DECISIONS' "not in main's history" for
  f14a5d25 turns false if #123 merges by a merge commit; 4d895191 lives only on `claude/relaxed-meitner-r5qapn` (keep
  it to the walkers and the punch); the room pair test's name claims more than its gun shows; this text passes 15 lines.

**Decisions needed:** none; the defaults are his to veto.
**For Mustafa:**
1. Brave, the preview link (about 3 minutes; no sound yet). (0) The link's comment names the head. (1) Walk, aim and
   the aim line as before; a left click draws and sounds nothing. (2) Sprint with Shift, hold the left button: he
   walks while it is held. (3) Sprinting, one short left click: the sprint breaks a moment and comes back by itself.
2. Your typed go at the exact head.

🤖 Generated with [Claude Code](https://claude.com/claude-code) · https://claude.ai/code/session_019YNMUWfEsFBDWeiBLzydWv
