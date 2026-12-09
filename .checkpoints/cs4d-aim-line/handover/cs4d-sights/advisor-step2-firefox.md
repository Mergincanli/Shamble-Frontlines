# The advisor agent on two corrections: Firefox and REPO_MAP:46 (2026-12-02; saved by builder V7 from its report, word for word)

Advisor agent, on your two corrections (2026-12-02). Nothing edited.

**1. Firefox: AGREE. No Firefox check is owed before the merge.** My point 2(b) was wrong.
- I checked `packages/e2e/playwright.config.ts:39-50`. The firefox project runs only `rules/**` and `replay/**`, and its header (:10-13) gives his FIREFOX-GL (a) as the reason.
- So `skeleton/sights.spec.ts` runs in Chromium only, and no test runs the aim in Firefox. Had my sentence reached the pull request text, it would have been evidence that does not hold.
- Why nothing is owed:
  - Mustafa's browser is Brave on Windows, and his Brave step (sprint, hold the right button, let go) covers that case.
  - Drawing tests in Firefox already wait on his FIREFOX-GL (a) follow-up, so a Firefox check now would go beyond his own order.
  - The gap is recorded instead of checked.
- Condition (one line, no new review): STATUS's (j1) line also says the aim's release has no Firefox test until FIREFOX-GL's follow-up, and that `sights.spec.ts` should join the Firefox project then.

**The guard line, for the pull request and the close's reviewers.** Your wording, with three changes: the press is real, Brave on Windows is named, and the limit is marked as reasoned.

> The second guard (a menu event with Shift lets go) was not built: Chromium 158 on Linux sends that event on the press, and Shift is the sprint (probed there only; Firefox and Windows not probed). One mechanism lets go: any pointer event that no longer names the button. Unit tests show it, and so does one Chromium browser test: a real right press, then moves the test makes. No test runs the aim in Firefox: on CI, Firefox draws no picture and runs only the rule and replay specs. Brave on Windows is Mustafa's Brave step. Known limit, by reasoning and not probed: Firefox's own menu on Shift and the right button keeps the aim held until the next pointer event.

**2. REPO_MAP:46: AGREE, and the miss was mine.**
- My search looked for the word "plane", and that row says "the page's sights camera reads the table's" without it.
- Checked: 7d730d4 touches the six files of my scope condition, and REPO_MAP's two rows (46 and 58) are among its changed lines. The commit message says row 46 was not in your list. The scope held.
- I take your report that the checks passed and that `content-verdicts.txt` is unchanged; I did not re-run them.

**State noted:**
- d3c4812's toolchain is still running.
- 2152167 (j1) is local. Push it only after d3c4812's toolchain has ended (my condition 7 for (g)).
- (g) waits on SIGHT-ENDS.

## Decisions needed
None new. SIGHT-ENDS stands: the four sights sliders' ends, read from his Testlines panel.

## For Mustafa
1. Answer SIGHT-ENDS (the message in my ruling on (g)).
