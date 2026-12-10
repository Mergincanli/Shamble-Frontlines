# Card: rules-split (the 7 December step, part 2a of 3: the sharing, the coin, the game's placement)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 771 lines, sha256 7770d3a7…351320).
Branch `claude/rules-split` (stands in for `cs/rules-split`), from part 1's READY head 0de1d9a7 on
`claude/rules-claims` (draft #120, not merged), stacked as part 1's READY line said: 2a edits the same header and
tests. Until #120 merges, a pull request of this branch against main shows part 1 too. Worktree `.gate/rules-match`.
Plan: `.gate/notes/rules-match/plan-7dec.md` §§1-9 (delta 1, the rules: §2b the sharing and the coin, §2c the picks),
§12 (delta 3, LOOP_V2 in place), §13 (its look: APPROVE, nine conditions), §16 (2a's own state, between 2a and 2b),
§17 (its look: APPROVE, twelve conditions).

## Where things stand (10 Dec, 09:10 UTC)
- 37ad002c (this card) and fbf29ba4 (the coin's plumbing, rng.rs alone: `SPLIT_COIN_STREAM` = 1, `ChaCha8::coin`,
  its vectors), pushed; the first-push line went to his Advisor for the draft (none open for this branch yet).
- §16 approved as §17 (twelve conditions). A pick in 2a: option (a), 8b-1f's redirect kept, its "full" read through
  the reach check, until 2b's SideFull (the interim: never a default; his LEADER-PICKS (a) with his addition is
  decided, not built yet).
- This commit, a checkpoint pushed with [skip ci] so the work is never an hour unpushed (the rules commit runs long):
  the rules in players (`SplitCoin` and the setup field, the target by subset sums, the tie by players, buildings
  and the coin, `keeps`, `side_for` total in release, the interim pick) and the tests re-aimed; 165 rules tests
  pass, fmt and clippy -D warnings clean. The runs recounted by a temporary print, gone: 6 and 6 players, units 2
  and 3, the redirect sent on purpose in the window's third step (counted: 1), waiting 4, soldiers back 1,383 and
  2,507. The credits do not tie (team 0 ahead in both runs). No tie the coin decides in the runs: 12 share 6 and 6
  exactly, so the coin is read and decides nothing there (the coin's two sides are pinned by their own test).
- Size is measured against 0de1d9a7 (stop line 950; the count posted at 85 percent, 808).

## What is next (in order)
1. The rest of the rules commit: the grep sweep of §17 condition 5 (the module header, `SidePick`'s and
   `side_pick`'s docs, the test docs it names, mod.rs's split bullet); the new tests (the forced-leader interim pin,
   the SPLIT-PICK-GAP probe, the coin by two pinned seeds and `from_seed(&[0; 32])` true, the property test of
   condition 8 with its oracle and counters); the quote check on the diff.
2. The STATUS row (the interim pick and the 2b items left); the size re-posted (§17 condition 12).
3. The full checks; the review pass (rust-reviewer, game-designer, netcode-architect, his paragraph A whole); one
   fix pass; the advisor agent's look; READY with this card out of the tree.
4. Then 2b (open slots, SideFull, the per-squad pop-up, PICK-WAIT, the property test's other checks), then part 3
   (the records and LOOP_V2, alone and last; the game designer's LOOP_V2 lines for it: :183 with his three claim
   answers whole under it, :201's "HEIR-CLAIM, a question for him" out, :188 with SQUAD-PLACE (a) under it).
5. After #120's squash: one main-in, resolved to this branch's side where 2a changed part 1's lines; its numstat
   against main then equals its numstat against 0de1d9a7 from before the merge.

## For the pull request text
- Carried for part 3 (Lows, not carried, his item B): L1 (12.2's leave list missed :380), L2 (12.3's list missed
  ADR 0004 :502), L3 (the §11 pointers' reading label; :227's safe field).

## Open for him
- Decisions needed: none.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past its stop line stops and says so here.
