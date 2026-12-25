# The rifle and Q (lane 1, Builder V11): the last card, with the pull request's text

Branch `claude/rifle-179820682514127`, from main 6a138847. Built, reviewed and fixed at 283f9d8a; this card leaves the tree next.
Next: his Advisor opens the draft; CI on the final head, the advisor agent's look at it, READY in the chat, his typed go on that head.
Then the second pull request: the gun panel for the gun in hand, the rifle's own shot sound. Stop line 800.
Commands: write files with Edit and Write, never sed -i, one a command, by full path; git and gh start their own command; no xargs;
a push stands alone. Local-only notes: `.gate/notes/rifle/` in the main folder (the plan, its review, three reviews).

## The pull request's text: "rifle: a second gun beside the SMG, and Q changes between them"

- **What he gets:** the Conscript's rifle beside the SMG, on the same dummies. One round, 34 damage at any distance up to 300 m, 3.5 s to load, or about 1.4 s
  with R in the band. **Q is new:** it changes between the two guns. The counter names the gun in his hand; the rounds, the band and the kick are that gun's
  own (2 on the panel's scale, about 2.6 % of the picture; the SMG has none).
- **Head and class:** the final head, risk tier 1, needs-mustafa: `content/source/testlines-table.json` changes (twelve rows), so it merges only on his typed
  go for the exact final head. 2,820 changed lines of the 3,200 allowed.
- **His pick:** his tap of 25 December on his Advisor's card, "Yes, the rifle with Q". Before it: AMMO-HALF, 29 November
  (`docs/archive/DECISIONS-to-2026-12-02.md:220`), and FIRST-SOLDIER (`docs/archive/DECISIONS-to-2026-11-28.md:3488`).
- **Default 1 for his veto, what a swap keeps:** each gun keeps its own rounds. A swap ends the reload under way; an empty gun starts its own again when he
  takes it up. A missed R stays missed: Q, Q does not give a new try.
- **Default 2, what a swap costs:** the new gun's own wait after a sprint, 0.2 s with the SMG and 0.3 s with the rifle. A swap does not end a sprint, and a
  click in the same moment belongs to the old gun.
- **Default 3:** held fire shoots the rifle again as soon as it is loaded, as with the SMG; the old rifle wanted a new click. The rifle loses no damage with
  distance: his Export holds no such number for it, and the old one lost none. He starts, and comes back, with the SMG in hand and both guns full.
- **The rifle spreads, the SMG does not:** 1.3 degrees from the hip, 0.3 at the sights (his Export's numbers). A well-aimed shot always hits a still body up
  to about 14 m from the hip and 50 m at the sights. A miss past that is the number, not a fault.
- **To know before he plays:** the default camera shows about 20 m ahead. Worked out from the numbers, not played: at every distance he sees there the SMG
  fells a dummy faster (0.9 s at 10 m; the rifle 7.0 s, or 2.8 s with both reloads hit). The rifle wins from about 32 m when he hits the band, past 55 m when
  he does not. Nothing is changed to hide that: balance is his.
- **Not in here, the second pull request:** the rifle's own shot sound (it has the SMG's now) and the development gun panel for it (the panel tunes the SMG
  alone and says so). The figure's gun looks the same with both.
- **Proof, rules:** each edge tick by tick; 1,000,000 random ticks of both guns, swaps and reloads against a second model; 2,000,000 hostile commands (never
  more rounds than each magazine, never a reload or a missed try skipped); a sixth recording equal in native code and in the players' file. With the two new
  bytes left out, the five old recordings' hashes are main's.
- **Proof, page:** CI has not run yet (it starts with the pull request). All 128 Chromium tests ran here before the fix pass: 124 passed, three had counted
  one gun or five recordings (mended, green since), one stops at its own speed guard here. The memory test read 690 to 717 bytes a block here, 717 to 748
  before; the limit stays 766.
- **Reviews:** the plan was approved with 12 conditions; Rust, netcode and look found nothing Critical or High, and the look passes for his Brave check. Fixed
  in the one pass: with the button held the rifle's reload could end and begin in one tick without a sound; online, a click just after Q could go to the old
  gun when messages come late; a refused gun number now names its gun; pass marks in the hostile tests that had been set too low.
- **Lows, not carried:** with the cursor in the bottom right corner the reload's bar covers half of the gun's name; on dark ground the aim line is nearly gone
  for the 0.2 to 0.3 s after Q at the sights; no Rust test holds that the panel tunes the SMG alone with two guns loaded; the time report lists the SMG's
  durations only.
- **Not verified:** Brave on Windows, WebGPU, the sounds by ear; the rifle's numbers are the saved Export's and are not compared with his Export of 2
  December. Before-and-after pictures at 1280 and 1920 and the art-director's review stand in for his Brave check.
- **Decisions needed:** none. **For Mustafa:** (1) his typed go on the head above. (2) In Brave, when he likes: Q, then a shot at a dummy near him and at one
  at the top edge of the picture, from the hip and at the sights; R in the band; R too early, then Q twice (it must stay slow); Q right after a shot and back;
  Q in a sprint; Q with the right button held (the aim line goes almost out for a blink: a good sign for "not yet"?). Is one round right with this reload?
  Should held fire shoot again?
