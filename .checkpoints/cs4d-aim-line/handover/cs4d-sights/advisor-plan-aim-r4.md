# Advisor agent: plan review of the aim line's delta, revision 4, section 7 only (2026-12-04, evening)

**Verdict: REVISE, text only. No ESCALATE.**
- Red where the shot stops short belongs in this pull request (my call), built by design (i).
- Apply conditions 1 to 12 (section E) to section 7 as written.
- Three findings are High (H1 to H3). Their fixes get my one look, on those fixes only, at point 5's re-check (which
  comes back to me before any code anyway), or sooner if the builder sends them.
- Nothing is built. L1-ORDER and point 5's re-check still come first.

Reviewed: `plan-delta-aim.md` revision 4 (sha256 d0983f3c...572f, 32,325 bytes), section 7 (lines 220-279), against
the worktree at c9bf87c (code at main 015b899a; main is now 684399a, lane 2's preview links only).
- His saved message: its text part checks: 470 bytes, sha256 025e71b0...1ab1, the header's own figures.
- The screenshot checks: sha256 4c778bfe...0afc. I viewed it: another game's two pictures with four labels.
- I read no message-board text, and this file holds none.

## A. Findings (CLAUDE.md's scale)
- **High, H1: the new Brave step cannot pass.** Section 7, point 2, "His Brave list gains", says: "from the low side,
  aim at the floor beyond the cover wall: the line stops at the wall".
  - `street_cover_wall` tops out at 1.0 m (`content/maps/test-scene.json`, max y 1). The gun is at 1.36 m
    (`content/movement/soldier.json:9`).
  - Aiming at the floor, the line runs level at 1.36 m, so it passes over the wall. rust-reviewer measured exactly
    this: "a level shot over the 1.0 m wall" (`rust-reviewer-read-4d.md:156-157`).
  - Every floor in the scene is at 0 around that wall, so it has no "low side".
  - He would see no red and take it for a bug, or a session would bend a test to fit. Condition 1.
- **High, H2: point 4 puts lag compensation in Lag. The plans put it in Slice 3, and its own citation says so.**
  - Point 4 says: "That the server tests what he saw is lag compensation, Lag's". It cites plan-4d.md:156-158 and
    "Shoot's risk 2 (`plan-shoot-1.md:85-86`)".
  - Those Shoot lines say the opposite: "lag compensation stays out until Slice 3 (the build plan, :899)".
  - The build plan agrees. Part 6, "Stays out until Slice 3", lists "lag compensation (the history of hit volumes,
    the rewind, its cap)" (`docs/reports/2026-11-17-build-plan-slice-1.md:899`). ADR 0001 lists it under Slice 3
    (`docs/adr/0001-multiplayer-netcode.md:1790-1791`).
  - Lag, change-set 7, is "Prediction and reconciliation" and the interpolation buffer for the other soldiers
    (build plan, `:386-388`).
  - The two plans already disagreed when he answered AIM-LINE-4.
    - The phrase "again Lag's" entered `plan-4d.md` at 23ad312 (2026-11-30 00:03 UTC; `git log -S`).
    - At f27bbe6 (00:36 UTC), the last plan revision before his answer at 16:11 UTC, the AIM-LINE-4 question points
      to section 4, which holds the phrase, and its option (a) reads "exact standing still, whole at Lag".
    - Shoot's plan at the same commit says lag compensation stays out until Slice 3, "as my five lines said and he
      agreed".
    - Slice 3 is right. My approvals of revisions 10 and 11 missed the slip.
  - On the plain reading, his "the fix for moving comes with the lag stop" (plan-4d.md:335) answers the "While he
    moves" bullet (`:150-155`), which is about his own soldier. That part rightly belongs to Lag.
  - I do not claim his answer rested on the slip. I do claim the delta repeats it, against its own source.
  - On 4 December he calls moving-target detection "very important", so the next thing he is told must be right.
  - The label "risk 2" is wrong too: `:85-86` is section 4, point 2. Risk 2 (`:121-122`) is the block's layout.
  - Condition 2.
