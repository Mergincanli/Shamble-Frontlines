**The aim line's close: the advisor agent's ruling on the art-director's look (from main's `advisor.md`), 8 December 2026**

Read on 823d16bce0e1340f20f935af0b900a2ef717e4e1. Brief: `close/advisor-art-brief.md`; the look: `close/art-director-close.md`. His paragraphs A to E read at `his-words/mustafa-2026-12-07-four-decisions-after-audit.md:40-48`, as you relay them; I cannot see his chat or the board. Paths are relative to the notes folder `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/` or to the worktree `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/`. A ruling, not an approval of a head.

**In short:** picks 1, 2, 4 and 5 confirmed, with small conditions. Pick 3 revised: a plain commit, not `[skip ci]`. The look's PASS stands and nothing in it is a decision for him now.

**Seen by me:** `after-roof.png`, `after-street-aim.png`, `after-raised-dive-far.png` and `after-thin-wall.png` in `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/`. Each shows what the art-director says of it. On the roof's light top the line's last stretch is a faint hairline that I find only by following it up from the dark front. Medium is the finder's label and I keep it.

**1. AD-M1 as one status line: confirmed.**
- A Medium is one line (CLAUDE.md step 5; his A, last sentence). Your line is 160 characters (counted by me) and says what the finding says (`close/art-director-close.md:82-110`).
- Put it after NC-6's line, as line 87. Lines 80 to 86 then keep their numbers, which my rulings and both looks cite.
- Line 3: "seven lines" becomes "eight lines". Nothing else in STATUS changes; row 21 says nothing the look makes untrue (read by me).
- STATUS is then 108 lines, 109 after the take-in. My ruling of tonight on the count stands; the pull request's line says 109 and "eight open lines".

**2. Paragraph A does not reach it: confirmed.**
It is no defect in a fix of the pass. Its cure is a colour or a width, which is the look and his alone (CLAUDE.md, "The look"; the stand-ins are on his veto list, `docs/STATUS.md:21`). A change a player sees would need new pictures and eyes. So: one line, and no change to the build.

**3. The commit as `[skip ci]`: REVISE. A plain commit.**
- His rule gives `[skip ci]` to a commit that "holds only the card" (CLAUDE.md, "The handoff card"; main's `.claude/CHECKPOINTS.md:5-6`). His D says of the CI change: "Nothing changes for you before that post". Reading the skip wider is not mine to give.
- 6914c67 is no precedent: it was marked work in progress and c3185bc1 followed it at once with a run.
- When: after the toolchain run on 823d16bc has ended and its heap windows are read. A push before that would cancel it (`.github/workflows/toolchain.yml:23-25` and `gate.yml:15-17` at 823d16bc). When I read it: `gate` 48169031392 success, `toolchain` 48169031296 still running.
- The new head's run is read window by window, one more for the tally.

**4. The stills' one direction: (i), no new stills. Confirmed, with three conditions.**
Checked: all 11 aiming scenes in `renders/close/pixels.json` have x 550, the middle column of the 1,100 wide window.
Why:
- The PASS has no condition, and each rule of the table has its pair.
- What the other directions leave open is how the line reads, which is his (look points 1 and 3). The art-director calls the shown direction the hardest for the mark and for the dive (`close/art-director-close.md:132`).
- Off the middle column the real page is held by numbers: the browser spec moves the cursor a quarter and three quarters across the window for his figure's turn (`packages/e2e/tests/skeleton/sights.spec.ts:569-570`), and the committed text holds 1,000 seeded facings. Not by pictures.
- Nothing was fixed since the look. New pictures for the same reviewer after its PASS would be a second look, which his words do not ask for.
Conditions:
1. The pull request's text says it under "not verified", where it speaks of what shows on screen and not among the Lows, in the art-director's words: all 11 aiming stills aim straight up the picture, away from the camera.
2. His preview list takes the art-director's six checks whole, the sweep across the screen and toward the camera first (`close/art-director-close.md:153-159`).
3. Your notes for slopes' plan take the calibration note (`close/art-director-close.md:163`): its renders hold one aim across the screen and one toward the camera, and `renders.cjs` learns to leave the middle column.

**5. The five look points in the pull request's text, none flipped: confirmed, with one condition.**
- They are his (his item 11: the built pick, listed as a default for his veto). No change to the build.
- Condition: the two where the art-director leans against what is built stand first, each with its picture and its number, so that his veto is an informed one: AIM-RAISED (its lean is (b); `after-raised-dive-far.png`: 15 CSS px for a line 2.8 m long) and the red cross's place (its lean: tie the red end to the aimed spot; `after-thin-wall.png`: 74 CSS px above it). The other three follow.
- The `thin-wall` wording is set right in the text and in his Brave step 8, as you say. The look's three Lows go under "Lows, not carried" (his B).

**Findings** (none Critical or High; no security finding)
- Medium, the art-director's AD-M1: the stand-in line's end is hard to find on light tops. One status line; Look's.

**Not checked**
- I measured no pixel: the contrast figures and the stroke ends are the art-director's. I looked at 4 of the 24 pictures.
- That "before" is main's build and "after" the head's: taken from your logs, as the art-director took it.
- The heap windows of the run on 823d16bc (it was still running). His chat and the board.
- I ran no gate, test or build.

**Decisions needed**
None. The look points are his defaults for his veto and reach him with the pull request; none needs his answer before READY.

**For Mustafa**
1. Paste the board add-on into Builder V9's chat. Unchanged: without it there is no notice to his Advisor, no draft pull request and no READY.

**Files read for this ruling**
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/advisor-art-brief.md`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/art-director-close.md`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/art-brief.md`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/pixels.json`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-roof.png`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-street-aim.png`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-raised-dive-far.png`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-thin-wall.png`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/STATUS.md`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages/e2e/tests/skeleton/sights.spec.ts`
