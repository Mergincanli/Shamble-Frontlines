# Step h: Chromium's readings, before and after (evidence only, never the mark; B4, conditions 2 and 11)

Written 2026-12-07 about 09:22 UTC. Probe: `.gate/mut/chrome-probe-kinds/` (never committed), built twice with the
final inputs of the heap test's loops (rays of length 0.83, his feet a z step): `chrome-probe-kinds-dist-g2` from
step g's sources (3d64875f), `chrome-probe-kinds-dist-fix2` from the worktree's sources (the fix, f8793314's cast).
Chromium 158.0.8127.88, headless, `/opt/pw-browsers/chromium`. The sampling heap profiler over the protocol, every
64 bytes, collected objects kept; a warm stretch of 60,000 mixed calls; each loop 20,000 calls unsampled, then three
windows of 20,000 calls; the whole profile's total divided by the calls.

## Before (step g), 3 launches: `chrome-before-g.txt`
bytes a call, the three windows of each launch (least to most over the 9 windows):
- idle 0.13 to 0.21
- mixed 354.64 to 405.13 · thin wall 458.82 to 508.11 · steep side 486.99 to 539.76 · floor beyond 267.54 to 270.65
- roof 1012.03 to 1018.33 · wall top 339.26 to 346.61 · not aiming 120.71 to 122.23
- planted (the fix's loop plus a planted object) 535.79 to 547.09
Left by the page's own functions in every window (minified names `ee`, `update`, `j`, `ue`, `P`, `M`, `r`, `i`, `a`, `A`).

## After (the fix), 3 launches twice: `chrome-after-fix.txt`, `chrome-after-fix-2.txt`
- the idle and the seven page loops read at the idle's level, 0.05 to 0.23 bytes a call (idle itself 0.12 to 0.19),
  in 138 of their 144 windows (8 loops, 3 windows, 6 launches; corrected by the advisor agent's recount: an
  earlier text here said 157 of 162, which counted the planted loop's 18 windows in). No page function is named in
  any of the 138 at 1 byte a call or more. The probe covers 7 of the 11 kinds of frame: not he is down, the reach,
  the close aim, the held aim.
- planted 188.75 to 190.81 (once 202.90: see 1), all of it by the planted function `body`.
- the 6 odd windows, each pinned below: wall top 11.56, 11.55, 11.29, 11.44 (one window in each of 4 of the 6
  launches), thin wall 1.22 and 0.90 (one window each in 2 launches).
- The advisor agent's ruling on the wording (`advisor-ruling-h-flake.md`, the addendum): the cause in 2 below is
  likely the engine's tier-up but not proven; say what was done (a pause, more calls), never "the engine's own
  compiling" as a fact; the one-off was seen only in the first page loop after the warm stretch and at thin wall
  right after the mixed circle, never at a later change of kind in the same launch; not tested: fast back-and-forth
  between kinds of frame. Its suggested STATUS line is the one to use.

## The two odd things, pinned
1. **One window of about 11.5 bytes a call (about 230 KB) in most launches: the browser's own.** With the order of
   the loops changed (wall top first, the idle in wall top's place: `chrome-after-fix-reordered.txt`, 6 launches,
   and `-reordered-2.txt`, 4 launches) the window stays at its time after the page's load and lands in whatever loop
   runs then: roof (3 launches), the idle loop itself (1), not aiming (1); wall top, now first, never has it. By
   place it is `(V8 API)` 180,400 to 189,544 bytes, an unnamed script's line 5 about 33,500, `RegExp` about 3,400,
   `isProbablyReaderable` about 2,000 to 2,700, `initialize`: the browser's own check of whether the page can be
   shown in a reader view, run once on a timer. No function of the page is in it. The planted loop's 202.90 is the
   same window (12.5 over its level).
2. **The first sampled window of the first page loop of a launch can hold bytes named by the page's `update`.**
   With wall top first (`-reordered-2.txt`, `chrome-after-fix-warm.txt`, `chrome-after-fix-pause.txt`): its first
   window read 0.27 to 2.87 bytes a call in 21 launches, with `update` at 0 to 52,080 bytes a window (and `isNaN`,
   `get buffer`, `get byteLength` at about 500 to 1,800); its second and third windows read 0.09 to 0.18 in every
   launch and name no page function. A longer warm stretch of mixed frames does not remove it (600,000 calls: 15,024
   to 43,380; 3,000,000: 0 to 7,440). **A pause of one second after the 20,000 unsampled calls removes it (4 of 4
   launches: 0.16 to 0.19), and so do 200,000 unsampled calls with no pause (4 of 4: 0.19 to 0.21).** So it is the
   engine compiling the update again in the background after the kind of frame changes: until that is done, calls
   run in code that still boxes its floats. It is bounded by time (under a second), not by calls, and happens once
   per change. At 60 frames a second it is at most a few frames' worth. Thin wall's 1.22 and 0.90 in the first
   order are the same thing, one window each.

## What this says and does not say
- Says: in Chromium the fix reads at the idle's level once the engine has finished compiling; step g left 121 to
  1,018 bytes a call in every window.
- Does not say: that no frame of the fix ever leaves a byte in the browser. Right after the kind of frame changes,
  the engine's own compiling leaves a one-off of up to about 52 KB (seen), and the claim is about the warm update.
- No committed check holds any of this (condition 11): the Node heap test is the check of record.
