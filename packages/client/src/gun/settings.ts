import { numberLimits } from "@shamble/types";
import type { Limits, Weapon } from "@shamble/types";
import type { TunedGun } from "@shamble/sim-worker";
import { canonicalOf } from "../camera/canonical-text.mjs";
import type { Span } from "../camera/settings.ts";

// The gun panel's own logic, with no page in it (his order of 2026-12-11: a gun tuning panel, modelled on the camera's):
// the five numbers of the match's gun it may change, each one's slider and its limits from the weapon kind's schema,
// what stands beside a number, which numbers are in force while the simulation is asked, and the text "copy values"
// gives. Development builds only: the panel is the one caller.

/** The five numbers, in the panel's order, each by its field of the weapon table, which is his Export's own name for it. */
export const GUN_NUMBERS = ["fire_interval_s", "spread_rest_rad", "spread_rest_ads_rad", "sprint_to_fire_delay_s", "recoil_view_kick"] as const;
export type GunNumber = (typeof GUN_NUMBERS)[number];
export type GunNumbers = Record<GunNumber, number>;

/** One number's slider and the limits the weapon kind's schema gives it: a typed number may go past the slider, never past those. */
export interface GunSlider extends Span {
  readonly name: GunNumber;
  readonly limits: Limits;
}

/**
 * The sliders' spans: the part of each number's range a hand would look for a feel in, for the content's own ranges run
 * to ten seconds and 86 degrees. The fire interval starts just over a tick, the fastest the simulation fires.
 */
const SPANS: Readonly<Record<GunNumber, Span>> = {
  fire_interval_s: { min: 0.034, max: 0.5, step: 0.001 },
  spread_rest_rad: { min: 0, max: 0.2, step: 0.001 },
  spread_rest_ads_rad: { min: 0, max: 0.2, step: 0.001 },
  sprint_to_fire_delay_s: { min: 0, max: 1, step: 0.01 },
  recoil_view_kick: { min: 0, max: 10, step: 0.1 },
};

/** The five sliders, from the weapon kind's schema as text. Throws when a number has no limits in it: the panel then does not open. */
export function gunSliders(schemaText: string): readonly GunSlider[] {
  const schema = JSON.parse(schemaText) as { readonly properties?: Readonly<Record<string, unknown>> };
  return GUN_NUMBERS.map((name) => {
    const limits = numberLimits(schema.properties?.[name]);
    if (limits === null) throw new Error(`the weapon's schema gives ${name} no limits`);
    return { name, ...SPANS[name], limits };
  });
}

/** The five numbers of a weapon table. */
export function gunNumbers(gun: Weapon): GunNumbers {
  return {
    fire_interval_s: gun.fire_interval_s,
    spread_rest_rad: gun.spread_rest_rad,
    spread_rest_ads_rad: gun.spread_rest_ads_rad,
    sprint_to_fire_delay_s: gun.sprint_to_fire_delay_s,
    recoil_view_kick: gun.recoil_view_kick,
  };
}

/** The four the simulation takes; the fifth, the view's kick, is the page's own. */
export function tunedOf(numbers: GunNumbers): TunedGun {
  return {
    fireIntervalS: numbers.fire_interval_s,
    spreadRestRad: numbers.spread_rest_rad,
    spreadRestAdsRad: numbers.spread_rest_ads_rad,
    sprintToFireDelayS: numbers.sprint_to_fire_delay_s,
  };
}

/** Whether two sets hold the same five numbers. */
export const sameNumbers = (one: GunNumbers, other: GunNumbers): boolean => GUN_NUMBERS.every((name) => one[name] === other[name]);

/** Why a number is none the content could hold, in plain words, or "" when it could. */
export function outside({ name, limits: { low, high } }: GunSlider, value: number): string {
  const under = low.open ? value <= low.at : value < low.at;
  const over = high.open ? value >= high.at : value > high.at;
  return under || over ? `${name} goes from ${low.open ? "just over " : ""}${low.at} to ${high.open ? "just under " : ""}${high.at}` : "";
}

/** What stands beside a number, for one who thinks in shots a minute and degrees: "" where the number says it all. */
export function beside(name: GunNumber, value: number): string {
  if (name === "fire_interval_s") return `${Math.round(60 / value)} a minute`;
  if (name === "spread_rest_rad" || name === "spread_rest_ads_rad") return `${((value * 180) / Math.PI).toFixed(1)} degrees`;
  return "";
}

/**
 * The numbers as the panel holds them while the simulation is asked: `wanted` is what the panel shows, `inForce` what
 * the match plays. A refusal puts `wanted` back to `inForce`, once nothing asked later is still out.
 */
export class TunedNumbers {
  /** The content's own numbers: the reset's, and what "tuned" is measured against. */
  readonly content: GunNumbers;
  wanted: GunNumbers;
  inForce: GunNumbers;
  #out = 0;

  constructor(content: GunNumbers) {
    this.content = content;
    this.wanted = { ...content };
    this.inForce = { ...content };
  }

  /** Whether the match plays other numbers than the content's. */
  get tuned(): boolean {
    return !sameNumbers(this.inForce, this.content);
  }

  /** The view's kick is the page's own: it is in force at once, whatever is out. */
  setKick(value: number): void {
    this.wanted.recoil_view_kick = value;
    this.inForce.recoil_view_kick = value;
  }

  /** Asks for `wanted` as it stands now, through `ask`; `settled` hears the refusal ("" for none) once it is answered. */
  ask(ask: (numbers: TunedGun, answered: (refusal: string) => void) => void, settled: (refusal: string) => void): void {
    const asked = { ...this.wanted };
    this.#out += 1;
    ask(tunedOf(asked), (refusal) => {
      this.#out -= 1;
      if (refusal === "") this.inForce = { ...asked, recoil_view_kick: this.inForce.recoil_view_kick };
      if (this.#out === 0) this.wanted = { ...this.inForce };
      settled(refusal);
    });
  }
}

/** What the copied text says of where its numbers come from. */
const NOTE = "Names and units are the Export's. spread_rest_ads_rad starts at the word SPREAD-SIGHTS (b), 0, not at the Export's number.";

/** What "copy values" gives: the numbers under his Export's names, `<the gun's id>.<number>`, for the content's own source. */
export function copyText(id: string, numbers: GunNumbers): string {
  return canonicalOf({ note: NOTE, ...Object.fromEntries(GUN_NUMBERS.map((name) => [`${id}.${name}`, numbers[name]])) });
}
