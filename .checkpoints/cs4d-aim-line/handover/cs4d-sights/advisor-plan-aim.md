# Advisor agent: plan review of the aim line's delta (4d's second pull request), 2026-12-04 14:14 Amsterdam

**Verdict: REVISE, text only, and one ESCALATE.** Apply conditions 1 to 14 (at the end) to `plan-delta-aim.md` as
written. Once they are applied as written, the delta stands approved, with one exception. F1 is a High, so its fix
gets my one look, on that fix only (the review budget): send me the rewritten section 1 bullet, or I look at it at
point 5's re-check, whichever comes first. The other conditions need no second look before point 5's re-check at the
aim line's start, which comes back to me before any code anyway. One decision is Mustafa's: AIM-CLOSE-WHERE (ruling
2). Nothing of this delta is built now (his 4 December, item 4: "Until then, no code."). Steps a and b come only after
the level tool's two pull requests have merged (L1-ORDER) and point 5's re-check is done.
Reviewed: `plan-delta-aim.md`, sha256 1f16772c...c21d, against main 015b899a. Risk tier of the pull request it plans:
1, needs-mustafa (a player sees it; ADR 0004 and ADR 0001 change; DECISIONS entries; with (b) a row under
`content/source/`).

## A. Findings (CLAUDE.md's scale)
- **High, F1:** section 1 drops half of his rating rule.
  - His 1 December message, item 6: "Its second rating means: Opus 5.5 at effort max builds, with the advisor tool on
    Fable 5.2" (the hand-over's `his-words/mustafa-2026-12-01-builder-v7-start.md:18`). His later message the same day
    says it again: "Opus 5.5 at max with the advisor tool on Fable 5.2" (`mustafa-2026-12-01-head-branch-ci-models.md:12`).
  - The delta stops at "effort max", and it cites "MODEL-FLAG of 2 December" for the definitions. MODEL-FLAG's text
    is not among the saved words; it is only named, at `mustafa-2026-12-03-state-and-l1-order.md:7`. I grepped both
    `his-words` folders for "advisor tool", "effort max", "Opus" and "Fable": no saved message changes the
    definition.
  - As it stands, a rule of his is restated looser than his words. Condition 1.
- **Medium, F2:** section 2, item 1, says #87 built `Rules::gun_height`. It did not.
  - A grep for `gun_height` in `crates/` finds, in the simulation, only the load-time refusal
    (`crates/sim/src/rules.rs:222-224`) and tests. `Rules` holds no gun height (`rules.rs:31-70`).
  - `rules.rs:219-221` says "The gun's height has no rule of the simulation yet".
  - My sights ruling A4 kept it waiting for its reader, `shot_start` (`advisor-plan-sights.md:7`).
  - As written, the symbol list is one symbol short. Condition 2.
