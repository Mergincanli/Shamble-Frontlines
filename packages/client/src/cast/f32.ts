// The page's f32 arithmetic (change-set 4d, the aim line): the simulation computes in `f32`, the page in doubles.
// One operation on two f32 values, done in doubles and narrowed once with `Math.fround`, is the exact f32 result
// for add, subtract, multiply, divide and the square root: a double holds each of those results closely enough
// that the second rounding lands where a single one would (f32.test.mjs holds all five to the exact reference's
// digests on the 10,072 cases of crates/devtools/vectors/f32-inputs.bin). So every step of the copy (cast.ts) is
// one of these, never two operations before a narrowing.
//
// `add`, `sub`, `mul`, `div`, `sqrt` and `toI32` state that rule, and f32.test.mjs checks them. The code that runs
// every frame (cast.ts, line.ts, and `wholeCmOf` here) calls none of them: it writes each step at its place, as
// `Math.fround(a - b)`. A float handed to a function, or returned by one, is put on the heap as a new number
// whenever the engine does not build that function into its caller, and which calls it builds in is its own
// choice. So `wholeCmOf` takes no float either: it reads its number from a typed array, where it lies.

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
 * cast would give 0, a real point in the middle of a map. `metres` is narrowed to f32 first, as the simulation
 * holds it.
 */
export function wholeCm(metres: number): number {
  one[0] = metres;
  return wholeCmOf(one, 0);
}

/**
 * `wholeCm` of the f32 at `numbers[at]`, for the code that runs every frame: the number is read where it lies, so
 * no float is handed over, and each step (the f32 ones, and `toI32`'s at the end) is written at its place.
 */
export function wholeCmOf(numbers: Float32Array, at: number): number {
  const metres = numbers[at] ?? Number.NaN;
  if (!Number.isFinite(metres)) return Number.NaN;
  const scaled = Math.fround(metres * 100);
  const whole = Math.trunc(scaled);
  const nearest = Math.abs(Math.fround(scaled - whole)) >= 0.5 ? Math.fround(whole + (scaled < 0 ? -1 : 1)) : whole;
  if (nearest >= 2147483648) return 2147483647;
  if (nearest <= -2147483648) return -2147483648;
  return nearest | 0;
}

/** `wholeCm`'s one f32 to narrow into. */
const one = new Float32Array(1);
