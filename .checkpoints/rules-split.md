# Card: rules-split (the 7 December step, part 2a of 3: the sharing, the coin, the game's placement)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 771 lines, sha256 7770d3a7…351320).
Branch `claude/rules-split` (stands in for `cs/rules-split`), from part 1's READY head 0de1d9a7 on
`claude/rules-claims` (#120), stacked as part 1's READY line said: 2a edits the same header and tests. Until #120
merges, the draft #124's diff against main shows part 1 too. Worktree `.gate/rules-match`.
Plan: `.gate/notes/rules-match/plan-7dec.md` §§1-9 (delta 1, the rules: §2b the sharing and the coin, §2c the picks),
§12 (delta 3, LOOP_V2 in place), §13 (its look: APPROVE, nine conditions), §16 (2a's own state, between 2a and 2b),
§17 (its look: APPROVE, twelve conditions).

## Where things stand (11 Dec, 01:10 UTC)
- Pushed before: 37ad002c (card), fbf29ba4 (the coin's plumbing, rng.rs alone), 468ba642 and 61cb8fcc (the rules in
  players, the coin, the tie, `keeps`, `side_for`, the interim pick, the tests and the runs' recount), 1de3866a (the
  stop at the size line). His Advisor's answer: 2a's stop line is 1,150 changed lines, size only.
- This commit: §17 condition 5's sweep (a grep of loop_rules for its twelve terms plus veto, "question for him" and
  the seven 7 December codes; 163 hit lines, each classed his, a default with its alternative, the interim, or not
  built yet). The header: his 7 December split answers quoted whole (SPLIT-ORDER (b), SPLIT-TIE (b), SPLIT-PICK-GAP,
  LEADER-PICKS (a) with his full-side reading, PICK-WAIT (b), PICK-IDLE (a), INCOME-TAIL (b)), "relayed" marked;
  "Built here" in players with the coin as the rules' state; the interim pick named as such beside his LEADER-PICKS
  (a), not built yet (part 2b); the split's defaults with their alternatives (closest to half each; the coin's
  mapping; one sharing fixed at the opening; each lower id, the coin); the veto list replaced by his PICK-IDLE (a) as
  built; LEADER-PICKS (b)'s "a question for him" out. `SidePick`'s and `side_pick`'s docs, mod.rs's split bullet,
  the order test's doc (no more "id order would send 8 and 4"), PICK-IDLE's test doc, and INCOME-TAIL's three
  "the rules builder's default" (income.rs :7 and :114, tests_view.rs :134) now his.
- Checks on this tree: the quote check on the diff (109 quotes: the new ones all in his words 598-771; 3 older
  non-quotes not found, as in part 1); fmt --check and clippy -D warnings clean; sim's library tests 304 of 304.
- Size against 0de1d9a7: 1,097 changed lines (rng.rs 40, match_rules.rs 369, mod.rs 20, tests_match.rs 657,
  income.rs 9, tests_view.rs 2), the card not counted; the STATUS lines to come after the main-in.
- #120: READY head 397aa663 (tree bbeb1527, the merge ba4f3f8a's), the advisor agent's APPROVE on it; CI running.

## What is next (in order)
1. The heavier checks on this commit: workspace and release tests, both vector checks, both wasm32 builds, cargo
   doc, the gate; CI on #124.
2. Once #120 is on main: one main-in, resolved to this branch's side where 2a changed part 1's lines (its numstat
   against main then equals its numstat against 0de1d9a7 from before the merge); then 2a's lines in
   `docs/status/rules.md`: its State item (the interim pick and the 2b items left), the pointer "the last five open
   items" set to #120's marks, and PICK-WAIT, SPLIT-PICK-GAP, PICK-IDLE, INCOME-TAIL and LEADER-PICKS no longer
   tagged "(decision)" (the advisor agent's note 6 at #120's main-in). The size re-posted.
3. The review pass (rust-reviewer, game-designer, netcode-architect, his paragraph A whole); one fix pass; the
   advisor agent's look; READY with this card out of the tree.
4. Then 2b (open slots, SideFull, the per-squad pop-up, PICK-WAIT, the property test's other checks), then part 3
   (the records and LOOP_V2, alone and last).

## For the pull request text
- Lows, not carried (his item B): L1 (12.2's leave list missed :380), L2 (12.3's list missed ADR 0004 :502), L3 (the
  §11 pointers' reading label; :227's safe field); his Advisor's mod.rs :65-:69 Low from #120 (the squads bullet
  credits his three answers with the leavers' gate), left as 2a's budget goes to the split.

## Open for him
- Decisions needed: none.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past its stop line stops and says so here.
