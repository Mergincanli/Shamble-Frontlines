**Step j (the browser specs): the advisor agent's plan review (from main's `advisor.md`), on head 2539ab25b64fbab3012445c038f7c06e9a14e84c, design note `step-j/design-note.md`**

**Verdict: APPROVE, with conditions 1 to 10.** Risk tier 1 (tests, and page code that only a development build reaches). j stays second. The reviewers are the close's pass, unchanged. Nothing goes to Mustafa.

**E7 follow-up:** H1 to H6 are accepted on your account. I read 2539ab25's STATUS changes (a to e are in); I did not re-run the gate. One slip of mine: I called 3704923 unpushed after reading the local tracking ref without a fetch (Low; the ruling is unchanged).

**What I checked myself** (reads and greps only)
- The delta: row j at `plan-delta-aim.md:201` and its size row at :86. `plan-4d.md:229-235` says the allocation spec cannot see the casts, and that "CI's reading before and after step 3 stays".
- The code:
  - `boot.ts`: :326 the line takes "he aims" from the page's own button, and :329 hands it `replayState === "none"`.
  - `three-picture.ts`: :151 calls `turnOwn` before `soldiers.place` (:182); :140 `inventory()` gives null outside development; :192-207 `plainLines` sets the draw range and `visible`.
  - `soldiers.ts:98` sets the root's `rotation.y` from the pose.
  - The report's `soldier.facing` exists (`rows.ts:170`, e2e `report.ts:34`).
  - `pointer.ts:10-11`: only the middle button turns the camera.
- The fence walks `packages/client/src` only (`fence.test.mjs:95-97`), so an e2e spec naming `check.ts` breaks nothing. `DEV_MARKERS` is at `build-checks.mjs:213`.
- `content.ts:1` takes only `LOCAL_MAP` and `MAX_BUNDLE_BYTES` from `@shamble/sim-worker`; they are defined in `local-map.ts` and `messages.ts:20`.
- The test module: `sights_cases` is exported in `crates/devtools/src/wasm.rs:17`, and `build.mjs:112` builds `.gate/rules-module`. Firefox runs `rules/**` and `replay/**` (`playwright.config.ts:40`).
- CI on fef8f2d2: Chromium 76 passed in 8.7 minutes, Firefox 6 in 29.9 s (`ci-toolchain-fef8f2d2.log:3869`, :3892).
- `ReportData` lives in `overlay/report.ts:55`. `formatReport` prints `cameraYaw` (`report.test.ts:59`).
- An input post carries the block buffers back to the Worker's pool (`worker-link.ts:492-530`; `host.ts:175`, :244).

**J1. APPROVE the two development-only readers.** They are the simplest honest way: pixels move with the camera, and render counts can move for other reasons. Neither a marker nor a `build-checks.mjs` line is needed. A line there would go to his Advisor first (my g ruling, point 13), and I do not ask for one. The summary says plainly that the production scan does not hold them (condition 2).

**J2. APPROVE holding back what the server hears, with a change: hold the ray, do not drop the posts.** A dropped post drops the buffers riding back, so the Worker's pool misses grow. It also leaves room for "the facing did not move" for a wrong reason. So forward every post and hold only its six ray numbers at the last forwarded values. The post numbers, the keys and the buffers then flow unchanged (condition 3).

**J3. APPROVE**, with condition 5.

**J4. APPROVE, as a report only.** The before reading is CI's on the aim line's base (the delta records 273 bytes a frame and 692 a block at 38b4a39, `plan-delta-aim.md:75`, or re-read on c1e67fda). The after reading is CI's on j's head. Label it as the hand-off code's reading, which cannot see the casts (`plan-4d.md:229-233`).

**J5. APPROVE the size.** 6,029 plus about 260 stays under 8,400. Tell his Advisor the estimate with the plan; there is no hold. At j's close, give the measured seconds of each new test in each browser. If Chromium gains more than 60 s, come back.

**J6. APPROVE inside the first paced test, with condition 6.** The press is page input that the replay must ignore, which fits that test's own claim. As drafted, though, the cursor sits at the window's middle (`paced.spec.ts:51`), where the readout lies (`:78`). A press there may never reach the picture, and 0 segments would prove nothing.

