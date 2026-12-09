#!/usr/bin/env bash
# Step h's quick check, from the worktree's root: the page's two type checks (local-checks-v8.sh's own lines), then
# the client tests named as arguments (none: the cast and soldier folders). Writes nothing.
set -euo pipefail
strict="--noEmit --strict --noUncheckedIndexedAccess --exactOptionalPropertyTypes --noImplicitOverride --noFallthroughCasesInSwitch --noImplicitReturns --isolatedModules --verbatimModuleSyntax --erasableSyntaxOnly --allowImportingTsExtensions --module preserve --target es2023"
tsc() { node node_modules/typescript/bin/tsc "$@"; }
page=$(find packages/client/src -name "*.ts" ! -name "*.test.ts" | LC_ALL=C sort); page_tests=$(find packages/client/src -name "*.test.ts" | LC_ALL=C sort)
tsc --ignoreConfig $strict --lib es2023,dom,dom.iterable,esnext.disposable --types vite/client $page
tsc --ignoreConfig $strict --lib es2023,dom,dom.iterable,esnext.disposable --types vite/client --skipLibCheck $page $page_tests
echo "TYPE CHECKS OF THE PAGE PASSED"
cd packages/client
if [ "$#" -eq 0 ]; then set -- src/cast src/soldier; fi
node ../../node_modules/vitest/vitest.mjs run "$@"
