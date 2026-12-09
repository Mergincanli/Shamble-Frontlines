# The plan's delta for 4d's second pull request, "the aim line" (builder V7; revision 8 of 2026-12-05 about 17:15 UTC, notes only: point 12's last line, the advisor agent's ruling on a2's scope, `a2/advisor-a2-scope.md`; revision 7 of 2026-12-05 about 16:50 UTC: the advisor agent's look at point 5's re-check, APPROVE, `advisor-recheck.md` beside this file, its conditions 1, 2 and 4 to 9 written in (section 8, point 10), condition 3 not arising under AIM-FIT (b), ruled by his Advisor at 15:18 UTC; revision 6 of 2026-12-05: section 8, point 5's re-check; revision 5 of 2026-12-04 18:40 Amsterdam: the advisor agent's twelve conditions on section 7 written in, `advisor-plan-aim-r4.md` beside this file, REVISE in the text and no ESCALATE, its one look at the fixes of H1 to H3 at point 5's re-check; revision 4 of 18:20: section 7, his aim reference of 4 December, for the advisor agent; revision 3 of 2026-12-04 14:31 Amsterdam: the four text edits of the advisor agent's one look at F1's fix, in section 1's ratings bullet, F1 closed; revision 2 of 14:28: its conditions 1 to 14 and its ruling 12 written in, `advisor-plan-aim.md` beside this file; revision 1 of 13:55)

