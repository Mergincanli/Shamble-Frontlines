// The keys' move (change-set 4c, step 4): the held W, A, S and D and the camera's turn give the move the page posts,
// one word as the Worker's input takes it. W is always away from the camera, whatever its turn, as in his sandbox.
// The pair is a whole-number direction of full length, held to the wire's reach exactly as the endpoint holds it
// (`clamp_move`, crates/client-endpoint/src/post.rs): the two are twins, tied by one list of pairs both tests read.

import { actionBit } from "./actions.ts";

/** The four moves' bits in the keyboard's `held`, by their actions (actions.ts): W, A, S and D today. */
const W = actionBit("forward");
const A = actionBit("left");
const S = actionBit("back");
const D = actionBit("right");

/** The wire's reach of a move: x squared plus y squared is at most this squared (`sim::MOVE_REACH`). */
export const MOVE_REACH = 127;

/**
 * A move pair held to the reach, packed as the input takes it: x in bits 0 to 7 and y in bits 8 to 15, each a signed
 * byte. While the pair is too long, its longer part steps one toward 0, and both step when they are as long as each
 * other; a pair within the reach comes back as it is. Each part is first taken as a signed byte, as the endpoint
 * reads it, so a number that is none is no move.
 */
export function clampMove(x: number, y: number): number {
  let alongX = (x << 24) >> 24;
  let alongY = (y << 24) >> 24;
  while (alongX * alongX + alongY * alongY > MOVE_REACH * MOVE_REACH) {
    const longX = Math.abs(alongX);
    const longY = Math.abs(alongY);
    if (longX >= longY) alongX -= Math.sign(alongX);
    if (longY >= longX) alongY -= Math.sign(alongY);
  }
  return (alongX & 0xff) | ((alongY & 0xff) << 8);
}

/** A number to its nearest whole number, a half away from zero: the same both ways round, so a turn's mirror is a mirror. */
function nearest(value: number): number {
  return Math.sign(value) * Math.round(Math.abs(value));
}

/**
 * The move the held keys ask for under a camera turned by `yaw` radians (`Picture.cameraYaw`), as the word the page
 * posts; 0 when no key of the four is held, or two cancel. The wish is on the map's own axes: x, and y for the map's
 * z. At no turn the camera looks toward -z, so W alone is (0, -127).
 */
export function moveWord(held: number, yaw: number): number {
  const forward = ((held & W) !== 0 ? 1 : 0) - ((held & S) !== 0 ? 1 : 0);
  const right = ((held & D) !== 0 ? 1 : 0) - ((held & A) !== 0 ? 1 : 0);
  if ((forward === 0 && right === 0) || !Number.isFinite(yaw)) return 0;
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  const x = right * cos - forward * sin;
  const z = -right * sin - forward * cos;
  const full = MOVE_REACH / Math.hypot(x, z);
  return clampMove(nearest(x * full), nearest(z * full));
}