- **Medium, F3:** point 2 says "engine-architect's delta 1, item 3, set the keep to join the copy's pull request".
  - `plan-4d.md:215` does read that way today.
  - It was written when 4d had two pull requests: "the second" was slopes, and the keep was moved out of the copy's
    pull request on purpose (`engine-architect-read-4d.md:7-8`, `:331`; `rust-reviewer-read-4d.md:135-136`: "PR
    'slopes' adds the dead zone there and writes the vector again").
  - Since SIGHTS-CUT the plan holds both readings (`plan-4d.md:215` against `:76`). The table governs: SIGHTS-CUT (a)
    was put to him as "4d in three pull requests (section 3's table)" (`plan-4d.md:395`).
  - My approvals of revisions 10 and 11 missed this inconsistency. Condition 3.
- **Medium, F4:** point 2 says the line "keeps still near his body as his sandbox's does". Inside the dead zone his
  sandbox keeps the facing and the shot's yaw, but it still tips the shot down to the near point
  (`rust-reviewer-read-4d.md:125-127`, `:338-339`). Ours leaves level along the kept facing. This text goes to him.
  Condition 3.
- **Medium, F5:** with (b), step c takes the movement table to version 4, but the recordings are frozen only at step
  i.
  - The typed read takes one version (`crates/content/src/movement.rs:20`, `:229`).
  - Every recording is made from its frozen bundle through `content::load` (`crates/devtools/src/replay.rs:47-62`;
    `crates/devtools/src/bin/make_recordings.rs:1-6`).
  - So c is red on its own: my sights ruling D again (`advisor-plan-sights.md:26`). Condition 4.
- **Medium, F6:** point 7's "or the commit names each hash that moved and why" loosens two bars: the one I set for
  the sights ("else stop and report", `advisor-plan-sights.md:10`), and the hand-over's "if they move, stop and read
  why" (`for-builder-v7.md:165-166`). Condition 5.
- **Medium, F7:** the upright mark is neither in nor out.
  - Option (a), as it was put to him and as he chose it, ends: "The upright mark of his sandbox's line shows where
    the aimed spot lies below it." (`plan-4d.md:173`).
  - Leaving the mark out without saying so would quietly change what he chose.
  - His Brave list also lacks rust-reviewer's third consequence of (a): the level line runs 1.36 m above the floor
    spot, so on screen it sits above the cursor (`rust-reviewer-read-4d.md:177-178`, `:350-351`).
  - Condition 6.
- **Medium, F8:** the ratings split step 3.
  - His 1 December item 6 ("MODELS, by Builder V6's rating in section f of `for-builder-v7.md`, step by step")
    adopted V6's rating. V6 rated step 3 First as a whole ("Two implementations of one cast ... An ADR sentence
    changes.", `for-builder-v7.md:323`) and step 4 First (`:324`).
  - His 4 December item 4 asks for a new rating of each step, so a new split is allowed.
  - The delta must still show him what moved from first to second, and why. Condition 7.
- **Medium, F9 (past, reported by the builder itself):** the sights' zip README told him "the close aim (4d's next
  pull request)" (scratchpad `zip-readme-8003e39.txt:5-6`). The plan puts aim close in slopes. This is settled by
  telling him in the AIM-CLOSE-WHERE question, whichever way he answers.
- **Low, F10:** the 2.35 ratio divides the sights' 4,091 counted lines by the plan's 1,740. The aim line's 1,958 is a
  recount, and the sights' recount was 1,852 (`plan-delta-sights.md:27`). On that base the ratio is 2.21, and the aim
  line projects to about 4,330 lines. No decision changes.
- **Low, F11:** `PictureContent`'s gun height (`plan-4d.md:217`) is not on main (`packages/client/src/picture.ts:13-17`),
  and nothing would read it. The sights camera builds no plane (`camera/sights.ts:44-46`), and the copy reads the
  movement from `ReadContent`. Condition 2.
- **Low, F12:** Brave item 5 says "1.36 m", which he cannot see. Condition 14.
- **Low, F13 (recorded, not a condition):** no before/after render is planned for b or g.
  - CLAUDE.md step 4 asks for renders for visual work.
  - But `render-ab` drives the legacy tools (`.claude/skills/render-ab/SKILL.md:9-11`; `tools/pageshot.js` serves
    files with three r128).
  - The approved plan's section 5 and #87 went without renders.

## B. Rulings on section 4
1. **The folder `packages/client/src/cast/`:** my call, approved.
   - #87 put the sights camera at `packages/client/src/camera/sights.ts` (on main). Two `sights.ts` files for two
     things would mislead.
   - The rest of delta 1, item 1, stands as approved.
   - The vector's and the tests' approved names keep "sights" (`sights-cases.txt`, `sights_cases.rs`,
     `SHAMBLE_WRITE_SIGHTS`, `boundary/sights.test.mjs`, `rules/sights.spec.ts`): they name the sights' line and clash
     with nothing.
   - No doc on main names `src/sights/` or `src/cast/` (grep).
   - Condition 8.
