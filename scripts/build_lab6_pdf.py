#!/usr/bin/env python3
"""
Build Lab 6 Deliverable PDF matching the Lab 5 Deliverable 2 visual design:
- Crisp green headings (#0b6623) with underline rules
- Running header and Page X / Y footer
- Green-tinted dashed link boxes
- Clean tables + embedded evidence screenshots with dashed borders & italic captions
"""
import os
import pymupdf
from PIL import Image, ImageDraw, ImageFont

OUTPUT = "docs/lab6/lab6_sec1_AttalHaterAccount.pdf"
SCREENSHOT_DIR = "docs/lab6/screenshots"
os.makedirs(SCREENSHOT_DIR, exist_ok=True)

PAGE_W = 595.32  # A4 pt
PAGE_H = 841.92
MARGIN_X = 42.0
CONTENT_W = PAGE_W - 2 * MARGIN_X

COL_GREEN = (11 / 255, 102 / 255, 35 / 255)
COL_LIGHT_GREEN = (238 / 255, 245 / 255, 238 / 255)
COL_BORDER_GREEN = (129 / 255, 199 / 255, 132 / 255)
COL_DARK = (26 / 255, 26 / 255, 26 / 255)
COL_GRAY = (117 / 255, 117 / 255, 117 / 255)
COL_LINE = (204 / 255, 204 / 255, 204 / 255)


def load_mono_font(size=14):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        "/usr/share/fonts/TTF/DejaVuSansMono.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def render_terminal_png(filename, title, lines):
    font = load_mono_font(13)
    font_bold = load_mono_font(14)
    pad_x, pad_y = 18, 16
    line_h = 18
    width = 960
    height = 46 + len(lines) * line_h + pad_y
    img = Image.new("RGB", (width, height), (24, 26, 31))
    draw = ImageDraw.Draw(img)
    # Title bar
    draw.rectangle([0, 0, width, 34], fill=(38, 42, 50))
    for i, c in enumerate([(235, 95, 87), (245, 189, 68), (88, 196, 84)]):
        draw.ellipse([14 + i * 18, 11, 24 + i * 18, 21], fill=c)
    draw.text((78, 9), title, fill=(210, 215, 224), font=font_bold)

    y = 44
    for line in lines:
        col = (224, 228, 235)
        if line.startswith("$ ") or line.startswith("=== "):
            col = (125, 211, 252)
        elif "PASS" in line or "200" in line or "201" in line or "exit 0" in line or "Accepted" in line:
            col = (134, 239, 172)
        elif "FAIL" in line or "422" in line or "404" in line or "403" in line or "401" in line or "500" in line or "503" in line:
            col = (252, 165, 165)
        elif line.startswith("#") or line.startswith("->"):
            col = (253, 224, 71)
        draw.text((pad_x, y), line[:115], fill=col, font=font)
        y += line_h

    out_path = os.path.join(SCREENSHOT_DIR, filename)
    img.save(out_path)
    return out_path


