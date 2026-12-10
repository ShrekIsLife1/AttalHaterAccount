# Final Submission Checklist (`v1.0.0`)

1. [ ] **Human Manual Records Completed:** Fill `docs/final-delivery/nfr06-manual.md`, `docs/final-delivery/post-deploy.md`, `docs/final-delivery/qa.md` (§1 UAT re-test), and capture `📸 TODO(human)` screenshots in `docs/final-delivery/evidence-pack.md`.
2. [ ] **Secrets Check Passed:** Run `grep -rniE "password|secret|token" docs/final-delivery/FINAL_PDF.md | head` and verify zero real credentials/keys appear.
3. [ ] **Export & Paginate PDF:** Run `pandoc docs/final-delivery/FINAL_PDF.md -o docs/final-delivery/final.pdf --toc` (or browser print), fill page numbers in the Navigation Table, and verify readability.
4. [ ] **Record & Upload Video (<= 4 min):** Follow `docs/final-delivery/video-script.md` on the live `v1.0.0` URL, upload to YouTube as **Unlisted (anyone with the link)**, and paste the link + timestamps into Part E.
5. [ ] **Verify Cloud Run & Tag `v1.0.0`:** Confirm Cloud SQL is running, `curl https://s3c35c9bd-4d7hbszvwq-as.a.run.app/api/health` returns `200`, and GitHub repo + tag `v1.0.0` are accessible.
6. [ ] **Verify Contribution & AI-Use Tables:** Confirm `git shortlog -sn` counts and complete the Part B AI-use declaration table.
7. [ ] **Submit on LEB2:** Upload `final.pdf` and video link on LEB2 and save the submission confirmation.
