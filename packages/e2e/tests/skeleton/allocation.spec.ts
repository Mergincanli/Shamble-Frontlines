// The method of PM-0002-7 ("the boundary makes no garbage on the page"): a sampling heap profile through the Chrome
// DevTools Protocol that also counts objects already collected, with allocations attributed by function. The mark
// itself is judged in change-set 5, over a 10-minute match on a named machine; here the method runs for a few
// seconds, prints what it attributes to the page's hand-off code, and must be able to see a small leak: the upper
// limits below sit between the clean page and one planted 64-byte typed array per frame or per block. Per block
// that code is the message listener's whole body (`blockArrived`, which calls WorkerLink's `receive`: it unpacks
// the message event and reads the tick, the echo and the link's counts). Per frame it is WorkerLink's `frame`,
// which reads the keys and posts the input, and the key diagram's `follow`, each with all they call.
//
// What this method cannot do, found by perf-auditor: once the browser optimises the page's code it charges an
// inlined function to its caller, and the sums by name fall towards 0. The message listener reaches that after
// about 470 blocks (the same count on every run in the container), a frame callback after some hundreds of
// frames. So the window is taken early, before that point, and each sum also has a floor: a run in which the
// names were lost fails instead of passing blind. Change-set 5 measures the mark itself another way (the whole
// page's bytes with the hand-off on and off, and memory outside the heap).
//
// And, found by test-engineer: what this method charges to a block depends on how fast the page draws. Measured
// at six viewport sizes in the container (2026-11-25): 478 bytes per block at 0.9 frames a second, 567 at 5.9,
// 591 at 10.1, 765 at 23.2, 747 at 38.7, 629 at 60.0. The cause, found by perf-auditor: the browser's optimising
// compilers finish their background work on the drawing code, which warms up at the frame rate, and installing
// that code is charged to whatever JavaScript runs at the next check, usually the listener's own frame, whose
// code allocates nothing (with those compilers switched off the listener's total is flat at 545 to 600). The
// hand-off's own work, the sum under WorkerLink's `receive`, is 523 to 568 bytes per block at every rate; it is
// printed below. The per-block limit is right only for a slow page, as the container (about 6 frames a second, 5
// blocks per frame) and GitHub's runner (about 9, 3.3 per frame) are, where that noise is 0 to 41 bytes: a run
// with fewer than 2.5 blocks per frame is refused by name instead of being judged against a limit that was
// never measured for it. Change-set 5's method must not fall into the same trap.
//
// Since change-set 4c-2's step 7 the window is the walking page's: W and S are held in turn, a second each, and the
// mouse moves all through, so the keys change, a move is posted, the cursor's ray changes from frame to frame and
// the soldier's row from block to block. The limits and the floors are the ones the page at rest had.
//
// What the walking window found on its first runs (2026-12-02, in the container): 380 to 385 bytes a frame, over the
// limit. `frame` read the time of the last key change on every frame, to see whether a key had changed; that time is
// 0 until the first key event and a real number after it, and until `frame` is optimised each read of a real-number
// field is a number on the heap (about 12 bytes each in this profile, not the 16 the notes below reckon with): 314 to
// 327 bytes a frame after one key tap, against 279 before any key. The page's first key event cost about 1.7 to 1.9
// KB once on top (the same eight presses read 19,673 bytes under `frame` in the window with the page's first key
// event inside it and 17,967 with it before; twelve presses, 18,679 and 16,815). The fix is in the page: `frame`
// compares the keys' count of changes, a small whole number, and reads the time only on the frame that takes a
// change up (WorkerLink.frame, KeyboardInput.changes). No limit moved. One tap of D before the sampled window keeps
// the page's first key event, a cost of once a page and not of a frame, out of it.
//
// Since change-set 4d's sights (step 2) the window also aims: from its second second to its sixth the right button is
// held, pressed on the picture's middle, so he walks in the sights, the key diagram's seventh box is lit, and the
// camera's sights ease in and back out (with the file's own camera the dead zones shrink, and the cursor's loop then
// pushes the view sooner). The camera's work is the picture's, called beside the link's `frame` and outside every sum
// by name; what it can move is the installing of optimised code, charged to whatever runs next (above).
import { expect, test } from "@playwright/test";
import { needsBuild, report, running } from "./report.ts";