2. **AIM-CLOSE-WHERE: Mustafa's call, not mine. ESCALATE.**
   - **Why it is his:**
     - SIGHTS-CUT (a) was put to him as "4d in three pull requests (section 3's table)" (`plan-4d.md:395`). That
       table puts steps 4 and 5 in slopes (`:76`), and `DECISIONS.md:18` points to that question. Moving a step
       across the split he chose changes a decision he set (CLAUDE.md, "Who merges").
     - It changes the premise of SLOPES-350, which he kept for himself (`DECISIONS.md:7`). Without step 4's 150
       designed lines, slopes reads about 955 designed lines, about 3,150 at 3.3 times, under his 3,300.
     - He was told otherwise (F9).
     - My say over "the order of approved work" covers the order inside a pull request, not moving steps across his
       split.
     - Asking costs no time: nothing of the aim line is built before the level tool's two pull requests.
   - **(b) is sound, for these reasons:**
     - The facing rule, the vector and the page's copy are built once, with the keep. Under (a), slopes adds the keep
       to `facing_toward`, rewrites the vector and edits the copy (`rust-reviewer-read-4d.md:135-136`).
     - His Brave check of the line near his body shows the final rule. Under (a), inside 0.3 m his figure keeps
       turning toward the cursor until it is 2 cm away (`FACING_NEAR`, `crates/sim/src/movement.rs:27`).
     - It matches what the README told him.
   - **Its costs:**
     - About 250 more designed lines: 2,210 designed, so about 5,190 counted lines at 2.35 times, or 7,290 at the
       soldier's ratio of 3.3, against his 8,400.
     - The movement table goes to version 4 here and to 5 in slopes: two freezes of the recordings instead of one.
     - One more row under `content/source/` (SOURCE-GO; this pull request needs his go anyway).
     - `walk`'s hashes move from the first tick the keep acts.
3. **The two marks:** agree.
   - The line's shot cast stops at every shape, as `cast_ray` does.
   - 4d builds no symbol, field or test for either mark, and records nothing of them in DECISIONS
     (`mustafa-2026-12-02-shoot-and-later-stops.md:8`: "Nothing of this enters 4d." "The level tool's chat records it
     in DECISIONS, so you record nothing of it.").
   - If the level tool's pull requests bring a mark into the map document first, the copy's world reads only what
     the simulation's loader reads, held by a test. That is settled at point 5's re-check.
4. **The Export:** agree, worded as "not taken in here".
   - The aim line reads `gun_height_m`, and with (b) `aim_dead_zone_m`. Both are the same in both Exports
     (`content/source/testlines-export.json:408`, `:412`; his message of 2 December, lines 434 and 438; both
     checked).
   - Which pull request takes in the new Export stays open (`DECISIONS.md:4`).
   - Condition 11.
5. **The base moves first:** agree. At the aim line's start, re-check this delta against main: the map document's
   format, the test scene and the window's place, STATUS, the count's base, and with (b) the movement version. Any
   change comes back to me before code.
6. **The order and the ratings:** section C.
7. **The recordings:** agree, with conditions 4 and 5.
8. **The gun bar's tie in 32 bits:** agree.
   - `gunTip` writes a `Float32Array` (`stand-in.ts:27-37`), so 32 bits is the precision the tip is drawn at.
   - I tried seven pairs in node today. Six give 1.3599999999999999 in 64 bits, including 1.32 and 1.40. The pair
     1.35 and 1.37 gives exactly 1.36. All seven equal `Math.fround(1.36)` in 32 bits.
   - The tie reads today's `content/movement/soldier.json` (the body's height and the gun's height), never a typed
     1.8 or 1.36. Its comment states the tolerance (one 32-bit rounding) and why.
   - The exact pair, 1.35 and 1.37, would thin the bar from 8 cm to 2 cm, a change to the figure. Not taken.
9. **The development line goes; the sights' line is in every build through `plainLines`:** agree.
   - `"aim-line"` leaves DEV_MARKERS (`build-checks.mjs:218`), together with its test (`build-checks.test.mjs:247`).
   - The development `console.info` goes too (`boot.ts:290`).
   - The line keeps `plainLines`' current material, colour and width. No look is decided here: LOOK_V2 is his.
10. **The sights' Lows:**
    - STATUS line 66 rides with item 5's STATUS update in the level tool's first pull request: agree.
    - The `camera.rs` comment (`:10-12`, `:46-48`) may ride in step a: comments only, no push of its own. Use the
      wording of my close's Low (`advisor-close.md:22`: his Advisor's read, then his drag, the same ends), which is
      how `DECISIONS.md:5` records SIGHT-ENDS.
    - `pull_share_per_step`'s lower end (`crates/content/src/movement.rs:42`): my close said "at the next change of
      that file". With (b), that change is this pull request's version-4 commit, so it rides there, with its basis
      stated. With (a), it waits for slopes. Condition 13.
    - The eye height (1.85 in his new Export, 1.65 recorded): for the vision stop; see ruling 12.
