# The netcode test: its state and open items; at most 10,000 bytes, no line over 160 characters
_Cap. Mustafa's point 7b of 7 December: "Each at most 10,000 bytes, with the same line rule"._
_Each item: its id (if it had one), its severity (if its source gave one), "security" for a security finding, the defect
in plain words, and "old N": line N of the old STATUS, which is line N + 3 of `docs/archive/STATUS-to-2026-12-09.md`._

## State
- The netcode proof test (`docs/SPIKE_PLAN.md` item 1; a throwaway spike, `spikes/netcode-proof/`): pull request #40, a draft,
  on `claude/netcode-proof-test-plan-hcky5g`, held by its own chat. Its plan, units and runs: #40 (old 18).

## Open items, one line each (a Low that is not a real defect has none: SMALL-FIX, `docs/DECISIONS.md`)
- Proof test #40 (draft): its runs and report still open. old 18
- (decision) Netcode proof test: his OK of each run's plan and cost cap. old 42
- (decision) Netcode proof test: borrow and name the laptop and the desktop. old 42
- (decision) Netcode proof test: the Mac when one is available, as the runner check decides. old 42
- (decision) Netcode proof test: the Safari check's workflow in its own pull request. old 42
- ABL-PREDICT (decision): Does the client predict the player's own abilities? After a Feel Lab test. old 44
- OQ-0006-22 (decision): Which x86 plan runs the staging game server (before slice 3). old 44
- R2-INT-OQ5: Cost of line-of-sight hiding at 48 players: its measurement is now due. old 59
- VISION-RULE (decision): Line-of-sight hiding: ADR 0001/0003/0004 edits pending; eye height and test points open. old 59
- PM-0001-34 (mark): No decoder panics or over-allocates: the decoder mark is started, not passed. old 106
