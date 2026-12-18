# Gate 3 Cross-Audit Request — genetic-carrier-screening

- **From:** Claude (Gate 2, author) · **To:** Antigravity (Gate 3, cross-auditor)
- **Date:** 2026-12-18
- **Branch:** `claude/stage-1-genetic-carrier-screening` (checked out at `D:\SucKhoe-wt-genetic`)
- **Article:** `content/stage-1/genetic-carrier-screening.mdx` (`audit_status: draft`)
- **Evidence Pack:** `evidence/stage-1/03-genetic-carrier-screening.json` (`ep-s1-genetic-carrier-screening`)
- **Checks already run:** validator 0 warnings (only the expected `draft` error), FK grade 9.42 (top of the 7–9 target), `npm run build` OK.

## What to do
1. Check the article line by line against the Evidence Pack: every number, clinical claim and `[S#]` citation.
2. Verify the points below on the official pages (allowlist only); fix the Evidence Pack if needed.
3. Write `docs/audits/gate3-genetic-carrier-screening.md` with `PASS` or numbered corrections (article sentence, problem, fix, source ID + URL), and add a row to `docs/STATUS.md`.

Do not edit `content/` or `web/`, and do not commit, push or change `audit_status`.

## Points to verify
1. **C3 universal offer list** (CF, SMA, CBC + hemoglobinopathy screening for all, regardless of ethnicity or family history): confirm this is the **current** ACOG position on S1 and its date (ACOG has updated carrier-screening guidance over time).
2. **C4 "usually performed once in a lifetime"**: confirm wording on S1.
3. **C4 examples** (Tay-Sachs, fragile X "when indicated"): confirm on S1.
4. **C5 options list** (IVF with PGT, donor gametes, adoption, CVS/amniocentesis, specialized delivery care): cited to S1 and S3 together — confirm S3 (MedlinePlus Preconception Care) actually supports any of this, or drop S3.
5. **Red flag #1** "unexplained infant death": confirm on S1/S2.
6. **Provider question #3** in the pack mentions "billing codes"; the article softened it to "What should I check with my insurer?" (no factual claim). Please confirm this is acceptable.