11. **Unchanged from the plan:** agree. Shoot's inheritances; AIM-RAISED as information with a default on his Brave
    list; the reviewers rust-reviewer, netcode-architect and engine-architect; his go at merge.
12. **(Addendum) DECISIONS entries in step a:** agree, all five. Write them by script from his saved 30 November
    messages, read at 94055a82, with each message's sha256 checked against its header, as `decisions-4d.mjs` did.
    - **CAST-COPY:** "CAST-COPY: A". ADR 0004 parts 7 and 10 and ADR 0001's two reasons change in the read's wording,
      his to change at merge.
    - **AIM-THROUGH:** his deciding words are "all as recommended", one answer to nine questions. The entry names (a)
      as the recommendation and points to the question as it was put to him (`plan-4d.md` section 4, "The window", at
      94055a82), in the builder's words, as the SIGHTS-CUT entry does. AIM-RAISED gets no entry: it is information
      with a default, on his Brave list.
    - **AIM-LINE-4:** his line, whole.
    - **The window must-fix:** marked "(the builder chat's name)", as SLOPES-350 is, with his three lines quoted
      whole.
    - **VISION-4D:** record it now.
      - BUILT-LAST (`DECISIONS.md:17`) is the same kind of "not in 4d", and it was recorded at the sights although
        nothing of it is built. VISION-4D's "nothing built" is in force for all of 4d.
      - The entry quotes his line on the two numbers whole.
      - It adds, in the builder's words, that his Export of 2 December (not taken in, EXPORT-NEW) holds
        `vision.eye_height_m` 1.85 (`mustafa-2026-12-02-sight-ends-screenshots-and-export.md:226`), so which eye
        height holds is asked at the vision stop. Neither number is recorded as settled.
    - **The aim-close reading** (that his "aim close" is the 0.3 m keep) gets no entry: it is a reading, checked on
      his Brave list.

## C. The ratings and block 8B
- **Each rating, against his three questions** (his 1 December zip-4 message, item 4f; "When in doubt, Fable 5.2"):
  - c, d, e, f and i are first: right. f is the two-implementation cast, first without doubt. i is a call on hashed
    state.
  - a, b, h, j and k are second: right. The ADR wording is spelled out word for word (`plan-4d.md:374-380`). The gun
    bar is a page placeholder with a unit tie. h and j are tests. k is paperwork.
  - g stays second only if every function the vector checks lives in f's files (`castRay`, `aimPoint`, `onFloor`,
    `facingToward` with its keeps, `shotPath`), and g adds no simulation arithmetic of its own (no rounding, no
    facing maths). Any part that needs such arithmetic is first. Condition 9.
  - No second-rated step must be first, and no first-rated step must be second.
- **The order:** i depends only on c and d: the Rust scripts make the recordings from their frozen content, with
  nothing of the page.
  - Recommended, not required: under (a), put i right after f. The first-rated steps then form one stretch, and the
    second-rated g, h, j and k another.
  - His 1 December item 6b keeps "a short second-rated stretch between two first-rated ones" with Fable 5.2. In the
    delta's order, that means g and h.
  - Under (b), condition 4 already puts the freeze before e.
- **"a and b before Sunday, then stop":** right in form under 8B, wrong in timing as written.
  - Neither a nor b may be built before the level tool's two pull requests have merged and point 5's re-check is
    done (his 4 December, items 3 and 4; L1-ORDER).
  - If the aim line starts before Sunday: build a and b, then make the 8B ask to the advisor agent at that green
    boundary. The ask is made then, not answered now.
  - My preview: none of g, h, j or k can go before c without changing a step's content (each needs f, and k is the
    close).
  - Condition 10.

## D. The size recount
- **The numbers hold at their sources:**
  - 388 / 340: rust-reviewer's 400 / 370 (`rust-reviewer-read-4d.md:224-225`), less #87's content and
    `GunAboveHead`.
  - 430 / 570: engine-architect's 440 / 580 (`engine-architect-read-4d.md:344`), less #87's `content.ts` version 3
    (`content.ts:151`, `:439`).
  - The plan's 470 / 640 does count AIM-THROUGH's 30 / 60 twice: 300 / 330 (`:115-116`) plus 30 / 60 (`:143-144`)
    makes the 330 / 390 that is already inside 440 / 580.