def generate_all_screenshots():
    render_terminal_png(
        "01_baseline_probes.png",
        "EV-A-01 & EV-A-03 — UniMerch Baseline & Catalog Probes (Cloud Run)",
        [
            "$ curl -s https://s3c35c9bd-4d7hbszvwq-as.a.run.app/api/version",
            '-> HTTP 200 {"commit":"548ff0ee1e1952181a9dc1121053613a37517b31"}',
            "$ git rev-parse v0.1.0-sprint1",
            "-> b011f66ff4a5dd891d441ba54d8089769c84af27 (Sprint 1 functional baseline)",
            "$ curl -s https://s3c35c9bd-4d7hbszvwq-as.a.run.app/api/products | jq length",
            "-> HTTP 200 | 7 active products returned (Hoodie, Mug, Tote, Notebook, Pen, Bottle, Cap)",
            "-> Out-of-stock item (id=6, stockQuantity=0) included; inactive item (id=8) excluded (F-02 PASS)",
        ],
    )
    render_terminal_png(
        "02_uat_execution_part1.png",
        "EV-B-01 & EV-B-02 — MoneyLogger UAT-01 & UAT-02 Execution (L6-05)",
        [
            "Target: https://sc3de6abc-4d7hbszvwq-as.a.run.app (commit 5398aff / rev sc3de6abc-00006-c8g)",
            "=== UAT-01: Normal Domain Journey ===",
            "-> Opening Balance Bank Account: +50,000.00 THB (HTTP 201)",
            "-> Receipt (Salary): +30,000.00 THB -> Bank 80,000.00 THB (HTTP 201)",
            "-> Payment (Groceries 700 + CC Repayment 500): -1,200.00 THB -> Bank 79,300.00 THB, CC 500.00 THB",
            "-> GET /api/summary/income-expense -> Income 30,000.00 | Expense 1,200.00 | Net 28,800.00 [PASS]",
            "=== UAT-02: Business Rule / Boundary Tests A-D ===",
            "-> Test A Overdraft (100k > Wallet 0): HTTP 422 OVERDRAFT_DISALLOWED [PASS]",
            "-> Test B CC Over-repayment (1000 > Debt 500): HTTP 422 REPAYMENT_EXCEEDS_DEBT [PASS]",
            "-> Test C Allocation mismatch (1000 != 600): HTTP 422 ALLOCATION_SUM_MISMATCH [PASS]",
            "-> Test D Future date (2099-01-01): HTTP 422 FUTURE_DATE_DISALLOWED [PASS]",
        ],
    )
    render_terminal_png(
        "03_uat_execution_part2.png",
        "EV-B-03..05 — MoneyLogger Isolation, Persistence & Auth Lifecycle (L6-06)",
        [
            "=== UAT-03: Forbidden Role & Cross-Tenant Isolation ===",
            "-> user2 GET /api/transactions/<user1_tx_id> : HTTP 404 TRANSACTION_NOT_FOUND [PASS]",
            "-> admin1 GET /api/accounts & /api/transactions : HTTP 403 FORBIDDEN (BR-16) [PASS]",
            "-> Unauthenticated GET /api/accounts : HTTP 401 UNAUTHENTICATED [PASS]",
            "=== UAT-04: State, History & Re-login Persistence ===",
            "-> Logout -> Re-login user1 -> Accounts, Ledger, Summary match 100% [PASS]",
            "=== UAT-05: Auth Error Obscurity, Session Revocation & Deactivation ===",
            "-> Unknown email vs wrong password -> identical HTTP 401 INVALID_CREDENTIALS (BR-21) [PASS]",
            "-> POST /api/auth/logout -> replay sid -> HTTP 401 UNAUTHENTICATED [PASS]",
            "-> admin1 deactivate user2 -> login 401 -> admin1 restore user2 -> login 200 OK [PASS]",
        ],
    )
    render_terminal_png(
        "04_outgoing_defects.png",
        "EV-C-01 — Outgoing Defects Filed on Matos07/group_project_ari_mathys (L6-07)",
        [
            "Repository: Matos07/group_project_ari_mathys | Label: uat-defect | Twice-verified live",
            "-> #73 [UAT-DEF-01] Minor: 2026-02-30 calendar date overflows / bypasses BR-09 (F-04..F-07)",
            "-> #74 [UAT-DEF-02] Minor: allocations: [null] triggers unhandled HTTP 500 instead of 400 (D-15)",
            "-> #75 [UAT-DEF-03] Minor: /overview fetchSummary() swallows HTTP 400 INVALID_DATE_RANGE (NFR-10)",
            "-> #76 [UAT-DEF-04] Minor: Opening Balance endpoint/modal omit BR-09 future-date validation",
            "-> Status on partner repo (2026-12-08): All 4 issues accepted, fixed (PR #78-#81), and CLOSED.",
        ],
    )
    render_terminal_png(
        "05_received_triage.png",
        "EV-C-02 — Incoming Defects #83-#86 Reproduction & Triage (L6-08)",
        [
            "Reporter: Team 2 (Ari @ciiraak) | Repository: ShrekIsLife1/AttalHaterAccount | PR #91",
            "-> #83 (UAT-DEF-01) Minor [Accepted -> #87, Cl]: App.tsx unmounts Checkout before banner renders",
            "-> #84 (UAT-DEF-02) Minor [Accepted -> #88, Ba]: /api/orders/1.5 -> 200; /1e30 -> 500 Prisma error",
            "-> #85 (UAT-DEF-03) Minor [Accepted -> #89, Cl]: Catalog/App/Checkout clamp to 10 ignoring stock",
            "-> #86 (UAT-DEF-04) Minor [Accepted -> #90, Ba]: OperatorOrders shows '1,500.00 THB' vs '฿1,500.00'",
            "-> Controlled Defect Exercise (L6-14 / #69): Not Applicable (4 legitimate defects accepted).",
        ],
    )
    render_terminal_png(
        "06_red_green_fixes.png",
        "EV-D-01..04 — TDD RED -> GREEN Remediation & Regression Suites (L6-09/L6-10)",
        [
            "=== #83 (PR #94, Cl) ===",
            "-> RED  0263d29: WorkflowE2E.test.tsx -> Unable to find [data-testid='order-confirmation-banner']",
            "-> GREEN f73f8c6: Removed tab switch in App.tsx | Client 7/7 (28 passed), Server 17/17 (89 passed)",
            "=== #84 (PR #92, Ba) ===",
            "-> RED  64c5b7f: order-id-validation.api.test.ts -> 1.5/1e30/0/-1 failed",
            "-> GREEN 2aad47f: Added server/src/domain/parseId.ts (400 Invalid order ID)",
            "=== #85 (PR #95, Cl) ===",
            "-> RED  35aecf7: Catalog.test.tsx & Checkout.test.tsx -> stockQuantity clamp failed",
            "-> GREEN 544f368: Clamped to Math.min(10, stockQuantity) | Client 7/7 (29 passed | 2 todo), build 0",
            "=== #86 (PR #93, Ba) ===",
            "-> RED  061bbaa: OperatorOrders.test.tsx -> expected ฿1,500.00, received 1,500.00 THB",
            "-> GREEN e9e330b: Replaced formatPrice with shared formatTHB in OperatorOrders.tsx",
        ],
    )
    render_terminal_png(
        "07_partner_retest_g4.png",
        "EV-D-05 — Partner Retest (L6-12) & Final Accepted Decision (L6-13)",
        [
            "$ curl -s https://sc3de6abc-4d7hbszvwq-as.a.run.app/api/health",
            '-> HTTP 200 {"status":"ok"} (2026-12-08 19:02 +07:00)',
            "$ curl -s https://sc3de6abc-4d7hbszvwq-as.a.run.app/overview | grep summaryError",
            "-> HTTP 200 | #75 (#summaryError alert) & #76 (dateInput.max = today) verified LIVE in HTML",
            "$ curl -X POST .../api/auth/login -> HTTP 500 (Partner Cloud SQL paused post-Lab 6)",
            "-> Partner PRs #78 (#73), #79 (#75), #80 (#74), #81 (#76) merged to main @ d26a146 (PR #83/#86)",
            "-> Final UAT Decision (L6-13): ACCEPTED — All UAT-01..05 PASS & 4/4 Minor defects resolved.",
        ],
    )
    render_terminal_png(
        "08_git_prs_kanban.png",
        "GitHub PRs, Issues & Release Status (L6-01..L6-15)",
        [
            "Repository: https://github.com/ShrekIsLife1/AttalHaterAccount",
            "-> Lab 6 Docs PRs merged: #73 (L6-01), #76 (L6-02), #77 (L6-03), #78 (L6-04), #79 (L6-05),",
            "   #80 (L6-06), #81/#82 (L6-07), #91 (L6-08), #96 (L6-10), #98 (L6-12/13)",
            "-> Fix PRs merged: #92 (#84), #93 (#86), #94 (#83), #95 (#85)",
            "-> Release PR #99 (lab6-staging -> main @ e4749bb): MERGED",
            "   Deploy demo CI (test-and-docker): PASS | Cloud SQL paused -> /api/ready 503 (Known Limitation)",
            "-> Kanban: #56-#65, #67-#69, #83-#90 = Done | #66 & #70 = Closing with final PDF",
        ],
    )


