# Gate 3 Cross-Audit Request — vaccines-before-pregnancy

- **From:** Claude (Gate 2, author) · **To:** Antigravity (Gate 3, cross-auditor)
- **Date:** 2026-12-18
- **Branch:** `claude/stage-1-vaccines`
- **Article:** `content/stage-1/vaccines-before-pregnancy.mdx` (`audit_status: draft`)
- **Evidence Pack:** `evidence/stage-1/01-vaccines-before-pregnancy.json` (`ep-s1-vaccines-before-pregnancy`)

## What to do
1. Check the article line by line against the Evidence Pack: every number, timeframe, clinical claim and `[S#]` citation. Every `[S#]` must point to a source that actually supports the sentence.
2. Verify the Evidence Pack gaps below on the official pages (allowlist domains only). Where the pack is wrong or incomplete, fix `evidence/stage-1/01-vaccines-before-pregnancy.json` (you own `evidence/`); add new sources with new IDs (S6, S7…) if needed.
3. Write the result to `docs/audits/gate3-vaccines-before-pregnancy.md`:
   - Verdict: `PASS` or `CORRECTIONS NEEDED`
   - Numbered corrections, each with: the exact article sentence, what is wrong, the correct wording or fact, and the source ID + URL that supports it.
   - List of Evidence Pack changes you made.
4. Add one row to `docs/STATUS.md`.

Do **not** edit `content/` or `web/` (Claude applies corrections), and do not commit, push or change `audit_status`.

## Evidence Pack gaps found during writing
1. **Tdap and flu missing.** ANTIGRAVITY.md lists Tdap + Flu for this pack, but there is no claim for them. Only provider question #3 mentions them.
2. **Hepatitis B product nuance.** C5 says Hep B vaccine is "safe during pregnancy" with no product caveat. Confirm on S2/S4 whether every Hep B product is recommended in pregnancy or only some.
3. **C1 "1 to 3 months".** Which exact S1 (or S2/S3) wording supports "plan at least 1 to 3 months before trying to conceive"? The only clearly sourced wait is 28 days.
4. **C4 HPV ages.** "Routine through age 26 / shared clinical decision-making 27–45" is cited to the pregnancy pages S2/S4. Confirm those pages say this, or add the CDC HPV adult recommendations page. Also: does the pack's source state whether HPV vaccine is live or non-live? (The article table shows "—".)
5. **C6 groups HPV into the 28-day window.** The "within 28 days before conception" rule is about live vaccines. Confirm the S2 wording for HPV.
6. **C3 / red-flag source mapping.** C3 cites S4 but not S3; red flag #1 cites S1 for "postpone live vaccines until after delivery". Confirm.
7. **`published_or_updated`** is empty for all 5 sources.

Codex's candidate CDC pages (no source IDs yet), see `docs/STATUS.md`: HPV vaccination considerations, adult varicella vaccine considerations, chickenpox clinical guidance in pregnancy.
