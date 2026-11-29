# Notes for Mustafa's Advisor (his rule of 2026-11-29 13:25 UTC, item 9: everything beyond "do" and "decide" goes here)
Newest first. Each chat message to him names this file and its commit in its last line.

## 2026-11-29 13:3x UTC: his message of 13:25 (history.md's last entry), acted on
**Decisions recorded (his words, history.md):** CUT-A yes (R5 to Slice 6; its eight marks read MOVED, never PASS);
CUT-B yes (one netcode reviewer per piece; security where clients' bytes reach the run server's open ports; kept: the
planted-fault checks, a reviewer's read of every marks.json or judge change, the advisor agent's read of the final
head); CUT-C no (the 6,000 stop stays; each piece's size against its estimate in one line at its merge); FIX-REVIEW (a);
Ubuntu 24.04 offered (his 13:09 screenshot: 26.04, 24.04, 22.04). Not his OK of R1's plan, cap or delete-bys: Tuesday.
**CUT-A's file edits wait until after R1's run** (any spike change now voids the fill d17acc97): marks.json's moved
entries for R5's eight marks (-27, PM-0006-13, -14, -16, -21 to -24; a reviewer reads it, CUT-B), R1.md's run dates
(:274-282: R5 Mon 14 goes), operations.md:20's R5 cap, replan.md's R5 rows. Builder 2's pieces with CUT-A: B3 alone
(H3 was R5 only). My lane: U4k's "before R5" part and U6e's R5-only parts (metrics exporter, soak log checks, stall
injection) move too.
**R1's report, his item 5:** a slot added (r1-report.md section 3) for the case where the probe's P1 drop rule trips:
which machine stalled, from RS's late release and steal per second, LG's per-second CPU, and whether the up packets
came as a gap then a burst (the pacer catches up in a burst when it wakes late, so a stall on LG alone can also make
RS's socket drop). No new code before R1.
**Builder 2 (his item 10):** back Tue 1 Dec after 20:00. Tuesday's message carries one copy block: the L1 to L4 block
(nb2-report.md:91-100), the T-6 to T-9 block (nb2b-report.md:69-95) and B3 (Stop B's message 0.7, section 2).

### The rehearsal of R1's set-up (his item 1; final draft for the advisor agent's one read, 13:5x UTC)
No code change and no new fill. Checked on both sides: the laptop's settings.json asks before any command it does not
allow or deny (defaultMode "default"; its 77 denies name git push, gh, node .gate and the operator key, never ssh), so
the trial probe is one more prompt; r1.sh runs `probe` on its own (r1.sh:883, :891; block_start refuses only a block
already done: :100-104) and prints its own presence lines (probe() at :567-593, tee presence.txt); C5's firewall proof
tests that LG cannot reach RS's port 22 and does not answer RS's echo (r1.sh:487-500), so it does not need his address.
It needs Stop B's laptop set-up and the kept addresses, DNS record and firewall objects: it comes after his Stop B
steps. Cost: each machine at most 2 billed hours, (0.1386 + 0.0577) x 2 = EUR 0.39 before VAT, under his EUR 0.50; a
third hour would be EUR 0.59. Not rehearsed: the certificate, the browsers, and the chain's detached runs (the trial
probe runs attached to SSH; Thursday's runs detached in `r1.sh chain server`, with its delete-by checks).
**The message (at most 15 lines):**
Rehearsal (Tue after your Stop B steps, or Wed; about 1 h 45 min, about 50 min of it yours; cap EUR 0.50):
1. Hetzner: R1.md's 09:10 step (your home IPv4 into fw-rs's three rules and fw-lg's ICMP rule; read the counts aloud).
2. Create LG, then RS, exactly as R1.md's 09:15 step, with the two Cloud config links. Each machine's delete-by is its
   own creation plus 2 hours.
3. Start the laptop session with PROMPT-R1.md and paste:
   "Rehearsal, not R1. Run PROMPT-R1.md lines 16-36 and 38-78 only; in item 9 each delete-by is creation plus 2 hours;
   on dist DIFFERS do not run dist-accept. Then once: ssh -F <ssh> npt-rs r1.sh probe, not later than 35 minutes before
   LG's delete-by. Then stop: no certificate, chain, collect or push. End with three lines: the build's minutes from
   steps.log and whether it finished; bring-up (alone, dist, firewall proof); the probe's P1: line and report P1 line."
4. Step away during the build (36 minutes planned); be back for bring-up (about 18 minutes). If the build is not done
   45 minutes after RS's creation, or anything stops, change nothing: delete both machines and tell me.
5. Paste its three lines here.
6. Delete LG, then RS, before their delete-bys; check that both kept addresses show unassigned, with no bin icon.
7. Take your home IPv4 out of the four firewall rules again.
8. In the laptop session, remove the npt-rs and npt-lg lines from the per-run known_hosts, then close the session.
Facts behind them: PROMPT-R1.md:10-14 (`<ssh>`, the per-run known_hosts), :16-36 (start checks), :38-78 (bring-up),
:48 and :54 (a stale host key stops Thursday's bring-up), :50-52 (the 45-minute rule), :131-132 (teardown);
R1.md:98-104 (the build, 36 minutes planned), :113-114 (09:10, 09:15); r1.sh:32 (results at /var/lib/npt/results/r1),
:43-44 (six legs, 6 x 122 s = 732 s, about 13 minutes with start and stop), :646-681 (the P1 line, INVALID on any drop
between its reads, C-U8-6, and the "report P1" line: rise, up span excess, rise minus excess); settings.json
(permissions: allow 8, ask 4, deny 77, defaultMode default).
