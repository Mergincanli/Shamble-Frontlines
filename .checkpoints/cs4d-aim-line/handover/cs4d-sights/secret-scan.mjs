// Scratch copy of .claude/scripts/checkpoint.mjs's secret patterns (lines 38-56), for hand pushes (the advisor
// agent's Q1 ruling, condition 4). Reads whole files given as full paths; prints hits by file and kind, never a value.
import { readFileSync } from "node:fs";

const ESC = String.raw`%(?:25)*(?:[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4})|=[0-9A-F]{2}|\\(?:[bfnrtv0]|x[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4})`;
const SECRETS = [
  ["GitHub token", /(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,})/],
  ["Anthropic key", /sk-ant-[A-Za-z0-9_-]{20,}/],
  ["API key", new RegExp(String.raw`(?:^|[^A-Za-z0-9-]|${ESC})sk-(proj-|svcacct-)?[A-Za-z0-9_-]{32,}`)],
  ["JWT", /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["npm token", /npm_[A-Za-z0-9]{36}/],
  ["Google key", /AIza[0-9A-Za-z_-]{35}/],
  ["AWS key", new RegExp(String.raw`(?:^|[^A-Za-z0-9_]|${ESC})(AKIA|ASIA)[0-9A-Z]{16}\b`)],
  ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["Slack token", new RegExp(String.raw`(?:^|[^A-Za-z0-9_]|${ESC})xox[abprs]-[A-Za-z0-9-]{10,}`)],
  ["credentials in a URL", /[a-z][a-z0-9+.-]*:\/\/[^\s/:@]+:[^\s/@]+@/i],
];
const ENV_SECRETS = Object.entries(process.env).filter(([k, v]) => /TOKEN|SECRET|PASSW|API_?KEY|AUTH|CREDENTIAL/i.test(k) &&
  v && v.length >= 16 && !v.startsWith("/") && !/^[a-z]+:\/\/[^@\s]*$/i.test(v));
let hits = 0;
for (const file of process.argv.slice(2)) {
  if (!file.startsWith("/")) { console.error(`not a full path: ${file}`); process.exit(2); }
  const text = readFileSync(file, "utf8");
  for (const [kind, re] of SECRETS) if (re.test(text)) { hits += 1; console.log(`HIT ${kind}: ${file}`); }
  for (const [name, value] of ENV_SECRETS) if (text.includes(value)) { hits += 1; console.log(`HIT value of $${name}: ${file}`); }
}
console.log(`${process.argv.length - 2} files scanned, ${ENV_SECRETS.length} secret-looking variables compared, ${hits} hits`);
process.exit(hits === 0 ? 0 : 1);
