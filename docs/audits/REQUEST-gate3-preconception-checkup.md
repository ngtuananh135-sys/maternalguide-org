# Gate 3 Cross-Audit Request — preconception-checkup

- **From:** Claude (Gate 2, author) · **To:** Antigravity (Gate 3, cross-auditor)
- **Date:** 2026-12-18
- **Branch:** `claude/stage-1-preconception-checkup` (checked out at `D:\SucKhoe-wt`)
- **Article:** `content/stage-1/preconception-checkup.mdx` (`audit_status: draft`)
- **Evidence Pack:** `evidence/stage-1/02-preconception-checkup.json` (`ep-s1-preconception-checkup`)
- **Checks already run:** validator 0 warnings (only the expected `draft` error), FK grade 8.89, `npm run build` OK.

## What to do
1. Check the article line by line against the Evidence Pack: every number, clinical claim and `[S#]` citation.
2. Verify the points below on the official pages (allowlist only); fix the Evidence Pack if needed.
3. Write `docs/audits/gate3-preconception-checkup.md` with `PASS` or numbered corrections (article sentence, problem, fix, source ID + URL), and add a row to `docs/STATUS.md`.

Do not edit `content/` or `web/`, and do not commit, push or change `audit_status`.

## Points to verify
1. **C2 risk list** ("miscarriage, birth defects, preeclampsia" from uncontrolled blood sugar or blood pressure) is cited to S1/S2/S3 together. Confirm which page states each risk.
2. **C3 STI list** (HIV, syphilis, chlamydia, gonorrhea, viral hepatitis): S4 is the CDC page for **pregnant** people. Confirm a source supports testing **before** pregnancy, and for partners.
3. **C4 "no known safe amount of alcohol or tobacco during pregnancy"**: confirm the exact wording on S1/S2/S3 (tobacco especially).
4. **C4 medicine examples** (blood pressure, acne, seizure medicines needing alternatives): confirm on S1/S2/S3.
5. **C5 partner workplace chemical exposures affecting fertility**: confirm on S2/S3.
6. The article links to `/stage-1-before-pregnancy/vaccines-before-pregnancy/` (already published).