interface Node {
  callFrame: { functionName: string };
  selfSize: number;
  children?: Node[];
}
const total = (node: Node): number => node.selfSize + (node.children ?? []).reduce((sum, child) => sum + total(child), 0);
/** The bytes allocated inside every call of a function of this name, with everything it calls. */
const under = (node: Node, name: string): number =>
  node.callFrame.functionName === name ? total(node) : (node.children ?? []).reduce((sum, child) => sum + under(child, name), 0);

test("the sampling heap profile attributes the hand-off's allocations by function", async ({ page }) => {
  needsBuild();
  await page.goto("/");
  await running(page); // from block 90: with the tap, the 8 s window ends near block 375, before the listener is optimised
  // The page's first key event, before the sampled window: one tap of D.
  await page.keyboard.down("KeyD");
  await page.waitForTimeout(300);
  await page.keyboard.up("KeyD");
  await page.waitForTimeout(300);
  const session = await page.context().newCDPSession(page);
  await session.send("HeapProfiler.enable");
  await session.send("HeapProfiler.startSampling", {
    samplingInterval: 64,
    includeObjectsCollectedByMajorGC: true,
    includeObjectsCollectedByMinorGC: true,
  });
  const size = page.viewportSize();
  if (size === null) throw new Error("the page has no viewport");
  // The right button is pressed on the picture's middle: the test says so by name if anything else lies there.
  const middle = { x: size.width / 2, y: size.height / 2 };
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x ?? 0, y ?? 0)?.id, [middle.x, middle.y])).toBe("view");
  // The counts are read inside the sampled window, as close to its two ends as a call can be.
  const before = await report(page);
  const started = Date.now();
  // The window walks: W in the even seconds, S in the odd ones, and the cursor on a slow loop round the picture's
  // middle. It aims from its second second to its sixth: the right button pressed on the middle, held while the loop
  // goes on, then let go. Once, as the first second ends, the page is asked whether he walks, and once, in the fourth
  // second, whether he aims.
  let held: "KeyW" | "KeyS" | null = null;
  let walking: Awaited<ReturnType<typeof report>> | null = null;
  let aiming: Awaited<ReturnType<typeof report>> | null = null;
  let aim: "not yet" | "held" | "let go" = "not yet";
  for (let moves = 0; Date.now() - started < 8000; moves += 1) {
    const elapsed = Date.now() - started;
    const code = Math.floor(elapsed / 1000) % 2 === 0 ? "KeyW" : "KeyS";
    if (code !== held) {
      if (held !== null) {
        walking ??= await report(page);
        await page.keyboard.up(held);
      }
      await page.keyboard.down(code);
      held = code;
    }
    if (aim === "not yet" && elapsed >= 2000) {
      await page.mouse.move(middle.x, middle.y);
      await page.mouse.down({ button: "right" });
      aim = "held";
    } else if (aim === "held" && elapsed >= 6000) {
      await page.mouse.up({ button: "right" });
      aim = "let go";
    } else if (aim === "held" && aiming === null && elapsed >= 3500) aiming = await report(page);
    await page.mouse.move(size.width / 2 + (size.width / 5) * Math.sin(moves / 5), size.height / 2 + (size.height / 8) * Math.cos(moves / 7));
    await page.waitForTimeout(40);
  }
  const after = await report(page);
  if (held !== null) await page.keyboard.up(held);
  if (aim === "held") await page.mouse.up({ button: "right" });
  const windowMs = Date.now() - started;
  const { profile } = (await session.send("HeapProfiler.stopSampling")) as { profile: { head: Node } };
  const frames = after.frames - before.frames;
  const blocks = after.blocks - before.blocks;
  const inFrames = under(profile.head, "frame") + under(profile.head, "follow");
  const perFrame = inFrames / frames;
  const perBlock = under(profile.head, "blockArrived") / blocks;
  const rate = (inFrames + under(profile.head, "blockArrived")) / 8;
  console.log(
    `allocation in the page's hand-off code: ${perFrame.toFixed(0)} bytes per frame posting the input and lighting the keys ` +
      `(${under(profile.head, "follow")} bytes of it in the key diagram, over the whole window), ` +
      `${perBlock.toFixed(0)} bytes per block received (${(under(profile.head, "receive") / blocks).toFixed(0)} of them in the link's own work), ` +
      `${rate.toFixed(0)} bytes a second ` +
      `(${frames} frames in ${windowMs} ms walking, aiming from second 2 to second 6, blocks ${before.blocks} to ${after.blocks}, ` +
      `${after.worker?.drops} drops, ${total(profile.head)} bytes sampled on the whole page)`,
  );
  // He walked in the window: at his walk's pace as its first second ended, in the sights in its fourth, a key down
  // eight times and the right button once, and the cursor's ray posted with every frame.
  expect(walking?.soldier?.speed ?? 0).toBeGreaterThan(3);
  expect(aiming?.soldier?.aiming).toBe(true);
  expect(after.presses.made - before.presses.made).toBe(9);
  expect(after.posts - before.posts).toBe(frames);
  // The window must end before the browser optimises the listener (about block 470), or the sums below mean less.
  expect(after.blocks).toBeLessThan(420);
  expect(frames).toBeGreaterThan(20);
  expect(blocks).toBeGreaterThan(200);
  const blocksPerFrame = blocks / frames;
  expect(blocksPerFrame, "the page draws faster than the per-block limit was measured for: measure again").toBeGreaterThan(2.5);
  // The clean page allocates, per frame, the input message and its list of returned buffers (about 75 bytes and 8
  // more per buffer; the key diagram none) and, per block, the message event's own data, one view, and the due
  // time's five numbers. Before the due time the per-block sum was 520 to 610 bytes before the listener is
  // optimised (568 to 572 in the container, 610 on GitHub's runner); with it, 657 and 672 in the container. The
  // due time of a block's tick travels on the block's message (change-set 4c, step 3), and until the listener is
  // optimised every float the page touches is a 16-byte number on the heap: the message's own (and 4 bytes for
  // the wider object), the guard's read of it, the link's read of it, the block's lateness against it, and that
  // lateness in whole nanoseconds: 84 bytes. So the per-block limit moved by the first measured rise, 86, from 680
  // to 766, and sits where it sat: about 70 above the runner's clean page and about 145 under the planted one. Each
  // limit sits between the clean page and one planted 64-byte typed array more (about 170 bytes more per frame,
  // about 215 per block); each floor tells a run that lost the names to inlining, in part or whole, from a clean one.
  // The per-frame limit moved once more, by a rise that is attributed (change-set 4c, step 4): the page now posts
  // the cursor's ray, six real numbers (its origin and its direction) where the input message held six zeros. Until
  // `frame` is optimised each is a 16-byte number on the heap twice, read from the page's wish and stored into the
  // new message: 6 x 16 x 2 = 192 bytes at most. Measured in the container on the walking page: 118 bytes per frame
  // before the ray, and 247, 269, 291 and 293 with it (129 to 175 more, inside that bound; the rate then read 22,835
  // to 23,858 bytes a second, against the same 100,000). So the limit is 130 + 192 = 322 and 8 per returned buffer:
  // about 60 above the highest clean reading and still under the planted array's 417 and up.
  expect(perFrame).toBeGreaterThan(25);
  expect(perFrame).toBeLessThan(322 + 8 * blocksPerFrame);
  expect(perBlock).toBeGreaterThan(430);
  expect(perBlock).toBeLessThan(766);
  // PM-0002-7's own rate, far above what this page does: under 0.1 MB a second.
  expect(rate).toBeLessThan(100_000);
});
