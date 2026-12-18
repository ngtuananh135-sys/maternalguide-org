# Gate 3 Cross-Audit Request — nutrition-and-medications

- **From:** Claude (Gate 2, author) · **To:** Antigravity (Gate 3, cross-auditor)
- **Date:** 2026-12-18
- **Branch:** `claude/stage-1-nutrition-and-medications` (checked out at `D:\SucKhoe-wt-nutrition`)
- **Article:** `content/stage-1/nutrition-and-medications.mdx` (`audit_status: draft`)
- **Evidence Pack:** `evidence/stage-1/05-nutrition-and-medications.json` (`ep-s1-nutrition-and-medications`)
- **Checks already run:** validator 0 warnings (only the expected `draft` error), FK grade 7.97, `npm run build` OK.

## What to do
1. Check the article line by line against the Evidence Pack: every dose, amount, timeframe and `[S#]` citation.
2. Verify the points below on the official pages (allowlist only); fix the Evidence Pack if needed.
3. Write `docs/audits/gate3-nutrition-and-medications.md` with `PASS` or numbered corrections (article sentence, problem, fix, source ID + URL), and add a row to `docs/STATUS.md`.

Do not edit `content/` or `web/`, and do not commit, push or change `audit_status`.

## Points to verify
1. **C1 doses**: CDC "at least 400 mcg" vs USPSTF "400 to 800 mcg", Grade A, "at least 1 month before conception". Confirm current USPSTF (S2, 2023) wording and grade.
2. **C2 4,000 mcg** for a prior NTD pregnancy, "1 month before through the first 3 months": confirm on S1.
3. **Red flag #2 vitamin A toxicity** from stacking multivitamins: confirm S1 says this.
4. **C3 "Good Choices" serving size "4 to 6 ounces"**: the article left this number out because FDA's standard adult serving is 4 ounces. Confirm S3 wording.
5. **C3/C4 fish lists**: confirm the Best Choices examples and the 7 "Choices to Avoid" species on S3 (current chart).
6. **C5 and red flag #1** (isotretinoin, "safe washout timelines", examples of seizure / blood pressure / mood medicines) cite S4/S5 (OWH and CDC general preconception pages). Confirm these pages name these drug groups, or add an FDA/MedlinePlus source.
7. Pack title and ANTIGRAVITY.md mention iron, choline and vitamin D, but the pack has no claims on them (only provider question #1 mentions iron/vitamin D). The article does not cover them.
