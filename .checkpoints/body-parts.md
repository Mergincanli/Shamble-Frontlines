# Head, body and leg damage (lane 1, Builder V11)

Goal: a hit's damage depends on the part of the soldier he aims at (head 2.6, body 1, legs 0.65, the old game's numbers).
Branch: `claude/body-parts-179827483311`, from main 107c2949. Stop line 2,500 counted lines (size only); 1,832 at baa0ca92.
Plan (approved with conditions D1 to D4): `.gate/notes/body-parts/plan.md` in the worktree `.gate/last-checks-rest`.
His pick: "V11: A + B + C", 26 December 2026, 11:42 UTC, in his Advisor's chat. Then the shotgun, then the frag grenade.

## The rule
1. The aimed point lies on the soldier the shot met (where he stood as the tick began, same generation, aim not carried yet,
   not a floor aim): its height above his feet. 2. Else a level shot: body. 3. Else the height where the shot goes in.
   Head from 1.60 m up, legs under 0.45 m, body between.

## Done (all pushed; last plain push 9814b742)
- Content (dae5c128), simulation and wire (1410b0ef), the old game's table (0bb05867), the longer shoot recording (b4fb692a),
  the page: a cross of 0.25 m on a head, two counters, the dummy's browser test on face and boots (baa0ca92).
- The whole Rust workspace passes (61 result lines), the six type checks, all page tests but the stand-in's known ones.
- The DECISIONS entry V11-NEXT (9814b742).

## Next: the close
- All 130 browser tests; clippy, fmt, the gate; the player's build; the memory test (766 stands).
- Pictures of the cross: before (main's build) and after, near, far side and beside, SMG and rifle, 1280 and 1920.
- One review pass: netcode-architect, rust-reviewer, art-director. One fix pass. CI. The advisor agent's look. READY.
- This card leaves the tree before READY. While reviews and CI run: the shotgun's plan (code only after this merges).

## Command rules
- Change files with Edit and Write, never sed -i; one written file per shell command, spelled with its full path; no variable,
  substitution or wildcard in a written name; writing and reading in separate calls; no xargs; git and gh start their own command.
- A push stands alone in its call. No model name in anything pushed. A builder never merges and never opens the pull request.

Open questions for Mustafa: none.
