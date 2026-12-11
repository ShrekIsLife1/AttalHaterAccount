#!/usr/bin/env python3
import os
import re
import subprocess
import markdown
import pymupdf

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FD = os.path.join(ROOT, "docs/final-delivery")
OUT_PDF = os.path.join(FD, "final.pdf")

def read(rel):
    p = os.path.join(ROOT, rel)
    return open(p, encoding="utf-8").read() if os.path.exists(p) else ""

def cmd(c):
    return subprocess.check_output(c, shell=True, cwd=ROOT).decode().strip()

tag_sha = cmd("git rev-parse --short v1.0.0 2>/dev/null || git rev-parse --short HEAD")
main_sha = cmd("git rev-parse v1.0.0 2>/dev/null || git rev-parse HEAD")
shortlog = cmd("git shortlog -sn --all")
tags = cmd("git tag -l --format='%(refname:short) | %(objectname:short) | %(creatordate:short)'")

def strip_h1(txt):
    lines = txt.splitlines()
    if lines and lines[0].startswith("# "):
        lines = lines[1:]
    return "\n".join(lines).strip()

# Build Markdown body with placeholders for page ranges
def build_md(pages=None):
    if pages is None:
        pages = {k: "—" for k in ["A", "B", "C", "D", "E"]}

    comp = strip_h1(read("docs/final-delivery/completion-table.md"))
    trace = strip_h1(read("docs/final-delivery/traceability-final.md"))
    counts = read("docs/final-delivery/evidence/final-counts.txt").strip()
    nfr05 = read("docs/final-delivery/evidence/nfr05-latency.txt").strip()
    ev_pack = strip_h1(read("docs/final-delivery/evidence-pack.md"))
    qa = strip_h1(read("docs/final-delivery/qa.md"))
    setup = strip_h1(read("docs/final-delivery/setup-summary.md"))
    post_dep = strip_h1(read("docs/final-delivery/post-deploy.md"))
    nfr06 = strip_h1(read("docs/final-delivery/nfr06-manual.md"))
    video = strip_h1(read("docs/final-delivery/video-script.md"))
    checklist = strip_h1(read("docs/final-delivery/SUBMIT_CHECKLIST.md"))

    # Embedded existing screenshots from Deliverable 1 & 2 (2-column grid)
    ui_shots = [
        ("Login UI", "docs/deliverable-1/evidence/demo-01_login-ui.png"),
        ("Customer Catalog UI", "docs/deliverable-1/evidence/demo-02_catalog-ui.png"),
        ("Checkout Confirmation UI", "docs/deliverable-1/evidence/demo-03_checkout-ui.png"),
        ("Customer My Orders UI", "docs/deliverable-1/evidence/demo-04_my-orders-ui.png"),
        ("Operator Queue UI", "docs/deliverable-1/evidence/demo-05_operator-queue-ui.png"),
        ("Access Guardrails UI", "docs/deliverable-1/evidence/demo-07_access-guardrails-ui.png"),
        ("Live Cloud Run Probes", "docs/deliverable-2/evidence/08_live_probes.png"),
        ("Cloud SQL Persistence", "docs/deliverable-2/evidence/11_cloud_persistence.png"),
    ]
    gh_shots = [
        ("GitHub Project Board", "docs/deliverable-1/evidence/issue-15_project-board.png"),
        ("GitHub Network Graph", "docs/deliverable-2/evidence/01_git_network.png"),
        ("CI & Docker Merge Gate", "docs/deliverable-2/evidence/03_ci_passing.png"),
        ("Cloud Run CD Deploy", "docs/deliverable-2/evidence/12_cd_deploy_demo.png"),
    ]

    def gallery_html(items):
        cells = []
        for title, rel in items:
            p = os.path.join(ROOT, rel)
            if os.path.exists(p):
                cells.append(f'<td style="width:50%; border:none; padding:4pt;"><div style="font-weight:bold; font-size:8pt; margin-bottom:2pt;">{title}</div><img src="{rel}" style="width:100%; border:0.5pt solid #cbd5e0;"/></td>')
        rows = []
        for i in range(0, len(cells), 2):
            pair = cells[i:i+2]
            if len(pair) == 1:
                pair.append('<td style="width:50%; border:none;"></td>')
            rows.append("<tr>" + "".join(pair) + "</tr>")
        return '<table style="width:100%; border-collapse:collapse;">' + "".join(rows) + "</table>"

    imgs_md = gallery_html(ui_shots)
    gh_imgs_md = gallery_html(gh_shots)

    return f"""<h1 class="title">UniMerch — Final Project Delivery (v1.0.0)</h1>

<p class="legend"><strong>Status legend:</strong> ✅ done · 🟡 pending human manual record / video · ⬜ missing</p>

## Front Page ✅
- **Course:** CPE 334 — Introduction to Software Engineering in the Age of AI Agents (Semester 1/2026)
- **Team:** AttalHaterAccount — **Clément Dominique Delrieu** (`69540460016`, `@ClemDelGh`) & **Baptiste Carré** (`69540460014`, `@ShrekIsLife1`)
- **Theme / Context:** Theme 4 — E-Commerce / Ordering System (**UniMerch Campus Store**)
- **Repository URL:** `https://github.com/ShrekIsLife1/AttalHaterAccount`
- **Release Tag / Commit:** `v1.0.0` (`{main_sha}`)
- **Deployed URL & Live Probes (2026-12-10):** `https://s3c35c9bd-4d7hbszvwq-as.a.run.app` · `/api/health` 200 OK · `/api/ready` 200 `{{"status":"ready","db":"connected"}}` · `/api/version` `{{"commit":"{main_sha}"}}`

## Navigation Table ✅
| Part | Section | Pages | Contents |
|---|---|---|---|
| **Part A** | Completion Status & Demos | {pages['A']} | Feature completion `F-01`–`F-12`, baseline screenshots, `📸 TODO(human)` |
| **Part B** | Process, History & AI-Use | {pages['B']} | Release tags, PR chains, Git contributions, AI-Use declaration |
| **Part C** | Final Requirements Traceability | {pages['C']} | `FR-01`–`FR-13`, `BR-01`–`BR-14`, `NFR-01`–`NFR-08` mapped to Vitest JSON |
| **Part D** | Verification Evidence, QA & Ops | {pages['D']} | `final-counts.txt`, `nfr05-latency.txt`, excerpts, `qa.md`, `setup-summary.md`, `post-deploy.md`, `nfr06-manual.md` |
| **Part E** | Video Script & Checklist | {pages['E']} | `video-script.md` (<= 4 min), `SUBMIT_CHECKLIST.md` |

## Version Table ✅
| Version | Tag | Commit | Date | Deployed? | Verification |
|---|---|---|---|---|---|
| Sprint 1 Freeze | `v0.1.0-sprint1` | `b011f66` | 2026-11-08 | Tag only | Sprint 1 Vitest baseline |
| Lab 5 + Lab 6 Fixes | — | `e4749bb` | 2026-12-08 | Cloud Run + Docker CI | `#83`–`#86` RED→GREEN |
| Sprint 2 Release | `v0.2.0-sprint2` | `823c22b` | 2026-12-10 | Yes (`PR #128`) | `TEST-27`–`TEST-51` PASS |
| **Final Delivery** | **`v1.0.0`** | **`{tag_sha}`** | **2026-12-10** | **Yes (`PR #138`, live)** | **`35/35` server, `16/16` client** |

---

# Part A — Completion Status & Demonstrations ✅

{comp}

### Visual Demonstrations (Baseline Evidence + `v1.0.0` Human Captures)
{imgs_md}

---

# Part B — Process, History, Contributions & AI-Use ✅

## B.1 Release Tags
| Tag | Commit | Date |
|---|---|---|
{chr(10).join("| " + l + " |" for l in tags.splitlines() if l.strip())}

## B.2 GitHub Board, Network & CI/CD Screenshots ✅
{gh_imgs_md}

## B.3 Git Contributions (`git shortlog -sn --all`)
```text
{shortlog}
```

## B.4 AI-Use Declaration ✅
| Issue / Scope | AI Tool | Task | Human Verification |
|---|---|---|---|
| **Lab 5–6 (`#17`–`#24`, `#83`–`#95`)** | Antigravity | Cloud Run CI/CD, Lab 6 UAT & bugfixes | Cl & Ba verified Vitest & partner re-test |
| **Sprint 2 (`D2-01`–`D2-11`)** | Antigravity | Contracts, additive migration, `F-06`–`F-09` TDD | Cl & Ba reviewed PRs `#118`–`#128` |
| **Sprint 3 (`D2-12`–`D2-16`)** | Antigravity | `F-10`–`F-12`, traceability & Deliverable 2 PDF | Cl & Ba reviewed PRs `#129`–`#133` |
| **Final Delivery (`FD-01`–`FD-10`)** | Antigravity | `NFR-07`/`NFR-05`, AuthZ matrix, `final-verify.sh`, QA/evidence packs, `v1.0.0` release | Verified via `final-verify.sh` (`35/35` server, `16/16` client) & live `/api/health` |

---

# Part C — Final Requirements Traceability ✅

> Full baseline specifications are maintained in `docs/srs.md`, `docs/features.md`, `docs/system-sds.md`, and `docs/sprints/sprint-{{1,2,3}}/{{F-*,sts}}.md`. Below is the automated traceability matrix generated from Vitest JSON results (`{tag_sha}`).

{trace}

---

# Part D — Verification Evidence, QA & Operations 🟡

## D.1 Final Automated Test Counts & NFR-05 Latency
```text
{counts}

{nfr05}
```

## D.2 Evidence Pack (Excerpts, TDD History, PR Chains & `📸 TODO(human)`)
{ev_pack}

## D.3 Quality Assurance Pack (`qa.md`)
{qa}

## D.4 Setup Summary (`setup-summary.md`)
{setup}

## D.5 Post-Deploy & NFR-06 Manual Records (`TODO(human)`)
{post_dep}

{nfr06}

---

# Part E — Video Presentation & Submission Checklist 🟡

- **Video Title:** CPE 334 Final Delivery — UniMerch Campus Store (`v1.0.0`)
- **YouTube URL (Unlisted):** ⬜ TODO(human)
- **Release Tag:** `v1.0.0` (`{tag_sha}`)

{video}

## Submission Checklist
{checklist}
"""

