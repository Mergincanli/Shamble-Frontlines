#!/usr/bin/env bash
# The toolchain job's type checks of the page and of the browser specs alone (local-checks-v8.sh's own lines), for
# a quick look between edits. From the worktree's root: bash .gate/notes/cs4d-sights/close/typecheck-page.sh
set -euo pipefail
tsc() { node node_modules/typescript/bin/tsc "$@"; }
eval "$(cat /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/strict-line.txt)"
common="${strict% --lib es2023}"
page=$(find packages/client/src -name "*.ts" ! -name "*.test.ts" | LC_ALL=C sort); page_tests=$(find packages/client/src -name "*.test.ts" | LC_ALL=C sort)
specs=$(find packages/e2e/tests -name "*.ts" | LC_ALL=C sort)
tsc --ignoreConfig $common --lib es2023,dom,dom.iterable,esnext.disposable --types vite/client $page
tsc --ignoreConfig $common --lib es2023,dom,dom.iterable,esnext.disposable --types vite/client --skipLibCheck $page $page_tests
tsc --ignoreConfig $common --lib es2023,dom,dom.iterable --skipLibCheck packages/e2e/node-names.d.ts packages/e2e/playwright.config.ts $specs
echo "THE PAGE'S TYPE CHECKS PASSED"
