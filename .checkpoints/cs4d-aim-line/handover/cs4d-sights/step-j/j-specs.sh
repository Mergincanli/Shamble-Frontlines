#!/usr/bin/env bash
# Step j: the named browser specs in the container's Chromium on the built development page, one worker, no retry,
# as CI's toolchain job runs them (local-checks-v8.sh's own line, with the specs named). Writes nothing into the tree.
#   bash .gate/notes/cs4d-sights/step-j/j-specs.sh <dist folder under .gate> <spec paths or -g patterns...>
set -uo pipefail
cd /home/user/Shamble-Frontlines/.gate/cs4d-aim-line || exit 2
dist="/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/$1"; shift
start=$(date +%s)
SHAMBLE_DIST="$dist" SHAMBLE_CHROMIUM=/opt/pw-browsers/chromium node node_modules/@playwright/test/cli.js test -c packages/e2e/playwright.config.ts --project=chromium --workers=1 --retries=0 --trace off --reporter=list "$@"
echo "BROWSER SPECS: exit $? in $(( $(date +%s) - start )) seconds (dist $dist)"
