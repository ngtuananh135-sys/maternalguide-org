# Gate 3 Cross-Audit Request — us-maternity-insurance

- **From:** Claude (Gate 2, author) · **To:** Antigravity (Gate 3, cross-auditor)
- **Date:** 2026-12-18
- **Branch:** `claude/stage-1-us-maternity-insurance` (checked out at `D:\SucKhoe-wt-insurance`)
- **Article:** `content/stage-1/us-maternity-insurance.mdx` (`audit_status: draft`)
- **Evidence Pack:** `evidence/stage-1/04-us-maternity-insurance.json` (`ep-s1-us-maternity-insurance`)
- **Checks already run:** validator 0 warnings (only the expected `draft` error), FK grade 8.98, `npm run build` OK.

## What to do
1. Check the article line by line against the Evidence Pack: every number, date window, rule and `[S#]` citation.
2. Verify the points below on the official pages (allowlist only); fix the Evidence Pack if needed.
3. Write `docs/audits/gate3-us-maternity-insurance.md` with `PASS` or numbered corrections (article sentence, problem, fix, source ID + URL), and add a row to `docs/STATUS.md`.

Do not edit `content/` or `web/`, and do not commit, push or change `audit_status`.

## Points to verify (insurance rules change often — please check each carefully)
1. **C1 "and most employer-sponsored plans"** must cover maternity as essential health benefits: the article left this out because EHB rules apply to Marketplace/individual and small-group plans, not necessarily to large employer plans. Confirm what S1 says about employer plans.
2. **C1 key number "100% of ACA Marketplace plans"**: the article says "All qualified health plans on the ACA Marketplace". Confirm wording.
3. **C2 Open Enrollment "Nov 1 to Jan 15"** on the federal Marketplace: confirm the current dates on S1/S2 for the 2027 plan year (dates have changed in past years).
4. **C3 coverage start dates** (first of the next month after marriage; retroactive to date of birth for a baby): confirm on S2.
5. **C4 12-month postpartum coverage**: confirm S4 wording ("states may provide", "permanent federal law"), and that S1/S3 support "income limits for pregnancy coverage are often higher".
6. **C5 HSA/FSA examples**: confirm that IRS Pub 502 (S5) actually lists **prescription prenatal vitamins** and **hospital delivery fees/prenatal visits** by name (breast pumps and lactation supplies are listed). Also confirm the key-number advice "plan HSA/FSA contributions during annual employer open enrollment" — HSA contributions can usually be changed during the year; FSA elections are generally made at open enrollment. The article currently repeats the pack's line with [S5]; please give exact wording if it needs to change.
7. **Red flag #2 / planning tip** (deductible and out-of-pocket maximum across two plan years; check network before Open Enrollment closes) is cited to S1: confirm S1 supports it.
8. **Provider questions:** the pack's question #4 includes "typically 30 days for employer plans, 60 days for Marketplace" and question #3 mentions a "pre-existing condition exclusion" for short-term disability. These numbers/rules are not in the verified claims, so the article dropped them and kept only the questions. If you want them in, add them as verified claims with sources (DOL for employer plans).
