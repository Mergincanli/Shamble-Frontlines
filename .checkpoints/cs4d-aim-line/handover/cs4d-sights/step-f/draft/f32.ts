// The page's f32 arithmetic (change-set 4d, the aim line): the simulation computes in `f32`, the page in doubles.
// One operation on two f32 values, done in doubles and narrowed once with `Math.fround`, is the exact f32 result
// for add, subtract, multiply, divide and the square root: a double holds each of those results closely enough
// that the second rounding lands where a single one would (f32.test.mjs holds all five to the exact reference's
// digests on the 10,072 cases of crates/devtools/vectors/f32-inputs.bin). So every step of the copy (cast.ts) is
// one of these, never two operations before a narrowing. Nothing here allocates.

/** `a + b` as the simulation's f32 gives it. */
export function add(a: number, b: number): number {
  return Math.fround(a + b);
}

/** `a - b` as the simulation's f32 gives it. */
export function sub(a: number, b: number): number {
  return Math.fround(a - b);
}

/** `a * b` as the simulation's f32 gives it. */
export function mul(a: number, b: number): number {
  return Math.fround(a * b);
}

/** `a / b` as the simulation's f32 gives it. */
export function div(a: number, b: number): number {
  return Math.fround(a / b);
}

/** The square root of `a` as the simulation's f32 gives it. */
export function sqrt(a: number): number {
  return Math.fround(Math.sqrt(a));
}

/**
 * An f32 as Rust's `as i32` casts it: cut toward zero, a number beyond the type held to its nearest end, and no
 * number at all as 0.
 */
export function toI32(value: number): number {
  if (value >= 2147483648) return 2147483647;
  if (value <= -2147483648) return -2147483648;
  return value | 0;
}

/**
 * Metres as whole centimetres, as the simulation's `whole_cm` gives them (crates/sim/src/aim.rs): the nearest one,
 * a half going away from zero, by the cut toward zero and one comparison of the remainder as it is. Never
 * `Math.round`, which takes a half toward plus infinity. NaN when `metres` is not finite: no point at all, where a
 * cast would give 0, a real point in the middle of a map.
 */
export function wholeCm(metres: number): number {
  if (!Number.isFinite(metres)) return Number.NaN;
  const scaled = mul(metres, 100);
  const whole = Math.trunc(scaled);
  return toI32(Math.abs(sub(scaled, whole)) >= 0.5 ? add(whole, scaled < 0 ? -1 : 1) : whole);
}
