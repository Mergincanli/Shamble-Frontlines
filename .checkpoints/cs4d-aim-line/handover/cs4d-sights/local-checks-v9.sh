#!/usr/bin/env bash
# Builder V9's copy of the local checks (`local-checks-v8.sh` beside this file, with one change: the type check's
# option line is written here as it stands in `strict-line.txt`, and nothing is evaluated from a file): the
# toolchain job's own commands, run here by hand in the same order, each tool called through node.
# From the worktree's root (/home/user/Shamble-Frontlines/.gate/cs4d-aim-line):
#   bash .gate/notes/cs4d-sights/local-checks-v9.sh rust > /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/local-checks-rust.log 2>&1
#   bash .gate/notes/cs4d-sights/local-checks-v9.sh all  > /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/local-checks-all.log 2>&1
# `rust`: the Rust lines only (format, lints, tests in both profiles, the WebAssembly builds, the vector generators'
# checks, the recordings). `all`: those, then the packages' tests, the two page builds, the type checks and the
# browser tests. It calls no git: the generated types are compared by their digests before and after they are written
# again. It stops at the first failure and prints which step failed.
set -euo pipefail
mode="${1:-all}"
export SHAMBLE_WASM_BINDGEN="/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/wb-tool/wasm-bindgen"
tsc() { node node_modules/typescript/bin/tsc "$@"; }
vitest() { node node_modules/vitest/vitest.mjs "$@"; }
step() { echo "== $*"; }
strict="--noEmit --strict --noUncheckedIndexedAccess --exactOptionalPropertyTypes --noImplicitOverride --noFallthroughCasesInSwitch --noImplicitReturns --isolatedModules --verbatimModuleSyntax --erasableSyntaxOnly --allowImportingTsExtensions --module preserve --target es2023 --lib es2023"
step "format and lints (not in CI's job: run by hand)"; cargo fmt --all -- --check; cargo clippy --workspace --all-targets --locked -- -D warnings
digests() { find packages/types/src/generated -type f | LC_ALL=C sort | xargs sha256sum; }
step "cargo test, twice (the second writes the generated types again)"; cargo test --workspace --locked; before=$(digests); SHAMBLE_WRITE_TYPES=1 cargo test --workspace --locked
[ "$before" = "$(digests)" ] || { echo "the generated types changed when they were written again"; exit 1; }
step "release tests of every crate, the WebAssembly build of the five crates (the job's lines since #71)"
cargo test --release -p sim -p protocol -p room -p client-endpoint -p sim-wasm -p devtools --locked
# Beyond CI's line (a request for the CI Builder: `content` in the release test line): the content crate in release.
cargo test --release -p content --locked
cargo build --locked --target wasm32-unknown-unknown -p sim -p protocol -p room -p client-endpoint -p sim-wasm
step "the two vector generators' checks, and the tools crate for wasm32 on its own line"
python3 -I -B crates/devtools/vectors/make_chacha8_vectors.py --check; python3 -I -B crates/devtools/vectors/make_f32_vectors.py --check
# Beyond CI's line (a request for the CI Builder, change-set 4c's C3): the maths routines' inputs.
python3 -I -B crates/devtools/vectors/make_libm_vectors.py --check
cargo build --locked --target wasm32-unknown-unknown -p devtools --lib
step "the recordings are what their scripts make"; cargo run -q -p devtools --locked --bin make_recordings -- --check
if [ "$mode" = rust ]; then echo "ALL RUST CHECKS PASSED"; exit 0; fi
node packages/client/scripts/legacy-extract.mjs --check
step "each package's own tests"; for p in client sim-worker types net; do (cd packages/$p && if [ "$p" = sim-worker ]; then node ../../node_modules/vitest/vitest.mjs run --dir src; else node ../../node_modules/vitest/vitest.mjs run; fi); done
# The level tool's package (lane 3's; run here, never edited here): its own test script's three commands, as
# `npm test --workspaces` runs them in CI.
(cd packages/editor && node ../../node_modules/typescript/bin/tsc -p tsconfig.json && node ../../node_modules/typescript/bin/tsc -p tsconfig.test.json && node ../../node_modules/vitest/vitest.mjs run)
(cd packages/e2e && node ../../node_modules/@playwright/test/cli.js test --project=node)
step "type checks of the types package"
shipped=$(find packages/types/src -name "*.ts" ! -name "*.test.ts" | LC_ALL=C sort); tests=$(find packages/types/src -name "*.test.ts" | LC_ALL=C sort)
tsc --ignoreConfig $strict $shipped; tsc --ignoreConfig $strict --skipLibCheck $shipped $tests
step "the production page, then the development page"
node packages/client/scripts/build.mjs --production --out-dir /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/dist-production
sha256sum packages/sim-worker/pkg/sim_wasm_bg.wasm; stat -c '%s bytes (production)' packages/sim-worker/pkg/sim_wasm_bg.wasm
node packages/client/scripts/build.mjs --out-dir /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/dist-development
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
SHAMBLE_DIST=/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/dist-development SHAMBLE_CHROMIUM=/opt/pw-browsers/chromium node node_modules/@playwright/test/cli.js test -c packages/e2e/playwright.config.ts --project=chromium --workers=1 --retries=0 --trace off --reporter=list --global-timeout=960000
echo "the browser tests took $(( $(date +%s) - start )) seconds"
echo "ALL LOCAL CHECKS PASSED"
