# Security-auditor ruling: the auto-mode gap (advisor finding 11, N1-N3, C6), 2026-12-07

Read only. No claude session started, nothing under spikes/netcode-proof changed, nothing committed. This is the only
file written. Asked by the main session (effort xhigh) before its OK for the rehearsal's machines.

## Plan
1. Read: advisor-r1-start-words.md "Read: the auto-mode restart step" (finding 11, N1-N3); rules.md, settings.json,
   PROMPT-R1.md at d17acc97; msg-2026-12-07.md "The 12:2x UTC restart step"; history.md 12-07 entries.
2. Official docs (code.claude.com/docs): permission modes, auto mode, settings (disableAutoMode, precedence, --settings),
   permissions (deny/ask evaluation order).
3. 2.1.337 code (/opt/claude-code/bin/claude, read-only grep): how auto mode treats deny, ask, unmatched; disableAutoMode
   source handling; --settings (flagSettings) vs userSettings for disableAutoMode.
4. Answers Q1-Q4, each written here as finished. Then the verdict on SPLIT-PATH (a) and the proposal text.

## Inputs read (summaries)
