# Advisor agent: ruling on "Ruling ask: the review pass of R1-FIX (2026-12-11)" (draft notes)

## Status
- [x] read main's advisor.md; the ask (plan :5666-5708); security final findings (S1 Low, S2 Medium); netcode F1-F3
- [x] read R81's bullet and sub-bullets (plan :5182-5216), the JSON block (:5307-5331), the proof set (:5532-5586),
      point 6 (:5484-5491), the set-1 addendum's precedence (:5654-5664)
- [x] read gen-data.mjs :945-1005, plus section()/jsonBlock()/bullet() (:78-133), RUN_DATA.fetch (:1868-1874), the
      ruling_u8_changes records (:2187-2196); test 1 at tests/run-rows.test.mjs:2593-2610 (by grep)
- [ ] verdict and findings
- [ ] the ruling section text

## Notes so far
- Line 991's assert (R81's block = the ask's block, filled) keeps holding if the old ruling stays byte-identical: the
  change is where RUN_DATA.fetch comes from (:1869) and a new assert on R87's block (R81's config + two lines).
- The fetch config fixes `Port 22`, so item 8's listener must sit on 127.0.0.1 port 22 with sshd stopped; else the
  with-lines leg passes vacuously on a refused connection. Needs a lower time bound too (>= 50 s).
- Review budget (Mustafa 2026-11-29, advisor.md): "Never a second round"; a Medium fix rides along; only a High's fix
  gets the finder's look. So round 2 is out; the look covers the delta (as 12-10's F1).
- S1 recorded as a limit = a security finding left open: PR #40 stays needs-mustafa (advisor.md step 4).
- Hostile trickle: each byte restarts ssh's packet wait (packet.c read loop, by reading from recall): R87 bounds
  silence, not a hostile trickle. Record as a limit.