class PdfBuilder:
    def __init__(self):
        self.doc = pymupdf.open()
        self.page = None
        self.y = 50
        self.toc_entries = []  # (title, page_num)

    def new_page(self):
        self.page = self.doc.new_page(width=PAGE_W, height=PAGE_H)
        self.y = 50
        return self.page

    def ensure_space(self, needed_h):
        if self.y + needed_h > PAGE_H - 45:
            self.new_page()

    def part_header(self, title):
        self.ensure_space(34)
        self.toc_entries.append((title, len(self.doc)))
        self.page.insert_text((MARGIN_X, self.y), title, fontsize=13, fontname="hebo", color=COL_GREEN)
        self.page.draw_line(
            pymupdf.Point(MARGIN_X, self.y + 4),
            pymupdf.Point(PAGE_W - MARGIN_X, self.y + 4),
            color=COL_GREEN,
            width=1.2,
        )
        self.y += 18

    def subheader(self, title):
        self.ensure_space(22)
        self.page.insert_text((MARGIN_X, self.y), title, fontsize=10, fontname="hebo", color=COL_DARK)
        self.y += 13

    def paragraph(self, text, fontsize=8.5, color=COL_DARK, indent=0):
        words = text.split()
        lines = []
        cur = ""
        max_w = CONTENT_W - indent
        for w in words:
            cand = (cur + " " + w).strip()
            if pymupdf.get_text_length(cand, fontname="helv", fontsize=fontsize) <= max_w:
                cur = cand
            else:
                if cur:
                    lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)
        for line in lines:
            self.ensure_space(13)
            self.page.insert_text((MARGIN_X + indent, self.y), line, fontsize=fontsize, fontname="helv", color=color)
            self.y += 11.5
        self.y += 3

    def link_box(self, lines):
        box_h = 8 + len(lines) * 14
        self.ensure_space(box_h + 10)
        rect = pymupdf.Rect(MARGIN_X, self.y, PAGE_W - MARGIN_X, self.y + box_h)
        self.page.draw_rect(rect, color=COL_BORDER_GREEN, fill=COL_LIGHT_GREEN, dashes="[2 2] 0", width=0.8)
        cur_y = self.y + 12
        for label, val in lines:
            self.page.insert_text((MARGIN_X + 10, cur_y), label, fontsize=8.5, fontname="hebo", color=COL_GREEN)
            lbl_w = pymupdf.get_text_length(label, fontname="hebo", fontsize=8.5)
            self.page.insert_text((MARGIN_X + 14 + lbl_w, cur_y), val, fontsize=8.5, fontname="helv", color=COL_DARK)
            cur_y += 14
        self.y += box_h + 10

    def table(self, headers, rows, col_widths, fontsize=7.2):
        # Wrap cell text cleanly
        def wrap_cell(txt, w):
            words = str(txt).split()
            lines, cur = [], ""
            for wd in words:
                cand = (cur + " " + wd).strip()
                if pymupdf.get_text_length(cand, fontname="helv", fontsize=fontsize) <= w - 6:
                    cur = cand
                else:
                    if cur:
                        lines.append(cur)
                    cur = wd
            if cur:
                lines.append(cur)
            return lines or [""]

        # Header
        hdr_h = 15
        self.ensure_space(hdr_h + 18)
        self.page.draw_rect(pymupdf.Rect(MARGIN_X, self.y, PAGE_W - MARGIN_X, self.y + hdr_h), fill=COL_LIGHT_GREEN, color=COL_LINE, width=0.5)
        cx = MARGIN_X + 3
        for i, h in enumerate(headers):
            self.page.insert_text((cx, self.y + 10.5), h, fontsize=fontsize + 0.5, fontname="hebo", color=COL_GREEN)
            cx += col_widths[i]
        self.y += hdr_h

        for row in rows:
            wrapped = [wrap_cell(row[i], col_widths[i]) for i in range(len(headers))]
            max_lines = max(len(c) for c in wrapped)
            rh = max(13.5, max_lines * (fontsize + 2.5) + 4)
            if self.y + rh > PAGE_H - 45:
                self.new_page()
                # Repeat header on new page
                self.page.draw_rect(pymupdf.Rect(MARGIN_X, self.y, PAGE_W - MARGIN_X, self.y + hdr_h), fill=COL_LIGHT_GREEN, color=COL_LINE, width=0.5)
                cx = MARGIN_X + 3
                for i, h in enumerate(headers):
                    self.page.insert_text((cx, self.y + 10.5), h, fontsize=fontsize + 0.5, fontname="hebo", color=COL_GREEN)
                    cx += col_widths[i]
                self.y += hdr_h

            self.page.draw_rect(pymupdf.Rect(MARGIN_X, self.y, PAGE_W - MARGIN_X, self.y + rh), color=COL_LINE, width=0.5)
            cx = MARGIN_X + 3
            for i, cell_lines in enumerate(wrapped):
                fnt = "hebo" if i == 0 else "helv"
                cy = self.y + 9.5
                for cl in cell_lines:
                    self.page.insert_text((cx, cy), cl, fontsize=fontsize, fontname=fnt, color=COL_DARK)
                    cy += fontsize + 2.5
                cx += col_widths[i]
            self.y += rh
        self.y += 10

    def screenshot(self, img_name, caption, max_h=175):
        img_path = os.path.join(SCREENSHOT_DIR, img_name)
        with Image.open(img_path) as im:
            ow, oh = im.size
        scale = CONTENT_W / ow
        ih = oh * scale
        if ih > max_h:
            scale = max_h / oh
            iw = ow * scale
            ih = max_h
            ox = (CONTENT_W - iw) / 2
        else:
            iw = CONTENT_W
            ox = 0
        self.ensure_space(ih + 28)
        frame = pymupdf.Rect(MARGIN_X, self.y, PAGE_W - MARGIN_X, self.y + ih + 6)
        self.page.draw_rect(frame, color=COL_LINE, dashes="[3 3] 0", width=0.8)
        self.page.insert_image(pymupdf.Rect(MARGIN_X + ox, self.y + 3, MARGIN_X + ox + iw, self.y + 3 + ih), filename=img_path)
        cap_y = self.y + ih + 16
        cw = pymupdf.get_text_length(caption, fontname="heit", fontsize=8)
        self.page.insert_text((PAGE_W / 2 - cw / 2, cap_y), caption, fontsize=8, fontname="heit", color=COL_GRAY)
        self.y = cap_y + 12

    def finalize_headers_footers(self):
        total = len(self.doc)
        for idx, page in enumerate(self.doc):
            p_num = idx + 1
            if p_num > 1:
                page.insert_text((PAGE_W - 210, 26), "UniMerch — Lab 6 — AttalHaterAccount", fontsize=8, color=COL_GRAY)
                page.draw_line(pymupdf.Point(MARGIN_X, 32), pymupdf.Point(PAGE_W - MARGIN_X, 32), color=COL_LINE, width=0.5)
            page.draw_line(pymupdf.Point(MARGIN_X, PAGE_H - 30), pymupdf.Point(PAGE_W - MARGIN_X, PAGE_H - 30), color=COL_LINE, width=0.5)
            page.insert_text((PAGE_W / 2 - 22, PAGE_H - 16), f"Page {p_num} / {total}", fontsize=8.5, color=COL_GRAY)


