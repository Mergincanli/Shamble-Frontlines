# Card: rules-split (the 7 December step, part 2a of 3: the sharing, the coin, the game's placement)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 771 lines, sha256 7770d3a7…351320).
Branch `claude/rules-split` (stands in for `cs/rules-split`), from part 1's READY head 0de1d9a7 on
`claude/rules-claims` (draft #120, not merged), stacked as part 1's READY line said: 2a edits the same header and
tests. Until #120 merges, a pull request of this branch against main shows part 1 too. Worktree `.gate/rules-match`.
Plan: `.gate/notes/rules-match/plan-7dec.md` §§1-9 (delta 1, the rules: §2b the sharing and the coin, §2c the picks),
§12 (delta 3, LOOP_V2 in place), §13 (its look: APPROVE, nine conditions), §16 (2a's own state, between 2a and 2b),
§17 (its look: APPROVE, twelve conditions).

## Where things stand (10 Dec)
- First commit 37ad002c (this card), pushed; the first-push line went to his Advisor for the draft.
- §16 (2a's own state) approved: §17, the advisor agent's APPROVE with twelve conditions. A pick in 2a: option (a),
  8b-1f's redirect kept, its "full" read through the reach check, until 2b's SideFull (the interim: never a default;
  his LEADER-PICKS (a) with his addition is decided, not built yet).
- This commit: the coin's plumbing, rng.rs alone (`SPLIT_COIN_STREAM` = 1, `ChaCha8::coin`, its vectors TC1 false,
  TC2 true, TC3 on stream 1 true); `SplitCoin` and the setup field land with the rules (an unread field fails clippy).
- Size is measured against 0de1d9a7 (stop line 950; the count posted at 85 percent, 808).

## What is next (in order, each commit green and pushed)
1. The setup field and literals checked alone by a local run of the 165 rules tests; then the rules commit: the
   target in players (equal shares by subset sums), the tie (fewer players, fewer buildings, the coin), the game's
   placement to a side that keeps the target reachable (total in release), the interim pick, the pop-up in players;
   the grep sweep of §17 condition 5; the tests of §16 item 4 and §17 conditions 3, 6 and 8; the runs' recount by the
   runs (a temporary print before the commit, gone in it), a redirect sent on purpose if the seeds give none.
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
