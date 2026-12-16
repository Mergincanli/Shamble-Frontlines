# Handoff card: the kit change-set (K1 to K7 of his kit blocks, DEFAULT-LINE, NETCODE-HOLD)
- Goal: the rule files say what his words say; records in docs/DECISIONS.md word for word, by script.
- Branch: claude/practical-faraday-cjbt9t (this cloud session's stand-in for cs/<slug>); draft #129; main 4ba45194 in.
- Last pushed commit: this card's commit. Code head 1dc1f62225888a63431019e8f7f01ee505e57653 (every fix). The next
  commit takes this card out; that head is named in READY.
- Done: plan, build, review pass, one fix pass. Next: the final look on the final head, READY. A builder never merges.
- Open questions for Mustafa: none. The board add-on is active.

## Pull request text
# kit: rule files in line with his words: DONE (2026-12-16, claude/practical-faraday-cjbt9t; head named in READY)
- **What changed:** CLAUDE.md takes his MODEL-MAP whole, his four "Who merges" paragraphs word for word (two parts left
  out, named), SMALL-FIX in step 5, the lanes' status files (DOCS-DIET), TIMERS and two Never lines. advisor.md gains a
  third merge class, `day-look` (no typed go: a day-session advisor look, then his Advisor merges; never the routine),
  splits escalation category 1, classes category 2 by DEFAULT-LINE (a), and says where the word-for-word look reads his
  paste. New helper agent (MODEL-MAP point 4; tools Read, Grep, Glob). Skills, docs-keeper, REPO_MAP, kit.md. DECISIONS:
  9 entries copied by script. No game code; no guard edit. 284 added lines (his Advisor's stop line 450).
- **Plan and approval:** the advisor agent APPROVE with conditions C1 to C15. Deviations: C3 (the guard's toolchain
  check) left out by his Advisor (GUARD-LINES in kit.md); C6 changed by fix TE-2 (the routine labels a pull request
  that names its DECISIONS entries `day-look`; a day session makes the look). Final look: in READY.
- **Evidence:** gate [1] to [4] and [5b] to [5d] PASS; [5a] smoke cannot start here (Chromium build 1194 missing, kit.md),
  CI smoke green. Kit tests at main's counts: routine-guard 1552, settings 127, checkpoint 33, kept-logs 10 (1
  skipped). repo-map-check OK. His words by script: quote checker 54 of 54 (33 of them can catch drift), pointer checks
  32 of 32; altered copies caught (7, 7, 2). 18 of 18 agent and skill headers parse. 0 model names in 30 commit
  messages. CI on 1dc1f622: gate and smoke green, toolchain running at writing.
- **Review:** security-auditor (11 findings) and test-engineer (5). High: SA-1 (advisor.md's header failed strict YAML;
  Claude Code loaded it only through a retry) and SA-2 (a routine APPROVE read like the day-session look), both fixed,
  each confirmed by its reviewer's one look. Fixed under SMALL-FIX: SA-3 to SA-7, SA-9, SA-11, TE-1 to TE-4. SA-5 fixed
  narrower than proposed: only a routine run's start text is never his go (his advance go is not narrowed further).
  SA-9: the look resolves a named head to one commit and states its full SHA. TE-5: evidence wording only (above).
- **Security findings left open** (status lines in docs/status/kit.md; they keep this needs-mustafa): SA-8 (kit-v2-2
  finding 4 now reaches day-look merges), SA-10 LOOK-RECORD, GUARD-LINES and DAY-LOOK-TEXT (for the guard change-set).
- **Not verified / risks:** local smoke; the helper's live run (once, in the builder's chat record only); the routine's
  saved prompt; the routine meets `day-look` before his Advisor has read this; NETCODE-HOLD (a) lifts BOARD-LOOP point
  7's hold for this pull request only.
- **Lows, not carried:** pointer byte counts include the bullet's "- "; QUOTE-DOC's summary and advisor.md's label carry
  C6's "at its source"; advisor.md's Never list no longer names category 1; "or a wording finding" can read as a
  misquote; quoted paragraphs render as one; DEFAULT-LINE's summary adds BOARD-LOOP 3's words; two kit.md lines lack a
  severity; Revert's "merges on his go" unchanged.
- **Looser rules, each with his words** (main -> head):
  - L1 HEAR-FEEL, audio, feel, controls: his go -> `day-look`, defaults for his veto. Not in "His typed go on the exact
    head stays for: rule, CI, gate and kit files"; BOARD-LOOP 3 "Where a choice is mine (look, feel, rules, balance),
    take your recommended pick". The class is the advisor agent's pick, for his veto.
  - L2 visuals: "Visual changes: before-and-after renders and the art-director's review stand in for his Brave check".
  - L3 balance: a default for his veto, proven by sims (BOARD-LOOP 3). L4 decision docs with only pasted decisions:
    "A pull request that records decisions he pasted merges on his paste".
  - L5 category 2: his go until pasted, then `day-look`: "DEFAULT-LINE (a), NETCODE-HOLD (a)" for "needs your go
    until you paste it". L6 and L7 day-session checks and "when unsure": not on his list (L1).
  - L8 Who merges: his four paragraphs. L9 ADVANCE-GO: "K2 (a), K3 (a), K4 (a)" for "(a) yes, recommended".
  - L10 SMALL-FIX: "A real defect that takes at most 15 changed lines is fixed in that pass, whatever its severity."
  - L11 models: "No other model." gives way to MODEL-MAP point 4 (his words, whole in CLAUDE.md). L12 NETCODE-HOLD:
    "(a) Your go on this pull request lifts it."
  - Tighter: toolchain in every merge check; the models Never line; the routine never merges `day-look` and its
    APPROVE never stands in; the look reads only a turn he typed or pasted. Same: security findings at any severity,
    tier 2, a new technical system outside the accepted ADRs (his go), ADRs (category 3).
## Decisions needed
None.
## For Mustafa
1. Your typed go for the exact final head named in READY (kit files and open security findings keep it yours).
