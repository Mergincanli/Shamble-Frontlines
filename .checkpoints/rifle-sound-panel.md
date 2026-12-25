# The rifle's own sound and the gun panel (lane 1, Builder V11): the last card, with the pull request's text

Branch `claude/rifle-sound-panel-179824542225`, main 81aee2b7 taken in. Built, reviewed once and fixed at 5e92269b; this card leaves the tree next.
Next: his Advisor opens the draft; CI on the final head, the advisor agent's look at it, READY in the chat, his typed go on that head.
Commands: write files with Edit and Write, never sed -i, one a command, by full path; git and gh start their own command; no xargs;
a push stands alone. Local-only notes: `.gate/notes/rifle/` in the main folder (second-plan.md, its review, three reviews).

## The pull request's text: "rifle: a shot sound of its own, and the gun panel tunes the gun in his hand"

- **What he gets:** in every build, the rifle's shot sounds like another gun than the SMG's. In development builds, the gun panel shows and tunes the gun in
  his hand: Q turns it. These are the two leftovers #137 named. No gun's number in `content/` changes.
- **Head and class:** the final head, risk tier 1, needs-mustafa: it merges only on his typed go for this exact head, because the open security line on the
  call that replaces a gun (`Room::set_gun`, #132) now covers both guns. The line stays open. 927 changed lines of the 1,000 allowed, the card and generated
  types left out.
- **The sound, a default for his veto:** the SMG's noise made longer, darker and louder: 0.30 s, falling to a third in 0.060 s, smoothing 0.90, loudest
  sample 0.40 (SMG: 0.09 s, 0.022 s, 0.35, 0.25). That is about 5 dB louder and two octaves lower, worked out and not heard: **no agent can hear it, so only
  his ear decides.** The four numbers stand in `packages/client/src/shot/feel.json`. No echo and no reload sound of its own.
- **The panel, defaults for his veto:** each gun keeps what he tuned on it. Reset puts back only the gun shown. Copy values gives both guns' five numbers in
  one text. The readout names the tuned guns ("tuned live: smg, rifle").
- **One note he may wonder about:** beside the rifle's time between two shots stands "reload decides". With one round its reload sets its pace; "300 a
  minute" would be false, it fires about 17.
- **To know when he tunes:** a long time between shots on one gun also holds the other back after Q (#137's rule, unchanged). With the rifle at 0.5 s, a
  shot and Q, the SMG's first shot comes 14 ticks after Q, not 6.
- **A repair from #137, first commit:** the heap test's kick loop had not kicked since that pull request; it does again, checks that it does, and leaves 0
  bytes.
- **Proof, rules:** a tune of one gun leaves the other bit for bit, with Q in the match; a rank with no gun is refused and changes nothing; the wait after Q
  is the tuned one (31 ticks at 1 s, 9 at the content's 0.25 s). All 59 groups of Rust tests, clippy and fmt pass.
- **Proof, page:** all 130 Chromium tests ran here on the final code: 129 pass. One, the memory test, stops at its own speed guard on this computer; in five
  runs it printed 672 to 724 bytes a block, against the limit of 766. The verdict is CI's run. The players' build holds no panel, and the six recordings
  replay equal on its file.
- **Reviews:** the plan was approved with 11 conditions. Rust and look approve. The test review asked for two repairs, both Medium, both made: a value's box
  opened within about a tenth of a second after Q put its number on the other gun; and the new browser test could fail now and then on a slow machine (10 of
  10 on a busy one since). A third small one: a refused number's red text came back after Q, Q.
- **Lows, not carried:** nothing in the panel says that Reset is for the shown gun only; the memory count of one tick puts in the first gun alone (the
  reviewer ran both guns: 0 bytes); the rifle's burst is pinned at one sample rate; Q before the panel's code has arrived has no test; one comment in
  `Room::set_gun` says "two guns" where it means a change of gun.
- **Not verified:** the sound by ear, Brave on Windows, WebGPU. Before-and-after pictures at 1280 and 1920 and the art-director's review stand in for his
  Brave check of the panel, not of the sound.
- **Decisions needed:** none.
- **For Mustafa:** (1) his typed go on the head above. (2) On the preview link: shoot the SMG, Q, shoot the rifle. Is it another gun to his ear? Too loud,
  too long, too dull? (3) Only when he wants to tune, on the development build (a zip of this head; the backquote key, left of 1, opens the panels): Q, and
  the title and numbers change with his hand; with the rifle move `recoil_view_kick` and shoot; set `spread_rest_rad` to 0 and shoot at a dummy at the top
  edge; Q back and forth: does each gun keep what he set? Then Reset and Copy values.
