# Card: "the trigger", the first of Shoot's four pull requests (lane 1: Builder V10; goal: his GUN-FIRST (a), GUN-SIZE (a))
_Overwritten, never appended. Written 2026-12-11 15:05 UTC: the trigger's last card, its summary below. The next commit takes the card out of the tree and is the final head._
## Branch and last pushed commit
`claude/sleepy-feynman-9iu1ee` (draft #123, his Advisor's); work copy `.gate/shoot-1`. Last pushed before this card:
35e2c24ad9bb6587d05331861cbd58dc6b4d76ab (the fix pass 8556687, then main 97cd2681 by merge).
## The summary for #123 (his Advisor posts it): the trigger, Shoot's first half, pull request 1 of 4
- **Merges only on Mustafa's typed go for its exact head:** it changes `content/source/` (8 SMG rows in
  `testlines-table.json`) and what he feels (fire ends a sprint).
- **What it does:** the left mouse button is fire; his SMG's state runs in the simulation: the gap between two shots
  (0.072 s), the wait after a sprint (0.15 s), a click kept when at most 0.15 s of the gap is left (for his SMG,
  every click in it). Fire ends a sprint. **No shot leaves yet:** nothing is cast, drawn or heard before the shot.
- **Built:** the weapon kind; `content/weapons/smg.json` from his saved Export (range 55 m, rest spreads 0); the
  simulation's weapon, 10 bytes a row; `OwnWeapon` on the wire (protocol 2); fire's press pacer of 2; the `ready`
  byte (row e is split: the darker aim line comes with the shot); the readout's gun line; the `shoot` recording.
  Read first by the shot: the range, the two spreads, the aim the fold keeps for a due shot.
- **DECISIONS, by script:** his answer on the newer Export; GUN-SIZE's pointer; MAIN-LINE, GUN-ORDER, GUN-WORK.
- **Evidence:** the `shoot` recording read back tick by tick (345 shots; held fire, 278 in 600 ticks); hostile runs
  with his gun, 438,946 shots in 1,600,246 ticks (simulation) and 538,332 in 2,199,567 (room), never two shots on
  ticks in a row, never a sprint while fire is held; `fire.spec.ts` on e7c3573a (CI runs it in Chrome on each
  head): held fire stopped the sprint 38 ticks, one click 6; the development readout before and after a sprint
  fire ended, `waits: 0 · last wait: none yet`, then `waits: 1 · last wait: 5 ticks`; 606 release tests passed.
  Count: 4,732 of 6,600 lines.
- **Review**, one pass on f1041f3f: rust-reviewer and engine-architect APPROVE, netcode-architect REVISE. Fixed in
  8556687: NA-T2 (Medium: two clicks the server runs in one tick, its catch-up after a late packet, fired once; the
  second is now kept a tick into the gap); NA-T1 (High: fire's pacer of 2 is his 3B-PACER-255; lane 1's line now
  says so, his to set; its finder's look: fixed); RR-2 (Medium: the allocation test had no gun); RR-1 (Low: two
  comments); E3 (Low, security: the S2 line's "only"). NC-6 stays open.
- **Limit of the double-click rule:** a gun with no wait after a sprint, sprinted into a double click, would fire
  twice on time and once caught up. No gun of the game has no wait.
- **Where the build left the plan:** a press every tick fires at a hold's rate (34 shots to 33); a replay feeds the
  readout; his gun in the 2,000,000-command hostile runs; one line of lane 3's `play-copy.test.ts`; DECISIONS
  before the review; the double-click rule, planned for the shot, came in the fix pass.
- **Not verified:** the fire spec in Firefox (Firefox runs the rule and replay specs only); on a production page
  only the sprint's end shows.
- **Defaults for his veto:** fire on the left button; holding fire ends a sprint; the key diagram's eighth box
  "LMB"; fire in the air as on the ground; firing does not slow a walk; `ready` is 1 between two shots; bloom's
  three numbers at 0. Fire's pacer (his 3B-PACER-255): (a) at most 2 clicks of fire wait their turn and one more is
  dropped and counted (a third inside one tick, or three that one page stall hands over at once), as built and
  recommended; (b) 255 as other buttons (a burst could fire 8.5 s with nothing held); (c) another number (a
  constant, its tests, and the `shoot` recording remade).
- **Lows, not carried:** no build rule keeps the gun's latch out of production (none of it is there); "six numbers
  have a reader so far" in two comments; `testlines.mjs` points at the decisions file, not its archive; `GunRows`
  restates the latch; `reload` lacks doc comments; a touch or pen press fires (TOUCH-AIM); the version doc could
  name button 7; `OwnWeapon.gun` decodes any byte; the content fuzz; `bundle.rs:159` cannot be reached; a comment
  in `hostile_posts.rs:299`; `world.rs`'s `let _`; the debug run's thin margin on candidates (1.19, before the fix).

**Decisions needed:** none; the defaults are his to veto.

**For Mustafa:**
1. Brave, the preview link (about 3 minutes; no sound yet). (0) The link's comment names the head. (1) Walk, aim and
   the aim line are as before; a left click draws nothing and makes no sound. (2) Sprint with Shift, then hold the
   left button: he drops to a walk and stays so while it is held. (3) Sprinting, one short left click: the sprint
   breaks for a moment and comes back by itself.
2. Your typed go at the exact head.

🤖 Generated with [Claude Code](https://claude.com/claude-code) · https://claude.ai/code/session_019YNMUWfEsFBDWeiBLzydWv
## Next and open questions
Next: a fresh lane 1 chat cuts the shot from main after #123's merge. Open questions for Mustafa: none; his typed go
for the final head is to come. The board add-on is active (nothing of it in git or the notes). Notes: `.gate/notes/shoot-1/`.