- **The sums, redone:** 853 / 1,105 = 1,958; 4,601 at 2.35 times; 6,461 at 3.3 times. With (b): 2,208, 5,189 and
  7,286. `Rules::gun_height` (F2) is a few lines inside rust-reviewer's 12, so nothing changes. The ratio's base:
  F10.

## E. Conditions (exact edits to plan-delta-aim.md)
1. Section 1, the ratings bullet: cite his 1 December item 6 for the definitions and carry them whole.
   - First: "Fable 5.2 builds".
   - Second: "Opus 5.5 at effort max builds, with the advisor tool on Fable 5.2".
   - "When in doubt about a rating, Fable 5.2."
   - Item 6b: "A short second-rated stretch between two first-rated ones stays with Fable 5.2."
   - Cite MODEL-FLAG only with its saved text. This bullet gets my one look (F1).
2. Section 2, item 1:
   - Move `Rules::gun_height` from built to not built.
   - Add it to step c, with `shot_start` as its reader, and update `rules.rs:219-221`'s comment in c.
   - Add that `PictureContent`'s gun height is dropped, since nothing reads it.
3. Point 2:
   - Replace the delta-1 reason with F3's account: the plan holds both readings, and the table governs.
   - Fix the sandbox sentence (F4).
   - Add the effect on SLOPES-350: about 955 designed lines, about 3,150 at 3.3 times.
   - Mark the point "his: ESCALATE", with the question as written under "Decisions needed" below.
4. Section 5, under (b): no commit changes the movement version without the freeze in the same commit. The order:
   - c, with no keep and no version change (`shot.rs`, `on_floor`, `facing_toward` with `FACING_NEAR` only, the 5 mm
     lift, `Rules::gun_height`). It must be green on today's recordings, which proves that the one-call rule 2i and
     the lift move no hash.
   - d.
   - One commit with the keep, `aim_dead_zone_m`, version 4, `soldier.json`, the generated types and the freeze of
     all three recordings (i). The `content/source/` row goes before it only if it is green alone. Otherwise it
     goes in it, with nothing else under `content/source/` (`advisor-plan-sights.md:8`).
   - Then e and f.
   - Under (a): c is green on today's recordings in the same way, and i comes once, after c and d.
5. Point 7: replace "or the commit names each hash that moved and why" with:
   - first-loop's and lane-walk's per-tick hash lines and vector files stay byte for byte (only the first line
     moves). If one moves, stop and bring it to the advisor agent with its cause before the commit.
   - For `walk`, the lines hold up to its first new stretch. With (b), they hold up to the first tick the keep acts,
     which the commit names. Measure that tick again on today's `walk`: the read's tick 1027 was the old walk's.
6. The upright mark: the delta says in or out.
   - In: one more `plainLines` segment, from the level line down to the aimed floor spot. Its behaviour is read from
     his sandbox first (numbers and behaviour only; nobody has read it yet), it is built in g with a Brave step, and
     it joins the size recount.
   - Out: one self-contained line to him, beside AIM-CLOSE-WHERE, because (a) was described to him with it.
   - Either way, one information line to him, and section 6 gains: "Aim at the floor beyond the window: the line runs
     level at the gun's height, above the cursor on screen (rust-reviewer's estimate: about a tenth of the screen's
     height at the resting camera)", with its reason (his eye decides whether that reads right).
7. Section 5: add one line.
   - It names the Builder V6 rating that his 1 December block adopted (step 3 First as a whole, step 4 First;
     `for-builder-v7.md:323-324`).
   - It says that a, b, g, h, j and k now read second by the same three questions, and that the questions set the
     ratings, not the Sunday window.
8. Point 1: in one line, list the folder's files and symbols, each renamed or kept (for example `SightsWorld` and
   `buildSightsWorld`).
9. Step g's row: add section C's condition (the functions the vector checks live in f; g adds no simulation
   arithmetic, or that part is first).
10. Section 5's last paragraph: "Before Sunday" applies only if the aim line starts before Sunday, after the level
    tool's two pull requests and point 5's re-check. The 8B ask is made at that boundary.
