// Scratch preload for the gate's smoke check (builder V7, 6 December; part of the seat move's hand-over folder).
// After a worker restart this container's Playwright browsers were build 1243 (/opt/pw-browsers), while tools/
// pins Playwright 1.56.1, which looks for build 1194, so check 5a could not start Chromium. As the environment's
// notes advise for a pinned Playwright, this gives chromium.launch the container's own headless shell as its
// executablePath. It changes no file; the gate runs unchanged. From the worktree's root (the "./" is needed):
//   node --require ./.checkpoints/cs4d-aim-line/handover/cs4d-sights/pw-exec.cjs tools/gate.mjs
const Module = require("node:module");
const EXEC = "/opt/pw-browsers/chromium_headless_shell";
const load = Module._load;
Module._load = function (request, parent, isMain) {
  const m = load.apply(this, arguments);
  if (request === "playwright" && m && m.chromium && !m.chromium.__execPatched) {
    const launch = m.chromium.launch.bind(m.chromium);
    m.chromium.launch = (opts = {}) => launch({ executablePath: EXEC, ...opts });
    m.chromium.__execPatched = true;
    process.stderr.write(`[pw-exec] chromium.launch uses ${EXEC}\n`);
  }
  return m;
};
