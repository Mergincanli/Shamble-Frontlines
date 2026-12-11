# Card: rules-split (the 7 December step, part 2a of 3: the sharing, the coin, the game's placement)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 771 lines, sha256 7770d3a7…351320).
Branch `claude/rules-split` (stands in for `cs/rules-split`), from part 1's READY head 0de1d9a7 on
`claude/rules-claims` (#120), stacked as part 1's READY line said: 2a edits the same header and tests. Until #120
merges, the draft #124's diff against main shows part 1 too. Worktree `.gate/rules-match`.
Plan: `.gate/notes/rules-match/plan-7dec.md` §§1-9 (delta 1, the rules: §2b the sharing and the coin, §2c the picks),
§12 (delta 3, LOOP_V2 in place), §13 (its look: APPROVE, nine conditions), §16 (2a's own state, between 2a and 2b),
§17 (its look: APPROVE, twelve conditions), §18 (the fix-pass delta), §19 (its look: APPROVE, ten conditions).

## Where things stand (11 Dec, 01:38 UTC)
- Pushed before: 37ad002c (card), fbf29ba4 (the coin's plumbing), 468ba642 and 61cb8fcc (the rules, the tests),
  1de3866a (the stop at the size line), 39af8cbb (§17 condition 5's sweep), 70110de4 (open_split's doc).
- The review pass on 70110de4 (rust-reviewer and netcode-architect CLEAN; game-designer FIX G1 to G4; no Critical, no
  security finding). This commit is the one fix pass, by his SMALL-FIX: G1 (High) mod.rs :66-:70, part 1's squads
  bullet, where the gate on a leaver's claim is CLAIM-GATE's default, not his words; G2 (High) match_rules.rs
  :208-:211, the shares in players, so squad counts may differ by more than 2c's one, a reading with its
  alternative; G3, tests_match.rs :3446's arithmetic. G4 and the status lines wait for the main-in (next, 3).
- Checks on this tree, one log each: fmt --check and clippy -D warnings clean; sim's library tests 304 of 304; the
  quote check (110: the new "was active", "odd squad" and "counts as a squad of one" found; 3 older non-quotes, as
  before); the gate's static checks PASS (smoke skipped).
- Size against 0de1d9a7: 1,109 changed lines in crates (G1 9, G2 net 3, G3 net 0), the card not counted; with the
  26 status lines, 1,135 of the 1,150 stop line; 1,126 against main once #120 carries G1.
- CI: #124 conflicts with main, so GitHub starts no pull_request workflow on it and no 2a commit has CI; the heavier
  checks run here, on this commit, one command and one log each.
- Condition 10: no tie in the runs reaches the coin; it is read, but the closest sharing is exact at the runs' seeds
  (`reached()`'s doc, tests_match.rs :5844-:5845). The tie itself is pinned at :3383 and :3408.
- #120: the advisor agent withdrew its APPROVE of 397aa663 (G1 is High; the #120 look had it as a Low). #120 takes
  G1's 9 lines, byte-identical, after the game designer's look.

## What is next (in order)
1. The heavier checks on this commit: workspace and release tests, both vector checks, both wasm32 builds. The types
   rewrite and npm test write files: left to CI at the main-in (the plain tests compare the generated types).
2. The game designer's one look, on G1, G2 and the status lines; then #120's commit (mod.rs only, no [skip ci]), its
   CI, the advisor agent's look, its PR text and READY line (G1 High, fixed, under-rated before).
3. Once #120 is on main: one main-in, resolved to this branch's side where 2a changed part 1's lines; 2a's lines in
   `docs/status/rules.md` (its State item; PICK-WAIT, SPLIT-PICK-GAP, PICK-IDLE, INCOME-TAIL, LEADER-PICKS untagged;
   2c's sides "dropped by a reading"; LEADER-PICKS as built, his addition for 2b; the squad-count default; the coin's
   wiring line); CI green on that exact head; the advisor agent's look; READY with this card out of the tree.
4. Then 2b (open slots, SideFull, the per-squad pop-up, PICK-WAIT, a row for reach-first: squads of 4, 4, 3, 3 and 2
   on level sides go 8 and 8), then part 3 (the records and LOOP_V2, alone and last; 2c's drop as a reading).

## For the pull request text
- Lows, not carried (his item B): L1 (12.2's leave list missed :380), L2 (12.3's list missed ADR 0004 :502), L3 (the
  §11 pointers' reading label; :227's safe field); the review pass's ten (plan §18 item 5).
- The netcode reviewer's notes for the wiring (plan §19); G1 High in both PR texts, the #120 look's Low under-rated.
- Slips: mine (468ba642 and 61cb8fcc carried code under [skip ci]; one command wrote two logs; I said CI ran on
  #124); the game designer's (a git call with `&& echo`, two `cd ... &&` cargo calls, two extra scratch files); the
  netcode reviewer's (one extra scratch file).

## Open for him
- Decisions needed: the squad-count default (new: in players, so squad counts may differ by more than 2c's one; or
  2c's bound kept) and the SPLIT-ORDER reading (listed before), both for his veto, both recommended as built.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past its stop line stops and says so here.
