# The SMG's magazine and reload (lane 1, Builder V11): the last card, with pull request #136's text

Branch `claude/smg-reload-179815877015743`, from main 7872c7ec. Built, reviewed and fixed; this card leaves the tree next.
Next: CI on the final head, the advisor agent's look at it, READY in the chat. His go is needed on that head.

## The pull request's text

- **What he gets:** the SMG holds 36 rounds. Empty, it reloads by itself in 1.9 s; R reloads one that is not full. A bar below the
  cursor fills over a marked band (40 to 60 %): R in the band loads the gun at once, R outside it uses up the one try and the band
  goes dark. A round counter at the bottom right, three short clicks. Ctrl+R still refreshes the page.
- **His words:** AMMO-HALF (29 November), SCOPE-RELOAD (28 November). `content/source/testlines-table.json` changes (four rows), so it
  merges only on his typed go for the exact final head.
- **Default 1 for his veto:** spare rounds are not counted, so a reload always fills the gun. A stand-in: his "limited but generous,
  refilled at the barracks and at supply points" comes with those places.
- **Default 2:** a hit in the band ends the reload at once, not by a share of what is left. One try a reload, a quick R by reflex too.
- **Default 3:** no shot leaves in a reload, and only a click in its last 0.15 s is kept. Sprint and aim do not stop it; fire ends a sprint.
- **Default 4:** the empty gun reloads by itself on its last shot. A match start or a return gives a full magazine.
- **The bar is a little late:** a tap is judged about one to two ticks (33 to 67 ms) after what the bar shows, of a band 0.4 s long; the
  browser test measured one. The band is not shifted: that is his to feel. Online the tap needs its own moment: not built.
- **The numbers** (36, 1.9 s, 40 %, 20 %) come from the saved Export in the repository; not compared with his Export of 2 December.
- **Proof, rules:** each edge tick by tick, 1,000,000 random ticks against a second model, 2,000,000 hostile commands (never two hits a
  reload, never more rounds than the magazine), a new recording equal in native code and in the players' file.
- **Proof, page:** a browser test holds fire until the gun reloads by itself, presses R, hits the band, misses it, and presses Ctrl+R.
  All 128 Chromium tests ran before the fix pass: 124 passed, three were red by my own readout line (fixed, green again), one stops at
  its own guard on my machine and is CI's to judge. Firefox is CI's too. A reload costs the page about 74 bytes a frame, 13 without one.
- **Reviews:** Rust, netcode and look approve; nothing Critical or High. Fixed: the readout line; two tests that held less than they
  said; the bar now lies over the stamina bar and above the cursor at the window's bottom; a darker edge on the counter; the clicks.
- **Default 5, look and sound (placeholders):** the bar's place, size and colours; the clicks get lower from start (1) to end (0.6) to hit
  (0.3). Open for him: a flash after a hit, a sound after a miss.
- **Lows, not carried:** two comments a little behind the code; the white marker is weak on orange; an open camera panel covers the counter
  at 1280 x 720; for the prediction step: a reload that ends and begins between two blocks clicks not at all.
- **To try in Brave:** empty the gun and wait; hit R in the band; miss it early and late; tap R by reflex as the gun runs empty (it uses the
  try up: right?); reload in a sprint; Ctrl+R; hear which click is which. Does the bar sit where your eye is, and is 1.9 s right?