11. Point 4: "not taken in here; which pull request takes in the new Export stays open (`DECISIONS.md:4`)".
12. Step a's row:
    - The five DECISIONS entries of ruling 12.
    - ADR edits only at ADR 0004 `:286` and `:368` and ADR 0001 `:838` and `:862`, in the read's wording (not the
      read's optional `0004:431`).
    - No row of ADR 0004 is edited (his 2 December, item 4: "ADR 0004's rows are not edited until I say so.").
13. Point 10: the pull share's lower end rides in the version-4 commit under (b), and in slopes under (a).
14. Section 6:
    - Item 5, in words he can see: the bar sits about a hand's width (0.11 m) higher, and the line leaves its tip.
    - With (b), item 6 adds that inside 0.3 m the line leaves level along the kept facing.

## F. What I checked myself
- **Cited lines, read at 015b899a:**
  - `boot.ts:285-302` (the development line) and `:321`.
  - `picture.ts:13-17`, `:73`, `:78`, `:81`, `:143`.
  - `stand-in.ts:15`, `:18` and `gunTip` (`:27-37`); `stand-in.test.ts:14-19`; `render/soldiers.test.ts:59-76`.
  - `movement.rs:27`, `:324-335`; `aim.rs:76`; `build-checks.mjs:218`.
  - `camera/sights.ts` is on main; there is no `src/cast/`.
- **The test scene:** 23 shapes; bounds x -32 to 80 and z -24 to 24. The nearest shape to the window is the lane
  post at [65, 0, 20]. `MAX_SHAPES` is 512 (`map.rs:31`, `collision.rs:29`).
- **The Exports:** `testlines-export.json:408` and `:412`. His message of 2 December, lines 434 and 438, and line 226
  (eye height 1.85).
- **The ADRs:** ADR 0004 `:286` and `:368` and ADR 0001 `:838` and `:862` are still the sentences CAST-COPY changes.
- **`gun_height` in `crates/`** (grep): `rules.rs:219-224` and tests only, in the simulation.
- **The recordings:** `replay.rs:47-62`, `content/src/movement.rs:20` and `:229`, `make_recordings.rs:1-6`.
- **DECISIONS.md:** none of the five entries is there. BUILT-LAST is at `:17`, SIGHTS-CUT at `:18`, SLOPES-350 at
  `:7`, EXPORT-NEW at `:4`, and SIGHT-ENDS at `:5` (printed).
- **His saved words:** read whole are 2 December's `84-merged-4d-start` (its item 4 is about ADR 0004's rows only),
  `shoot-and-later-stops`, `sight-ends` and `what-do-you-want-to-know`; 3 December's two; 4 December's two. The
  `brave-and-second-block` message, read whole, touches neither the line, nor the gun bar, nor aim close.
- **The grep of both `his-words` folders** for the rating's definition (F1).
- **Node:** the bar's middle for seven pairs, in 64 and 32 bits.
- **CI on 38b4a39** (gh check-runs): gate, smoke and toolchain succeeded.
- **The size arithmetic,** redone.

## G. Not checked
- The CI numbers of section 2, item 7 (51 tests, 8.4 minutes, 273 against 354.3, 692 against 766): I did not read the
  job logs.
- MODEL-FLAG's text: it is not saved.
- His sandbox's upright mark: not read.
- The three 30 November messages: read through the plan's scripted quotes, not opened whole; the builder's script
  checks them against 94055a82.
- The 686-line message of 2 December: read only at lines 14-15, 226 and 430-440.
- Whether the level tool's pull requests will touch the test scene or the map format.

## Decisions needed
- **AIM-CLOSE-WHERE:** which pull request builds "aim close" (inside 0.3 m of his feet, his facing keeps): the aim
  line's, or slopes', as planned?
  - **Why it matters:** you chose three pull requests with aim close in slopes, but the sights' zip README told you
    it comes with the aim line.
  - **Options:**
    - (a) Slopes, as planned. You are told the README was wrong.
    - (b) The aim line. The facing rule, the line and its test list are built once with the 0.3 m keep, and your
      Brave check of the aim line shows the final behaviour near your feet. It costs about 250 more designed lines
      there: about 7,290 counted lines at the soldier's ratio of 3.3 (the sights came in at 2.35), against your
      8,400. Slopes then reads about 3,150 against your 3,300, which changes the premise of SLOPES-350 (still asked
      when slopes comes).
  - **Recommendation:** (b).

