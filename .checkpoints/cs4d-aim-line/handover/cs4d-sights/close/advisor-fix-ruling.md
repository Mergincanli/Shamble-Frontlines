**The aim line's close, the one fix pass: the advisor agent's plan review (from main's `advisor.md`), on head 4be2b41ae530473d976a614f4cb28bd730c30751, brief `close/advisor-fix-brief.md`**

**Verdict: APPROVE, with conditions 1 to 14.** Risk tier 1. The pull request stays needs-mustafa: his Brave check, the ADR words, the `content/source/` row. Nothing needs him before the build.

**His word of 7 December.** I read paragraphs A to E from the script-saved copy (`his-words/mustafa-2026-12-07-four-decisions-after-audit.md:40-48`), relayed by you. I cannot see his chat. I apply them as you direct, because here they loosen no check:
- A makes small real defects fixed rather than tracked, and keeps a High's one look by its finder.
- B keeps every security finding listed.
- C: lane 1's status file stands for STATUS once it exists; until then STATUS and REPO_MAP change as little as can be.

On A alone, these fixes get no review: EA-M1, RR-AL-1, RR-AL-2, RR-AL-3, RR-AL-4, and the ADR hunk (EA-M2 with NC-2, NC-3 and NC-4; its words are his at the merge in any case). The pull request text says so and names paragraph A.

**Your reading of `post_used`, checked at its source: it holds in the local build, never in the unsafe direction, with one exception that cannot occur today.**
- `endpoint.rs:292-305`: a command carries the page's newest post, `..self.post` at `:303`, with its number.
- `endpoint.rs:392-400`: when the snapshot names a new `last_processed_command`, `post_used` becomes that command's post number (`:400`).
  - With no new command it stays.
  - With a ring miss (`:396`) or no `own` (`:386`) it also stays, so it is older, never newer.
- `local_match.rs:5-8`: in one step the command is built, the tick is run, the snapshot is taken, and the block is written. `block.rs:183` writes `post_used`; `block.rs:220-234` writes the held aim from the same `OwnSoldier` as the facing. So condition (i) and the facing come from one row.
- `worker-link.ts:466-476` reads the same field for the echo checks. `:496-512`: `#posts` counts the frame's post, and the ray the page turns from (`boot.ts:310-331`) is the ray that post carries.
- The exception: a snapshot without his soldier keeps the endpoint's old row (`endpoint.rs:383-384`) while `post_used` moves on. The room leaves `soldier` out only when his slot is unoccupied (`room/src/lib.rs:428-431`), and today it is occupied from the match's start. If it ever happened, the page would take the facing of the stale row it already draws. Condition 2.

**Rulings**
1. **The mechanism: M2**, with case C as "none equals none".
   - M1 snaps back in case A, which is reachable in his Brave step 7.
   - M3 draws the server's facing while he moves, which is a correction AIM-LINE-4 (a) rules out (`docs/DECISIONS.md:207`).
   - M2 takes the server's facing only from a block whose tick ran the page's last turning post or a later one, so it never jumps back to a stale facing (NC-1's property). Conditions 1 to 4.
2. **"Every target":** the engine seat's (a) goes into the pull request. Part 7 keeps "on every target", and one open line records Safari. Narrowing it to "the targets CI runs" loosens a condition; only he picks that, by name, at the merge (Decisions needed).
3. **ADR 0004 part 10 (NC-4):** take its wording into the same ADR hunk. Once part 7 names four functions, part 10's "copy of the aim query" would describe the same copy a second way in one constraint text. It is an option in the same decision of his, not a separate defect.
4. **Heap runs on the new bytes:**
   - first the red run of the new loop on the old `line.ts`;
   - then 60 runs alone on the machine, zero failures, plus CI once on the head.
   - The method's false-failure bound stands from the 360 only if the frozen files' diff leaves the method untouched (condition 6).
   - A failure stops the pass: it is traced, never re-run (E8).
   - The mark is unchanged, so his Advisor gets a notice, not a hold. If he answers otherwise, his reply rules (E5).
5. **RR-AL-1 and RR-AL-2: now,** as two named shots in `SHOTS`. They are real gaps (stated rules no test holds), each fix is a few lines, and the vector is written again in 3.3 anyway. Each must fail its mutant in Rust and in the copy.
6. **RR-AL-4: set it right** in the REPO_MAP line that changes anyway for RR-AL-3. A description of what a test holds that says more than the test is a small real defect, not style.
7. **The seeded facings: 1,000** (`SEEDED`), one rule for the three blocks. The acceptance is measured (the sweep), not assumed. The text grows about 75 KB, none of it shipped.
8. **Only his, before the build: nothing.** At the merge, with his go:
   - the ADR words (part 7 and part 10, "every target");
   - the `content/source/` row;
   - the near-feet settle, a look default for his veto, with Brave step 7's new line.

**Conditions**
1. **The keep (3.1).**
   - Pass `post` as a whole 32-bit number (`link.posts | 0`), stored in the `Int32Array`, compared around the circle with `| 0`.
   - Make `post` a required argument, and list every caller: `boot.ts:331`, `line-heap.loops.mjs:104`, `line-scene.test.mjs:49` (missing from the brief's list), and each call in `line.test.ts`.
   - `line.ts:10-12` gains the keep's rule and "after a keep".
2. **The new reader `postUsed` (rows.ts).**
   - Its comment states the exception above. One line in the PR's risks: when a slot can empty (respawn, death), (ii) is read again.
   - `rows.test.ts` holds it: a value, the circle, and 0 with no block.
3. **The tests (3.1, 1 to 8).**
   - The record says which are red on 4be2b41a (by my reading 1, 2, 5, 7, 8), and which pass on both and guard against taking too often (3, 4, 6). Each of those three is proven by its bite.
   - The five bites as listed, run in a scratch tree, never committed.
4. **The real-page check (uncommitted)**, on 4be2b41a's build and then on the fix:
   - the engine seat's `holdRay` sequence;
   - walk-then-stop with the cursor at his feet, with the settle angle reported. Case B's turn toward an aim behind the server's centre can be large, not "a small turn".
   - Brave step 7's expected result is written from that number. This blocks the PR text, not the build.
5. **The new heap loop holds an aim.** "no aim yet" already runs the no-aim taking branch every call. The real hot case, resting with the cursor at his feet, runs `ownAimCm`'s true path (three `Math.round`), `postUsed` and `ownFacing`, and no loop runs it.
   - The ray lands at the aim both blocks hold, inside his close aim. Compute that aim once at setup by the copy, as `stopOf` is.
   - Both blocks name the same soldier; their facings alternate by the call's number.
   - The frame check: `turn` is that call's block's facing.
6. **The two frozen files.**
   - Their diff touches only the `update` call's `post`, the new loop and its check, `KINDS` (8 to 9), and the header's words. Not the idle, `run`, `read`, `split`, the band, the counts or the planted loops; the diff is shown.
   - The header says 12 kinds. Because the file changes anyway, its second-case parenthesis takes the counted numbers: 1 of 20 before the text; 6 of 360 on step h's bytes, 952 to 2,704 bytes.
   - Order: written, red run on the old `line.ts`, frozen and hashed, then the fix read.
   - `cast.ts` and `f32.ts` are byte-equal to `step-h/e7-report.md`'s hashes.
   - The 60 runs' report gives E7's items in short.
7. **STATUS's heap sentence, set right in place.** The 360 runs stood on step h's bytes; this pass's 60 runs stand on the new ones, with the four new sha256. No claim may be left that the 360 runs read today's bytes.
8. **EA-H1 (3.3).**
   - Use the stream `Rng::new(SEED, 102)`: it is free; `sights_cases.rs:813` and `:819` take 100 and 101.
   - Show by a script that every old line stays, in order; the diff is additions and the `counts` line only (`sights-cases.txt:3077`).
   - Every count list found by grep, not by memory: `cast.test.mjs:58`, `rules/sights.spec.ts:140` and `boundary/sights.test.mjs:24` (`[18, 1080, 5, 24, 1071]`), every total and the docs.
   - The sweep's acceptance with N recorded. The Rust variants still fail. The new text is read natively, in Wasm in both profiles, in Node, in Chromium here and in Firefox on CI.
   - The engine seat's one look.
9. **The small fixes (3.4).**
   - EA-M1 as planned, with its two planted imports.
   - Part 7 takes the engine seat's whole text (`engine-architect-close.md:223-229`), and part 10 takes NC-4's.
   - Each fix has 15 changed lines or fewer (A), counted and stated.
10. **Docs (3.5), by paragraph C.**
    - Lines of 160 characters or fewer.
    - NC-6 stays listed by its id (security), in the PR text and in one status line, as Shoot's must.
    - RR-AL-5: one line, plus the PR's risks. NC-5: one line.
    - The "Lows, not carried" go in the PR text only. The engine seat's `--no-maglev` Low stays there: no change to the heap test's host in this pass.
11. **The one looks.**
    - netcode-architect on 3.1 (it covers EA-H2); engine-architect on 3.3.
    - A High found in a fix's look goes to Mustafa under Decisions needed. Never a second round.
12. **Your notice to his Advisor (E5):** the new loop, the four new hashes and the 60 runs.
13. **Order and size as in 3.6.**
    - Gate after each part. The count is posted, and you ask before 8,400.
    - The six files are hashed again at the end. Then my look at the final head.
14. **The PR text** carries:
    - which fixes had no review (paragraph A);
    - the ADR decision;
    - the settle's measured angle;
    - the Safari open line;
    - the `post_used` exception's risk line.

**Findings on the plan**
- **Medium:** the file list misses `line-scene.test.mjs` and a `rows.test.ts` entry (conditions 1 and 2).
- **Medium:** the heap test as planned would not run the kept-with-aim taking branch (condition 5).
- **Medium:** case B's settle is asserted, not measured (condition 4).
- **Low:** the exception in `post_used` (condition 2).

**Not checked by me:** the brief's NC-1 model and the facing rates (I took the seats' scripts on their records); the sweep's 38; your counts of changed lines. I ran nothing.

**Decisions needed**
- **ADR-WORDS** (at the merge, not before the build).
  - The question: should ADR 0004's draft take the fix pass's new part 7 text and NC-4's part 10 wording, and does part 7 keep "on every target"?
  - Why it matters: as written, part 7 is broken by the page's own input path, and it does not cover his figure's turn, which his CAST-COPY allows.
  - Options:
    - (a) take both texts, keeping "on every target", with Safari as an open line;
    - (b) the same, with "on every target CI runs" (this loosens the condition);
    - (c) leave the ADR as it is.
  - Recommendation: (a).

**For Mustafa:** nothing now. His Brave check and ADR-WORDS come with the pull request.
