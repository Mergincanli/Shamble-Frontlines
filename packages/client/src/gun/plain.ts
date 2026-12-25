import type { GunNumber } from "./settings.ts";

// What each number of the gun panel does, in plain words, as the camera panel has them (camera/plain.ts): held on a
// name for five seconds, the mouse brings these up. The kind's schema keeps the exact wording.

export const GUN_PLAIN: Readonly<Record<GunNumber, string>> = {
  fire_interval_s: "The time between two shots while you hold fire. Smaller is a faster gun. The game cannot fire faster than 30 shots a second, and a gun of one round no faster than it loads.",
  spread_rest_rad: "How far a shot from the hip may go wide of where you aim, to any side. 0 is dead straight; 0.1 is up to 1 m wide of it at 10 m.",
  spread_rest_ads_rad: "The same while you aim down the sights. 0 is dead straight. For the SMG you chose 0; your Export had 0.06.",
  sprint_to_fire_delay_s: "How long the gun needs to come up after a sprint, or after Q, before the first shot. 0 is no wait you would notice.",
  recoil_view_kick: "How far the picture jumps out on each of your shots before it settles. 0 is no jump. The gun itself always jolts a little.",
};
