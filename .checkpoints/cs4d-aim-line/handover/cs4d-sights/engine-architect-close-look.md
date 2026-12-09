# engine-architect: the one look at the fix of F1 (High), 2026-12-03

Head checked: `git log -1 --format=%H` prints 8003e39fc2b82bfcb53180d01be335daa8f31056. Read: the STATUS and follow.ts
diffs 3250885..8003e39, line 66 whole, line 67's sentences on my findings, and (to judge line 67's F3 sentence) the
DECISIONS diff against his saved messages of 2 and 3 December. No test run, no script run.

F1: FIXED.
- docs/STATUS.md:66, "After he lets go, once the share is back at 0 the sights move no target, and the camera's eased
  place comes back to one that never aimed: bit for bit where each easing goes over half the way a step (...rates of
  20, stepped 0.1 s at a time); at his rates at 60 frames a second, to under 3e-14 m and the same once rounded to f32
  (six cases ...; in five the camera's own doubles are not bit for bit; not a test)". This matches my measurement:
  largest 2.84e-14 m < 3e-14; 5 of 6 not bit for bit in doubles; 6 of 6 equal as f32; the targets clause claims only
  that the sights move none (true: follow.ts:240 is gated on share > 0). The next sentence (classic's whole posted ray,
  foxhole's place only) matches sights.spec.ts:365 and :486-488.
- Nit, no push: "eased place" covers the camera's place; the look point is the one that differed in the two classic
  cases (lookZ -5.33e-15, -1.07e-14), also under 3e-14. "eased place and look point" would be exact.
- packages/client/src/camera/follow.ts:189-192 (the Low twin): holds as written ("the eased pushes and place carry
  over ... bit for bit where each easing goes over half the way a step ... to under 3e-14 m, the same once rounded to
  f32").

F2: met. Line 66 has no "yet" clause left (grep); the step labels carry no "not reviewed yet"; "the right mouse button
sets it", "The follow camera calls these each frame", "the word is a choice of its own" replace the stale clauses.
F5: met. STATUS:66 cites `camera/panel.ts:264`; `grep -n "inUse(" panel.ts` prints 264.
Line 67 (from "Engine-architect's High" to "...is entered with it."): accurate. The SIGHT-ENDS entry gives option (b)
as his Advisor's read, then his drag after his check failed (saved Export 4c34e750); its five quotes match
mustafa-2026-12-02-sight-ends.md word for word; ROWS-6-7 reworded; EXPORT-NEW's two quotes match
mustafa-2026-12-03-export-new-and-8b.md.
