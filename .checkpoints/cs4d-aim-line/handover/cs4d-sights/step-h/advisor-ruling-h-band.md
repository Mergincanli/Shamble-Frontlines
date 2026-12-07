<!-- The advisor agent's ruling on step h's band method (band-method.md), its final message word for word (7 December 2026, about 07:25 UTC; agent a824c50f55911a384, resumed, run at extra high effort). The harness's two-space indent is removed. Saved by the builder; not committed. -->

**Step h: ruling on the band method (`step-h/band-method.md`)**

**Verdict: APPROVE, with conditions B1 to B7.**
- My condition 5 is withdrawn. Its "idle's figure plus 1 byte a call" was a number I picked, the same kind as your 8. You were right to come back.
- Points 1 to 8 of `band-method.md` replace condition 5.
- B4 to B6 change conditions 2, 8, 9 and bite 10(g). Everything else in `advisor-ruling-h.md` stands.
- Nothing goes to Mustafa. The mark's words are unchanged and the band comes from the idle control's own windows, as his Advisor's board note asks. No new mark is set.

**What I re-ran**
- **The tree as built (3d64875f).** Your working tree is mid-edit. My first try at `heap-loops.mjs` loaded it and failed on import (`cast.ts:1`, `wholeCmOf`), so no reading of the fix was taken. Every reading below runs on an extract of 3d64875f in my scratchpad.
- **The idle control in the strict host** (plain Node, `node --no-turbo-inlining`), 4 runs of 9 windows:

  | Run | Median | Windows | Range |
  |---|---|---|---|
  | 1 | 0.046 | 0.020 to 0.057 | 0.037 |
  | 2 | 0.036 | 0.020 to 0.045 | 0.025 |
  | 3 | 0.039 | 0.026 to 0.057 | 0.031 |
  | 4 | 0.045 | 0.030 to 0.068 | 0.038 |

  This matches your 0.030 to 0.043 and 0.021 to 0.044.
- **The tree as built, strict host:** he is down 457.2 to 460.8 (median 458.8); not aiming 458.0 to 460.9 (median 459.1).
- **The same loops with default flags:** 0.038 and 0.040, with idle 0.034. The default host misses the cost the strict host sees.
- **From my first ruling:** the strict host saw the `limit` merge (21.5 to 21.9 in `shotPath`) and `wholeCm`'s calls (96). Vitest's tier-3 reading had no `shotPath` share, which agrees with your fact 3. I did not read `variant4`.
- **Two ways of counting, which disagree:**
  - In my own probe (`/tmp/claude-0/s/816022815228/scratchpad/idle-debug.mjs`), one 15,416-byte sample sits on a node whose own size is 6,464.
  - In your harness, one idle window held a 5,336-byte sample in each of three strict runs, none in a fourth, and one in the default-flag run. No window total of those runs passed 0.068 bytes a call, about 1,360 bytes, so none of those samples is in its total.

**(1) The host: APPROVE** plain Node with `--no-turbo-inlining`, in a child process the vitest test starts. The reasons hold whichever host passes:
- It is the strictest of the four: it saw every fault found, the down and not-aiming cost included, which default Node misses.
- Vitest is blind to the `limit` merge.
- Its totals are clean, and it runs the real modules.

Choosing the strictest host cannot be choosing the one that passes.

**(2) The statistic and the band: APPROVE as written.**
- The median of 9 windows on both sides. The centre is the idle's median and the half-width is the idle's range. Pass when |median(loop) − median(idle)| ≤ range. No other number.
- The upper edge sits near 0.08 bytes a call, far tighter than 8 or 1.
- Your false-alarm arithmetic checks out:
  - the difference of two medians of 9 has a spread of about 0.59σ;
  - the range of 9 averages 2.97σ.
- But the range itself varies from run to run, so the real false-alarm rate is higher than "a few in ten million". B5 measures it.

**(3) The fixed counts: APPROVE.** 20,000 calls a window. Each loop: 2 windows unsampled, then 9 read, with no early stop. Before all loops: one sampled window thrown away, then 60,000 calls of the mixed circle.

**(4) The other hosts, less single objects of 4 KB or more: APPROVE as summary evidence only, under B4,** because the two ways of counting disagree.

**(5) Conditions**
- **B1. The child process.**
  - It is started with `process.execPath` and `--no-turbo-inlining` only, no other V8 flag.
  - It checks that `process.execArgv` holds the flag, and exits non-zero otherwise.
  - The loop script is committed beside the test, never under `.gate/`, and imports the real modules.
  - The test fails, never skips, when the child exits non-zero, times out or prints no result.
  - The output records `process.version`.
- **B2.** The committed mark uses whole window totals (the profile's node sizes) on both sides. Nothing is set aside in the strict host.
- **B3.** Every loop of `heap-loops.mjs` goes into the committed test: the 11 subject loops, idle, planted A and planted B. Frames are checked call by call, and the reach stop and the floor stop are read from the shot's path.
- **B4. The other hosts** (plain Node with default flags, vitest, Chromium), at least 3 runs each:
  - Same median, same idle-derived band.
  - An object of 4 KB or more may be set aside only where it is shown to be inside its window's total in the same accounting. Print the total, what was removed and what remains, per window, on both sides.
  - Otherwise report the whole totals with the large objects listed.
  - These readings are evidence, never the mark. If the fix is outside the band in any of these hosts, locate it to a line and remove it, or bring it back to me.
- **B5. Condition 8 becomes 20 local runs of the committed test, with zero failures.**
  - Each run prints the band, and for each loop |Δ| as a fraction of the half-width.
  - Report the largest fraction seen.
  - A later flake comes back to me; the band is never widened.
- **B6. Condition 9 and bite 10(g).** The strict host now holds `blendRow`: the tree's down and not-aiming loops read 458 to 459 there. So condition 9's "Chromium probe only" no longer applies. Report bite 10(g) as read in this host; if it passes, it comes back to me.
- **B7. Corrections to the note.**
  - Correct the claim "no single object of 4 KB or more in any of the 117 windows with inlining off" to the readings above.
  - Add that my tier-3 readings with inlining off exist. They are of tier 3 without `wholeCmOf`, so not the fix.
  - From now on, any scratch reading of the tree as built uses an extract of 3d64875f: the script's default folder is your working tree, which now holds the fix in progress.

The method's own rules stand:
- Planted A lies outside by at least 100 half-widths, and planted B outside the band, on every run.
- Bites (a) to (f) must fail before the fix is read.
- If no band taken from the idle's own windows holds the fix, stop and take the numbers to his Advisor.

**Findings**
- **Medium:** point 4's set-aside for the other hosts mixes two ways of counting. Evidence: the 15,416-byte sample on a node of 6,464, and the 5,336-byte samples missing from their windows' totals. Fixed by B4.
- **Low:** the note's claim that there are no objects of 4 KB or more with inlining off. Fixed by B7.
- **Low:** the false-alarm estimate is optimistic. B5 measures it.

Risk tier 1, unchanged.

Scratch files I added: `/tmp/claude-0/s/816022815228/scratchpad/idle-debug.mjs`, and the extract of 3d64875f in `/tmp/claude-0/s/816022815228/scratchpad/tree/`. Nothing was written in the tree or under `.gate/mut/`.

**Decisions needed:** none.

**For Mustafa:** nothing.
