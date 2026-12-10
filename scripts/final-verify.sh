#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
EVIDENCE_DIR="$ROOT_DIR/docs/final-delivery/evidence"
mkdir -p "$EVIDENCE_DIR"

echo "=== [1/4] Building server & client ==="
(cd "$ROOT_DIR/server" && npm run build)
(cd "$ROOT_DIR/client" && npm run build)

echo "=== [2/4] Running server tests (JSON) ==="
(cd "$ROOT_DIR/server" && npx vitest run --no-file-parallelism --reporter=default --reporter=json --outputFile="$EVIDENCE_DIR/server-results.json")

echo "=== [3/4] Running client tests (JSON) ==="
(cd "$ROOT_DIR/client" && npx vitest run --reporter=default --reporter=json --outputFile="$EVIDENCE_DIR/client-results.json")

echo "=== [4/4] Generating traceability & counts ==="
COMMIT_SHA="$(git -C "$ROOT_DIR" rev-parse --short HEAD)"
node -e '
const fs = require("fs");
const path = require("path");
const s = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const c = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const sha = process.argv[3];
function fmt(name, r) {
  const tr = r.testResults || [];
  const filesPassed = tr.filter(t => t.status === "passed").length;
  const filesFailed = tr.filter(t => t.status === "failed").length;
  const filesSkipped = tr.filter(t => t.status === "skipped" || t.status === "pending").length;
  const filesTotal = tr.length;
  const testsPassed = r.numPassedTests ?? 0;
  const testsFailed = r.numFailedTests ?? 0;
  const testsPending = r.numPendingTests ?? 0;
  const testsTodo = r.numTodoTests ?? 0;
  const testsTotal = r.numTotalTests ?? 0;
  return `${name}: files ${filesPassed}/${filesTotal} passed (${filesFailed} failed, ${filesSkipped} skipped), tests ${testsPassed}/${testsTotal} passed (${testsFailed} failed, ${testsPending} skipped, ${testsTodo} todo)`;
}
const out = [
  `Commit: ${sha}`,
  `Generated: ${new Date().toISOString()}`,
  fmt("server", s),
  fmt("client", c),
].join("\n") + "\n";
fs.writeFileSync(process.argv[4], out);
process.stdout.write(out);
' "$EVIDENCE_DIR/server-results.json" "$EVIDENCE_DIR/client-results.json" "$COMMIT_SHA" "$EVIDENCE_DIR/final-counts.txt"

node "$ROOT_DIR/scripts/gen-traceability.mjs"
