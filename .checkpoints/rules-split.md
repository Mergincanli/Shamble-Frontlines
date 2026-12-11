# Card: rules-split (the 7 December step, part 2a of 3: the sharing, the coin, the game's placement)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 771 lines, sha256 7770d3a7…351320).
Branch `claude/rules-split` (stands in for `cs/rules-split`), from part 1's READY head 0de1d9a7 on
`claude/rules-claims` (#120), stacked as part 1's READY line said: 2a edits the same header and tests. Until #120
merges, the draft #124's diff against main shows part 1 too. Worktree `.gate/rules-match`.
Plan: `.gate/notes/rules-match/plan-7dec.md` §§1-9 (the rules), §12 (LOOP_V2 in place), §13 and §17 (its looks),
§16 (2a's state), §18 to §21 (the fix pass: its delta, its look, the rules-scan finding, its look).

## Where things stand (11 Dec, 02:25 UTC)
- Pushed: 37ad002c, fbf29ba4, 468ba642, 61cb8fcc, 1de3866a, 39af8cbb, 70110de4 (the reviewed head), f43fbfe7 (the
  fix pass and the card), dd1ce93a (the rules-scan fix); this commit holds only this card.
- The review pass on 70110de4: rust-reviewer and netcode-architect CLEAN, game-designer FIX G1 to G4, no Critical, no
  security finding. Fixed by his SMALL-FIX: G1 (High) mod.rs :66-:70, the leaver's gate named CLAIM-GATE's default;
  G2 (High) match_rules.rs :208-:211, the squad counts a reading with its alternative; G3 tests_match.rs :3446. The
  game designer's one look on f43fbfe7: G1 and G2 FIXED. G4 and the status lines wait for the main-in.
- The heavier checks on f43fbfe7 found sim's rules scan red on two `.min`/`.max` calls in the property test
  (tests_match.rs :4640, :4650, since 61cb8fcc): Medium, the advisor agent's label. dd1ce93a writes them in the path
  form (`u16::min`), same values and draws; approved in this pass (§21), no new review.
- Checks on f43fbfe7: fmt --check; clippy; sim's library tests 304 of 304; the quote check (110, the new quotes found);
  the gate PASS; both vector checks; the workspace tests up to the stop (577 passed, the rules scan failed).
- Checks on dd1ce93a, each its own log: the rules scan 9 of 9; fmt --check; `cargo clippy --workspace --all-targets
  --locked -- -D warnings`; the workspace tests with --no-fail-fast (54 binaries and doc-test runs, 609 passed, 0
  failed); the release tests with --no-fail-fast (48, 524 passed, 0 failed); both wasm32 builds; the gate PASS. No 2a
  commit has CI (#124 conflicts with main); the types rewrite, npm, tsc and the pages wait for CI at the main-in.
- Size against 0de1d9a7: 1,109 changed lines in crates, the card not counted; with the 26 status lines, 1,135 of the
  1,150 stop line; 1,126 against main once #120 carries G1.
- Condition 10: no tie in the runs reaches the coin (`reached()`'s doc, tests_match.rs :5844-:5845); ties: :3383, :3408.
- #120: the advisor agent withdrew its APPROVE of 397aa663 (G1 High; that look had it as a Low) and approved the new
  head c99710d3 (G1's 9 lines, byte-identical; tier 1, needs-mustafa; plan §22); CI green there; READY line sent.

## What is next (in order)
1. #120: his Advisor marks it ready, one toolchain re-run on c99710d3 green, then his go "merge #120" for c99710d3.
2. Once #120 is on main: one main-in, resolved to this branch's side where 2a changed part 1's lines; 2a's lines in
   `docs/status/rules.md` (its State item; PICK-WAIT, SPLIT-PICK-GAP, PICK-IDLE, INCOME-TAIL, LEADER-PICKS untagged;
   2c's sides "dropped by a reading"; LEADER-PICKS as built, his addition for 2b; the squad-count default; the coin's
   wiring line); CI green on that exact head; the advisor agent's look; READY with this card out of the tree.
3. Then 2b (open slots, SideFull, the per-squad pop-up, PICK-WAIT, a row for reach-first: squads of 4, 4, 3, 3 and 2
   on level sides go 8 and 8), then part 3 (the records and LOOP_V2, alone and last; 2c's drop as a reading).

## For the pull request text
- The fix pass: G1 to G4 (G1 and G2 High; G1 High in both PR texts, the #120 look had it as a Low) and the rules-scan
  finding (Medium, dd1ce93a). Lows, not carried (his item B): L1 (12.2's leave list missed :380), L2 (12.3's list
  missed ADR 0004 :502), L3 (the §11 pointers' reading label; :227's safe field); the review pass's ten (plan §18
  item 5); the game designer's two from its look (§19). The netcode reviewer's notes for the wiring (§19).
- Slips: mine (468ba642 and 61cb8fcc carried code under [skip ci]; one command wrote two logs; I said CI ran on #124;
  sim's library tests alone until f43fbfe7, so the scan's two lines stood in the reviewed head; the first workspace
  run stopped at the failure); the game designer's (a git call with `&& echo`, two `cd ... &&` cargo calls, two extra
  scratch files); the netcode reviewer's (one extra scratch file); the Rust reviewer's (its notes record only a rerun
  of the property test; its float check read the non-test diff).

## Open for him
- Decisions needed: the squad-count default (new: in players, so squad counts may differ by more than 2c's one; or
  2c's bound kept) and the SPLIT-ORDER reading (listed before), both for his veto, both recommended as built.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past its stop line stops and says so here.
