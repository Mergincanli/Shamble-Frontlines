#!/usr/bin/env bash
# Step h, part 2: the checks before its push, from the worktree's root, one after the other (nothing beside them):
# the page's two type checks, the whole client suite as CI runs it (`vitest run`, the heap test beside the suite's
# other workers), and the specs that need no browser (the source scan among them). Writes nothing into the tree.
#   bash part2-checks.sh
set -uo pipefail
root=/home/user/Shamble-Frontlines/.gate/cs4d-aim-line
cd "$root" || exit 2
strict="--noEmit --strict --noUncheckedIndexedAccess --exactOptionalPropertyTypes --noImplicitOverride --noFallthroughCasesInSwitch --noImplicitReturns --isolatedModules --verbatimModuleSyntax --erasableSyntaxOnly --allowImportingTsExtensions --module preserve --target es2023"
tsc() { node node_modules/typescript/bin/tsc "$@"; }
page=$(find packages/client/src -name "*.ts" ! -name "*.test.ts" | LC_ALL=C sort); page_tests=$(find packages/client/src -name "*.test.ts" | LC_ALL=C sort)
tsc --ignoreConfig $strict --lib es2023,dom,dom.iterable,esnext.disposable --types vite/client $page; echo "TYPE CHECK page: exit $?"
tsc --ignoreConfig $strict --lib es2023,dom,dom.iterable,esnext.disposable --types vite/client --skipLibCheck $page $page_tests; echo "TYPE CHECK page and tests: exit $?"
(cd packages/client && node ../../node_modules/vitest/vitest.mjs run); echo "CLIENT SUITE: exit $?"
(cd packages/e2e && node ../../node_modules/@playwright/test/cli.js test --project=node --reporter=line); echo "SPECS WITHOUT A BROWSER: exit $?"
