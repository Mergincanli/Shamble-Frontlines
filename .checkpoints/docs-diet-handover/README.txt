Docs diet hand-over (emergency seat-out, 2026-12-09). Scripts are renamed .txt: rename back to .py to run.
Scratch paths in the scripts (/tmp/claude-0/s/980562453206/scratchpad/ and dd/) must be re-pointed by the next seat.

Pipeline (each run writes one file):
1. merge_new: carried.tsv + todo.tsv + ledger-E/F/G.tsv + fixes.tsv -> ledger-final.tsv (main 4265005a).
2. Main-in: rebase2 --emit seed, then decide (main-in.over.tsv = my rulings), then ledger -> ledger at the new main.
3. build_status --emit dropped -> dropped.tsv; then each of STATUS, lane-1, lane-2, lane-3, rules, picture,
   netcode, drafts, kit (templates tpl-*.md); docs_diet_move: decisions-archive, decisions-trim, status-archive,
   repomap-archive, verify; then check_final; node .claude/scripts/repo-map-check.mjs; node tools/gate.mjs.
4. The scripts' {{HIS:...}} markers read Mustafa's 7 December paste saved as a file (its lines 52, 53, 55):
   save it again from the chat (no board part) before running.

State: #118 merged (main 76daf40a); #116 not yet. Main-in after #116: one merge in a worktree, then push from it.
Rehearsal rulings for both merges: main-in.over.tsv (N4 fixed by #116; #116's F3 and N4-S3 carried, security;
4B-CHROMIUM-TIME carries the watch at 16 of 20 minutes; #104 rust-reviewer L2 gets the security word).

Review pass (one fix pass, SMALL-FIX): security-auditor done, no Critical or High:
- SA-DD-1 (Medium, security): noid-53-g (ts-rs Rust version 1.88.0 draft vs 1.78.0 manifest) dropped as nodefect:
  carry it in kit (fixes.tsv ruling: line 55, carry, kit).
- SA-DD-2 (Medium, security): noid-53-h (the network cut stops IP traffic only) dropped as CUT-ESCAPE's twin, but
  no status file says it: carry it in kit on its own line (line 55, carry, kit).
- SA-DD-3 (Low): kit.md's nine #73 guard ids (R2-2, R2-3, R3-3 to R3-6, R4-2, SA-c, SA-e) lack "security": one
  header sentence in tpl-kit.md (every SA-, R2-, R3-, R4- id there is a security-auditor finding).
- Lows, not carried: netcode.md's PM-0001-34 line lacks the word security (a mark; it stays).
test-engineer and docs-keeper were still running at the seat-out: run them again on the head.
