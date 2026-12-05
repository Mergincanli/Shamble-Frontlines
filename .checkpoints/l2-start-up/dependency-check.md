# Dependency check: l2-start-up step 1 (the client's exports entry `./start`)

security-auditor's answer on exactly this content: `.gate/notes/l2-start-up/security-deps-step1.md` (git ignores
it; `VERDICT: CLEAR`, 2026-12-05, no finding at any severity), on commit 874caca966d06c35776b80b7750bb14d6ef965f7.
It read the whole diff of that commit: one file, `packages/client/package.json`, its exports map gaining
`"./start": "./src/app/start.ts"` and nothing else (no dependency, script or other key changed); the lockfile
unchanged (c08d527a, the value cleared at ad580a8) and still true for the new manifest (`npm ci --dry-run --offline`
takes it; `npm install --package-lock-only --offline --ignore-scripts` writes it again byte for byte). Its watch items
for steps 2 and 3 are in its notes (section 7), not conditions on this hold.

fe5fadc184844155c187c785fddd0015ace8495b4716c691b49ba8bb93375734  packages/client/package.json