CSS = """
@page { size: a4; margin: 18mm 14mm 18mm 14mm; }
body { font-family: Georgia, "Times New Roman", serif; font-size: 9.5pt; line-height: 1.4; color: #1a202c; }
h1.title { color: #2b6cb0; text-align: center; font-size: 17pt; margin-bottom: 6pt; border-bottom: none; }
h1 { color: #2b6cb0; font-size: 13.5pt; margin-top: 14pt; margin-bottom: 6pt; border-bottom: 1.5px solid #2b6cb0; padding-bottom: 2pt; page-break-after: avoid; }
h2 { color: #2c5282; font-size: 11pt; margin-top: 10pt; margin-bottom: 4pt; page-break-after: avoid; }
h3 { color: #2d3748; font-size: 10pt; margin-top: 8pt; margin-bottom: 3pt; page-break-after: avoid; }
p.legend { text-align: center; font-size: 9pt; color: #4a5568; margin-bottom: 10pt; }
table { width: 100%; border-collapse: collapse; margin: 6pt 0 10pt 0; font-size: 8pt; }
th, td { border-bottom: 0.5px solid #cbd5e0; padding: 4pt 5pt; text-align: left; vertical-align: top; word-wrap: break-word; }
th { border-top: 1px solid #2d3748; border-bottom: 1px solid #2d3748; background-color: #f7fafc; font-weight: bold; }
pre { background-color: #f7fafc; color: #1a202c; border: 0.5pt solid #cbd5e0; padding: 6pt; font-family: monospace; font-size: 7.5pt; white-space: pre-wrap; word-wrap: break-word; }
code { font-family: monospace; font-size: 8pt; color: #1a202c; background-color: #edf2f7; padding: 0.5pt 2pt; }
pre code { color: #1a202c; background-color: #f7fafc; padding: 0; }
img { max-width: 100%; height: auto; margin: 4pt 0 8pt 0; border: 0.5px solid #cbd5e0; }
hr { border: none; border-top: 1px solid #a0aec0; margin: 10pt 0; }
"""

