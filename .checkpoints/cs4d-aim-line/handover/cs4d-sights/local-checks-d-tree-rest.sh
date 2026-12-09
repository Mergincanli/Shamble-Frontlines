#!/usr/bin/env bash
# The part of local-checks-v8.sh after its Rust lines (the packages, the two page builds, the type checks, the
# browser tests), for a tree whose Rust lines were just run with `rust`. Same commands, same order.
set -euo pipefail
export SHAMBLE_WASM_BINDGEN="/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/wb-tool/wasm-bindgen"
tsc() { node node_modules/typescript/bin/tsc "$@"; }
vitest() { node node_modules/vitest/vitest.mjs "$@"; }
step() { echo "== $*"; }
eval "$(cat /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/strict-line.txt)"
node packages/client/scripts/legacy-extract.mjs --check
step "each package's own tests"; for p in client sim-worker types net; do (cd packages/$p && if [ "$p" = sim-worker ]; then node ../../node_modules/vitest/vitest.mjs run --dir src; else node ../../node_modules/vitest/vitest.mjs run; fi); done
# The level tool's package (lane 3's; run here, never edited here): its own test script's three commands, as
# `npm test --workspaces` runs them in CI.
(cd packages/editor && node ../../node_modules/typescript/bin/tsc -p tsconfig.json && node ../../node_modules/typescript/bin/tsc -p tsconfig.test.json && node ../../node_modules/vitest/vitest.mjs run) || echo "KNOWN-RED the level tool's unit tests (WINDOW-PINS: lane 3's pins on the scene, its lines pending)"
(cd packages/e2e && node ../../node_modules/@playwright/test/cli.js test --project=node)
step "type checks of the types package"
shipped=$(find packages/types/src -name "*.ts" ! -name "*.test.ts" | LC_ALL=C sort); tests=$(find packages/types/src -name "*.test.ts" | LC_ALL=C sort)
tsc --ignoreConfig $strict $shipped; tsc --ignoreConfig $strict --skipLibCheck $shipped $tests
step "the production page, then the development page"
node packages/client/scripts/build.mjs --production --out-dir /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/.gate/dist-production
sha256sum packages/sim-worker/pkg/sim_wasm_bg.wasm; stat -c '%s bytes (production)' packages/sim-worker/pkg/sim_wasm_bg.wasm
node packages/client/scripts/build.mjs --out-dir /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/.gate/dist-development
sha256sum packages/sim-worker/pkg/sim_wasm_bg.wasm; stat -c '%s bytes (development)' packages/sim-worker/pkg/sim_wasm_bg.wasm
step "the boundary tests"; vitest run --root packages/sim-worker --dir packages/sim-worker/boundary
step "type checks of the Worker, the page and the browser specs"
common="${strict% --lib es2023}"
worker=$(find packages/sim-worker/src -name "*.ts" ! -name "*.test.ts" | LC_ALL=C sort); worker_tests=$(find packages/sim-worker/src -name "*.test.ts" | LC_ALL=C sort)
page=$(find packages/client/src -name "*.ts" ! -name "*.test.ts" | LC_ALL=C sort); page_tests=$(find packages/client/src -name "*.test.ts" | LC_ALL=C sort)
specs=$(find packages/e2e/tests -name "*.ts" | LC_ALL=C sort)
tsc --ignoreConfig $common --lib es2023,webworker,esnext.disposable $worker packages/sim-worker/pkg/sim_wasm.d.ts
tsc --ignoreConfig $common --lib es2023,webworker,esnext.disposable --skipLibCheck $worker $worker_tests packages/sim-worker/pkg/sim_wasm.d.ts
tsc --ignoreConfig $common --lib es2023,dom,dom.iterable,esnext.disposable --types vite/client $page
tsc --ignoreConfig $common --lib es2023,dom,dom.iterable,esnext.disposable --types vite/client --skipLibCheck $page $page_tests
tsc --ignoreConfig $common --lib es2023,dom,dom.iterable --skipLibCheck packages/e2e/node-names.d.ts packages/e2e/playwright.config.ts $specs
step "the browser tests, timed (CI stops them after 16 minutes since #83, 1 December 2026)"
start=$(date +%s)
SHAMBLE_DIST=/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/.gate/dist-development SHAMBLE_CHROMIUM=/opt/pw-browsers/chromium node node_modules/@playwright/test/cli.js test -c packages/e2e/playwright.config.ts --project=chromium --workers=1 --retries=0 --trace off --reporter=list --global-timeout=960000 || echo "RED the browser tests: read the list above (WINDOW-PINS: verdict.spec.ts:373 is known; the pace guard fails in this container)"
echo "the browser tests took $(( $(date +%s) - start )) seconds"
echo "THE REST OF THE LOCAL CHECKS RAN TO THE END (read KNOWN-RED and RED lines above)"
