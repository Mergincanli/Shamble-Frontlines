# Change-set 6.1, the comic look in the game (ink, tones, sun) (lane 2): BUILT, IN REVIEW (2026-12-26)
- **Goal:** he sees his game in the comic look on the preview link: outlines, three tones and the sun on the yard, his
  soldier and the dummies. Pull request #142 (draft, opened by his Advisor), class needs-mustafa, risk tier 1.
- **Branch:** `claude/look-6-1-179828588132419`; worktree `.gate/look-6-1`. Main 07cd020c (#141) is taken in, once.
- **Last pushed code commit:** 5d4cf37c82890a1a9078e1944c62f3ff6424d55e. 734 counted lines; stop line 1,600.
- **HIS NEW WORD, relayed 26 Dec, 18:04 Amsterdam:** "Once V5 is done, that one will also hit a milestone and can take a
  break". So after #142 merges: STOP. No plan and no code for 6.2, no timer. 6.2 starts when he says go on.

## Done
- Plan approved (advisor agent, 7 conditions; graphics-engineer, changes written in). Built: render/ink.ts, look.ts, soldiers.ts,
  three-picture.ts, their tests, render-counts.json (R1), docs (LOOK-START, picture.md, REPO_MAP, the riding wording fixes).
- Checks on the head: 610 page tests, both type checks. The skeleton, content and sights specs ran on ec375af0's code, before
  the offset and the merge; CI runs them on the head: gate and smoke green, toolchain was running. The gate's 5a cannot start here.
- Pictures in `.gate/renders` (final-main and final-look, gpu-main and gpu-look, pair-*, prod-spawn.png). Widths measured: his outline
  5.50 px (5.46 expected), blocks 3.5 to 4.0, inside 2.25.
- Two bugs found and fixed on the way: light hairs from hidden edge-on faces (polygon offset, one step more than built),
  and stripes on the ground from my first form of that fix (caught by the WebGPU pair; a test compares with the floor as built).
- Frame, rough and headless, 1920x1080, in turn: about 130 ms on main, about 100 with the look.

## Next
1. The three reviews (graphics-engineer, art-director, perf-auditor) run on 5d4cf37c; notes in `.gate/notes/look-6-1/review-*.md`,
   in the main folder. One fix pass, never a second round.
2. A still with map one's colours (palette A) beside the greys, for his pick: patch a copy of the built page, never the source.
3. The card leaves the tree, plain push, CI green, the advisor agent's look at that head, then READY with the full head.
4. READY names first the lifted greys, then the other defaults for his veto; it ends with what 6.2 needs to begin.
- **Guard:** in shell commands every written file's full path is spelled out, pid files too; edits by the Edit and Write tools.
- **Open questions for Mustafa:** none that stop the work; the defaults for his veto come with READY.
