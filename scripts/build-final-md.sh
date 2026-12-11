#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FD="$ROOT_DIR/docs/final-delivery"
OUT="$FD/FINAL_PDF.md"
TAG_SHA="$(git -C "$ROOT_DIR" rev-parse --short v1.0.0 2>/dev/null || git -C "$ROOT_DIR" rev-parse --short HEAD)"

{
  echo "# CPE 334 Final Project Delivery — UniMerch Campus Store"
  echo ""
  echo "- **Students:** Clément Dominique Delrieu (\`69540460016\`, \`@ClemDelGh\`) & Baptiste Carré (\`69540460014\`, \`@ShrekIsLife1\`)"
  echo "- **Theme:** Theme 4 — E-Commerce / Ordering System"
  echo "- **Repository:** https://github.com/ShrekIsLife1/AttalHaterAccount"
  echo "- **Release Tag / Commit:** \`v1.0.0\` (\`$TAG_SHA\`)"
  echo "- **Deployed URL:** https://s3c35c9bd-4d7hbszvwq-as.a.run.app"
  echo ""
  echo "## Navigation Table"
  echo "| Part | Contents | Page (after PDF export) |"
  echo "|---|---|---|"
  echo "| Part A | Feature Completion Table & Evidence Screenshots | ⬜ |"
  echo "| Part B | Release History, PR Chains, Contributions & AI-Use | ⬜ |"
  echo "| Part C | Engineering Appendix (SRS, Features, SDS, Sprint Specs, Final Traceability) | ⬜ |"
  echo "| Part D | Test Counts, Excerpts, QA Pack, Setup & Post-Deploy Record | ⬜ |"
  echo "| Part E | Video Presentation Link & Timestamp Index | ⬜ |"
  echo ""

  echo "---"
  echo "# Part A — Completion Status & Demos"
  cat "$FD/completion-table.md"
  echo ""

  echo "---"
  echo "# Part B — Process, History & Contributions"
  echo "## Git Contributions (\`git shortlog -sn\`)"
  echo '```text'
  git -C "$ROOT_DIR" shortlog -sn --all
  echo '```'
  echo ""
  echo "## AI-Use Declaration"
  echo "| Issue / Task | AI Tool Used | Scope & Human Verification |"
  echo "|---|---|---|"
  echo '| Lab 5–6 (`#17`–`#24`, `#83`–`#95`) | Antigravity | Cloud Run CI/CD, Lab 6 UAT & bugfixes; verified by Vitest & partner re-test |'
  echo '| Sprint 2 (`D2-01`–`D2-11`) | Antigravity | Contracts, schema migration, F-06..F-09 TDD; verified by team PR reviews & Vitest |'
  echo '| Sprint 3 (`D2-12`–`D2-16`, `FD-01`–`FD-10`) | Antigravity | F-10..F-12, AuthZ matrix, verification scripts, QA/evidence packs; verified by `final-verify.sh` (`35/35` server, `16/16` client) |'
  echo ""

  echo "---"
  echo "# Part C — Engineering Appendix"
  for f in "$ROOT_DIR/docs/srs.md" "$ROOT_DIR/docs/features.md" "$ROOT_DIR/docs/system-sds.md"; do
    [ -f "$f" ] && { echo ""; cat "$f"; }
  done
  for f in "$ROOT_DIR"/docs/sprints/sprint-*/F-*.md "$ROOT_DIR"/docs/sprints/sprint-*/sts.md; do
    [ -f "$f" ] && { echo ""; cat "$f"; }
  done
  echo ""
  cat "$FD/traceability-final.md"
  echo ""

  echo "---"
  echo "# Part D — Verification Evidence, QA & Operations"
  echo "## Final Test Counts"
  echo '```text'
  cat "$FD/evidence/final-counts.txt"
  echo '```'
  echo ""
  cat "$FD/evidence-pack.md"
  echo ""
  cat "$FD/qa.md"
  echo ""
  cat "$FD/setup-summary.md"
  echo ""
  cat "$FD/post-deploy.md"
  echo ""

  echo "---"
  echo "# Part E — Video Presentation"
  echo "- **Video Title:** CPE 334 Final Delivery — UniMerch Campus Store (\`v1.0.0\`)"
  echo "- **YouTube URL (Unlisted):** ⬜ TODO(human)"
  echo "- **Release Tag:** \`v1.0.0\` (\`$TAG_SHA\`)"
  echo ""
  cat "$FD/video-script.md"
} > "$OUT"

echo "Built $OUT ($(wc -l < "$OUT") lines)"
