# Card: rules-split (the 7 December step, part 2a: the sharing, the coin, the game's placement), its last copy
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only).
Branch `claude/rules-split` (stands in for `cs/rules-split`), from part 1's 0de1d9a7, with main 97cd2681 (#120
squashed) taken in by the merge fc469bc1. Draft pull request #124. Worktree `.gate/rules-match`.
Plan: `.gate/notes/rules-match/plan-7dec.md` §§16-21 (2a), §22 (#120's last look).

## Where things stand (11 Dec, 14:55 UTC)
- fc469bc1 takes main 97cd2681 in: the crates resolved to this branch's side (byte-identical to 3a36bb37), STATUS
  main's whole; 0c8edf96 adds 2a's status lines (the checked draft, byte for byte). The gate PASS (--no-smoke).
- Size against main 97cd2681: 1,126 changed lines (1,100 in crates, 26 in docs/status/rules.md) of the 1,150 line.
- This commit holds only this card, its last copy ([skip ci]); the next commit takes it out and runs CI.

## What is next (in order)
1. CI green on the card-out head; the advisor agent's look at it; the READY line with its full head and this text.
2. Then wait for Mustafa's word on part 2b and part 3.

## For the pull request: its title and text, final, for his Advisor to paste
Title: rules-split (part 2a): a knocked-out team's players shared closest to half, a seeded coin for a level tie, the game's placing kept on that sharing (tests only, not wired)

# rules-split, part 2a of the 7 December step (the split's sharing and its coin): READY (2026-12-11, `claude/rules-split`, head: the commit that takes the card out, its full id in the READY line; base main 97cd2681, taken in by the merge fc469bc1; the card is out of the tree)
- **What changed and why:** nothing a player sees, hears or feels: plain rules with tests, not wired into the game. When a team is knocked out, its players are shared between the two other teams so each share is closest to half, counted in players (his SPLIT-ORDER (b) of 7 December, relayed, read by a default below); a level tie goes to the side a coin drawn from the match seed names (his SPLIT-TIE (b)); squads the leaders do not pick are placed by the game so that sharing stays reachable (his SPLIT-PICK-GAP: his two sentences are the rule). Added: the coin's stream in `rng.rs` and `SplitCoin`, the target in players, the reach check and the game's placement in `match_rules.rs`; `income.rs` and a test doc now name INCOME-TAIL (b) as his answer.
- **Not built yet (part 2b):** his LEADER-PICKS addition ("only from the open slots") and PICK-WAIT (b). Until then a leader's pick for a side that cannot take his squad with the sharing still reachable lands on the other side: the interim, neither his rule nor a default.
- **Status:** `docs/status/rules.md` gains part 2a's State item, five defaults for his veto (marked #124) and the coin's wiring line; five older items now give his 7 December answers. Main 97cd2681 (#120 squashed) came in by one merge, fc469bc1: the crates resolved to this branch's side (byte-identical to 3a36bb37), STATUS main's whole.
- **Plan and approval:** the advisor agent approved part 2a's state (twelve conditions), the fix pass (ten) and the rule-scan fix (six), all met. Its look at the final head: in the READY line.
- **Evidence:** on dd1ce93a, whose crates and Cargo files equal the head's byte for byte: fmt --check and clippy -D warnings clean; the workspace tests with --no-fail-fast, 609 passed, 0 failed (54 test binaries and doc-test runs); the release tests, 524 passed; both wasm32 builds; the rule scan 9 of 9; the gate PASS. On f43fbfe7: the quote check (110 quotes, the new ones found in his words or LOOP_V2) and both vector checks. On the merge head: the gate PASS (--no-smoke). CI on the head: in the READY line. Size against main 97cd2681: 1,126 changed lines (1,100 in `crates/`, 26 in `docs/status/rules.md`), under the stop line of 1,150.
- **Review:** rust-reviewer and netcode-architect CLEAN, game-designer FIX (G1 to G4); no Critical, no security finding. Fixed under his SMALL-FIX: G1 (High), a mod.rs comment credited his three claim answers with the gate on a leaver, a default (also in #120, fixed there by c99710d3); G2 (High), dropping 2c's sides one squad apart is named as a reading with its alternative; G3 and G4 (Low), a test comment's sum and the LEADER-PICKS status line. The game designer's one look on G1 and G2: FIXED.
- **Found after the review:** sim's rule scan failed on two `.min`/`.max` calls in the property test (Medium, the advisor agent's label), since a checkpoint commit; dd1ce93a writes them in the path form, same values, no new review.
- **For his veto, the sharing:** "closest in players" read as each share closest to half of the knocked-out team; the alternative: the two sides' final totals closest (sides of 12 and 4 take 8 and 8, or 4 and 12).
- **For his veto, squad counts:** the sharing counts players, a player with no squad as a squad of one, so the sides' squad counts may differ by more than one (a squad of 3 and three solo players go 3 and 3); the alternative: 2c's one-squad bound kept (4 and 2).
- **For his veto, the coin and ties:** his "odd squad" is the bigger share, the coin's false giving it to the lower team id (or the other way round); one sharing, fixed when the window opens, so in a tie a squad may fit one side only (or every closest sharing open, the first pick deciding); other ties to the lower id (or the coin).
- **Wiring notes (netcode reviewer):** the coin only in the authority's hash and snapshots, never in one a client gets or compares (a status line); an accessor for it; no client prediction of a redirect; the determinism suite to cover the match rules; the server's seed from a secure random source; the pick window fixed for the match.
- **Lows, not carried (his item B):** from the Rust reviewer: reach-first in `side_for` is pinned by the property test only (a row for part 2b: squads of 4, 4, 3, 3 and 2 on level sides go 8 and 8); `keeps` rebuilds `rest` for each side; `reach`'s precondition lives in its callers and a const assert; `side_for`'s doc on its debug_assert; the property test's doc numbers asserted only as above 0. From the game designer: mod.rs's split bullet does not name PICK-WAIT (b); "players" as records has no alternative named; `split_view`'s doc says "places" without "in players"; the name `two_places`; two interim rows named only in their test's doc; from its one look, the drop's source named differently in code and status, and "a reading" where 2b's words are meant.
- **Slips:** mine: two checkpoint commits carried code under [skip ci] (468ba642, 61cb8fcc); one command wrote two logs; I said CI ran on #124 when none had; only sim's library tests ran until f43fbfe7, so the two scan lines stood in the reviewed head 70110de4, and the first full workspace run stopped at that failure. The reviewers': the game designer ran git with `&& echo` and two `cd ... &&` cargo calls and wrote two extra scratch files; the netcode reviewer wrote one; the Rust reviewer's notes record only a rerun of the property test, and its float check read the non-test diff.
- **Risks and not verified:** not wired, so nothing a player meets yet; until the main-in no CI ran on any part 2a commit, and CI on the final head is the first; the types rewrite, npm, tsc and the page builds ran only in CI.
## Decisions needed
None: the defaults above are for his veto.
## For Mustafa
1. Nothing to check in Brave: nothing is wired. The merge follows his Advisor's merge check (the advisor agent's tier in the READY line).

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past its stop line stops and says so here.
