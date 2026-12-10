# Card: rules-claims (the 7 December step, part 1 of 3: the claims' clocks; then the split, then LOOP_V2 in place)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 771 lines, sha256 7770d3a7…351320).
Branch `claude/rules-claims` (stands in for `cs/rules-claims`), from main 4265005a (his message of 9 December), with
main 3169568d taken in by the merge 21ee4552 and main 3da1ecac by the merge e9abf3e2. Draft pull request #120, opened
by his Advisor, so CI follows each push. Worktree `.gate/rules-match`. Plan: `.gate/notes/rules-match/plan-7dec.md`
§§1-9 (delta 1, the rules), §10 (delta 2), §12 (delta 3, LOOP_V2 in place, on 4265005a), §13 (delta 3's look:
APPROVE, nine conditions), §14 (part 1's fix-pass delta), §15 (its look: APPROVE, conditions 1-9).

## Where things stand (10 Dec, about 07:15 UTC)
- Last pushed: 671cd923 (T1 and T2, with this card). This commit: the rest of the one fix pass, by §15's conditions.
- G2, the same-step case, (b): in `leave_squad` a leader whose `led_since` is this tick earns no claim, so a leader
  and his heirs who leave in one step leave the leader's claim, whatever their ids. Rows: the leader's id lower, the
  heir's lower, a third member present, three leavers. The guard removed fails the first row (condition 4).
- G1: every place that ties his three codes to a default names it (CLAIM-GATE, the same-step case, reading B), swept
  by a grep of the three codes (condition 3). G3: one CLAIM-GATE definition, in the header, STATUS :18, the test doc.
- Condition 7: `claim_life` or `reconnect_window` at or below one tick refused (ZeroClaimLife and ZeroReconnect keep
  their names); rows at one tick refused, at one tick and one unit passing; each check back to zero-only fails its row.
- Condition 5: a CLAIM-ONE mutant keeping the older claim fails `reached()` in both runs (with T1's old count it
  passed). Condition 6: the runs' claim counters printed before and after (b), byte for byte the same; prints removed.
- Lines per finding (condition 8, numstat, shared lines once, tests not counted): T1 7, T2 10, G3 11, condition 7's
  checks 10, each within 15; G1 49 and G2 55 (a High, and a Medium in the Rust core: no cap). 210 in `crates/` in all.
- Checks: fmt; clippy -D warnings on the workspace; the workspace and release tests (299 in sim's library, 165 rules
  tests, 71 match tests); both vector checks; both wasm32 builds; cargo doc (one warning, aim.rs :174, on main too);
  the gate PASS (base 3da1ecac, smoke left to CI); the quote check (90 quotes, only the 4 older non-quotes missing).
- Size against main 3da1ecac: 817 changed lines in `crates/`, 5 in STATUS (822; post line 765, stop line 900).

## What is next (in order)
1. CI green on this commit; the size on the board with this head.
2. The game designer's one look at G1's places only; the advisor agent's look at the final head.
3. The READY commit with this card out of the tree; the READY line with the full head; the pull request text.
4. Then part 2a (the sharing and the coin), 2b (open slots, SideFull, PICK-WAIT), then part 3 (the records and
   LOOP_V2, alone and last; the game designer's LOOP_V2 lines for it: :183 with his three answers whole under it,
   :201's "HEIR-CLAIM, a question for him" out, :188 with SQUAD-PLACE (a) under it).

## For the pull request text
- Not in plan §3: `MatchRules::squad` now takes the tuning (as `split_view` does), to hide a claim that lapses by the
  next step's start. No doc or plan names its signature.
- For his veto, the defaults named: CLAIM-GATE (the alternative: the gate on AFK losses only); the same-step case (a
  reading of "A leader who disconnects"; the alternatives: the heir's claim earned, as first built, or every leaver of
  a step away before the role passes); CLAIM-LEAVE (the alternative: he loses it); CLAIM-ONE (the alternatives: a
  claim per player, and the game designer's new option, a claim per player where the first ask taken ends the
  others); LEAVE-CLAIM's reading B (A and C named). Part 3's: NARROWED-STAYS, LAST-SENTENCE (a), the (2c) readings.
- The 35-minute run's held squad: scripted after 21:00, so no pinned number moved. STATUS's 8b-2 row: merged as #108.
- Lows, not carried (his item B): L1 (12.2's leave list missed :380), L2 (12.3's list missed ADR 0004 :502), L3 (the
  §11 pointers' reading label; :227's safe field). The review pass's: `SquadView::claim`'s doc :885-:886, the doc
  warning at aim.rs :174 (not this diff); STATUS :18's missing alternatives, "relayed" on the 7 December answers, the
  header on a leave ending an idle claim; `squads_hold`'s doc :4507, its one-way view check, no unit test of an away
  holder whose running 60 s lapses while away; ZeroClaimLife and ZeroReconnect keep their names (a rename passes 15).

## Open for him
- Decisions needed: none.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past its stop line stops and says so here.