## For Mustafa
1. Answer AIM-CLOSE-WHERE, (a) or (b), in the builder's chat when it suits you. Nothing waits on it before the level
   tool's two pull requests.

## F1's fix, the one look (2026-12-04, on that fix only)
**The fix holds. F1 is closed.** Reviewed: revision 2 of `plan-delta-aim.md` (sha256 5874de5d...cb28, 213 lines),
section 1, the bullet "The ratings, in his words" (lines 23-32).
- **The quotes:** each is a byte-for-byte substring of its source.
  - His 1 December block: item 6 (`mustafa-2026-12-01-builder-v7-start.md:18`), item a (`:20`), the last sentence of
    item b (`:22`) and item e (`:28`).
  - MODEL-FLAG's three quotes (`his-words/mustafa-2026-12-02-model-flag.md:8`, `:10`, `:12`) and its "From now on"
    (`:8`).
  - 8B's three quotes (`mustafa-2026-12-03-export-new-and-8b.md:10`).
- **The saved MODEL-FLAG:** its body after the header's rule line, without the file's last newline, is 942 bytes with
  sha256 d81694cb...2e41c, the header's own figures (node, today). The file itself is 1,555 bytes; the bullet's
  "942 bytes" is the text's size, as the header says.
- **Item 6's definitions** stand whole, "with the advisor tool on Fable 5.2" included.
- **Section 5** (lines 171-185) leaves no second-rated step between two first-rated ones: a and b are second; c, d,
  (c2), e, f and (i) are first; g, h, j and k are second.

**The builder's reading (its item 2): right, with two precisions and one addition.** All four are text edits to the
bullet and need no further look.
1. "Fable goes to no second-rated step, so the advisor tool on Fable 5.2 is not used": right. MODEL-FLAG says Fable
   "goes only to the steps rated "first"", and its first rule names the second rating's model alone: "(first: Fable
   5.2; second: Opus 5.5 at max)" (`model-flag.md:9`). Add that parenthesis to the bullet as a quote: it is the
   plainest text the reading stands on.
2. "A second-rated step met on Fable 5.2 stops the build at its boundary": right. But MODEL-FLAG is the later word over
   the last two sentences of item b, not only its last one. "Before a second-rated stretch, tell me in one line and go
   on: Fable 5.2 may build it if I have not switched yet." gives way too, to MODEL-FLAG's "If it does not fit: push,
   and stop". Item b's first sentence stands ("The model changes only at a green step boundary, and I change it
   myself."): it agrees with MODEL-FLAG's "I change the model and say "go"."
3. MODEL-FLAG's third rule (`model-flag.md:11`: "If you ever find yourself on a model that does not fit the step in
   hand, build nothing: push what is green, overwrite the card and say so.") gives way to 8B's later "Never stop in
   the middle of a step for the model." His Advisor's state of 3 December names that very stop as its own mistake
   (`mustafa-2026-12-03-state-and-l1-order.md:7`). So a step already begun is finished on whatever model is running,
   and the stop comes at its green boundary. Add one clause to the bullet saying so.
4. **Addition:** his item 6d's measure was set for Opus 5.5 "with the advisor tool on Fable 5.2". Under MODEL-FLAG the
   Opus stretches run without that advisor tool.
   - The card and each close's model report say so beside the numbers.
   - His next message carries it as one line of information, his to correct: "while MODEL-FLAG stands, second-rated
     steps run on Opus 5.5 at max without the Fable advisor tool".
   - "While MODEL-FLAG stands" is right: "From now on" names no end. 8B's ask lapses on Sunday; MODEL-FLAG does not.
- **Severity:** Low for each of 2 and 3 (the reading names one sentence of item b; MODEL-FLAG's third rule is not
  squared with 8B in the text). Item 4 is information.
- **Not reviewed:** the coordinator's item 3 (the upright mark taken "in", its read asked of him before step g, its
  15 / 30 designed lines in the recount). It is outside F1's fix, and it comes back at point 5's re-check.
