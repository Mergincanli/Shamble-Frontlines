# Card: level-tool (lane 3), E4 close, new seat 2026-12-09 (board add-on active)
- Goal: close E4 (the test pawn and the metrics gym) to READY; then E4b (the underlay and radial copies), plan first.
- Branch claude/funny-volta-ak61db (draft #122), cut at 06cd1f84 (the old seat's head; draft #117 closed); main 3169568d. Last code commit pushed: bf2af12.
- Done: E4 steps 1 to 4 at b7ec36d9, gate PASS; engine-architect and art-director APPROVE, no real defect; CI green on b7ec36d9 (gate, smoke, toolchain).
- Done: the old seat's four handover files out of git in c791768 (kept outside git, in .gate/notes/level-tool/editor-e4-handover/). Its other local notes (plan revision 2, renders, the art-director's shots, the probe and the sweep) did not move with the seat; the renders are made again here.
- Done: test-engineer APPROVE on 4265005a..b7ec36d9, his A, B, C in its prompt. TE-E4-1 (Medium: the pawn stands again after each change) and TE-E4-2 to -4 (Low: the press order, the bar's Pawn, two clamps): each closed by a test alone in the one fix pass, bf2af12, 0 counted lines. Planted breaks in a copy outside git turn each new check red. Gate PASS; Node 299; editor cases 41 of 41.
- Next: main-in once the docs diet (#121) merges (his C: main's STATUS and REPO_MAP, lane 3's open lines to docs/status/lane-3.md; the 16 minute spots to 20); renders and seconds at the final code; card PR text; card out; CI; advisor agent look; zip; READY.
- Open questions: none.