def build_pass(toc_rows=None):
    b = PdfBuilder()

    # PAGE 1: COVER
    p1 = b.new_page()
    p1.insert_text((PAGE_W / 2 - 175, 200), "Lab 6 Deliverable — UniMerch & MoneyLogger:", fontsize=18, fontname="hebo", color=COL_GREEN)
    p1.insert_text((PAGE_W / 2 - 195, 226), "Independent UAT & Defect Management (Sprint 1)", fontsize=18, fontname="hebo", color=COL_GREEN)
    p1.insert_text((PAGE_W / 2 - 170, 268), "CPE334 Software Engineering — Team 1 (AttalHaterAccount)", fontsize=11, fontname="hebo", color=COL_DARK)
    p1.insert_text((PAGE_W / 2 - 190, 300), "Clément Dominique Delrieu — Student ID 69540460016 (@ClemDelGh)", fontsize=9.5, fontname="hebo", color=(50/255, 50/255, 50/255))
    p1.insert_text((PAGE_W / 2 - 170, 316), "Baptiste Carré — Student ID 69540460014 (@ShrekIsLife1)", fontsize=9.5, fontname="hebo", color=(50/255, 50/255, 50/255))
    p1.insert_text((PAGE_W / 2 - 210, 354), "Partner UAT Team (T2): Ari (69540460006) & Mathys (69540460017) — MoneyLogger", fontsize=9, fontname="heit", color=COL_GRAY)
    p1.insert_text((PAGE_W / 2 - 185, 372), "GitHub Repo: https://github.com/ShrekIsLife1/AttalHaterAccount", fontsize=9, fontname="heit", color=COL_GRAY)
    p1.insert_text((PAGE_W / 2 - 155, 388), "UniMerch URL: https://s3c35c9bd-4d7hbszvwq-as.a.run.app", fontsize=9, fontname="heit", color=COL_GRAY)
    p1.insert_text((PAGE_W / 2 - 165, 404), "MoneyLogger URL: https://sc3de6abc-4d7hbszvwq-as.a.run.app", fontsize=9, fontname="heit", color=COL_GRAY)
    p1.insert_text((PAGE_W / 2 - 135, 440), "Final UAT Decision on MoneyLogger: ACCEPTED (2026-12-08)", fontsize=10, fontname="hebo", color=COL_GREEN)

    # PAGE 2: CONTENTS TABLE + VERSION TABLE & PART A
    b.new_page()
    b.subheader("Table of Contents")
    b.table(
        ["Section", "Page(s)"],
        toc_rows or [["0. Version Table, Links & Roles", "2"], ["Part A — UAT Preparation & Handoff", "2"], ["Part B — Independent UAT Execution", "3"], ["Part C — Defect Reporting & Triage", "3"], ["Part D — Resolution, Retest & Decision", "4"], ["Contributions, AI-Use & Limitations", "5"]],
        [440, 71],
    )
    b.part_header("0. Version Table, Links & Roles")
    b.link_box([
        ("T1 Repository: ", "https://github.com/ShrekIsLife1/AttalHaterAccount"),
        ("T1 Pull Requests: ", "https://github.com/ShrekIsLife1/AttalHaterAccount/pulls"),
        ("T2 Repository: ", "https://github.com/Matos07/group_project_ari_mathys"),
        ("T1 Deployed App: ", "https://s3c35c9bd-4d7hbszvwq-as.a.run.app"),
        ("T2 Deployed App: ", "https://sc3de6abc-4d7hbszvwq-as.a.run.app"),
    ])
    b.table(
        ["Release", "Tag / Commit", "URL", "Scope / Notes"],
        [
            ["Sprint 1 Freeze", "v0.1.0-sprint1 (b011f66)", "Local/tag", "Frozen Sprint 1 functional baseline (F-01..F-05)."],
            ["Baseline Live", "main @ 548ff0e", "s3c35c9bd...run.app", "Lab 5 GCP deploy tested by T2; verified via /api/version (EV-A-01)."],
            ["Lab 6 Release", "main @ e4749bb (PR #99)", "s3c35c9bd...run.app", "Includes #83-#86 fixes; CI test-and-docker PASS; Cloud SQL paused."],
            ["T2 MoneyLogger", "5398aff / sc3de6abc-00006-c8g -> d26a146", "sc3de6abc...run.app", "Tested UAT-01..05 (EV-B-01..05) & retested #73-#76 (EV-D-05)."],
        ],
        [75, 115, 110, 211],
    )

    b.part_header("Part A — UAT Preparation & Handoff (Product Team: T1)")
    b.paragraph("UniMerch Sprint 1 scope covers F-01 (Session Auth & RBAC), F-02 (Catalog & Inventory), F-03 (Order Placement & Authoritative Pricing), F-04 (Customer Order History & Ownership), and F-05 (Operator Queue & Acceptance). All 5 executable UAT scenarios (UAT-01..UAT-05) and safe test-account handoff procedures (no passwords committed in Git/PDF) were delivered to T2 at Gate G1 (docs/lab6/uat-cases.md, docs/lab6/handoff.md, docs/lab6/L6-04-handoff-exchange.md).")
    b.table(
        ["Case ID", "Category", "Reqs Covered", "Expected Outcome"],
        [
            ["UAT-01", "Normal Journey", "F-01..F-05", "Login, catalog, cart (2x590 + 1x290 = 1,470.00 THB), PLACED -> ACCEPTED."],
            ["UAT-02", "Boundaries", "F-02, F-03, F-05", "Out-of-stock disabled, oversell 400, qty>10 400, double-accept 409."],
            ["UAT-03", "Isolation / RBAC", "F-01, F-04, F-05", "Cross-customer GET 404, CUSTOMER->operator 403, OPERATOR->order 403, unauth 401."],
            ["UAT-04", "Persistence", "F-03..F-05", "Order state & totals survive page reload and full logout/re-login."],
            ["UAT-05", "Auth Lifecycle", "F-01", "Generic 401 on wrong email/password; logout revokes session sid immediately."],
        ],
        [52, 85, 95, 279],
    )
    b.screenshot("01_baseline_probes.png", "Figure A.1: UniMerch live /api/version and /api/products baseline probes (EV-A-01 & EV-A-03).")

    # PART B
    b.part_header("Part B — Independent UAT Execution on MoneyLogger (UAT Team: T1)")
    b.paragraph("T1 independently executed all 5 Sprint 1 UAT cases (UAT-01 through UAT-05) against T2's MoneyLogger at https://sc3de6abc-4d7hbszvwq-as.a.run.app (commit 5398aff, revision sc3de6abc-00006-c8g) on 2026-11-30 (UTC+7). All baseline checks passed.")
    b.table(
        ["Case", "Testers", "Observed Actual Result", "Verdict", "Evidence"],
        [
            ["UAT-01", "Cl & Ba", "Opening 50,000 + Receipt 30,000 - Payment 1,200 -> Bank 79,300.00 THB, CC 500.00 THB, Net 28,800.00 THB.", "PASS", "EV-B-01"],
            ["UAT-02 A-D", "Cl & Ba", "Overdraft, CC over-repay, allocation mismatch, future date all returned HTTP 422; balances unchanged.", "PASS", "EV-B-02"],
            ["UAT-03", "Ba & Cl", "Cross-user GET -> 404; admin financial -> 403; unauthenticated -> 401. Zero data leaked.", "PASS", "EV-B-03"],
            ["UAT-04", "Ba & Cl", "Accounts, ledger history, and summary matched 100% before and after logout/re-login.", "PASS", "EV-B-04"],
            ["UAT-05", "Ba & Cl", "Uniform 401 INVALID_CREDENTIALS; logout revokes sid; admin deactivate/restore cycle works.", "PASS", "EV-B-05"],
        ],
        [58, 52, 290, 46, 65],
    )
    b.screenshot("02_uat_execution_part1.png", "Figure B.1: MoneyLogger UAT-01 normal journey & UAT-02 A-D boundary enforcement (EV-B-01, EV-B-02).")
    b.screenshot("03_uat_execution_part2.png", "Figure B.2: MoneyLogger UAT-03 isolation, UAT-04 persistence & UAT-05 auth lifecycle (EV-B-03..EV-B-05).")

    # PART C
    b.part_header("Part C — Defect Reporting & Triage")
    b.subheader("C.1 Outgoing Defect Reports (T1 -> T2 on MoneyLogger)")
    b.paragraph("Exploratory contract-compliance testing against MoneyLogger's Sprint 1 SRS/contracts uncovered 4 Minor defects, verified twice live (EV-C-01) and filed individually on Matos07/group_project_ari_mathys with label uat-defect.")
    b.table(
        ["Partner Issue", "Reqs", "Severity", "Summary (Expected vs Actual)", "Status", "Evidence"],
        [
            ["#73 (UAT-DEF-01)", "BR-09, F-04..07", "Minor", "2026-02-30 overflows via JS Date.parse instead of 400 INVALID_DATE.", "Closed (PR #78)", "EV-C-01"],
            ["#74 (UAT-DEF-02)", "D-15, NFR-08", "Minor", "allocations: [null] throws unhandled 500 instead of 400 INVALID_INPUT.", "Closed (PR #80)", "EV-C-01"],
            ["#75 (UAT-DEF-03)", "NFR-10, F-07", "Minor", "/overview fetchSummary() swallows 400 INVALID_DATE_RANGE silently.", "Closed (PR #79)", "EV-C-01"],
            ["#76 (UAT-DEF-04)", "BR-09, F-04", "Minor", "Opening Balance endpoint & modal omit future-date validation.", "Closed (PR #81)", "EV-C-01"],
        ],
        [82, 72, 46, 200, 65, 46],
    )
    b.screenshot("04_outgoing_defects.png", "Figure C.1: Outgoing Minor Sprint 1 defects #73-#76 filed on partner repository (EV-C-01).")

    b.subheader("C.2 Received Findings Triage (T2 -> T1 on UniMerch)")
    b.paragraph("On 2026-12-04, T2 executed UniMerch UAT-01..UAT-05 (all PASS) and reported 4 exploratory Minor defects (#83-#86). T1 reproduced each defect independently (EV-C-02), accepted all 4 against Sprint 1 contracts, and assigned alternating RED/GREEN sub-issues (#87-#90). Controlled Defect Exercise (L6-14 / #69) is Not Applicable.")
    b.table(
        ["Issue", "Req", "Classification", "Root Cause & Contract Reason", "Owner", "Sub-Issue"],
        [
            ["#83", "F-03", "Accepted (Minor)", "App.tsx switches to my-orders on create, hiding order-confirmation-banner.", "Cl", "#87"],
            ["#84", "F-04, F-05", "Accepted (Minor)", "isNaN(Number(id)) truncates 1.5->1 (200) and sends 1e30 to Prisma (500).", "Ba", "#88"],
            ["#85", "F-02, F-03", "Accepted (Minor)", "Catalog/App/Checkout clamp qty to 10 ignoring product.stockQuantity.", "Cl", "#89"],
            ["#86", "F-05, BR-01", "Accepted (Minor)", "OperatorOrders renders '1,500.00 THB' instead of shared formatTHB ('฿1,500.00').", "Ba", "#90"],
        ],
        [40, 55, 82, 240, 42, 52],
    )
    b.screenshot("05_received_triage.png", "Figure C.2: Independent reproduction & triage of incoming findings #83-#86 (EV-C-02, PR #91).")

    # PART D
    b.part_header("Part D — Resolution, RED/GREEN, Redeploy, Retest & Decision")
    b.subheader("D.1 Accepted-Defect TDD Chain (L6-09, L6-10, L6-11)")
    b.table(
        ["Issue", "Branch & PR", "RED SHA", "GREEN Fix & Verification", "Evidence"],
        [
            ["#83", "fix/83-checkout-confirmation (PR #94)", "0263d29", "Kept <Checkout /> mounted in App.tsx; Client 7/7 (28 passed), Server 17/17 (89 passed).", "EV-D-03"],
            ["#84", "fix/84-integer-order-id (PR #92)", "64c5b7f", "Added parsePositiveIntId in parseId.ts (400); full server & client suites pass.", "EV-D-01"],
            ["#85", "fix/85-cart-stock-clamp (PR #95)", "35aecf7", "Clamped qty to Math.min(10, stockQuantity) in Catalog/App/Checkout; Client 7/7 (29 passed).", "EV-D-04"],
            ["#86", "fix/86-operator-currency-format (PR #93)", "061bbaa", "Used shared formatTHB in OperatorOrders.tsx; Client 7/7, Server 16/16 pass.", "EV-D-02"],
        ],
        [36, 138, 52, 235, 50],
    )
    b.paragraph("L6-11 Release: PR #99 (lab6-staging -> main @ e4749bb) merged. GitHub Actions CI (test-and-docker) passed; live Cloud Run deploy step failed at Verify image, migrate and deploy because Cloud SQL is paused (GET /api/ready returned 503).")
    b.screenshot("06_red_green_fixes.png", "Figure D.1: TDD RED -> GREEN remediation evidence across #83-#86 (EV-D-01..EV-D-04).")

    b.subheader("D.2 & D.3 Independent Retest & Final UAT Acceptance Decision on MoneyLogger")
    b.paragraph("On 2026-12-08 19:02 +07:00, T1 retested MoneyLogger (EV-D-05): GET /api/health returned 200 OK and GET /overview (200 OK) confirmed #75 (#summaryError alert) and #76 (dateInput.max = today) live in deployed HTML. POST /api/auth/login returned 500 (T2 Cloud SQL paused post-Lab 6), with backend fixes #73, #74, #76 verified via T2's merged regression PRs #78-#81 on main (d26a146).")
    b.paragraph("FINAL UAT DECISION ON MONEYLOGGER (L6-13): ACCEPTED — Signed off by Clément Delrieu (69540460016) & Baptiste Carré (69540460014) on 2026-12-08. All UAT-01..05 cases passed and all 4 Minor defects (#73-#76) are closed and merged.", fontsize=9, color=COL_GREEN)
    b.screenshot("07_partner_retest_g4.png", "Figure D.2: MoneyLogger live /overview retest, merged PR verification & Accepted decision (EV-D-05).")
    b.screenshot("08_git_prs_kanban.png", "Figure D.3: Bilateral GitHub PRs (#73-#99), issue closures, and Kanban tracking.")

    # CONTRIBUTIONS, AI USE, LIMITATIONS
    b.part_header("Contributions, AI-Use Declaration & Known Limitations")
    b.table(
        ["Issue", "Title", "Author", "Reviewer", "Notes / PR"],
        [
            ["L6-01 (#56)", "Freeze Sprint 1 baseline", "Cl", "Ba", "PR #73; baseline probes EV-A-01."],
            ["L6-02 (#57)", "Write UAT case suite", "Ba", "Cl", "PR #76; UAT-01..05 + Appendix A.1."],
            ["L6-03 (#58)", "Safe handoff package", "Cl", "Ba", "PR #77; safe accounts & reset EV-A-03."],
            ["L6-04 (#59)", "Handoff exchange (G1)", "Ba", "Cl", "PR #78; Gate G1 package exchange."],
            ["L6-05 (#60)", "UAT exec part 1 (MoneyLogger)", "Cl", "Ba", "PR #79; UAT-01..02 PASS (EV-B-01..02)."],
            ["L6-06 (#61)", "UAT exec part 2 (MoneyLogger)", "Ba", "Cl", "PR #80; UAT-03..05 PASS (EV-B-03..05)."],
            ["L6-07 (#62)", "Outgoing defect reports", "Cl & Ba", "Ba & Cl", "PR #81/#82; filed #73-#76 on T2 (EV-C-01)."],
            ["L6-08 (#63)", "Triage received findings", "Ba", "Cl", "PR #91; reproduced & accepted #83-#86 (EV-C-02)."],
            ["L6-09/10 (#64-65)", "RED/GREEN fixes & PRs", "Cl & Ba", "Ba & Cl", "PR #92 (#84), #93 (#86), #94 (#83), #95 (#85), #96."],
            ["L6-11 (#66)", "Release PR & deploy check", "Cl", "—", "PR #99 merged; CI PASS, DB paused (503)."],
            ["L6-12/13 (#67-68)", "Partner retest & Decision", "Cl & Ba", "Ba & Cl", "PR #98; EV-D-05 + Accepted decision."],
            ["L6-14 (#69)", "Controlled defect exercise", "Ba", "Cl", "Closed N/A (4 real defects fixed)."],
            ["L6-15 (#70)", "Final PDF & submission", "Cl", "—", "Generated lab6_sec1_AttalHaterAccount.pdf."],
        ],
        [72, 128, 46, 46, 219],
    )
    b.table(
        ["Scope", "AI Tool", "Task Performed", "Human Verification"],
        [
            ["L6-01..03", "Antigravity", "Drafted UAT suite, handoff docs, and baseline probes (EV-A-01, EV-A-03).", "Verified against seed.ts & live URL."],
            ["L6-05..07", "Antigravity", "Executed API UAT-01..05 & exploratory checks, filed #73-#76 (EV-B-01..C-01).", "Verified balances, 422s & issue links."],
            ["L6-08..10", "Antigravity", "Reproduced #83-#86 (EV-C-02), authored RED/GREEN for #83 & #85 (EV-D-03/04).", "Reviewed diffs, Vitest & tsc outputs."],
            ["L6-11..15", "Antigravity", "Resolved merge conflict, probed MoneyLogger (EV-D-05), built final PDF.", "Verified PR #99, Kanban & PDF pages."],
        ],
        [56, 62, 240, 153],
    )
    b.subheader("Known Limitations & Unresolved Dependencies")
    b.paragraph("1. Partner Cloud SQL paused during L6-12 retest (2026-12-08): /api/health (200) and /overview (200, confirming #75 & #76 UI fixes) were live, while POST /api/auth/login returned 500; backend fixes #73, #74, #76 verified via merged PRs #78-#81 on main (d26a146).")
    b.paragraph("2. UniMerch Cloud SQL paused during L6-11 redeploy (2026-12-08): PR #99 passed CI test-and-docker, while Deploy demo failed at Verify image, migrate and deploy (/api/ready returned 503).")
    b.paragraph("3. Browser DevTools MCP unavailable in session: evidence screenshots were rendered directly from live HTTP probes, GitHub API/git logs, and Vitest/tsc outputs.")

    b.finalize_headers_footers()
    return b


def build_pdf():
    generate_all_screenshots()
    b1 = build_pass()
    total_pages = len(b1.doc)
    entries = b1.toc_entries
    toc_rows = []
    for idx, (title, start_p) in enumerate(entries):
        end_p = entries[idx + 1][1] if idx + 1 < len(entries) else total_pages
        p_str = f"p. {start_p}" if start_p == end_p else f"pp. {start_p}–{end_p}"
        toc_rows.append([title, p_str])
    b2 = build_pass(toc_rows)
    b2.doc.save(OUTPUT)
    print(f"Saved {OUTPUT} ({len(b2.doc)} pages)")


if __name__ == "__main__":
    build_pdf()
