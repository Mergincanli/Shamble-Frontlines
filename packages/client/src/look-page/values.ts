// The look test page's values, in one place, read by both halves alike (the plan's revision 2, A4).
// Two kinds: decided values, each with its source, and the page's own start values for what no look record holds
// (questions Q1 to Q5 to his Advisor). The page prints the second kind as "the page's values, not the look": they are
// defaults for his veto and decide no call of his (LOOK_V2 §19).

/** A colour as 0xRRGGBB, in sRGB. */
export type Hex = number;

/** Decided: map one's ground, palette option A (LOOK_V2 §11). */
export const GROUND: Hex = 0xb8ad98;
/**
 * Decided: the dark working parts, tracks and vents (LOOK_V2 §18, the style sheet's board note 10). The page also uses it
 * as its deepest tone, which is the page's start value (Q2), not decided.
 */
export const DARK: Hex = 0x4d4843;
/** Decided start widths in the game's camera at 1080p (LOOK_V2 §12); past them his to tweak. */
export const LINE_START = { outlinePx: 5.5, insidePx: 2.4 } as const;
/** Decided: the line is black (the style sheet §4, "black outline"). */
export const INK: Hex = 0x000000;
/** Decided: no large unit area darker than about lightness 30 (LOOK_V2 §11); the tones are held to it by a test. */
export const LEAST_LIGHTNESS = 30;

/** The page's own values: defaults for his veto until his Advisor answers. */
export const PAGE_VALUES = {
  /** Q4: the vehicle red. No vehicle value is on record; #A72123 is the uniform's coat (LOOK_V2 §11). */
  bodyRed: 0xa72123,
  /** Q1: the working parts' steel grey. No value is on record. */
  steel: 0xa4a7a8,
  /**
   * Q2: the tones. Three flat tones with hard edges, then the deepest (the style sheet §4), chosen by how far the surface
   * faces the sun (N·L): lit above `toneEdges[0]`, mid above `toneEdges[1]`, shadow above `toneEdges[2]`, deepest below.
   * `toneScale` darkens the lit colour for the mid and shadow tones; the deepest tone is `DARK`, not black.
   */
  toneEdges: [0.5, 0.05, -0.45] as const,
  toneScale: [1, 0.9, 0.84] as const,
  /**
   * Q3: the hatching strokes, the same on both halves: spacing in metres, the stroke's share of it, angle, colour. A thin
   * stroke may be darker than the tone under it (his Advisor's answer of 2026-12-25: a stroke is no large area); a dark
   * grey, not black, that reads by lightness on the shadow tone, thin enough that a hatched area averages near 30.
   */
  strokeSpacingM: 0.07,
  strokeShare: 0.28,
  strokeAngleDeg: 45,
  strokeColour: 0x3a3632,
  /** The engine's hatching sits where N·L is under this: the mid tone's lower edge (no record; G10). */
  hatchBelowNdotL: 0.05,
  /** The sun (no record; G10; LOOK_V2 §6.5: a warm sun with cool shadows): the direction toward it, its tints. */
  sunToward: [0.42, 0.82, 0.39] as const,
  litTint: 0xfff4e6,
  shadowTint: 0xeef1f8,
  /**
   * Edge thresholds of the line pass (no record; G10): an inner contour where one of two neighbouring points stands
   * this many metres in front of the other's surface plane; a crease where faces turn by more than this cosine allows;
   * no crease on a face seen nearly edge-on (its view normal's depth part under this), whose pixels are slivers.
   */
  planeStepM: 0.05,
  creaseCos: 0.82,
  edgeOnCos: 0.2,
} as const;

/** sRGB 0xRRGGBB to linear channels, 0 to 1. */
export function linearOf(hex: Hex): [number, number, number] {
  const channel = (byte: number): number => {
    const value = byte / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return [channel((hex >> 16) & 255), channel((hex >> 8) & 255), channel(hex & 255)];
}

/** CIE L* (0 to 100) of linear channels. */
export function lightnessOf(linear: readonly [number, number, number]): number {
  const y = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  return y > 216 / 24389 ? 116 * Math.cbrt(y) - 16 : (24389 / 27) * y;
}

/** The average lightness (CIE L*) of a hatched area over a tone: the strokes' share of stroke colour, in linear light. */
export function hatchedLightness(tone: readonly [number, number, number]): number {
  const stroke = linearOf(PAGE_VALUES.strokeColour);
  const share = PAGE_VALUES.strokeShare;
  return lightnessOf([0, 1, 2].map((at) => (1 - share) * (tone[at] ?? 0) + share * (stroke[at] ?? 0)) as [number, number, number]);
}

/**
 * The four tones of one colour, as linear channels: lit, mid, shadow, deepest. The drawing uses exactly these
 * (ink.ts reads them), so the lightness test reads what is drawn.
 */
export function tonesOf(hex: Hex): [number, number, number][] {
  const base = linearOf(hex);
  const lit = linearOf(PAGE_VALUES.litTint);
  const cool = linearOf(PAGE_VALUES.shadowTint);
  const scaled = (scale: number, tint: readonly [number, number, number]): [number, number, number] => [
    base[0] * scale * tint[0],
    base[1] * scale * tint[1],
    base[2] * scale * tint[2],
  ];
  // No tone is darker than the dark parts' own colour (the lightness rule): a darker one is lifted to it, hue kept.
  const floor = lightnessOf(linearOf(DARK));
  const lifted = (tone: [number, number, number]): [number, number, number] => {
    let scale = 1;
    while (lightnessOf([tone[0] * scale, tone[1] * scale, tone[2] * scale]) < floor && scale < 4) scale *= 1.01;
    return [tone[0] * scale, tone[1] * scale, tone[2] * scale];
  };
  return [lifted(scaled(PAGE_VALUES.toneScale[0], lit)), lifted(scaled(PAGE_VALUES.toneScale[1], lit)), lifted(scaled(PAGE_VALUES.toneScale[2], cool)), linearOf(DARK)];
}
