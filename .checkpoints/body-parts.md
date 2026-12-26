# Head, body and leg damage (lane 1, Builder V11)

Goal: a hit's damage depends on the part of the soldier he aims at (head 2.6, body 1, legs 0.65, the old game's numbers).
Branch: `claude/body-parts-179827483311`, from main 107c2949. Stop line 2,500 counted lines (size only), planned 1,440.
Plan (approved with conditions D1 to D4): `.gate/notes/body-parts/plan.md` in the worktree `.gate/last-checks-rest`.
His pick: "V11: A + B + C", 26 December 2026, 11:42 UTC, in his Advisor's chat. Then the shotgun, then the frag grenade.

## The rule
1. The aimed point lies on the soldier the shot met (where he stood as the tick began, same generation, aim not carried yet,
   not a floor aim): its height above his feet. 2. Else a level shot: body. 3. Else the height where the shot goes in.
   Head from 1.60 m up, legs under 0.45 m, body between.

## Done
- Step 1, content: `soldier.json` version 7 with five fields, the hand-over tool, the page's reader, frozen contents.
  Only the soldier's table was put into main's frozen contents (`--freeze` would bring the rifle in): every step keeps its hash.
- The status file is cut first, as his Advisor asked.

## Next
- Step 2: `shot.rs` (STOP_HEAD 5, STOP_LEGS 6, stop_is_soldier, body_part, aimed_up, damage_at), `world.rs` shoot, native tests,
  the old game's table (`crates/devtools/vectors/legacy-damage.txt`, its script and test), the fates list (18 rows).
- Step 3: wire (PROTOCOL_VERSION 7), room, block's words, hostile tests, two new stretches in the shoot recording.
- Step 4: the page (bigger cross on a head, two counters), `fire.spec.ts`. Step 5: close (tests, pictures, reviews, CI, look).

## Command rules
- Change files with Edit and Write, never sed -i; one written file per shell command, spelled with its full path; no variable,
  substitution or wildcard in a written name; writing and reading in separate calls; no xargs; git and gh start their own command.
- A push stands alone in its call. No model name in anything pushed. A builder never merges and never opens the pull request.

Open questions for Mustafa: none.
