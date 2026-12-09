#!/usr/bin/env bash
# Step j's type checks, from the worktree's root (local-checks-v8.sh's own lines, the flags written out): the page,
# the page with its tests, and the browser specs. Writes nothing.
#   bash .gate/notes/cs4d-sights/step-j/j-types.sh
set -uo pipefail
cd /home/user/Shamble-Frontlines/.gate/cs4d-aim-line || exit 2
strict="--noEmit --strict --noUncheckedIndexedAccess --exactOptionalPropertyTypes --noImplicitOverride --noFallthroughCasesInSwitch --noImplicitReturns --isolatedModules --verbatimModuleSyntax --erasableSyntaxOnly --allowImportingTsExtensions --module preserve --target es2023"
tsc() { node node_modules/typescript/bin/tsc "$@"; }
page=$(find packages/client/src -name "*.ts" ! -name "*.test.ts" | LC_ALL=C sort); page_tests=$(find packages/client/src -name "*.test.ts" | LC_ALL=C sort)
specs=$(find packages/e2e/tests -name "*.ts" | LC_ALL=C sort)
tsc --ignoreConfig $strict --lib es2023,dom,dom.iterable,esnext.disposable --types vite/client $page; echo "TYPE CHECK page: exit $?"
tsc --ignoreConfig $strict --lib es2023,dom,dom.iterable,esnext.disposable --types vite/client --skipLibCheck $page $page_tests; echo "TYPE CHECK page and tests: exit $?"
tsc --ignoreConfig $strict --lib es2023,dom,dom.iterable --skipLibCheck packages/e2e/node-names.d.ts packages/e2e/playwright.config.ts $specs; echo "TYPE CHECK browser specs: exit $?"
