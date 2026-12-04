# Dependency check: l1-build-files step 1 (the level tool's workspace and the client's two exports)

security-auditor's answer on exactly this content: `.gate/notes/l1-build-files/security-deps-step1.md` (git ignores
it; `VERDICT: CLEAR`, 2026-12-04, no finding at any severity), on commit ad580a847770923b49040dc9f39b9e201e643a24.
It read the whole diff of that commit: the new workspace `packages/editor` (private, no install-time script, its one
dependency the workspace's own `@shamble/client`), the client's exports map (two entries; it narrows what can be
imported, widens nothing), and the lockfile (exactly two entries added, the workspace and its link; no registry entry
added, changed or removed; rewritten byte for byte by `npm install --package-lock-only --offline --ignore-scripts`;
`npm ci --dry-run --offline` takes it, and refuses the old lockfile with the new manifests).

5d9300d0b6ae861e6bd2db4cb4ab6f0c01f0717a99e0ed396ff207c46c22842a  packages/editor/package.json
bd25e89ce891d7e89bc9aceb165aaf635b98746e8b5e4daeb1ad2d004b47497b  packages/client/package.json
c08d527a7c2c367d908a313e83efdb67cf7b06994584327c58e87519fddcf737  package-lock.json
