// Redacts access tokens from every text file in the repo: Zoom meeting passwords (pwd=),
// Canvas file verifier tokens (verifier=), and Zoom recording share/launch links (recordings are out of scope).
// Each removed link gets a short stable id so JSON keys stay unique. Usage: bun tools/redact.ts
import { readdirSync, statSync, readFileSync, writeFileSync } from "fs";
import { createHash } from "crypto";
const TEXT = /\.(md|txt|json|html|ts|csv)$/i;
const id = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 8);
const walk = (d: string): string[] => readdirSync(d).flatMap(n => { const p = `${d}/${n}`; if (n === ".git" || p === "./canvas/raw/api-dump.json" || p === "./tools/redact.ts") return []; return statSync(p).isDirectory() ? walk(p) : TEXT.test(n) ? [p] : []; });
let changed = 0;
for (const f of walk(".")) {
  const s = readFileSync(f, "utf8");
  const t = s
    .replace(/https?:\/\/[\w.]*zoom\.us\/(rec\/share|rec\/play|launch\/hub)[^\s"'<>)\]\\]*/g, m => `zoom-recording-link-removed-${id(m)}`)
    .replace(/(pwd=)[\w.\-]+/g, "$1REDACTED")
    .replace(/(verifier=)[\w\-]+/g, "$1REDACTED");
  if (t !== s) { writeFileSync(f, t); changed++; }
}
console.log("files redacted:", changed);
