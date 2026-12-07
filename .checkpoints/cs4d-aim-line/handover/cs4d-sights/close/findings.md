# The one review pass: findings and what becomes of each (outside git)

Head reviewed: 4be2b41ae530473d976a614f4cb28bd730c30751. Diff: ddf117cf..4be2b41a. Started 13:09 UTC, 2026-12-07.
The rule (CLAUDE.md, the loop, point 5): one fix pass, for Critical and High; in the Rust core and the netcode a
Medium that is a real defect rides along; elsewhere a Medium is one line in STATUS; a Low or a wording finding
causes no push and no new review. The close has a docs commit of its own in any case (the merged head's seconds,
the take-in, the card out), so a wrong number or a missing clause in STATUS or REPO_MAP is set right there.

**His word of 7 December 2026 changes that rule from now on, in this close too** (it reached the chat at 13:41 UTC,
while the pass ran; saved by script: `../his-words/mustafa-2026-12-07-four-decisions-after-audit.md`, paragraph A at
line 40, B at line 42, C at line 44). In my words, his are in the file: a real defect whose fix is at most 15
changed lines is fixed in the one fix pass whatever its severity, its proving test not counted, with no new review
(a High's fix still gets its finder's one look); a Low that is no real defect gets no id and no status line, only
the pull request text's "Lows, not carried"; a security finding stays listed at every severity; STATUS and
REPO_MAP change as little as can be until main's rewrite. So the "becomes" columns below are read again under it:
the section "Under his word of 7 December" at the end is what counts, and the advisor agent rules on it.