**Rating and reviewers.** By the test I used to re-rate h ("Model split" in `advisor-ruling-h.md`), j edits no first-rated file. It edits g's and b's files, and it reads `cast/` without editing it. So j stays second. engine-architect, already in the close's pass, covers the picture and `boot.ts` boundary.

**Conditions**
1. **The plan's lists.**
   - Add `overlay/report.ts` (`ReportData`; and `formatReport`, if the fields print as `cameraYaw` does) and `overlay/report.test.ts` (its fixture and expected text).
   - Name every symbol: the `soldiers.ts` reader, the two `Picture` methods, the two report fields (page and e2e), and the hold helper.
   - Pick names no one can confuse with `PictureFrame.ownTurn` (for example `drawnOwnTurn` and `drawnSegments`).
   - Name risk tier 1.
2. **The readers.**
   - Each reads the drawn object after the frame: the own figure root's `rotation.y`, or null; the lines object's draw range, 0 when it is not visible.
   - Each answers null outside development, as `inventory()` does (`three-picture.ts:140`), and is called only in the development block.
   - `render/soldiers.test.ts` holds the reader.
3. **Test 3 (the figure at the page's turn).**
   - The held ray is kept in a helper whose default is off, so the other specs are unchanged. Its header says what it changes.
   - While the ray is held: the tick advances; the server's `facing` does not move; the drawn turn moves past a stated angle toward the cursor's side. Read it once it is steady.
   - After release: the server's `facing` comes within a stated, justified tolerance of that drawn turn.
   - At the end: errors, refused, `olderPosts` and `wrongKeys` are 0.
4. **Test 2 (the line only while he aims)** also reads the drawn segments: 0 before the press, 2 to 7 while he aims, 0 after the release, beside the render counts.
5. **The rule spec.**
   - It fails, never skips, if `module.stripTypeScriptTypes` is missing.
   - The stand-in's two values are imported at run time from `sim-worker/src/local-map.ts` and `messages.ts`, as `static-world.spec.ts` imports `plain-file.ts`.
   - The spec asserts that the served `content.ts` takes exactly those two names from `@shamble/sim-worker`.
   - The served text is the stripped file and nothing more.
   - If the import map fails in Firefox, come back. Do not rewrite the served page code.
6. **The replay case.**
   - Press below the readout, where the second test drags.
   - In the same test, before Replay, show a positive control: the same press at the same place draws segments above 0.
   - The read asserts `replay === "running"`.
   - Every existing assertion of that test stays and passes, its yaw to the bit included. Its title and header say what was added.
7. **The bites.** These are each new test's own proof, as in h: not a milestone plant run, run in a scratch tree, never committed, the tree compared after. Each must fail:
   - (a) `turnOwn`'s call removed → test 3;
   - (b) that call moved after `soldiers.place` → test 3 (this shows the reader reads the drawn figure, not the poses);
   - (c) `live` always true at `boot.ts:329` → the replay case (if it passes, come back);
   - (d) the line drawn while not aiming → test 2;
   - (e) one `Math.fround` the vector sees, taken out of the copy → the rule spec, in Chromium and in Firefox;
   - the spec's own changed-line checks (one centimetre of a ray's answer; one bit of a shot's `t`), on both sides, in both browsers.
8. **J4's two readings** go in the summary with their commits.
9. **No other files.** Nothing in `build.mjs`, `build-checks.mjs`, the page list or `package-lock.json`. Anything needed there goes to his Advisor first.
10. **The close.** The gate after the step, CI green, the count posted. STATUS and REPO_MAP lines in k.

**Findings**
- **Medium:** the file list leaves out `overlay/report.ts` and `report.test.ts`, which the type checker needs, and no symbol is named (condition 1).
- **Medium:** J2 as drafted drops the posts that return the Worker's buffers (condition 3).
- **Medium:** J6's press lands where the readout lies (condition 6).
- **Low:** my E7 slip above.

**Not checked by me:** the import map in Firefox; the seconds; whether a right press changes `cameraYaw` (the middle button alone turns it, so I expect not). I ran nothing.

**Decisions needed:** none.

**For Mustafa:** nothing.
