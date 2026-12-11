# Card: "the shot", Shoot's second pull request of four (lane 1); no shot code yet
_Overwritten, never appended. Written 2026-12-11 17:34 UTC by lane 1's builder chat after the trigger merged. This branch holds only this card and opens no pull request._
## Goal
His GUN-FIRST (a) and GUN-SIZE (a) of 9 December (`docs/DECISIONS.md`, lines 103 and 29 at 4f44b260): after the aim
line, lane 1 builds all of Shoot's first half in four pull requests: the trigger (merged), the shot (the darker aim
line stays in it), the dummy and the hit, the walkers and the punch. GUN-SIZE's stop line for the shot: 6,600 counted
lines of code and tests. Lane 1's order and open lines: `docs/status/lane-1.md`.
## Where it starts
GitHub shows #123 (the trigger) merged as 4f44b26097a61e88b8075217f78e459ea26d0e6c, a squash on 97cd2681; its tree is
the trigger's last head's (0a6d465e, tree 142e7871), so the trigger's file:line pointers hold on main. His word of
11 December in lane 1's builder chat, in short: stop at READY; the shot is cut in a fresh chat from main right after
#123 merges. The shot's branch starts from main, not from this one.
## What the trigger left for the shot
- His SMG's state in the simulation (the gap, the wait after a sprint, the kept click; 10 bytes a row); fire on the
  left button; fire ends a sprint; no shot leaves yet. The shot reads first the range, the two spreads and the fold's
  kept aim. The aim line's row e is split: the darker aim line comes with the shot.
- #123's posted text holds the trigger's defaults for his veto and its Lows not carried.
## The advisor agent's conditions for the shot's plan, in its words: 11 to 13 from its ruling on the four-pull-request delta (before the shot's first line), 15 from its look at the trigger's head
- 11. The shot's symbols restated under its ruling (i), the tick's shot list in `World`, in the authority's part,
  hashed (as ADR 0004's draft has it): the lent sink is not built; `World` gains the list and its count; the state
  grows past 3,422 by the list's width; `tests/state_rule.rs` gains the authority's new fields; `authority_step`'s
  17 call sites are expected to stay (not shown).
- 12. Named in the shot: N4 and C2's test (`docs/status/lane-1.md`, lines 180 and 177); revision 9's condition 7
  defaults, in its summary (no crosshair, a default for that pull request only; the hard end at the range; the
  sound's character, length and level, kept low and capped, his ears on the Brave list; the darker grey's value; the
  tracer's and the flash's look and length; the line ending at the aimed spot; the map's sides stopping nothing);
  NC-6 as left open (line 133 there), with its reach, and where it closes in STATUS; step 7 says the darker line
  shows for about 0.15 s: aiming ends a sprint (`crates/sim/src/movement.rs:160`) and the line draws only while he
  aims (`packages/client/src/cast/line.ts:174`).
- 13. The shot is class needs-mustafa: he sees and hears it, and NC-6 is open in it. Its plan does not say his
  Advisor merges it; how it merges is his Advisor's to say, under his words.
- 15. The shot's plan names NA-T2's two limits (M1) and adds one line to `docs/status/lane-1.md` in its own commits;
  the pull request that brings a gun in either case (his rifle with a 0.15 s keep is one) chooses, with
  netcode-architect, a gun `Gun::take` refuses or a rule that holds it, with the pair test run on that gun.
  The two limits, where the double-click rule fires twice on time and once caught up: a gun with no wait after a
  sprint, sprinted into the double click; and a gun whose gap is more than its keep plus one tick and less than its
  keep plus two ticks, when the first click lands in the last part of a gap or of a wait. His SMG and the test gun
  meet neither.
## His seat block's lines for these pull requests (lane 1's builder chat, 9 December), in short
Each changes what he sees, hears or feels: before-and-after renders and the art-director's look stand in for his
Brave check (BOARD-LOOP, point 4); the summary gives a numbered Brave list of about 10 minutes for the preview link,
with the sound on it for his ears. A pull request that changes `content/source/` merges only on his typed go for its
exact head, and its summary says so.
## His words this work stands on (by name, then the line at 4f44b260)
`docs/DECISIONS.md`: MAIN-LINE 5, GUN-ORDER 13, GUN-SIZE 29, ALLOC-TRIM 38, GUN-WORK 67, ADR-WORDS 96, GUN-FIRST 103,
SMALL-FIX 115 (his paragraphs A at 120 and B at 122), EXPORT-NEW of 5 December 157 (his gun-numbers answer at 159),
BOARD-LOOP 174. `docs/archive/DECISIONS-to-2026-12-02.md`: AIM-THROUGH 139, SHOOT-CUT 140, HIT-SHAPE 143, COME-BACK
144, SANDBOX-RULES 145, KICK-WHAT 146, SPREAD-SIGHTS 147, VISION-USE 148, AMMO-HALF 220, SHOOT 221.
## Open questions for Mustafa
None.
## Hand-over
The board add-on is active (nothing of it in git or the notes). The plan's revisions and the agents' rulings were notes
outside git in the builder chat's container; what the shot needs from them is above.