def render(md_text, out_path):
    # Replace emoji glyphs that fail in Georgia with crisp HTML entities
    md_text = (md_text
        .replace("✅", '<span style="color:#16a34a; font-weight:bold;">&#10004;</span>')
        .replace("🟡", '<span style="color:#d97706; font-weight:bold;">&#9679;</span>')
        .replace("⬜", '<span style="color:#64748b;">&#9744;</span>')
        .replace("📸", '[Screenshot]')
    )
    html_body = markdown.markdown(md_text, extensions=["tables", "fenced_code"])
    html = f"<!doctype html><html><head><meta charset='utf-8'><style>{CSS}</style></head><body>{html_body}</body></html>"
    mediabox = pymupdf.paper_rect("a4")
    where = mediabox + (38, 42, -38, -42)
    story = pymupdf.Story(html=html, archive=pymupdf.Archive(ROOT))
    writer = pymupdf.DocumentWriter(out_path)
    more = 1
    while more:
        dev = writer.begin_page(mediabox)
        more, _ = story.place(where)
        story.draw(dev, None)
        writer.end_page()
    writer.close()

# Pass 1: detect part start pages
render(build_md(), OUT_PDF)
doc = pymupdf.open(OUT_PDF)
total = len(doc)
starts = {}
for idx in range(total):
    txt = doc[idx].get_text()
    for p in ["A", "B", "C", "D", "E"]:
        if p not in starts and f"Part {p} —" in txt:
            starts[p] = idx + 1
doc.close()

order = ["A", "B", "C", "D", "E"]
ranges = {}
for i, p in enumerate(order):
    s = starts.get(p, 1)
    e = starts.get(order[i+1], total + 1) - 1 if i + 1 < len(order) else total
    ranges[p] = f"{s}" if s == e else f"{s}–{e}"

# Pass 2: render with exact page numbers + add footer page numbers
render(build_md(ranges), OUT_PDF)
doc = pymupdf.open(OUT_PDF)
total = len(doc)
for idx, page in enumerate(doc):
    rect = page.rect
    page.insert_text(
        pymupdf.Point(rect.width / 2 - 25, rect.height - 20),
        f"Page {idx + 1} of {total}",
        fontsize=8,
        color=(0.45, 0.45, 0.45),
    )
doc.save(OUT_PDF + ".tmp")
doc.close()
os.replace(OUT_PDF + ".tmp", OUT_PDF)
print(f"Built {OUT_PDF}: {total} pages | Part ranges: {ranges}")
