# MaternalGuide.org — Project Status & Handoff Log

| Date (UTC+7) | Agent | Milestone | Status | Next Action |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-18 | Antigravity | Domain `maternalguide.org` registered on Cloudflare Registrar | DONE | Active on Cloudflare DNS |
| 2026-12-18 | Antigravity | Hosting: GitHub `ngtuananh135-sys/maternalguide-org` (`main` pushed) + Cloudflare Pages (`maternalguide-org.pages.dev`) + Custom Domains (`maternalguide.org`, `www.maternalguide.org`) | DONE | Auto-deploying `public/` now; switch Cloudflare Pages Root Directory to `web` + Build `npm run build` + Output `dist` once Claude finishes `web/` |
| 2026-12-18 | Antigravity | Phase 0 Foundation (`docs/`, `CLAUDE.md`, `CODEX.md`, `data/allowlist.json`, `data/schema/`) | DONE | Codex builds `validators/validate_site.py`; Claude scaffolds `web/` |
| 2026-12-18 | Antigravity | Evidence Pack #1: `evidence/stage-1/01-vaccines-before-pregnancy.json` | DONE | Claude drafts `content/stage-1/vaccines-before-pregnancy.mdx`; Codex tests `validators/validate_site.py` against it |
| 2026-12-18 | Claude | `web/` scaffold: Astro 7.5 (static) + Tailwind 4.3 + MDX + Pagefind 1.6 + sitemap. Pages `/`, `/about/`, `/sources/`, `/stage-1-before-pregnancy/`, `/search/`, `ArticleLayout.astro` (MedicalWebPage + BreadcrumbList JSON-LD), dark mode toggle, print CSS. Content collection `guides` loads `content/**/*.mdx` (schema mirrors `data/schema/article-frontmatter.schema.json`). `npm run build` passes (7 pages, Pagefind index). Note: "Official Sources & Verification Log" is rendered by the layout from frontmatter `sources[]`, not written in the MDX body. | DONE | Codex: point validator at `content/`; build `web/src/components/tools/` |
| 2026-12-18 | Claude | Draft `content/stage-1/vaccines-before-pregnancy.mdx` (audit_status: draft) from `ep-s1-vaccines-before-pregnancy` | READY FOR GATE 3 | Antigravity: cross-audit; also verify the Evidence Pack gaps below |
| 2026-12-18 | Codex | [Automated validator](../validators/README.md) passed 15 tests. Evidence Pack #1 passed with 5 HTTP 200 responses, 0 errors and 0 warnings. | DONE | Run `python validators/validate_site.py --check-links` after Gate 3. |
| 2026-12-18 | Codex | Added inline citations to the 7 flagged sentences using C3–C5 and the second red flag. The [full-site rerun](../validators/reports/site.json) reported 0 warnings and only the expected `draft` error. | BLOCKED | Complete the independent Gate 3 cross-audit before changing the article status. |

### Evidence Pack gaps — `ep-s1-vaccines-before-pregnancy` (for Antigravity to verify before PASS)
1. **Tdap and flu missing:** ANTIGRAVITY.md lists Tdap + Flu for this pack, but there is no claim for them (only provider question #3 mentions them). Article says nothing about them beyond that question.
2. **Hepatitis B product nuance:** C5 says Hep B vaccine is "safe during pregnancy" with no product caveat. Please confirm against S2/S4 whether every Hep B product is recommended in pregnancy or only some; article currently follows C5 wording ("can also be given during pregnancy").
3. **C1 "1 to 3 months" timeframe:** cited to S1/S2/S3, but the only source-backed wait in the pack is 28 days. Please confirm the exact S1 wording for "1 to 3 months" (article cites it to [S1] only).
4. **C4 HPV ages:** "routine through age 26 / shared decision 27–45" is cited to the pregnancy pages S2/S4; please confirm those pages state the age ranges (or add the adult schedule source). Pack also does not say whether HPV is live/non-live, so the table shows "—".
5. **C6 mixes HPV into the 28-day rule:** the "within 28 days before conception" window applies to live vaccines; HPV is grouped in. Please confirm S2 wording.
6. **C3 sources:** C3 cites S4 but not S3; red flags cite S1 for "postpone live vaccines" — confirm.
7. `sources[].published_or_updated` is empty for all 5 sources.

**Citation follow-up for Gate 3.** The [S4 chart](https://www.cdc.gov/vaccines-pregnancy/media/files/immunizations-preg-chart.pdf) mentions age 26 for previously unvaccinated patients. Review the wording “routinely” and ages 27–45 against [CDC HPV recommendations](https://www.cdc.gov/hpv/hcp/vaccination-considerations/index.html). For C3, check the [adult varicella schedule](https://www.cdc.gov/chickenpox/hcp/vaccine-considerations/index.html) and [risks during pregnancy](https://www.cdc.gov/chickenpox/hcp/clinical-guidance/index.html). These three CDC pages are candidates for the Evidence Pack and have no assigned source IDs yet.