- **High, H3: the "short" rule is not written anywhere, and the sketch fails in both directions.**
  - The delta says "So the exact rule is the Rust read's", but no Rust read defines it. rust-reviewer's 4d read
    defines no "stopped" (grep). The only mention is engine-architect's note that leaves it open
    (`engine-architect-read-4d.md:135`).
  - The rule goes into step c, which is rated first. A first-rated step cannot be built from a sketch.
  - **When the sketch says "short" wrongly.** Its 2 cm along the ray fails at a grazing angle. That happens only
    where the rounded aim point can lie off the face it is on:
    - ramp faces: up to 0.5 x (|n_y| + |n_h|), at most 0.71 cm. That covers today's two roofs and the two yard
      ramps;
    - box faces that sit between two whole centimetres. The corner grid allows millimetres (`map.rs:10`, `:56`).
  - On a box face on whole centimetres (every box face in today's test scene), the aim point's coordinate across the
    face rounds onto the face itself. So the cast meets the point at `aim_m`, within 32-bit slack. (`aim.rs`'s
    `whole_cm` and `aim_point`: each part is rounded from the hit point.)
  - **When the sketch misses a real "short".** Its 2 cm hides a real lip closer than that. In Shoot, a body that
    stands just behind a ledge's lip is exactly his "higher ground or ledge" case. A tolerance large enough to absorb
    grazing hides that case.
  - So the rule almost surely needs the face the cast met. `RayHit` holds only `{shape, t}`
    (`crates/sim/src/collision.rs:96-99`). Reporting the face is cast arithmetic, which settles (i).
  - Condition 3.
- **Medium, M1: red has no way through the picture today.**
  - `plainLines` is one `LineSegments` with one material of one colour (`render/three-picture.ts:74`; `PLAIN_LINE`
    0xf2c230, `:25`). Its interface takes points and a count only (`picture.ts:143`).
  - Red segments need a colour per segment, a second object or a second method: a change to `Picture`, which
    engine-architect reviews.
  - Section 7 names no symbol for it. Section 2, item 3 ("needs no new picture method") and point 9 ("keeps
    plainLines' current material, colour and width") now read wrong for the red part.
  - Condition 4.
- **Medium, M2: what Shoot inherits lives only outside git.**
  - This delta and his saved 4 December words (text and screenshot) are under `.gate/notes/`, which git ignores
    (`git check-ignore`). A seat move or a lost container loses them, and with them points 3 to 5 for Shoot.
  - Condition 5.
- **Low, L1:** point 1 dates his words "of 2 December". `plan-4d.md:340` sits in his 30 November message
  (`plan-4d.md:320-323`; `his-words/mustafa-2026-11-30-eight-answers.md`). The quote is right; the date is not.
  It rides in condition 6.
- **Low, L2:** point 1 settles from the screenshot where the upright mark stands when the shot stops short ("it
  stands under the shot's stop"). His 4 December item 4 says "Follow that reply at step g", and section 4, point 13
  already lists "where it stands when the level line is stopped short" as the reply's. It rides in condition 6.
- **Low, L3:** the size parts sum to 40 / 110, not 45 / 110: 2,403 designed, 5,647 at 2.35, 7,930 at 3.3 (470 left).
  Missing from the sum: the copy's `stopsShort`, the face report in Rust and in the copy (H3), and the picture's
  colour (M1). My rough guess for them is 30 / 45 more, about 2,480 designed and about 8,190 at 3.3. That is still
  under 8,400, but close. Condition 7.
- **Low, L4:** "at most 0.87 cm off the surface" is credited to `engine-architect-read-4d.md:132-135`, which says
  0.5 cm. 0.87 (0.5 x sqrt 3) bounds no face our shapes have: box faces are square to the axes, and ramps rise along
  x or z (0.71). It rides in condition 3.
- **Low, L5:** Shoot's step 5 already colours the aim line: darker grey while the gun cannot fire after a sprint,
  brighter once it can (`plan-shoot-1.md:62`; his wish of 30 November, `plan-4d.md:327`). The red and the grey must
  be set out together at Shoot's re-check. 4d's red mark at the aimed point gives way to Shoot's drawn crosshair.
  Condition 8.
- **Low, L6:** point 3 has the items written into Shoot "at its re-check, before its step 2". Their lines must enter
  Shoot's re-sum before its step 1 (its risk 7, `plan-shoot-1.md:129-131`) so that his stop lines see them.
  Condition 8.
- **Low, L7:** the section's "Known and not asked" (section 6) covers the line while he moves. Red carries the same
  gap: the line is worked out from where he is drawn, the shot from where the server has him. Condition 9.
- **Low, L8:** LOOK_V2's one whole-word "red" is §1's line 8, not its title (line 1). "The 1 cm lift" (section 7) is
  "the 5 mm lift" in section 2, item 1: one name for one thing. No edit is required.

## B. Rulings on the five questions
1. **Point 2, red where the shot stops short: in this pull request. My call; no ESCALATE.**
   - **Why it is mine:**
     - SIGHTS-CUT (a) split 4d's planned steps into three pull requests by section 3's table (`plan-4d.md:395`). Red
       is no step of that table. It is new work from his newest word, joined to the pull request whose subject it
       is. Nothing moves between pull requests.
     - His 30 November must-fix already asks the line to show "whether you aim into something or over it", and to
       follow the aim through gaps (`plan-4d.md:340`). Red says the same thing more plainly.
     - The crosshair half stays with Shoot, since 4d draws no crosshair. Shoot's page step stays whole.
     - His stop line holds at the last sum (L3). If any re-sum passes 8,400 at 3.3, it goes to him before code.
     - The pull request needs his go and his Brave check anyway.
   - **Design: (i).** "Short" is defined once in the simulation (`shot::stops_short`), mirrored by the copy
     (`stopsShort`) and held by the vector, in steps c, e and f, all rated first. Step g reads a yes or no and stays
     second. (ii) cannot work:
     - A plain comparison in g is wrong in both directions (H3).
     - The right rule needs the face the cast met, which lives in the cast. Building it in g would make g first and
       leave it outside the vector.
   - **The ratings hold:** c, e and f first; g second. g stays second only if `shotPath` hands it the stop point,
     the aimed point and the yes or no. If g turns centimetres into metres itself, that is rounding, so that part
     is first (condition 9 of my first review).
   - **The sketch and its two hard cases:**
     - The other face is stated rightly. Aiming at the steep platform's 1.5 m top from the floor, the shot rises from
       1.36 m and meets its side.
     - The grazing number is right: 0.5 / sin 5 degrees is 5.74 cm. Its premise needs a narrowing: only ramps and
       box faces between whole centimetres put the aim point off its face (H3).
     - Missing cases: no aim, `FACING_NEAR` and the 0.3 m keep, where no aimed point lies on the shot's path; a
       seam, where a tie goes to the other shape (the gentle ramp's top edge against its platform at x 45; the
       window's pieces share the faces at z 13 and 13.2); and a reach shorter than `aim_m`. Condition 3.
2. **The placeholder look: within his words and LOOK_V2. Not a look decision.**
   - "Don't wait for the look" and "all with the placeholder look" are his (walk results, item 7;
     `plan-shoot-1.md:12`).
   - "Red" is his own word ("red when collision occurs") and his screenshot's colour.
   - LOOK_V2 says nothing on an aim line, a crosshair or the interface. Grep for crosshair, aim, HUD, interface and
     reticle: no hits. Whole-word "red": one hit, "Red Alert 3" at `docs/LOOK_V2.md:8`.
   - The hue, the dot and the mark are stand-ins. "Our own style" is recorded as open for Look, never decided here.
   - He sees it on his Brave list (escalation category 1). Condition 10.
3. **Points 3 to 5: recording them for Shoot's re-check is enough. Shoot's plan gets no delta now.**
   - Shoot cannot start before 4d's three pull requests.
   - Its own reads come first: netcode-architect on other soldiers in the snapshot and the block; rust-reviewer on
     the cast against hit volumes (`plan-shoot-1.md:109-114`).
   - Its risk 7 re-sums it before step 1 (`:129-131`), and its risk 8 already holds the cast that meets bodies
     before step 2 (`:132-139`). A delta written now would be redone after those reads.
   - **But the record must be one Shoot inherits:** M2 and conditions 5 and 8.
4. **Point 4: his words do not reopen AIM-LINE-4 (a) for this pull request. No ESCALATE now.**
   - Nothing in 4d changes with his answer. 4d has no moving target on the page: "no other soldier reaches the page
     at all" (`plan-shoot-1.md:42-44`). His answer reads "good enough for 4d" (`plan-4d.md:335`).
   - But the delta's reason, "Lag's", is wrong (H2).
   - What his 4 December words could reopen is Shoot's section 4, point 2: "A walking dummy is hit where the server
     has him, a little ahead of the picture: lag compensation stays out until Slice 3", which Shoot's plan says he
     agreed to in its five lines (`plan-shoot-1.md:16`, `:85-86`; I did not read the five lines themselves). That is
     Shoot's, which is one more reason it is not reopened here.
   - Whether walking dummies must be hit where they are drawn before Slice 3 is his, and it is Shoot's question.
     Put it to him at Shoot's re-check, with Shoot's measured gap (where a walking dummy is drawn at the click,
     against where the server tests it, in the local build) and its options. One possible option, to name and not
     to recommend now: bringing lag compensation forward from Slice 3, a change to the netcode order.
   - Until then, he gets one information line now (condition 2).
5. **Section 7 against the files:** H1, H2, H3, M1, L1 to L8. His words are quoted nowhere in section 7; it says
   them in the builder's words, which is fair. "Very important", the four labels and "both" are as he wrote and as
   the picture shows.

## C. What I checked myself
- His text's size and sha256 (python -I, the body after the header's rule line: 470 bytes, 025e71b0...1ab1), and the
  screenshot's sha256 (4c778bfe...0afc).
- The screenshot, viewed:
  - the left picture's crosshair has a yellow tick under it, labelled "Aim Height";
  - in the right picture the line is white up to a white dot at the collision, a yellow tick hangs under that dot,
    and the line runs red from there to a red crosshair.
- At 94055a82:
  - `plan-4d.md`: lines 130-200 and 320-360;
  - `plan-shoot-1.md`, whole;
  - `rust-reviewer-read-4d.md`: lines 110-200;
  - `engine-architect-read-4d.md`: lines 110-160;
  - a grep of all four for "free line", "colour", "red", "stopped" and "crosshair".
- Code:
  - `crates/sim/src/aim.rs`, `whole_cm` and `aim_point`;
  - `crates/sim/src/collision.rs`: `RayHit` (`:96-99`), `enter_box`, `enter_ramp` and `cast_ray` (`:434-472`);
  - `crates/content/src/map.rs:10`, `:44-56` (corners on millimetres, bounds on centimetres);
  - `packages/client/src/picture.ts:81-82` and `:141-143`; `render/three-picture.ts:25`, `:69-77` and `:179-185`;
  - no `cursor` rule on the canvas. The only ones are `camera/panel.css:40`, `:65`, for the panel.
- Content: the test scene's shapes, listed (`street_cover_wall` 1.0 m; `yard_platform_steep` 1.5 m; `yard_thin_wall`
  2.5 m), and `content/movement/soldier.json:9` (1.36).
- Lag compensation's place:
  - the build plan, `:386-397` (change-set 7) and `:893-899`;
  - ADR 0001, `:1785-1791`;
  - a grep of docs/ on main.
- `docs/LOOK_V2.md`, whole-word and keyword greps, and lines 1-3 and 25-64 read.
- His 4 December "after the #84 answer" message: AIM-CLOSE-WHERE (b), and UPRIGHT-MARK "Follow that reply at step g".
- The arithmetic, in python -I:
  - 0.5 / sin 5 degrees = 5.74 cm;
  - the ramp bound 0.71 cm, against 0.87;
  - grazing at the 1.5 m top 2 m away (4.0 degrees) and at the 1.0 m top 5 m away (4.1 degrees);
  - the size sums.

## D. Not checked
- The UPRIGHT-MARK reply: not read. The delta's claims about the reply are unchecked.
- Whether the face-based rule can be written in the copy's 32-bit order without new maths routines. That is for the
  builder at point 5's re-check.
- The real gap for a walking dummy in the local build: Shoot measures it.
- The extra lines guessed in L3 are a guess.

## E. Conditions (text edits to section 7; the Highs' fixes get my one look at point 5's re-check)
1. **H1, the Brave step.** Use a shape taller than the gun. For example:
   - from the floor, aim at the floor beyond `yard_thin_wall` (2.5 m), if the cursor's ray reaches the floor there
     from his camera: the line stops at the wall, then red to the aimed point;
   - from the floor beside the steep platform's north, south or east side (its west side is its ramp), aim at its
     1.5 m top: the line meets its side, then red. This is the other-face case, the static world's own "ledge".
   - Keep "through the window's hole: no red".
   - One more step: aim at the floor beyond the 1.0 m cover wall. The line passes over it with no red, so he sees
     the rule.
   - Each new Brave step is first confirmed by a named cast (in step d's named casts or step g's tests) before it
     goes on his list.
2. **H2, point 4.**
   - Lag compensation is Slice 3's (build plan Part 6, `:899`; `plan-shoot-1.md:85-86`, section 4, point 2), not
     Lag's.
   - Name the slip at `plan-4d.md:156-157`.
   - The step-a DECISIONS entry for AIM-LINE-4 quotes his line whole and adds no claim that the lag stop brings lag
     compensation.
   - His next message carries one information line, his to correct, in the builder's words, for example: "On 30
     November the two plans disagreed on when a moving target is hit where you see it: 4d's plan said the lag stop,
     Shoot's said Slice 3. Slice 3 is right (the build plan, lag compensation); the lag stop predicts your own
     soldier. Nothing in 4d changes (no moving targets yet). Shoot will measure how far a walking dummy is drawn from
     where the server tests it, and bring you that number with the choice."
   - Point 4's last sentence becomes that question, for Shoot's re-check.
3. **H3, "short".**
   - Replace "So the exact rule is the Rust read's" with: the exact rule is written into this delta at point 5's
     re-check, before step c, and comes to the advisor agent with it. The builder may ask rust-reviewer for a short
     read on this one rule as a plan input.
   - The rule may not rest on a distance along the ray that can hide a lip (no tolerance beyond 32-bit slack where
     the aim point lies on its face).
   - It names its symbols: the face report in `cast_ray` / `castRay` or a helper; `ShotPath`'s new fields (`aim_m`,
     the aimed point, the yes or no).
   - Vector cases, each named:
     - a box face head-on;
     - a box top at a grazing angle under 5 degrees;
     - a ramp face at a grazing angle;
     - a box face between whole centimetres (a made map);
     - the aimed shape's other face (the steep platform's top from the floor);
     - the 5 mm lift;
     - a seam with a tie to the other shape;
     - no aim, `FACING_NEAR` and the 0.3 m keep (never short);
     - an aimed point beyond the line's reach;
     - the window's three named casts (no red through the hole).
   - Correct the 0.87 cm (L4).
