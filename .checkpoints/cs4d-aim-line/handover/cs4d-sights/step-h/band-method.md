# Step h: the heap test's band and how it is read (written 7 December 2026, 07:20 UTC)

Written before the fix is read by this method. It is NOT written before every reading of the fix: I had read
scratch copies of the fix under my draft (vitest, "idle plus 8", the smallest window, read until under) and in
Chromium; those readings are in `readings-kinds.md` and in the design note, and that mark is rejected (the advisor
agent's condition 5, his Advisor's word on the board). From this note on, no build of the fix goes through a heap
harness until the advisor agent has ruled on the method below. The parameters below are set from the idle control's
own windows and from code that is known to leave objects (the tree as built at 3d64875f, the planted controls),
never from a reading of the fix.

## The pass mark (the plan's, unchanged)

"The update's window within the idle control's band" (`engine-architect-read-4d.md:309`), with a planted 64-byte
control that must fail (`plan-4d.md:231-236`).

## The method

1. **Host: plain Node, the optimiser's inlining off** (`node --no-turbo-inlining`), a child process the vitest test
   starts; the loops import the page's real modules (Node 22 strips the types; CI's Node is 22).
2. **Window:** 20,000 calls of one loop, read with V8's sampling heap profiler (every 64th byte, collected objects
   kept), the profile's whole total.
