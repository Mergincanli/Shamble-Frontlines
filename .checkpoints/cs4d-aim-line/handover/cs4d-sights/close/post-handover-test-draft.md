# A draft, in notes only: a text test for the post's hand-over (the netcode seat's Low of its one look)

Written 2026-12-08 about 21:36 UTC by Builder V9. Nothing of this is in the tree. It waits on the advisor agent's
ruling (`close/advisor-late-low-brief.md`).

The Low (`close/netcode-architect-fix-look.md:72-94`): the line's rule for a kept facing stands on two things outside
`line.ts`: `link.frame` runs before `sights.update` (`packages/client/src/app/boot.ts:321`, `:331`), and the number
handed is `link.posts`. No committed test drives `boot.ts`'s frame, so a wrong number there passes them all. In the
seat's model on the real `line.ts`: the two calls swapped, 9 runs breach; the newest block's `link.postUsed`, 9; a
constant 0, 30.

Where: `packages/client/src/cast/fence.test.mjs` (this lane's file; it already reads the page's sources as text and
plants each way through). Not `packages/e2e/tests/node/sources.spec.ts`: that is the source scan his item 8 fences.
None of the six frozen files of the heap test is touched (`line.ts`, `rows.ts`, the loops, the heap test, `cast.ts`,
`f32.ts`).

## What would be added (about 35 lines, all of them test; no line of the page changes)

After `pageScripts` (line 108):

```js
/**
 * What is wrong with how the page's frame hands the line its post (app/boot.ts), read as text. The line's rule for
 * a facing it keeps (line.ts, `update`) takes the server's facing from a block whose tick ran the post of the page's
 * last turn or a later one, so the number it is handed must be the post that carries this frame's ray: the frame
 * posts first (`link.frame`), then hands the link's own count of posts (`link.posts`). No test drives the page's
 * own frame, so the two lines are held here by their text.
 */
function handOverProblems(source) {
  const posts = [...source.matchAll(/\blink\.frame\(/g)];
  const updates = [...source.matchAll(/\bsights\.update\(([^;]*)\);/g)];
  if (posts.length !== 1 || updates.length !== 1) return ["app/boot.ts: the frame's one post and the line's one update are not there to read"];
  const found = [];
  if (updates[0].index < posts[0].index) found.push("app/boot.ts: the line is updated before the frame's post is made");
  if (!updates[0][1].endsWith(", link.posts | 0")) found.push("app/boot.ts: the line is handed another number than the link's count of posts");
  return found;
}
```

At the file's end:

```js
test("the page's frame posts first and hands the line that post's number, held by its text", () => {
  expect(handOverProblems(readFileSync(new URL("../app/boot.ts", folder), "utf8"))).toEqual([]);
  const post = "link.frame(keys, wish);\n";
  const update = (post) => `sights.update(link.older, link.newer, link.blend, ray, aiming, true, ${post});\n`;
  expect(handOverProblems(`${post}${update("link.posts | 0")}`)).toEqual([]);
  // Each wrong hand-over is found when planted: the two calls the other way round, the post the newest block's tick
  // ran, a fixed number, the post before, a second update, no update.
  const plants = [
    [`${update("link.posts | 0")}${post}`, "before the frame's post"],
    [`${post}${update("link.postUsed | 0")}`, "another number"],
    [`${post}${update("0")}`, "another number"],
    [`${post}${update("(link.posts - 1) | 0")}`, "another number"],
    [`${post}${update("link.posts | 0")}${update("0")}`, "not there to read"],
    [post, "not there to read"],
  ];
  for (const [source, said] of plants) {
    const found = handOverProblems(source);
    expect(found.length, source).toBe(1);
    expect(found[0], source).toContain(said);
  }
});
```

(The draft's inner `post` shadows the outer one in `update`; the built test names the parameter `handed`.)

## What it holds and what it does not
- Holds, by text: the order of the two calls in `boot.ts`, and that the update's last argument is `link.posts | 0`.
  The seat's three wrong variants (calls swapped, `link.postUsed`, a constant) are each found.
- Does not: drive the page's frame. A wrong number reached another way (a changed `link.posts` getter, a second
  post inside the frame) is not seen by it; `worker-link.test.ts:161` holds the count of posts itself. A browser
  case near his feet with the specs' `holdRay` is the driving test; it is a note for slopes in the pull request's text.
- The take-in cannot turn it red: main has not changed `packages/client/src/app/boot.ts` since ddf117cf
  (`git diff --stat ddf117cf 11c1077f -- packages/client/src/app/boot.ts packages/client/src/cast packages/client/src/soldier`: empty).

## Under his paragraph A
The fix itself: 0 changed lines (it is all test, which A does not count). No new review (A). One plain push, after
CI's toolchain run on c3185bc1 has ended and its heap windows are read; CI on the new head is one more run of the
heap test for the tally.