4. **M1, the picture.**
   - Name the change to `Picture` that draws red: per-segment colour, a second object or a second method, with its
     symbols, tests and lines.
   - Engine-architect judges it at the close.
   - Section 2, item 3 and point 9 say that the red part is the one exception to "plainLines' current colour".
   - Nothing is made per frame (step h's heap test covers it).
5. **M2, the record.**
   - The card carries one line: his 4 December aim reference (path, sha256 025e71b0), and Shoot's items for its
     re-check (points 3 to 5, condition 8).
   - Step a gains a sixth DECISIONS entry, written by script from his saved message, its sha256 checked against
     the header:
     - his 470-byte text, whole;
     - marked "(the builder chat's name)", as the window must-fix is;
     - the screenshot described in the builder's words (the four labels) and kept outside git;
     - nothing in it recorded as decided beyond his words. The moving-target question stays open.
6. **L1 and L2, point 1.**
   - "His words of 30 November".
   - Where the mark stands when the shot stops short follows the UPRIGHT-MARK reply (his 4 December item 4). The
     screenshot shows it under the stop. If the two differ, the reply is built and the difference goes to him.
7. **L3, the size.** Fix 45 to 40, or name the 5 lines. At point 5's re-check, re-sum with H3's and M1's parts. If
   the sum at 3.3 passes 8,400, it goes to him before code.
8. **L5 and L6, Shoot's items.**
   - Add: the grey and bright line of Shoot's step 5, set out with the red; 4d's red mark at the aimed point
     replaced by Shoot's crosshair.
   - The items enter Shoot's re-sum before its step 1 (risk 7), and its plan text at the re-check.
9. **L7.** "Known and not asked" gains: while he moves, the red can disagree with the server's shot by the same up to
   0.35 m (his AIM-LINE-4 (a)).
10. **Point 2's look sentence.** Name the hue, the dot and the mark as stand-ins, and "our own style" as open for
    Look. His Brave steps call the red "a stand-in colour".
11. **One information line in his next message,** his to correct: red where the shot stops short rides in the aim
    line's pull request, with its cost after the re-sum. The red crosshair comes with Shoot's crosshair.
12. **Point 3's dummy on raised ground** (a spawn on a platform or ledge) is a new setup for Shoot's step 4 (its
    dummies stand and walk in the flat lane, `plan-shoot-1.md:61`). Shoot's re-check sizes it.

## Decisions needed
- None for this pull request. The moving-target question is Shoot's and goes to him at its re-check, with the
  measured gap (ruling 4).

## For Mustafa
1. Nothing to act on now. The builder's next message carries two information lines, each his to correct: red rides
   in the aim line's pull request (condition 11), and the moving-target correction (condition 2).

## Revision note
After a second look before hand-off:
- H2 is narrowed to what I checked (`git log -S`; the f27bbe6 question).
- M2 says only what I verified.
- Condition 1's Brave steps are examples, each confirmed by a named cast.
- Section D carries nothing of the reply.