3. **Each loop the same way:** 2 windows unsampled, then 9 windows read, always 9: no early stop. Before all loops:
   one sampled window thrown away (the inspector's first buffers) and 60,000 calls of the mixed circle unsampled.
4. **Statistic, the same on both sides:** the median of the loop's 9 windows, in bytes a call.
5. **The band, from the idle control's own 9 windows alone:** its centre is the idle's median, its half-width the
   idle's range (its largest window less its smallest). A loop passes when its median lies within the band:
   `|median(loop) - median(idle)| <= max(idle) - min(idle)`. No other number.
6. **Controls, asserted on every run:** planted A (the mixed circle plus `new Uint8Array(64)` a call, kept) and
   planted B (the mixed circle plus one computed number a call stored into an array that holds an object, so V8
   must box it) each lie outside the band, A by at least 100 half-widths.
7. **Every call's frame is checked** (segment count, the red, the turn, where the line ends), and a loop with one
   wrong frame fails whatever it reads.
8. Printed on every run: each loop's 9 windows, its median, the band. On a failure also the breakdown by function
   name, for diagnosis only.

## Why this host (reasons that do not depend on which host the fix passes in)

- With inlining off every call is a real call, so a float handed to or returned by a function is an object on the
  heap whatever the optimiser would have inlined. The rule under test is "no float crosses a call, no float is
  merged with a tagged value"; what a host inlines hides breaks of it, and it flips: the same scratch code read 16
  and 727 bytes a call in two orders of the same loops under vitest, and the advisor agent read 0.0 and 16.2 for the
  same files from two folders.
- It is the host that saw every fault found so far. The advisor agent's readings of tier 3: the merge at
  `shotPath`'s `limit` line 16 to 32 bytes a call in plain Node, the same with inlining off; `wholeCm`'s calls 96
  with inlining off. Under vitest a scratch copy that still has the `limit` merge read 0.04 to 0.07: vitest does not
  see it.
- Its windows are clean. CORRECTED by the advisor agent's ruling (B7): my claim here was "no single object of 4 KB
  or more in any of the 117 windows with inlining off". Its readings: in this harness one idle window held a
  5,336-byte sample in each of three strict runs (none in a fourth, one in a default-flag run), and no window total
  of those runs passed 0.068 bytes a call (about 1,360 bytes), so those samples are not in their windows' totals;
  in its own probe one 15,416-byte sample sat on a node whose own size is 6,464. So the sample list and the totals
  are two ways of counting that disagree; the committed mark uses whole window totals (the profile's node sizes) on
  both sides and sets nothing aside (B2). With default flags most windows hold one to three of 22 to 85 KB (the optimiser's
  code for the window's own loop with the update inlined: 42,256, 42,832, 43,144, 85,400 bytes). That is the
  "per-window constant": not a constant (the same loop read 0.05, 1.5, 2.6 and 5.3 under vitest), so subtracting a
  long window from a short one does not cancel it, and with inlining off there is nothing to cancel.
- It runs the modules as they are, not the test runner's transformed copies (under vitest every imported constant
  is read through a getter call).

## What the idle control reads in this host (10 runs of its 9 windows, 07:18 UTC)

Medians 0.030 to 0.043 bytes a call; single windows 0.012 to 0.072; ranges 0.021 to 0.044. So the band is about
0.04 ± 0.03 bytes a call: its upper edge near 0.08, which one boxed number in 200 calls passes above.

## What known-bad code reads in this host (the tree as built, one run, 07:17 UTC; bytes a call, median of 9)

Mixed circle 5,487; short at the thin wall 6,204; the steep side 8,556; floor beyond the window 5,520; a roof's
slope 7,965; a wall's top 6,261; open lane, the reach 4,148; close aim 4,201; held aim, the floor stop 6,641; he
is down 458.5; not aiming 457.5; planted A 5,762; planted B 5,505. Each loop's windows lie within 0.2 % of each
other (he is down: 455.8 to 460.9). Every frame of every loop was of its kind (0 wrong of 180,000 each); the two
stops read once from the shot's path: reach true, floor true. (The run took 503 s: with inlining off the helpers box
on every call. A build that leaves nothing runs in seconds.)

With default flags the same code read 376 to 1,411 aiming and 0.04 for he is down and not aiming: the default host
does not see what the tree's `blendRow` and the rest leave when a soldier is down or not aiming, the strict one does.

## Why the median and the idle's range

- False alarm, if a loop's windows come from the idle's own distribution: the difference of two medians of 9 has a
  standard deviation of about 0.6 of a window's; the range of 9 is about 3 of them. So the band's edge is about 5
  standard deviations out: a few in ten million a loop.
- Why not the idle's largest window as the edge with the loop's median under it: that sits 2 standard deviations
  out, a false alarm in about 1 run in 50 a loop.
- Why not the smallest window: it is a different statistic on each side unless the idle's is also the smallest,
  and it throws away the windows that would show a cost paid in some windows only.
- An outlying idle window widens the band. In the 10 runs above the widest was 0.044; a single 5 KB object in an
  idle window would make it 0.27, still under a fiftieth of one boxed number a call. The band is printed on every
  run.

## The other hosts (the advisor agent's condition 2), for the summary, not for the committed mark

Plain Node with default flags, vitest and Chromium inline, and their windows hold the optimiser's own objects.
There the same rule is read on the windows less their single objects of 4 KB or more (on both sides, the idle's
too; listed with their sizes, and never set aside when a window holds more than 4 of them). If the fix lies outside
the band in any host, the residue is located to a line and removed, or it goes back to the advisor agent with its
cause; and if no idle-derived band holds the fix, I stop and take the numbers to his Advisor: a new mark is his.

## Added after the ruling (B7, B4 to B6; the ruling is advisor-ruling-h-band.md, word for word)

- Readings with inlining off that exist besides mine: the advisor agent's of tier 3 (its first ruling: 117.4 to
  118.1 bytes a call for "update, aiming"). They are of tier 3 without `wholeCmOf`, so not of the fix.
- From the ruling on, a scratch reading of the tree as built uses an extract of 3d64875f: the scratch script's
  default folder is the working tree, which holds the fix.
- The other hosts (B4): the same median and idle-derived band; an object of 4 KB or more is set aside only where it
  is shown to be inside its window's total in the same accounting (total, removed, remaining printed per window, on
  both sides); otherwise the whole totals with the large objects listed. Evidence, never the mark.
- Condition 8 is now 20 local runs of the committed test with zero failures, each printing the band and each
  loop's distance from the idle's median as a fraction of the half-width; the largest fraction is reported (B5).
- The strict host holds `blendRow` too (the tree's down and not-aiming loops read 458 to 459): bite 10(g) is
  reported as read in this host, and comes back to the agent if it passes (B6).

## What the method must do before the fix is read by it

Fail planted A and planted B, and fail the bites (a) to (f) of condition 10 (each read as read). A bite that passes
goes back to the advisor agent before any commit.
