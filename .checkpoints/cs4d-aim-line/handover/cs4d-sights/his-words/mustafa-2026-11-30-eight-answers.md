# Mustafa, 30 November: his answers to 4d's eight questions, the window must-fix and the controller note (a scratch copy outside git)

_Copied by script from the chat's transcript (session_01WLuqnt1v3UNwSqbJsJre7u), never retyped: the user message of 2026-11-30T16:11:58.690Z (uuid d07ac71a-26a7-436f-ad34-ffc61700c9ba), whole (1943 bytes, sha256 5b191d671bf4cd8f5b8d2e7774d249291b962e04e0c70dc0973dc53bc40ea25f). What it answers: the eight questions of 4d's plan, section 8; sent twice, this is the second sending, with his two pictures of Testlines_

---
Musti's answers to your 8 questions, from his walk on 30 Nov.

- **SPRINT-DELAY-4: (a) — only the gun waits after a sprint, as in Testlines.**
  - *Aim and camera respond straight away.*
  - *New, for when the fire delay is built: while the gun is coming back up and can't fire, draw the aim line darker grey; it brightens once the gun can fire.*
- **ROWS-6-7: changed — aim on the right mouse button only, no Q.**
  - *Sights camera as in Testlines.*
- **VISION-4D: (a) — build the sight check when shooting first uses it.**
  - *His two numbers stay as recorded: 1.65 m, head or chest.*
- **BUILT-LAST: (b) — move those last checks until after the first half of shooting.**
  - *If "the development reload" is live tuning he'd use during 4d, flag it before moving it.*
- **CAM-TURN: changed — the camera turns only while holding the middle mouse button, as in Testlines.**
- **AIM-LINE-4: (a) — good enough for 4d; the fix for moving comes with the lag stop.**
- **SIZE-4D: stop line 3,450.**
- **BASE-4D: (a) — build 4d on top of the soldier (4c-2).**

- **Must-fix: the aim helper has to see through openings.**
  - *The Foxhole-style line under the crosshair, which shows whether you aim into something or over it, must follow the aim through gaps like a window hole.*
  - *In Testlines, aiming through a window hole in a wall still hits the wall. Likely cause: the wall's collision is one solid box that ignores the hole.*
  - *Test 4d against a wall with a window hole. If the helper lands in a later stop, carry this there.*

E (Testlines: aiming through the window hole, the helper hitting the wall, if the cursor/crosshair is not visible: I am aiming exactly at the center of the window with my mouse, inside of the ''house'')

- **Controller: later, no work now.**
  - *Comes after Slice 1. If it's cheap, map input to named actions (move, aim, turn camera) instead of hard-wired keys, so a controller plugs in later.*
