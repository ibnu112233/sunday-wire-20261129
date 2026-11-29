/** Verification for the graded entry (main.ts + entry.png).
 * Run: node verify-entry.mjs
 * Checks: entry.png is a 1024x1024 PNG of <= 1 MiB, and running
 * `node main.ts` twice (with MAKEFUN_OUTPUT_DIR pointed at two
 * different temp folders) writes byte-identical files.
 * No network, no randomness: main.ts only copies a file.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const failures = [];
const check = (ok, msg) => {
  console.log((ok ? "PASS" : "FAIL") + "  " + msg);
  if (!ok) failures.push(msg);
};

// entry.png: PNG magic + IHDR dimensions, read without dependencies.
const entryPath = path.join(__dirname, "entry.png");
const buf = fs.readFileSync(entryPath);
check(buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), "entry.png has PNG signature");
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
check(width === 1024 && height === 1024, `entry.png is 1024x1024 (got ${width}x${height})`);
const size = fs.statSync(entryPath).size;
check(size <= 1024 * 1024, `entry.png <= 1 MiB (got ${(size / 1024).toFixed(1)} KB)`);

// main.ts twice, two different output dirs.
const runHashes = [];
for (let i = 1; i <= 2; i++) {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), `makefun-run${i}-`));
  execFileSync(process.execPath, ["main.ts"], {
    cwd: __dirname,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir },
    stdio: "pipe",
  });
  const outFile = path.join(outDir, "entry.png");
  const outBuf = fs.readFileSync(outFile);
  const hash = crypto.createHash("sha256").update(outBuf).digest("hex");
  runHashes.push(hash);
  console.log(`  run ${i}: ${outFile} sha256 ${hash}`);
  fs.rmSync(outDir, { recursive: true, force: true });
}
check(runHashes[0] === runHashes[1], "two runs of main.ts are byte-identical");
check(
  runHashes[0] === crypto.createHash("sha256").update(buf).digest("hex"),
  "main.ts output is byte-identical to entry.png in the repo",
);

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed`);
  process.exit(1);
}
console.log("\nAll checks passed.");