## rust-reviewer: APPROVE (13:21 UTC). `rust-reviewer-close.md`. No Critical, High or Medium; five Lows.
| id | what | becomes |
|---|---|---|
| RR-AL-1 | `shot.rs:136`: "a reach not above 0 is 0" is held for -0.0 by nothing (the test's `assert_eq!` sees -0.0 as 0.0; no -0.0 reach in the cases). Mutation `reach_m >= 0.0` passes 16 + 6 tests. | Low: no code change. One clause in STATUS's row beside the six unseen `f32` steps: closed by slopes (a `reach-minus-zero` shot or `to_bits` in that loop). |
| RR-AL-2 | `shot.rs:210-211`: the strict "a side the start lies beyond" is held by nothing at its boundary (start exactly in a face's plane). Mutation to `<=` / `>=` passes. Presentation only (the red, not the hit). | Low: the same clause; closed by slopes (one named shot with the start in a face's plane). |
| RR-AL-3 | `docs/REPO_MAP.md:109` says 391,754 bytes; the file is 391,858 since step h's `odd-angle` line. | Docs commit: the number. Check it at its source first (`git cat-file -s`). |
| RR-AL-4 | `docs/REPO_MAP.md:101`: "pinned by name" overstated: the tests assert the counts per tag (5 and 1). | Docs commit: the wording. |
| RR-AL-5 | `docs/STATUS.md:21`: the row leaves out the stopping rule's known misses (plan-delta-aim.md:246-249; aimed from almost a ramp's own plane the shot can meet that ramp before the aimed point with no red: about 0.3 % of sampled shots, the largest about 6 m; `shot.rs:823-825` tests it as the rule's stated limit). He could meet it in his Brave check. | Docs commit: one clause in the row, and one line in the pull request's "Risks and not verified". |

Sound by its read (worth carrying into the pull request's text): Wasm size, release, unstripped, before wasm-bindgen
and wasm-opt: base 372,473 B (gzip -9: 139,256), head 370,978 B (138,862); imports 6 and exports 92 on both; clippy
and fmt clean on sim, content, devtools; 178 sim unit tests; each wrong variant of the model fails on its named
lines; no manifest change; `loop_rules/` untouched.

## netcode-architect: REVISE (13:33 UTC). `netcode-architect-close.md`. One High, one Medium, four Lows.
| id | what | becomes (under his word of 7 December) |
|---|---|---|
| NC-1 | High. `cast/line.ts:131-148`: with the cursor inside the close aim the page keeps its own last turned facing (latched at its last turning frame, at display rate, from the drawn place) and the server its own (latched at its last turning tick); after a sweep between two of the server's samples the two stay apart while he stands (model: 1.8, 2.2, 9.0 and 45 degrees). Against `docs/DECISIONS.md:207` (AIM-LINE-4 (a), "standing still, the aim line agrees with the shot"), `crates/sim/src/shot.rs:1-3`, and his Brave step 7. I checked the code chain myself and take it. | Fixed in the pass, tests red first; netcode-architect's one look at the fix. The mechanism and the heap files' story: the advisor agent's ruling first (`advisor-fix-brief.md`). |
| NC-2 | Medium, a real defect, in the netcode's field. `docs/adr/0004-simulation-core.md:286-287`: "No value of the simulation's state, a command or the wire is computed in TypeScript." is false of the page's own inputs (the move, `input/move.ts:45-55`; the cursor's ray, `boot.ts:314`; the buttons and press counts). | Fixed in the pass: one sentence (the seat's wording, or engine-architect's if it differs: the advisor agent picks). An ADR sentence: his to approve at the merge, listed. |
| NC-3 | Low, a real defect (a condition stated as met that is not). ADR 0004 part 7, `:288-289`: "on every target", but Safari has no run of the sights' cases. | Fixed in the pass: the targets CI runs are named. A few words. |
| NC-4 | Low. ADR 0004 part 10, `:371-373`: the copy is called "of the aim query" and "not a second query set"; it copies the cast, the aim, the facing rule and the shot's path: a second implementation the vector holds equal, never an authority. | A statement that says less than is true, in a text that becomes a constraint: fixed in the pass with NC-2 and NC-3 (the same hunk of the same file), unless engine-architect or the advisor agent calls it wording only: then "Lows, not carried". |
| NC-5 | Low. STATUS's row does not say the moving gap (up to 0.35 m in the local build, about the round trip times the speed more online; the lag stop's). DECISIONS:207 and `line.ts:11-12` do say it. | One clause in STATUS's row, in the same sentence that tells NC-1's fix; later one line in lane 1's status file. |
| NC-6 | Low, for Shoot's plan, anti-cheat (so it stays listed by its id). `aim::on_floor` tells a floor aim from a shape aim by its height alone (`aim.rs:146-157`) and the room checks only that the aim lies in the map (`room/src/lib.rs:340-344`): once Shoot fires along `shot_path`, a made-up command can name any point as a shape aim. No rule reads it today. | No change here. Listed by id in the pull request's text and in the card's notes for Shoot: Shoot's server step checks that a shape aim lies on a shape as the start sees it, or on a body. |
| (no id) | The same root, smaller: `#aim` is page-held too; a frame whose ray gives no aim keeps the page's last, the server keeps the last command's. Negligible today (every ray from the top-down camera comes down on the floor). | A note for the lag stop, in the pull request's "Risks and not verified". The fix's own rule (the page takes the server's facing only while both hold the same aim) leaves this case as it is. |

Sound by its read (for the pull request's text): the recordings were re-frozen in c2 alone (`walk` differs in exactly
32 of its first 2,552 steps, in 7 runs from step 378, and gains 196 steps to 2,748; `first-loop` and `lane-walk` keep
every per-tick hash); no old hash or step count left in code, tests or data; no silent change of the kept state, the
state hash's fields, the command, the protocol, the block layout or a format version beyond the movement table 3 to
4; the page's turn reaches the figure only; `holdRay` is sound; the two development readers are `null` in production.
Two musts it names for later: the lag stop re-bases the page-held facing on the predicted one; Shoot asks
`shot_path` from the same place rule 2i used.

## Under his word of 7 December: rust-reviewer's five, read again (my proposal; the advisor agent rules)
| id | real defect? | becomes |
|---|---|---|
| RR-AL-1 | Yes, small: a stated rule of the Rust core ("a reach not above 0 is 0", for -0.0) no test holds; the mutant passes. The code is right. | If one Rust unit test in `shot.rs` holds it (the result's bits for a reach of -0.0; the mutant then fails): added in the pass, the fix being the test. If it needs a new case in the committed vector (its size, the copy's counts and three docs numbers move): not in this pass; one line in lane 1's status, closed by slopes, which opens the cases again. |
| RR-AL-2 | Yes, small, the same kind: the strict side at its boundary (the start exactly in a face's plane). Presentation only (the red, not the hit). | The same rule as RR-AL-1. |
| RR-AL-3 | Yes: a wrong number in REPO_MAP (391,754; the file is 391,858 bytes). | Fixed in the docs commit, one number, checked at its source first. |
| RR-AL-4 | A claim that says more than the tests do ("pinned by name"; they assert counts per tag). | Fixed in the same line's commit (a few words), or dropped to "Lows, not carried" if the agent calls it wording: REPO_MAP is rewritten on main within days. |
| RR-AL-5 | Yes: a known miss of the stopping rule that he can meet in his Brave check, missing from the fullest account. | One clause in STATUS's row and one line in the pull request's "Risks and not verified"; later one line in lane 1's status file. |

## engine-architect: REVISE (13:58 UTC). `engine-architect-close.md`. Two Highs, two Mediums, no Low carried.
| id | what | becomes (under his word of 7 December) |
|---|---|---|
| EA-H1 | High: evidence that does not hold. The committed text does not hold the copy's facing at an ordinary centre: 22 of the 24 facing cases have the centre (0, 0) or NaN, so four narrowings of `turn` (`cast.ts:303` outer, `:304` outer, `:304` `az / 100`, `:305` `dx * dx`) can each be taken out unseen while 4.11, 8.14, 32.32 and 8.46 % of 200,000 ordinary facings differ. STATUS's "six" unseen steps were a sample of 19 changes tried; a sweep of all 78 leaves 38 unseen by the text. I re-ran `facing-rate2.mjs`: the same counts. The code is right by its read. | Fixed in the pass: a seeded block of facings at odd centres made by the writer, the vector written again, each of the four fails the text when taken out alone (the seat's sweep re-run), one clause in STATUS's sentence with the new N. The engine seat's one look. |
| EA-H2 | High, the same defect as NC-1 (the seat withdrew its first fix, re-reading on every keep, for NC-1's). Its `holdRay` example run on the real page at 4be2b41a's development build: `latch-before-4be2b41a.log`, 3 of 3 rounds apart by 85.62 degrees, for as long as the cursor rests. | NC-1's fix; the netcode seat's one look covers it. `line.ts:11-12` says "after a keep". |
| EA-M1 | Medium, a real defect: the exception's condition ("nothing it gives enters a command, the state or the wire") is held by no test: any page file may import `aimPoint` or `facingToward`. True of the code today (only `app/boot.ts:11-12` imports the folder). | Fixed in the pass (at most 15 lines in `fence.test.mjs`'s `reaches`): only `app/boot.ts` may import from `cast/`, and only `line.ts` and `world.ts`; planted imports from `app/worker-link.ts` and `input/` refused. No new review. |
| EA-M2 | Medium, a real defect: ADR 0004 part 7's first sentence is false of the page's own inputs (= NC-2), and the exception leaves out the page's turn of his own figure, which CAST-COPY allows (`docs/DECISIONS.md:205`). 11 changed lines by its count. | Fixed in the pass with NC-2, NC-3, NC-4: the seat's whole part 7 text (`engine-architect-close.md:223-229`), "on every target" kept, Safari as one open clause; his at the merge (ADR-WORDS, its pick (a)). |

Its "For Mustafa": Brave step 7 gains one line (aim, sweep the cursor quickly from one side of his soldier onto his
feet and leave it there; his figure and the line may settle by a small turn a moment later; after that they do not
move again while the cursor stays). Its "Lows, not carried" (`engine-architect-close.md:375-411`) go into the pull
request's text and nowhere else: the production scan and the dev readers' names; the heap test's "inlining off" rests
on Node 22's Maglev default; loose sentences in five places; the no-allocation rule on the picture's path held by
nothing; "no DOM" holds for imports only; two consequences of the copy for ADR 0004's open questions; `AimLine`'s
three positional numbers; nothing runs the cases through the minified bundle; the rule spec's `COPY` lists repeat the
fence; part 10's "the aim query" (NC-4: taken up or not by the advisor agent's ruling).