The plan is `plan-4d.md` revision 11 beside this file (blob 2af483b6, the same as at 94055a82), approved by the
advisor agent. "The aim line" is its step 3 with the window wall and `walk` made anew past it, the page's copy of the
cast (his CAST-COPY (a)) and ADR 0004's two sentences in its docs step; stop line 8,400 (his SIGHTS-CUT (a)). This file
holds only what changed since: #87's merge, his words of 2 to 4 December, and today's files, read at main 015b899a.
Nothing of it is built. Nothing is built before the level tool's two pull requests have merged (his L1-ORDER) and
section 4's point 5 re-check is done: his message of 4 December, item 4, "Until then, no code." His words below are copied by
script from his saved messages (`his-words/` beside this file, and the hand-over's copy at 94055a82); where this file
does not quote, it says things in my words.

## 1. Settled by him since the plan
- #87 merged on head 38b4a39 (main 015b899a, by merge commit, 4 December 13:32 Amsterdam): the sights are in.
- L1-ORDER (his Advisor's state of 3 December, pasted by him): the level tool's two small pull requests come after the
  sights and before the aim line, once that plan has his go; it waits for his walk brief.
- 4 December, item 4: this delta with each step rated, the advisor agent's review, the card, stop; "Until Sunday only second-rated steps are built."
  Item 5: the next pull request I build brings STATUS's sights rows up to date; by L1-ORDER that is the level tool's
  first pull request, not this one.
- The two marks (2 December): "blocks sight" and "stops shots" are two marks on a piece of the world, for Shoot and
  later stops: "Nothing of this enters 4d."
- EXPORT-NEW (3 December): "EXPORT-NEW: keep the saved Export for this pull request." (the sights) "The new one changes no number the game reads."
- ADR 0004's rows (2 December, item 4): "ADR 0004's rows are not edited until I say so."
- **The ratings, in his words.** His 1 December block, item 6 (the hand-over's
  `his-words/mustafa-2026-12-01-builder-v7-start.md:18-28`, sha256 eb1de2a3): "Its first rating means: Fable 5.2 builds. Its second rating means: Opus 5.5 at effort max builds, with the advisor tool on Fable 5.2." Its item a: "Any fix in the movement, the wire or the timing is first-rated."
  Its item b: "The model changes only at a green step boundary, and I change it myself." "Before a second-rated stretch, tell me in one line and go on: Fable 5.2 may build it if I have not switched yet." "A short second-rated stretch between two first-rated ones stays with Fable 5.2." Its item d: "At each close, report for the stretches Opus 5.5 built, beside the stretches Fable 5.2 built in the same pull request: the Critical and High findings of the review pass per 1,000 counted lines, and the pushes that came back red." Its item e: "When in doubt about a rating, Fable 5.2." His MODEL-FLAG of 2
  December (saved by script today, `his-words/mustafa-2026-12-02-model-flag.md`, its text 942 bytes, sha256
  d81694cb): "Fable on this account is almost used up, so it goes only to the steps rated "first" in your plan." At every green step boundary the next step's rating must fit the model you run on
  "(first: Fable 5.2; second: Opus 5.5 at max)"; if it does not: "If it does not fit: push, and stop with one line, "MODEL: the next step <name> is rated <first or second>"." "I change the model and say "go"." Its third rule: "If you ever find yourself on a model that does not fit the step in hand, build nothing: push what is green, overwrite the card and say so." And: "Change no step, order or pass mark for this." His block 8B of 3
  December (item 2 of `his-words/mustafa-2026-12-03-export-new-and-8b.md`): "until Sunday, when the next step at a green boundary is rated first, ask the advisor agent whether a later step rated second can be built before it without changing any step's content, test or pass mark." If no, the MODEL line "waits
  for Sunday"; "Never stop in the middle of a step for the model." **How they stand together** (my reading; the advisor agent's one look of 4 December: right,
  F1 closed): while MODEL-FLAG stands ("From now on" names no end), Fable goes to no second-rated step: the second
  rating's advisor tool on Fable 5.2 is not used, and the Opus 5.5 stretches run without it, which the card and each
  close's report of item d's measure say beside the numbers. MODEL-FLAG is the later word over item b's last two
  sentences: a second-rated step met on Fable 5.2 stops the build at its boundary. Item b's first sentence stands, as
  MODEL-FLAG's second rule agrees. 8B's last sentence is the later word over MODEL-FLAG's third rule: a step already
  begun is finished on whatever model runs, and the stop comes at its green boundary. 8B's ask lapses on Sunday;
  MODEL-FLAG does not. Section 5's order leaves no second-rated step between two first-rated ones.

## 2. What today's files change (015b899a)
1. **Built by #87, so it leaves this pull request:** `gun_height_m` in the movement table (version 3), read and
   narrowed at load, and `RulesError::GunAboveHead` (`crates/sim/src/rules.rs:222-224`); the Testlines tool's
   `constants.` place and its row under `content/source/` (SOURCE-GO met at #87); `PictureFrame.aiming` and
   `.turnPixels` (`picture.ts:73`, `:78`); the named actions, aim on bit 6 (`boot.ts:321`). **Not built:**
   `Rules::gun_height` (`Rules` holds no gun height, `rules.rs:31-70`; `:219-221` says the gun's height has no rule
   of the simulation yet: it comes in step c with `shot_start`, its reader), `shot.rs`, `aim::on_floor`,
   `aim::facing_toward` (rule 2i still inline, `movement.rs:324-335`), the 5 mm lift (`aim_point`, `aim.rs:76`),
   `PictureFrame.ownTurn`, the copy, the vector, the window wall. `aim_point` already answers hit or ground
   (`AimFrom`); AIM-THROUGH (a) still decides from the point alone, as engine-architect's delta 1, item 2, holds.
   **Dropped:** `PictureContent`'s gun height (delta 1, item 4): nothing would read it (the sights camera builds no
   plane, `camera/sights.ts:44-46`; the copy reads the movement table from `ReadContent`).
2. **A name:** #87 put the sights camera in `packages/client/src/camera/sights.ts`; the copy's planned home
   `packages/client/src/sights/` with a `sights.ts` of its own would give two files of one name for two things.
3. **The development line** (`boot.ts:285-302`, its `console.info` at `:290`; `"aim-line"` at `build-checks.mjs:218`
   and its test at `build-checks.test.mjs:247`) runs from the stand-in's tip at 1.25 m (`stand-in.ts:18`; `GUN_BAR` y
   1.21 to 1.29) to the server's aim, under the sights camera's plane at 1.36 m (the gap #87's text named).
   `plainLines` is in the picture's interface for every build (`picture.ts:143`), so the sights' line needs no new
   picture method; `PLAIN_LINES_MOST` (`picture.ts:81`, 4 segments) names the tools' line as its first user. The red
   part of section 7, point 2 is the one exception: it needs a change to the picture (`plainLines` is one object of one
   colour, `three-picture.ts:25`, `:74`).
4. **The gun bar's tie, measured (node, today; the advisor agent tried seven pairs):** for the read's ends 1.32 and
   1.40, and every other pair tried but 1.35 / 1.37, the middle `(a + b) / 2` is 1.3599999999999999 in 64 bits; all
   equal 1.36 in 32 bits (`Math.fround`). The drawn tip is held in 32 bits (`gunTip` writes a `Float32Array`,
   `stand-in.ts:27-37`), and the simulation's shot start is a 32-bit number.
5. **The window wall's place is still free:** the test scene's 23 shapes, the nearest the lane post at [65, 0, 20];
   27 with the wall (the copy's limit is 512, `map.rs:31`, `collision.rs:29`).
6. **The recordings replay on their frozen content** (`crates/devtools/src/replay.rs:47-62`; each bundle carries its
   own files), so the wall alone moves no recording; a new movement version does, since the typed read takes one
   version (`crates/content/src/movement.rs:20`, `:229`): that commit carries the freeze (section 5).
7. **His sandbox is not readable from this chat:** the build chat holds only this repository (his rule of 29
   November), and be608cad, where his sandbox was read before, is not in it. A read of his sandbox goes to a chat
   that holds it (his Advisor's read SIGHT-ENDS so).
8. **The plan's page share for step 3, 470 / 640, counts AIM-THROUGH's 30 / 60 twice:** the read's 440 / 580 already
   holds it (`engine-architect-read-4d.md:344`, its section 2b).
9. **CI at 38b4a39 (from the run's summary, not its logs):** Chromium's 51 tests in 8.4 of its 16 minutes, Firefox 6
   of 6; the page's allocation 273 bytes a frame against 354.3, 692 a block against 766.
10. **The sights' size, measured** by 4c's method (`count-4c.mjs`, base f3ffcc73 to 38b4a39): 4,091 counted lines
    (4,265 with the recordings' files): 2.35 times the plan's 1,740 designed, 2.21 times the recount's 1,852.

## 3. The size, summed again (designed lines, code / tests; estimates from reading; a star marks mine)
| Part | Plan (rev. 11) | Counted today | By |
|---|---|---|---|
| The simulation and devtools: `shot.rs`, `aim.rs`, `Rules::gun_height`, the window's 4 boxes, the vector's writer and checks, the export | 400 / 370 | 388 / 340 (#87 built the content part and `GunAboveHead`, about 12 / 30; `Rules::gun_height` is a few lines of the 12 and stays here, which moves no sum) | rust-reviewer's read, section 4a; builder; the advisor agent, section D |
| The page: the copy 330 / 390, his figure 110 / 140, the heap test 0 / 50 | 470 / 640 | 430 / 570 (#87 built `content.ts`'s version 3 with the gun's height: about 10 / 10) | engine-architect's read; builder |
| The upright mark (point 13) | in "(a)" | 15 / 30 * | builder |
| The recordings anew | 60 / 100 * | 20 / 70 * (the sights' recordings step was counted 18 / 65) | builder |
| The browser specs (the vector's rule spec is inside the page's tests; the line only while aiming) | "one short spec" | 0 / 80 * | builder |
| The wall in today's scene tests (the inventory, the static world's proof, the map's tests) | - | 10 / 40 * | builder |
| The development line's marker and its test | - | 5 / 5 * | builder |
| **Sum** | **2,040** | **868 / 1,135 = 2,003** | |
At the sights' 2.35: about 4,710 counted lines; at 2.21: about 4,430; at the soldier's 3.3: about 6,610. All under his
8,400. With aim close moved in (point 2, way (b)): step 4's 30 / 120 (rust-reviewer's read, section 3, 15 / 90; the
page 15 / 30 *) and its content (the dead zone's row and the table's version 4, about 40 / 60 *; the sights' gun height
counted 54 / 102 with the tool's new place in it): about 2,253 designed; 5,295 at 2.35, 4,980 at 2.21, 7,435 at 3.3.
The count's method stays 4c's, against main at the aim line's start.

## 4. Points for the advisor agent's ruling, with its rulings (`advisor-plan-aim.md`)
1. **The copy's folder: `packages/client/src/cast/`** (ruled: approved, condition 8). Its files and symbols:
   `f32.ts` (`add`, `sub`, `mul`, `div`, `sqrt`, `wholeCm`: kept); `world.ts` (`SightsWorld` becomes `CastWorld`,
   `buildSightsWorld` becomes `buildCastWorld`); `cast.ts` (`enterBox`, `enterRamp`, `castRay`, `aimPoint`, `shotPath`
   kept; `onFloor` new, mirroring `aim::on_floor`; the read's `turnToward` becomes `facingToward`, mirroring
   `aim::facing_toward`, with its keeps); `line.ts` (`Sights` and its `update` become `AimLine` and its `update`);
   the tests `f32.test`, `world.test`, `cast.test`, `fence.test` kept. The vector's and the tests' approved names keep
   "sights" (`sights-cases.txt`, `sights_cases.rs`, `SHAMBLE_WRITE_SIGHTS`, `boundary/sights.test.mjs`,
   `rules/sights.spec.ts`). Everything else of engine-architect's delta 1, item 1, as approved.
2. **AIM-CLOSE-WHERE: his: ESCALATE** (ruled: his, since it moves a step across the split he chose in SIGHTS-CUT (a)
   and changes SLOPES-350's premise). The sights' zip README (8003e39) told him: "Not in it yet: the aim line's new start and the close aim (4d's next pull request), slopes, shooting." The plan holds two
   readings: delta 1, item 3 (`plan-4d.md:215`), written when 4d had two pull requests and "the second" was slopes,
   which took the keep out of the copy's pull request on purpose; and section 3's table (`:76`), which puts steps 4
   and 5 in slopes. The table governs: SIGHTS-CUT (a) was put to him as "4d in three pull requests (section 3's
   table)" (`:395`). So the README was wrong (my error). (a) As planned, and he is told the README was wrong. (b) Aim
   close moves into the aim line: the facing rule, the copy, the vector and the line are built once with the keep,
   where under (a) slopes adds the keep to `facing_toward`, writes the vector again and edits the copy
   (`rust-reviewer-read-4d.md:135-136`); his Brave check near his feet shows the final rule, where under (a) his
   figure keeps turning toward the cursor until 2 cm (`FACING_NEAR`, `movement.rs:27`). Inside 0.3 m his sandbox keeps
   the facing and the shot's turn but still tips the shot down to the near point (`rust-reviewer-read-4d.md:125-127`,
   `:338-339`); ours leaves level along the kept facing. The cost of (b): about 250 designed lines here (about 7,435
   counted at 3.3, against 8,400); the movement table goes to version 4 here and to 5 in slopes (two freezes of the
   recordings in 4d instead of one); one more row under `content/source/` (SOURCE-GO, in a pull request that needs his
   go anyway); `walk`'s hashes move from the first tick the keep acts. Slopes then reads about 955 designed lines,
   about 3,150 at 3.3, under his 3,300: SLOPES-350 is still asked when slopes comes. **Recommended: (b).** The
   question as it goes to him stands under "Decisions needed" in the message.
3. **The two marks** (ruled: agree): the line's shot cast stops at every shape, as `cast_ray` does; 4d builds no
   symbol, field or test for either mark and records nothing of them in DECISIONS ("The level tool's chat records it
   in DECISIONS, so you record nothing of it."). If the level tool's pull requests bring a mark into the map document
   first, the copy's world reads only what the simulation's loader reads, held by a test: settled at point 5.
4. **The Export** (ruled: agree, condition 11): the aim line reads `gun_height_m`, and with (b) `aim_dead_zone_m`,
   equal in both Exports. The new Export is not taken in here; which pull request takes it in stays open
   (`DECISIONS.md:4`).
5. **The base moves first** (ruled: agree): at the aim line's start this delta is checked against main again (the map
   document's format, the test scene and the window's place, STATUS, the count's base, and with (b) the movement
   version); any change comes back to the advisor agent before code.
6. **The order and the ratings:** section 5 (ruled: the ratings right; g on condition 9; the 8B ask made at its
   boundary, condition 10).
7. **The recordings** (ruled: agree, conditions 4 and 5): `first-loop`'s and `lane-walk`'s per-tick hash lines and
   vector files stay byte for byte (only the hashes file's first line, which names the content, moves); if one moves,
   I stop and bring it to the advisor agent with its cause before the commit. `walk`'s lines hold up to its first new
   stretch (an aimed stretch past the wall, through the hole); with (b), up to the first tick the keep acts, which the
   commit names, measured again on today's `walk` (the read's tick 1027 was the old walk's). Frozen in the commit that
   changes the movement version (with (b)), or once after c and d (with (a)).
8. **The gun bar's tie in 32 bits** (ruled: agree): the tie reads today's `content/movement/soldier.json` (the body's
   height and the gun's height), never a typed 1.8 or 1.36, and its comment states the tolerance (one 32-bit
   rounding) and why. The one exact pair, 1.35 / 1.37, would thin the bar from 8 cm to 2 cm, a change to the figure:
   not taken.
9. **The development line goes; the sights' line is in every build through `plainLines`** (ruled: agree):
   `"aim-line"` leaves the marker list with its test (`build-checks.test.mjs:247`), and the development `console.info`
   (`boot.ts:290`) goes; the line keeps `plainLines`' current material, colour and width (no look is decided here:
   LOOK_V2 is his); `PLAIN_LINES_MOST`'s comment names the sights' line. The red part of section 7, point 2 is the
   one exception to the current colour.
10. **The sights' Lows** (ruled, condition 13; revision 7: two of them leave the aim line by the fit, section 8, point
    6b): STATUS line 66 rides with item 5's STATUS update in the level tool's first pull request;
    `crates/content/src/camera.rs:10-12` and `:46-48` (comments only, in the close's wording, `advisor-close.md:22`)
    and the lower end of `pull_share_per_step` (`crates/content/src/movement.rs:42`) are named in slopes' plan and join
    its size question (his Advisor's AIM-FIT (b)): the lower end waits for slopes, which takes the table to version 5;
    the comments ride at `camera.rs`'s next change. a1 adds the `camera.rs` Low to the sights' line under "Open findings
    and marks"; STATUS:73 holds the lower end already. The eye height (1.85 in the new Export, 1.65 recorded) is the
    vision stop's.
11. **Unchanged from the plan** (ruled: agree): Shoot's inheritances (a shot uses its own command's aim; its spread
    turns `shot_direction`'s vector; whether a shot stops at the map's sides is Shoot's); AIM-RAISED stays
    information with a default, on his Brave list; the close's reviewers rust-reviewer, netcode-architect (the
    recordings, the hashes) and engine-architect; his go at merge (ADR 0004 and ADR 0001 change, DECISIONS entries;
    with (b), a row under `content/source/`). Risk tier 1, needs his go.
12. **The DECISIONS entries in step a** (the advisor agent's ruling 12): five, by script from his saved messages of
    30 November read at 94055a82, each message's sha256 checked against its header, as `decisions-4d.mjs` did:
    CAST-COPY ("CAST-COPY: A"; the ADR sentences in the read's wording, his to change at merge); AIM-THROUGH (his
    deciding words "all as recommended", one answer to nine questions: the entry names (a) as the recommendation and
    points to the question as put to him, `plan-4d.md` section 4, "The window", in the builder's words, as the
    SIGHTS-CUT entry does); AIM-LINE-4 (his line, whole); the window must-fix ("(the builder chat's name)", as
    SLOPES-350 is, his three lines whole); VISION-4D (his line on the two numbers whole, and in the builder's words
    that his Export of 2 December, not taken in, holds `vision.eye_height_m` 1.85, so which eye height holds is asked
    at the vision stop; neither number recorded as settled). No entry for AIM-RAISED (information with a default) or
    for the aim-close reading (a reading, checked on his Brave list). A sixth, by section 7, point 6: his aim
    reference of 4 December. The AIM-LINE-4 entry adds no claim that the lag stop brings lag compensation (section 7,
    point 4). **Revision 8, the advisor agent's ruling on a2's scope (option 3, `a2/advisor-a2-scope.md`):** ten
    entries: these six (the window must-fix as WINDOW-MUST-FIX, the aim reference as AIM-REFERENCE, both the builder
    chat's names) and his answers of 4 December typed in this chat: AIM-CLOSE-WHERE (b) and A2-REACH (a), which this
    pull request builds on, and his items 2 and 3 as SIZE-84 and EASED-FOLLOWS, his queued words for Slice 1's end and
    slopes, built nowhere here (named so in a2's commit message and the pull request's summary); his item 4,
    UPRIGHT-MARK (`after-the-84-answer.md:14`), is entered at step g, in g's commit, his line quoted whole.
13. **The upright mark: in** (condition 6). Option (a), as put to him and as he chose it, ends: "The upright mark of his sandbox's line shows where the aimed spot lies below it."
    (`plan-4d.md:173`). So it is built: one more `plainLines` segment, from the level line down to the aimed floor
    spot, in step g, with a Brave step and its lines in the recount (15 / 30 *). Its behaviour (where it stands when
    the level line is stopped short, its length, when it shows) is read from his sandbox first, numbers and behaviour
    only, by a chat that holds his sandbox (section 2, item 7): asked of him, for his Advisor, before step g. Beside
    it, one information line to him: aiming at the floor beyond the window, the level line runs at the gun's height,
    so on screen it sits above the cursor (rust-reviewer's estimate: about a tenth of the screen's height at the
    resting camera, `rust-reviewer-read-4d.md:177-178`, `:350-351`); the mark joins it to the spot.

## 5. The order of the commits, each rated (each green: the gate, the local checks, CI)
| # | Commit | Rating | Why |
|---|---|---|---|
| a | Docs first: the six DECISIONS entries of point 12 by script (with section 7's); ADR 0004 `:286` and `:368` and ADR 0001 `:838` and `:862` only, in the read's wording, his to change (not the read's optional `0004:431`); no row of ADR 0004 edited; STATUS's lines (a1, section 8, point 5) | second | docs, the wording spelled out word for word (`plan-4d.md:374-380`) |
| b | The stand-in's gun bar raised to the gun's height, its tie in 32 bits (point 8); `stand-in.test.ts:14-19` and `render/soldiers.test.ts:59-76` follow | second | a page placeholder with a unit tie; the development line then starts at 1.36 m |
| c | The simulation, with no keep and no version change: `shot.rs` (`shot_start`, `shot_direction`, `shot_stop`, `shot_path`), `Rules::gun_height` (its reader `shot_start`; `rules.rs:219-221`'s comment follows), `aim::on_floor`, `aim::facing_toward` with `FACING_NEAR` only (rule 2i one call), the 5 mm lift; tests on each clause. Green on today's recordings: that proves the one-call rule 2i and the lift move no hash | first | the movement and the simulation's rules |
| d | The window wall in the test scene; the three named casts (the hole's middle, the wall under the sill, the sill's top) in Rust; the scene's tests follow. Green on today's recordings (they replay their frozen content) | first (in doubt) | the map the movement and the casts run on |
| c2 | **With (b) only:** the 0.3 m keep, `aim_dead_zone_m`, the table's version 4, `soldier.json`, the generated types, and the freeze of all three recordings (step i) in one commit: no commit changes the movement version without the freeze. Its row under `content/source/` goes before it only if green alone; otherwise in it, with nothing else under `content/source/` | first | the facing the hash holds, at an exact edge |
| e | The vector: `crates/devtools/src/sights_cases.rs`, `vectors/sights-cases.txt`, the native and Wasm compares, the boundary test in both profiles, the four shadows | first | the bit-exact hold on the simulation |
| f | The page's copy: `cast/f32.ts`, `world.ts`, `cast.ts` (every function the vector checks: `castRay`, `aimPoint`, `onFloor`, `facingToward` with its keeps, `shotPath`); every vector case by bits in vitest; the fence test | first | two implementations of one cast, bit for bit |
| i | **With (a) only:** the recordings, once, right after f, so that the first-rated steps form one stretch (`walk` anew past the wall) | first | the replay and its hashes |
| g | The line, the upright mark and his figure: `cast/line.ts` (`AimLine`), `PictureFrame.ownTurn` and the picture's override, `boot.ts`'s wiring; the development line and `"aim-line"` go. **Second only if** g adds no simulation arithmetic of its own (no rounding, no facing maths): every function the vector checks lives in f's files; any part that needs such arithmetic is first | second | page, on the copy's answers |
| h | The Node heap test (an idle and a planted 64-byte control) | second | a test |
| j | The browser specs: the vector in Chromium and Firefox (rules folder), the line only while aiming (skeleton); CI's allocation reading before and after | second | tests |
| k | The close's lines: STATUS, REPO_MAP | second | paperwork |
**Against the rating his 1 December block adopted:** Builder V6 rated step 3 First as a whole and step 4 First
(`for-builder-v7.md:323-324`, hand-over copy). By the same three questions (does a fault hide; is the step spelled
out; how much of the soldier's code must be held in mind), a, b, g, h, j and k now read second, each for the reason in
its row; c, d, e, f, i and c2 stay first. The questions set the ratings, not the Sunday window.
**Before Sunday** applies only if the aim line starts before Sunday, after the level tool's two pull requests and
point 5's re-check: then a and b, and at that green boundary the 8B ask to the advisor agent, made then (its preview:
none of g, h, j or k can go before c without changing a step's content); if no, "MODEL: the next step c is rated
first and waits for Sunday". The card records which model built which step, and the close reports his item 6 d's
measure (Critical and High findings per 1,000 counted lines, and red pushes, for each model's stretches).

## 6. His Brave list, as it stands (each with its reason; nothing a test holds)
1. Hold the right mouse button and swing the mouse, standing: the line from the gun's tip follows it with no trailing.
   (Whether it trails at his frame rate is his eye's.)
2. Aim at the middle of the window's hole: the line passes through it. (His must-fix, seen where he saw it.)
3. Aim at the floor beyond the window: the line runs level at the gun's height, above the cursor on screen (about a
   tenth of the screen's height at the resting camera), and the upright mark joins it to the spot. (Whether that reads
   right is his eye's.)
4. Aim at the top of the cover wall and at a roof: the line goes to that point. (Whether that is how he wants to aim
   up is his.)
5. AIM-RAISED's two cases: on a platform or a roof, the line dives into the surface under the cursor; from a roof, a
   cursor on the street gives a level shot over everyone below. (He decides after trying; "AIM-RAISED (b)" builds the
   other way.)
6. The placeholder figure's gun bar sits about a hand's width (0.11 m) higher, and the line leaves its tip. (The
   figure is ours; he sees it.)
7. With (b) of point 2: the cursor near his feet, inside 0.3 m: he keeps facing where he faced, and the line leaves
   level along that facing. (That his "aim close" is this number is the advisor agent's reading, his to correct.)
8. With section 7, point 2 (each step first confirmed by a named cast): with the camera at rest (not turned), stand on
   the floor about 4 m west of the 2.5 m thin wall (`yard_thin_wall`, x 30 to 30.2, z 4 to 10; feet about (26, 0, 7))
   and aim at the floor about 1 m east of it (about (31.2, 0, 7)): the line stops at the wall, then red to the aimed
   point; beside the steep platform's north, south or east side, aim at its 1.5 m top: the line meets its side, then
   red; aim at the floor beyond the 1.0 m cover wall: the line passes over it, no red; through the window's hole: no
   red. (The red, the dot and the mark are stand-ins; our own style is his, at Look.)
   **The thin wall's named casts** (step d, in Rust; the advisor agent's condition 6): the cursor ray from his resting
   camera, which the camera table puts 31.19 m east, 24.5 m above and 15.21 m south of his feet (`follow.json`:
   distance 34.7 m, height 24.5 m, turn 64 degrees; `follow.ts:213-215`; its "pitch" sights keep the camera where it
   stands), so at about (57.19, 24.5, 22.21), to the floor point (31.2, 0, 7): `aim_point` answers the floor, not the
   wall; and the shot's path from those feet to that floor aim: it meets the wall's west face, t about 0.77: short.
   **How far beyond the wall:** at the table's turn the camera stands on the wall's east side, so the strip of floor
   the wall hides lies on his own side, and every floor point east of the wall's face is seen; at 3 m from the wall
   (feet x 27) the wall hides his feet from the camera, so he stands about 4 m off. (Worked in node from the camera
   table, ramps counted as boxes; step d's casts confirm it before the step goes on his list.)
Known and not asked: while he moves, the line is worked out from where he is drawn and a shot will leave from where
the server has him, up to 0.35 m apart: Lag's (his AIM-LINE-4 (a)). The red of section 7, point 2 can disagree with
the server's shot by the same amount while he moves. On a roof's or ramp's end or side face, aimed from almost the
slope's own plane, the shot can meet the same ramp before the aimed point with no red (the rule's known misses,
section 8, point 2): on today's ramps about 0.3 % of sampled shots, most within 10 cm, the largest about 6 m; the line
then ends where the shot stops, with no red (the advisor agent's condition 7).


## 7. His aim reference of 4 December (17:06 UTC); revision 5, the advisor agent's conditions written in
His message and screenshot: `his-words/mustafa-2026-12-04-aim-height-and-collision.md` (its text 470 bytes, sha256
025e71b0) and the screenshot beside it (`.png`, sha256 4c778bfe; another game's picture with four labels, kept outside
git). In my words: the crosshair must tell, reliably and on moving targets too, whether it is on a player standing
higher or on the ledge of a cliff or hill; for that he wants both a height line and the line and crosshair turning red
where the shot collides, in our own style; he calls these very important. The screenshot's four labels: the
crosshair's size is the accuracy; a height line under the aimed point; the line fades past the gun's range; past a
collision the line and the crosshair turn red, the line staying in its colour up to the collision.
**The advisor agent's review** (`advisor-plan-aim-r4.md`, of revision 4): REVISE in the text, no ESCALATE; red where
the shot stops short is in this pull request, its own call; its one look at the fixes of H1 to H3 comes at point 5's
re-check, which comes back to it before any code.
1. **The height line is the upright mark** (section 4, point 13), already in step g. His must-fix of 30 November in the
   plan (`plan-4d.md:340`) names that line under the crosshair as the one that shows whether the aim goes into
   something or over it. Its numbers and behaviour are his sandbox's, by his Advisor's reply to UPRIGHT-MARK (start
   values; his Brave check decides), read at step g. Where it stands when the shot stops short follows that reply, as
   his item 4 of 4 December says for step g; his screenshot shows it under the stop; if the two differ, the reply is
   built and the difference goes to him.
2. **Red where the shot stops short: in this pull request** (the advisor agent's call: his must-fix already asks the
   line to show whether the aim goes into something or over it, and no step of the SIGHTS-CUT table moves). The aimed
   point is where the line aims: the level point at the gun's height over a floor spot, or the point on a shape. When
   the rule below says the shot stops short (`short`; revision 7, the advisor agent's condition 7: the red and the dot
   follow `short` and nothing else), the line is drawn in its colour from the gun's tip to the stop, a dot marks the
   stop, and from the stop to the aimed point it is drawn red, with a red mark at the aimed point, which gives way to
   Shoot's crosshair when Shoot draws one. Otherwise the line is as planned, and the plain line never runs past
   `stop_m`: in the rule's known misses (section 8, point 2) it ends where the shot stops, with no red. Where the line ends when nothing stops it is
   settled at step g by the UPRIGHT-MARK reply; the red part is the same either way. **The look:** the hue, the dot
   and the mark are stand-ins, by his cut to build with the placeholder look (`plan-shoot-1.md:12`) and LOOK_V2, which
   holds nothing on an aim line, a crosshair or an interface (grep; its one "red" is "Red Alert 3", line 8); our own
   style stays open for Look, and his Brave steps call the red a stand-in colour.
   - **"Short", by design (i)** (ruled; (ii) cannot work, since the right rule needs the face the cast met): defined
     once in the simulation and mirrored by the copy, held by the vector beside `shot_path`; `shotPath` hands step g
     the stop point, the aimed point and the yes or no, so g stays second (c, e and f first). The exact rule is
     written into this delta at point 5's re-check, before step c, and goes to the advisor agent with it (a short read
     of rust-reviewer on this one rule may come first, as a plan input). It may not rest on a distance along the ray
     that can hide a lip: no tolerance beyond 32-bit slack where the aim point lies on its face. It names its symbols:
     a face report from `cast_ray` and `castRay`, or a helper (`RayHit` holds only the shape and `t` today,
     `crates/sim/src/collision.rs:96-99`), and `ShotPath`'s new fields (`aim_m`, the aimed point, the yes or no). Why
     a tolerance fails both ways: an aim point can lie off its face (on a ramp's face up to 0.71 cm; on a box face
     between whole centimetres, which the corner grid allows, `map.rs:10`, `:56`; on a box face at whole centimetres,
     every box of today's scene, it lies on the face), and along a grazing ray that grows (0.5 cm off the face is 5.74
     cm along the ray at 5 degrees); and an allowance of 2 cm hides a lip nearer than that, a body just behind a
     ledge's lip in Shoot being his very case. Its vector cases, each named: a box face head-on; a box top at a grazing
     angle under 5 degrees; a ramp face at a grazing angle; a box face between whole centimetres (a made map); the
     aimed shape's other face (the steep platform's top from the floor); the 5 mm lift; a seam with a tie to the other
     shape; no aim, `FACING_NEAR` and the 0.3 m keep (never short); an aimed point beyond the line's reach; the
     window's three named casts (no red through the hole).
   - **The picture:** `plainLines` is one object of one colour today (`three-picture.ts:25`, `:74`), and its interface
     takes points and a count. The change that draws red (a colour per segment, a second object or a second method)
     is named at point 5's re-check with its symbols, tests and lines; engine-architect judges it at the close;
     nothing is made per frame (step h's heap test covers it). It is the one exception to section 2, item 3 and point
     9.
   - **Size:** about 40 code / 110 tests named so far (the vector's cases and `ShotPath`'s fields about 15 / 40; the
     red part, the dot, the mark and `PLAIN_LINES_MOST` raised, about 25 / 50; the browser spec's case 0 / 20), and the
     face report with the picture's change still to name (the advisor agent's guess: about 30 / 45): about 2,480
     designed with them, about 5,830 counted at 2.35 and 8,180 at 3.3, against his 8,400. Summed again at point 5's
     re-check; if the sum at 3.3 passes 8,400, it goes to him before code.
   - **His Brave list gains** section 6's step 8, each step first confirmed by a named cast (step d's casts or step g's
     tests) before it goes on his list.
3. **A player on higher ground or the ledge: Shoot's.** No other soldier reaches the page before Shoot's dummies
   (`plan-shoot-1.md:42-44`), and Shoot's risk 8 already names it (`plan-shoot-1.md:132-139`): the cursor's ray must meet
   the dummies' bodies as drawn (ADR 0001 part 5, quoted there), and a point on a body is no floor point, so the shot
   goes to it. His message makes it a must of Shoot's dummy step, with tests: a standing and a walking dummy on a raised
   floor near its edge, and the cursor on the body (the line to the body; red past the lip when the lip stops it), on
   the ledge's face (the line ends on the ledge) and on the floor below; and the end dot's colour on a body (his
   sandbox colours it on a dummy, the UPRIGHT-MARK reply says) as the sign that the aim is on a player. A dummy on
   raised ground (a spawn on a platform or a ledge) is a new setup for Shoot's step 4, whose dummies stand and walk in
   the flat lane (`plan-shoot-1.md:61`). These enter Shoot's re-sum before its step 1 (its risk 7) and its plan text at
   its re-check; nothing of them in 4d.
4. **Moving targets.** The page meets the bodies where it draws them each frame, so the crosshair shows what he sees.
   That the server tests what he saw is lag compensation, which is Slice 3's (the build plan's Part 6,
   `docs/reports/2026-11-17-build-plan-slice-1.md:899`; Shoot's section 4, point 2, `plan-shoot-1.md:85-86`), not the
   lag stop's: the lag stop (change-set 7, `:386-388`) predicts his own soldier. The plan's "again Lag's" for moving
   targets (`plan-4d.md:156-157`) is a slip, there since 30 November; his AIM-LINE-4 answer, the fix for moving with
   the lag stop, reads plainly on the bullet before it, his own soldier, which is the lag stop's. Nothing in 4d
   changes (no other soldier reaches the page), and the step-a entry for AIM-LINE-4 quotes his line whole and adds no
   claim that the lag stop brings lag compensation. His message may reopen Shoot's section 4, point 2 (walking dummies
   hit where the server has them until Slice 3): at Shoot's re-check, Shoot measures how far a walking dummy is drawn
   from where the server tests it at the click, and that number goes to him with the choice.
5. **The crosshair's size and the fade past the range: Shoot's.** The spread and the gun's range are Shoot's content
   (`plan-shoot-1.md:58`): the spread is 0 everywhere by his SPREAD-SIGHTS (b), so the size shows no spread until he
   tunes it; the SMG's range is 55 m. 4d draws no crosshair (the page keeps the browser's cursor: no `cursor` rule on
   the canvas, grep); a drawn crosshair, red when the shot stops short, comes with Shoot's page step and replaces 4d's
   red mark; Shoot's darker line while the gun cannot fire (its step 5) is set out together with the red. These enter
   Shoot's re-sum before its step 1 and its plan text at its re-check.
6. **The record.** The card carries one line: his aim reference (the saved text's path and sha256 025e71b0) and
   Shoot's items for its re-check (points 3 to 5). Step a gains a sixth DECISIONS entry, written by script from his
   saved message with its sha256 checked against the header: his 470-byte text whole, marked "(the builder chat's
   name)" as the window must-fix is, the screenshot described in the builder's words (its four labels) and kept outside
   git, and nothing in it recorded as decided beyond his words; the moving-target question stays open.
7. **Known and not asked** (section 6's last line): while he moves, the red can disagree with the server's shot by the
   same up to 0.35 m (his AIM-LINE-4 (a)).
8. **Two information lines in his next message,** each his to correct: red where the shot stops short rides in the aim
   line's pull request, with its cost as summed again at the re-check (section 8, point 6b: about 2,564 designed, about
   8,461 counted at 3.3, 61 over his 8,400; his Advisor's AIM-FIT (b): the stop line binds the build); and the
   moving-target correction of point 4. By his BOARD-LOOP they go through his Advisor, in the pull request's summary.

## 8. Point 5's re-check at main 08cd1ca8, read again at 67a3669b, #95's merge (revision 6, 2026-12-05; revision 7, the advisor agent's look and conditions): for the advisor agent's look, with its one look at the fixes of H1 to H3
_The level tool's two pull requests have merged (L1 as #92, f49ad3ba; L2 as #94, 08cd1ca8, 2026-12-05 10:45 UTC,
squashed at 60f1743f with the same tree), so his L1-ORDER is met; main was taken in by merge commit 735d4c6c, no file
changed. This is the re-check his 4 December item 4 puts before any code ("Until then, no code."). Nothing is built._

1. **The base, read again** (point 5's list; the reads in `aim-recheck-prestage.md` beside this file; read again at
   67a3669b by the advisor agent: `git diff --stat 08cd1ca8 67a3669b` names only #95's four files, c38f9458 against
   67a3669b no file, and every cited line below holds):
   - The map document: `shamble-map` version 1 (`crates/content/src/map.rs:25-26`); `crates/content/`,
     `content/maps/` and `content/movement/` unchanged since 015b899a (empty `git diff --stat 015b899a 08cd1ca8`). No
     mark entered the map document, so point 3's case does not arise.
   - The test scene: its 23 shapes unchanged; the window's place still free.
   - The movement version: 3 (`gun_height_m` 1.36), unchanged; with (b), step c2 takes it to 4.
   - Every cited line holds but two: `"aim-line"` in `build-checks.mjs` is now `:221` (was `:218`) and the marker
     list's line in `build-checks.test.mjs` is `:256` (was `:247`). `boot.ts:285-302`, `:290` and `:321` stand (L2's
     split kept their lines). Under `crates/`, only lane 2's `crates/sim/src/loop_rules/` (12 files) and `lib.rs`'s two
     lines changed: nothing in aim, shot, map or collision.
   - The count's base: main 67a3669b (#95's merge, the aim line's start), by `count-4c.mjs` (beside this file); with
     08cd1ca8 the count would take in #95's lines.
2. **"Stops short", the exact rule (H3, condition 3): rust-reviewer's short read, taken whole**
   (`rust-reviewer-short-rule.md` beside this file; its scratch in `rr-scratch/`, outside git; code read at main
   08cd1ca8). It replaces my draft (`short-rule-draft.md`), which tested only the face the cast reported: its High,
   wrong both ways on today's ramps. Against an oracle (a shot to the unrounded cursor point) my draft alone was wrong
   in 1,266 of 2,132,616 shots (seed 1) and 704 of 1,067,916 (seed 2), this rule alone in 0 and 2; on a millimetre
   map 55,413 against 621 of 2,366,730; on the largest map 985 against 123 of 599,974. The oracle was tuned twice
   after results (its note says so); with the plain 1 mm oracle, seed 1: this rule alone 50, my draft alone 1,178.
   - **The rule** (the simulation's, step c; repeated by the copy, step f; held by the vector, step e):
     `shot::stops_short` is true exactly when it is no keep case (no aim yet, `FACING_NEAR`, the 0.3 m keep: never
     short), the stop is a shape X with t < 1, and the aim is a floor aim or `!on_shape(X, S, P)`.
     `on_shape(X, S, P)` is (i) and (ii), with `HOLD` = 0.0055 m (f32 bits 0x3bb43958):
     (i) P lies in X grown by HOLD: X.min[k] - HOLD <= P_k <= X.max[k] + HOLD for x, y and z; for a ramp also
         above(P) <= HOLD * (length + height);
     (ii) S sees a face of X within HOLD of P: for an axis k, S_k < X.min[k] and |P_k - X.min[k]| <= HOLD, or
         S_k > X.max[k] and |P_k - X.max[k]| <= HOLD; for a ramp only its bottom, its two sides and its high end
         (its box top and its low end are no faces of the wedge), or the slope when above(S) > 0 and
         |above(P)| <= HOLD * (length + height). `above` is `enter_ramp`'s own expression (`collision.rs:233`).
     Operations: subtraction, multiplication, addition, absolute value, comparison; no division and no square root,
     so the copy repeats it in the same order in 32 bits with no new maths routine.
   - **The contract (its Medium):** D = P - S, not normalised; t counts multiples of D, so the shot is at P exactly
     at t = 1.0 (a box top met at a grazing 0.25 degrees gives t = 0x3f800000, not short). Where the plan says a
     unit direction and t in metres (`rust-reviewer-read-4d.md:160-169`), step c's text says this instead.
   - **HOLD's size (its Medium on my draft's slack):** a box face needs at least 4.9e-6 m past 0.005 m. Over 983,021
     corners of a millimetre grid the largest distance to hold was 0.00500488 m and the smallest real 6 mm lip
     0.00598145 m: 0.0055 m holds every aim point on its face and still calls a 6 mm lip short. The slope: the
     largest |above(P)| / (length + height) was 0.0048840 in the test scene, 0.0049947 on the millimetre map,
     0.0049881 on the largest map at 390 m.
   - **No face report (its Low):** `RayHit` stays `{ shape, t }`, so nothing hashed moves (`aim.rs:94-96` reads t;
     `world_proofs.rs:299-300` digests shape and t) and the 8 places that build a `RayHit` stay as they are.
   - **The symbols:** `shot.rs`: `HOLD`, `on_shape`, `stops_short`; `ShotPath` gains `aim_m` (P), `stop_m` (S + D * t,
     or the reach's end) and `short`; step g reads the three and does no arithmetic of its own. The copy: `HOLD`,
     `onShape`, `stopsShort` and `ShotPath`'s three fields. The vector's header carries `HOLD` by its bits.
   - **The vector's cases, each named:** condition 3's list (a box face head-on; a box top at a grazing angle under
     5 degrees; a ramp face at a grazing angle; a box face between whole centimetres, on a made map; the aimed
     shape's other face, `yard_platform_steep`'s top from the floor; the 5 mm lift; a seam with a tie to the other
     shape; no aim, `FACING_NEAR` and the 0.3 m keep; an aimed point beyond the line's reach; the window's three
     named casts), with rust-reviewer's four (`rr-scratch/cases-final.txt`): the ramp's edge, feet (43.29, 0, 0),
     aim (4329, 64, 1002), which my draft called short wrongly (2.01 cm); the seam, feet (40, 0, 12), aim
     (4501, 150, 1200), a short my draft missed (1.06 cm); the ridge, feet (-3.0423558, 0, -15.639034), aim
     (-412, 430, -549), missed (1.55 cm); the millimetre lip, a stop 18.40 m before P (t 0.6000048) that my draft's
     face test held, because it compared the face's plane only.
   - **What it cannot tell, said plainly** (for the advisor agent's ruling against condition 3's "no tolerance beyond
     32-bit slack where the aim point lies on its face"): HOLD is a distance across a face, never along the ray, but
     it holds on every face, so on a millimetre-grid map a lip 5.5 mm proud or less reads as not short (whole-
     centimetre maps, today's among them, cannot have one). Both rules miss a real short where the cursor is on a
     ramp's side or gable face and P lies within the slope's hold near a side the start does not see: 6,997 of
     2,132,616 shots (seed 1) and 3,468 of 1,067,916 (seed 2) on today's ramps; of them 2,810 within 1 cm and 6,629
     within 10 cm (seed 1), the largest 5.79 m (seed 1) and 6.22 m (seed 2). The 5 mm lift's stops on the aimed ramp
     at its feet after a side-face hit (97, seed 1; short in 56, the largest gap 4.32 m): the advisor agent worked
     about 4 of the 97 from their printed inputs (the soldier stands beyond the side face the cursor marks, so the
     shot crosses the slope first and short is right; the one stop at P, not short, is right), one pinned below; the
     rest unjudged. This rule's own two wrong answers in the scene: a straddle (the oracle stops on shape 15 at
     5.4 m) and a graze in roof A's plane. Not checked by it: a copy in TypeScript, the window's boxes (not at main),
     straddles (33,917 and 16,547, a different ray for both).
   - **Condition 3, amended by the advisor agent** (`advisor-recheck.md`, section B, its call; the rule meets
     condition 3's purpose, not its letter): HOLD, 5.5 mm across a face, holds on every face, box faces at whole
     centimetres among them, where condition 3 allowed only 32-bit slack. Its reasons: (i) needs P inside the stopping
     shape grown by 5.5 mm, and on a whole-centimetre map two box faces are 0 or at least 1 cm apart, so no lip a body
     could stand behind is held; ramps need the hold (their aim point lies up to 0.71 cm off the face); a per-face
     slack would add a branch that changes no case on today's maps. The rule's stated limits are its own: the graze on
     the aimed ramp (above; section 6's last lines), lips of 5.5 mm or less on millimetre maps, and straddles (a
     different ray). For Shoot: `on_shape` covers boxes and ramps; bodies need their own branch, judged at Shoot's
     re-check (its risk 8).
   - **Two more vector cases (condition 1), each with its answer, both checked by hand against the rule's text:**
     the graze on a ramp's own plane: feet (34.36142, 0.56000006, -8.737112), aim (-1200, 370, -684), P
     (-12.0, 3.7, -6.84) on the west gable of house A's north roof (`street_house_a_roof_north`); the shot meets the
     roof's east gable 6.11 m before P (t 0.868), while above(S) is 0.052 (S sees the slope) and |above(P)| 0.016
     lies within HOLD x (length + height) = 0.0237: not short, the documented limit (`rr-scratch/sweep-final.txt:109`,
     seed 2); and a lifted aim at a ramp's foot from beyond its side face: feet (35.773487, 0, 9.974558), P
     (41.17, 0.01, 4.0) on the gentle ramp's south side (`yard_ramp_gentle`, z 4); the shot meets the slope about
     7 cm before P (t 0.988; `sweep-final.txt:54`, seed 1); above(P) is -0.13 against HOLD x (length + height) =
     0.0275, and the faces S sees (the north side, 4 m off) hold nothing: short. Step c's tests confirm each answer
     by the rule's code; one that differs goes back to the advisor agent before step e.
3. **The picture's change for red (M1, condition 4).** `Picture.plainLines(points, count)` becomes
   `plainLines(points, count, colours)`: `colours` a `Uint8Array`, one index per segment into a fixed palette of two
   (`PLAIN_LINE_COLOURS`: 0 today's plain colour, 0xf2c230; 1 the red, a stand-in). `three-picture.ts` gives its one
   `LineSegments` a colour attribute made once (`PLAIN_LINES_MOST * 6` floats) and `vertexColors` on its material, and
   writes each drawn segment's two colours in the same call: no object, buffer or material made per frame (step h's
   heap test covers it), one draw call as today. `PLAIN_LINES_MOST` goes from 4 to 8: the line to the stop, the stop's
   dot (two short crossed segments), the red part, the aimed point's red mark (two), the upright mark: 7, one spare;
   change-set 8's tracers raise it again. Its callers pass their colours (boot.ts's development line goes in g; the
   aim line's `cast/line.ts` is the one caller). Tests: `line.ts`'s unit tests check each segment's points and colour
   for a short and a not-short path (the page's draw as a unit test of its points, `plan-4d.md` section 5); the
   picture's buffer write is engine-architect's at the close and seen in his Brave check (section 6, step 8). About
   15 code / 20 tests. The one exception to section 2, item 3 and point 9. **The colour (the advisor agent's condition
   8):** three's node material multiplies its own colour by the vertex colour (three 0.187,
   `node_modules/three/src/materials/nodes/NodeMaterial.js:841-869`), so the material goes white, and
   `PLAIN_LINE_COLOURS` lives in `three-picture.ts` as `THREE.Color` working values (0xf2c230 and the red, each
   through `THREE.Color`'s own conversion; `picture.ts` names only the indices, 0 plain and 1 red): the plain line
   renders as 0xf2c230 does today. Engine-architect checks this at the close.
4. **The scan's fix ships first, as its own pull request** (his Advisor's routing of 11:18 UTC, in my words: bugs
   before features, one change-set at a time; the aim line starts from the main its merge makes). l2-scan-gaps
   (SEC-L2-1's remainder) was built on this branch (9fd559d2 to 0092e80d, the close); nothing of it is in the aim
   line, and its 75 lines are not in this pull request's sum. At the aim line's start: point 1's base read again at that main (it
   changes only `sources.spec.ts`, STATUS, the archive and REPO_MAP), and the count's base set there.
5. **The first STATUS commit, a1 (docs and #95's test lines).** l2-scan-gaps' row under "In flight" rewritten as merged
   (#95, main 67a3669b, squashed at 0092e80d); SEC-L2-1's
   remainder and SEC-L2G-1 recorded as closed by the advisor agent's look at its head 0092e80d (APPROVE, risk tier 1,
   class ready; `.gate/notes/l2-scan-gaps/advisor-look.md`), in the line "From L2's one review pass" and the row; that
   look's Lows as one line there: `||=` and `&&=` are refused but not planted (plant them in the next change-set that
   touches the scan), and a member key in parentheses (`window[("name")]`) passes main and head alike, an
   observation within the scan's stated limit; the aim line's row after it, not yet opened; lane 1's line under
   "Next" (the aim line now). By his Advisor's relay of his answers of 5 December, 16:33 Amsterdam (PLAY-TAB: keep;
   lane 3 records it in DECISIONS), #94's row drops "his veto open" for route (b), but only by citing PLAY-TAB's
   DECISIONS entry on main; until that entry is on main the words stay, and step k changes them (the advisor agent's
   condition 4). With them, #95's three Lows (point 6b): the two plants (`||=` and `&&=`), each shown refused; the
   "Not read" words in `sources.spec.ts`'s header, naming only the forms a probe on the head shows passing
   (`window[("name")]` and a key under `as`, each probed); its REPO_MAP row if its wording moves; and the row's
   wording line. The probe's and the plants' output goes to the advisor agent's look at the final head (no fourth
   reviewer). a1 also adds the `camera.rs` comment Low (`camera.rs:10-12`, `:46-48`, fixed at that file's next
   change) to the sights' line under "Open findings and marks" (condition 5). So a1 is docs and those test lines.
   STATUS stays at 100 lines: a
   merged row that is history only by then moves to the archive's new five-column table by script, byte for byte
   (L2's #94 row; #92's keeps the roads room's place in lane 1's order while that stands).
6. **The size, summed again** (designed lines, code / tests, estimates from reading, all mine): section 7's 2,403
   (section 3's 2,253 with section 7's named 40 / 110), plus point 2's rule (in Rust `on_shape` and `stops_short`,
   about 40 / 60 with its unit tests and the four named cases; in the copy about 35 / 20, the vector holding the two
   equal) and point 3's picture (about 15 / 20): about 90 / 100 more, about 2,593 designed. That is about 6,095
   counted at 2.35 and about 8,557 at 3.3: past his 8,400 by about 160. The face report of the advisor agent's guess
   (30 / 45) is gone; the rule that replaces it is longer. By section 7's rule the size goes to him through his
   Advisor before any code (point 8). l2-scan-gaps' 75 lines are its own pull request's (point 4).
6b. **The fit (his Advisor's instruction after #95's merge, about 13:15 UTC, in my words):** his 8,400 (SIGHTS-CUT
   (a)) stays; fit the plan under it at 3.3, about 50 designed lines cut or moved to slopes; name what moved; then the
   advisor agent's review; if it cannot fit without cutting one of his asks, tell his Advisor which. Also: a1 takes
   #95's three Lows (plants for `||=` and `&&=`; a member key in parentheses or under `as` named under "Not read" in
   the scan's header; the wording line), about 0 / 3 designed.
   - **The room:** 8,400 / 3.3 = 2,545 designed; the sum with the Lows is about 2,596: about 51 to cut or move.
   - **Not movable (his asks, with their sources):** the red and the height line, both, and the ledge of a cliff or
     hill told apart reliably (his aim reference, `his-words/mustafa-2026-12-04-aim-height-and-collision.md`): so the
     rule's ramp branch and its cases stay; the close aim in the aim line (AIM-CLOSE-WHERE (b),
     `his-words/mustafa-2026-12-04-after-the-84-answer.md:8`); the window must-fix; the upright mark (UPRIGHT-MARK,
     his 4 December item 4); his figure. No test is cut (his words of 2026-11-29: "You cut paperwork and never a
     test."); a test may move only with the code it tests.
   - **To examine, each with its designed lines (IN PROGRESS):** step b, the stand-in's gun bar (a page placeholder;
     is it part of his height ask?); the development line's marker and its test (5 / 5); the export (10); c2's "pull
     share's lower end" (point 10: does it need the keep?); the four shadows of step e (tests: they move only if
     their code does); whether any estimate of point 6 is double-counted against section 7's 25 / 50 (the red part,
     the dot, the mark, `PLAIN_LINES_MOST`) and point 3's 15 / 20. A tighter estimate is not a cut and is not
     offered as one.
   - **Found so far (to be counted from the files):** (1) the lower end of `pull_share_per_step`
     (`crates/content/src/movement.rs:42`), a sights' Low that rides in c2 only because c2 changes the table's
     version (point 10): to slopes, which takes the table to version 5 anyway; about 5 / 10. (2) `camera.rs:10-12` and
     `:46-48`, comments only, riding in step a (point 10): to slopes; about 6 / 0. (3) Step b, the stand-in's gun bar
     at the gun's height with its tie (point 8; `stand-in.test.ts:14-19`, `render/soldiers.test.ts:59-76`): about
     5 / 20, but moving it leaves the line starting above the stand-in's bar in his Brave check, a visible mismatch:
     offered only with that said. Together about 46, short of 51: if nothing else is found, his Advisor is told
     which of his asks would have to move (the candidates by size: the upright mark, 15 / 30; the close aim back to
     slopes, about 250, which would put slopes past his 3,300).
   - **Result (14:30 UTC; revision 7 corrects its wording):** step b stays. Today's bar spans 1.21 to 1.29 m of the
     stand-in's 1.8 m drawing (`stand-in.ts:9`, `:15`, `:18`; the body is 1.8 m, so the scale is 1), 7 to 15 cm under
     the shot's start at 1.36 m, its tip 11 cm under. Without b the line would either start 11 cm above the bar's tip,
     or slope up 11 cm from it to a level shot, so a level shot would read as aiming up: against his words of 29
     November, "it starts at the gun's tip" and "it agrees with the shot" (`plan-4d.md:25`). Moved to slopes: (1) and
     (2), about 21. Corrected, not cut: point 3 counted again the line's tests of points and `PLAIN_LINES_MOST`, which
     section 7's 25 / 50 holds (about 11, an estimate the advisor agent could not check). The Lows of #95 add about 3.
     Sum: about
     2,564 designed, about 8,461 counted at 3.3: about 19 designed (61 counted) over his 8,400. It does not fit without
     one of his asks: the smallest is the upright mark (15 / 30); moved to slopes it brings the aim line to about
     8,312 and slopes to about 1,021 designed, 3,369 at 3.3, past his 3,300 (SLOPES-350 is asked when slopes comes).
     Asked of his Advisor (AIM-FIT) before the advisor agent's review.
   - **AIM-FIT: (b), ruled by his Advisor** (its reply of 15:18 UTC, said again at 16:18 UTC; in my words): the stop
     line binds the build, not the estimate. Every ask of his stays, the upright mark included; the 21 lines stay moved
     to slopes; if the build reaches 8,400 counted lines, stop and ask his Advisor before going past. The moved lines
     are named in slopes' plan and join its size question when slopes comes: (1) the lower end of
     `pull_share_per_step`, about 5 / 10, and (2) `camera.rs`'s comments, about 6 / 0. The advisor agent's condition 2
     adds a count before g (point 7), sent to his Advisor as one line; its condition 3 (the moves under (a)) does not
     arise. Closed in the card.
7. **The order and ratings against the model running now** (Opus 5.5 at max; MODEL-FLAG: Fable 5.2 only for
   first-rated steps; 8B's ask until Sunday; today is Saturday 5 December): a1 STATUS (second), a2 the rest of step a
   (second), b (second); at b's green boundary the next step, c, is first: the 8B ask
   to the advisor agent then (its preview: none of g, h, j or k can go before c without changing a step's content);
   if no, "MODEL: the next step c is rated first and waits for Sunday". His Advisor's relay of his answers of
   5 December (SUNDAY-MODELS: yes): the switch to Fable on Sunday stands; SLICE1-DATE: the end of December, "with
   Builder V7 only on Walk and Shoot". His speed rules, as relayed: hourly check-ins through the night, going on
   with any clear next step that needs nothing from him or his Advisor. **The count (the advisor agent's condition 2,
   with AIM-FIT (b)):** at each green boundary from c on, `count-4c.mjs` against main 67a3669b; at f's green boundary,
   before g, the steps left (g, h, j, k) projected at the larger of 3.3 and the ratio measured so far; if the
   projection passes 8,400, stop and ask his Advisor before g, while the upright mark is still unbuilt (sent to it as
   one line, 16:23 UTC). His Advisor's own rule stands beside it: at 8,400 counted lines in the build, stop and ask
   before going past. No test is cut to stay under.
8. **To him, through his Advisor** (his BOARD-LOOP: this chat asks him nothing): the size if the sum at 3.3 passes
   8,400 (section 7's rule), and section 7, point 8's two information lines. The size went (AIM-FIT, about 14:50
   UTC) and is ruled (b) (point 6b); the two information lines ride in the pull request's summary.
9. **Asked of the advisor agent:** its one look at the fixes of H1 (section 6, step 8), H2 (section 7, point 4) and
   H3 (point 2 here, with what the rule cannot tell, against condition 3); M1 (point 3); the STATUS commit (point 5);
   the re-sum and whether it goes to him (point 6); the order (point 7).
10. **Its look (revision 7):** APPROVE (`advisor-recheck.md` beside this file, started about 15:55 UTC, written by
    16:20 UTC, at main 67a3669b); H1, H2 and H3 fixed (condition 3 amended, not met: point 2); M1 fixed, with its Low
    L1 (point 3); a1 and the order approved; the re-sum's figures each checked at their sources; AIM-FIT was his
    side's call, its verdict holding under either answer, (b) recommended with a count before g. Its conditions,
    each written in: 1 point 2's two cases and the amendment; 2 point 7 (and 6b), the one line sent; 3 not arising
    under (b); 4 and 5 point 5, section 4's point 10 and section 5's rows a and c2; 6 section 6, step 8; 7 section 6's
    last lines and section 7, point 2; 8 point 3; 9 points 1, 2 and 6b and section 7, point 8. Its findings were two
    Mediums (M-A, the stop placed where only tests are left: condition 2; M-B, the known misses reaching him
    nowhere: condition 7) and eight Lows, all met by those conditions. What it did not verify: its section F (the
    sweep not run again, read with its hashes matched; no TypeScript copy; the probes and plants; 3.3's scope for
    `content/` lines; every estimate; the relays; the UPRIGHT-MARK reply; the cursor beyond the thin wall, worked
    since in node, section 6, step 8; the rendered colour in WebGPU and WebGL 2; 93 of the 97 lift cases).
