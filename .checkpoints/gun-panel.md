# Card: the gun tuning panel (lane 1: Builder V11), the pull request after the dummy and the hit
_Overwritten, never appended. Written 2026-12-17 18:30 UTC: planning; two questions to his Advisor; nothing built._
## Goal (his order of 11 December, item 1, his words)
"the gun tuning panel (development builds only, modeled on the development camera panel: fire rate, spread, recoil and
the sprint-to-fire delay tuned live in Brave, with copy or export of the values, stripped from production builds)".
## Branch and last pushed commit
`claude/gun-panel-179752972618753` from main f486a0e1 (#131 merged). This card is its first commit.
## What the code holds today (read for the plan)
- The camera panel (camera/panel.ts, settings.ts): page-side only; edits the picture's own table in place; sliders
  from the schema's closed limits; Reset, presets; "Copy values" gives the camera file's own text (his TUNE-HOME (b):
  the camera's home is the game's file); its own chunk under `__SHAMBLE_DEVTOOLS__`; DEV_MARKERS keep it out of
  production; the Backquote key opens it.
- The gun lives in the simulation: `Gun::take` (sim weapon.rs) turns content/weapons/smg.json into the room's
  `Rules.gun` once, at the match's start (sim-wasm `Sim::create`); no message changes rules in a running match.
  Fire rate = `fire_interval_s` (0.072 s), spread = `spread_rest_rad` and `spread_rest_ads_rad` (both 0), the
  sprint-to-fire delay = `sprint_to_fire_delay_s` (0.15 s).
- smg.json is written by the Testlines tool from his Export, "never a hand"; his Export stays the gun's home (TUNE-HOME
  (b) moved the camera only). So the panel's copy gives his Export's own names and values (smg.fire_interval_s ...).
- Recoil does not exist: his Export's smg.recoil_view_kick (0; rifle 2, shotgun 4.5) has no reader (testlines.mjs
  WEAPON_LATER). KICK-WHAT (30 November, as recommended): the view's kick reads that number; the drawn gun jolts a
  little; built with the walkers and the punch, Shoot's first half's last pull request.
- ADR 0005 (proposed) OQ-0005-CD4, open for him and his Advisor: in development, do simulation numbers apply at the
  next match or inside a running match.
## Open questions (to his Advisor, on the board)
- GUN-LIVE: fire rate, spread and the sprint delay are simulation numbers. (a) a panel change swaps the local match's
  gun between two ticks (development builds only: a Worker message, a Wasm call, the room's gun replaced; local play
  only, nothing online); (b) a change starts a new local match with the edited gun (he starts again at his spawn,
  40 m from the yard's dummy). My pick (a): his "tuned live". It answers OQ-0005-CD4 for the gun in local play only.
- KICK-WHEN: (a) the view's kick comes into this pull request (KICK-WHAT's design: his Export's recoil_view_kick, 0
  for the SMG, read by the page; the drawn gun's jolt), so the panel tunes recoil as his order names; (b) the panel
  ships without recoil and its slider comes with the kick, in the walkers' pull request. My pick (a).
## Size (an estimate before the plan)
About 1,700 counted lines without the kick (panel and tests 650, the Worker's message and the Wasm call 350, the
room's swap and its tests 250, an e2e spec 250, build checks 100, docs 100); about 2,600 with it.
## Next
His Advisor's answers; the short plan (.gate/notes/gun-panel/plan.md, outside git); the advisor agent's review (a
general agent on main's advisor.md); then the build, once his model answer (MODEL-SWITCH, asked in his chat) is in.
## Open questions for Mustafa
MODEL-SWITCH (asked in his chat): MODEL-MAP point 1 gives the gun to Fable 5.2; this session runs Opus 5.5.
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/gun-panel/`.
