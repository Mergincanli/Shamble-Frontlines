// R1-FIX set 4 (R85): R85's command, `. /etc/os-release; echo $VERSION_ID`, as the run sends it to RS and LG, run here
// (Ubuntu 24.04) under `sh -c` and `bash -c`: its exact stdout (JSON-quoted), stderr and exit status. Then the same
// command text on a 26.04-style os-release: a stand-in file in a scratch folder (this container's /etc/os-release with
// its version fields set to 26.04), bind-mounted over /etc/os-release inside a private mount namespace of its own
// (`unshare -m`, mounts private), so the system's file is never written; and, as a plain fallback the record always
// shows, the command with only its path pointing at the stand-in.
// Usage: node os-release-check.mjs <scratch folder (must not exist)>
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [WORK] = process.argv.slice(2);
assert.ok(WORK && !existsSync(WORK), "usage: node os-release-check.mjs <new scratch folder>");
mkdirSync(WORK, { recursive: true });
const CMD = ". /etc/os-release; echo $VERSION_ID";
const out = [];
const show = (label, args) => {
  const r = spawnSync(args[0], args.slice(1), { encoding: "utf8" });
  const line = `${label}\n  $ ${args.map((a) => (/\s|;|\$/.test(a) ? `'${a}'` : a)).join(" ")}\n  exit ${r.status}${r.error ? ` (error ${r.error.code})` : ""}\n  stdout ${JSON.stringify(r.stdout)}\n  stderr ${JSON.stringify(r.stderr)}`;
  out.push(line);
  console.log(line);
  return r;
};
const sys = readFileSync("/etc/os-release", "utf8");
out.push(`/etc/os-release here (read only): ${JSON.stringify(sys.split("\n").filter((l) => /^(NAME|VERSION_ID|VERSION|VERSION_CODENAME|PRETTY_NAME)=/.test(l)))}`);
show("1. sh -c (dash), the system's file", ["sh", "-c", CMD]);
show("2. bash -c, the system's file", ["bash", "-c", CMD]);
// The 26.04-style stand-in: the system's file with its version fields changed (codename and pretty name too).
const stand = sys.replace(/^VERSION_ID="?[^"\n]*"?$/m, 'VERSION_ID="26.04"').replace(/^VERSION="[^"]*"$/m, 'VERSION="26.04 LTS (Resolute Raccoon)"')
  .replace(/^VERSION_CODENAME=.*$/m, "VERSION_CODENAME=resolute").replace(/^UBUNTU_CODENAME=.*$/m, "UBUNTU_CODENAME=resolute").replace(/^PRETTY_NAME="[^"]*"$/m, 'PRETTY_NAME="Ubuntu 26.04 LTS"');
const f = join(WORK, "os-release-26.04");
writeFileSync(f, stand);
out.push(`stand-in ${f}: ${JSON.stringify(stand.split("\n").filter((l) => /^(VERSION_ID|VERSION|VERSION_CODENAME|PRETTY_NAME)=/.test(l)))}`);
for (const sh of ["sh", "bash"]) show(`3. ${sh} -c, the exact command, the stand-in bind-mounted over /etc/os-release in a private mount namespace`, ["unshare", "-m", "--propagation", "private", "sh", "-c", `mount --bind ${f} /etc/os-release && exec ${sh} -c '${CMD}'`]);
for (const sh of ["sh", "bash"]) show(`4. ${sh} -c, the command with only its path pointing at the stand-in`, [sh, "-c", CMD.replace("/etc/os-release", f)]);
out.push(`/etc/os-release after: ${readFileSync("/etc/os-release", "utf8") === sys ? "unchanged (byte for byte)" : "CHANGED"}`);
writeFileSync(join(WORK, "record.txt"), `${out.join("\n")}\n`);
console.log(out.at(-1));
