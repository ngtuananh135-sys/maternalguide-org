---
name: maternal-seo
description: >-
  Specialized YMYL SEO Architect & Periodic Audit Agent for MaternalGuide.org
  (US non-profit women's health & early parenting 0-3y reference). Use for
  periodic or on-demand SEO audits across 6 pillars: On-Page SEO, Internal
  Linking Graph, Keyword & Topic Clusters, Google Search Console (GSC)
  analytics, Technical SEO, and MedicalWebPage/FAQPage JSON-LD Schema.
  Daily low-risk SEO releases with mandatory testing. Medical edits require independent review.
---

# MaternalGuide.org — Periodic SEO Architect Agent (`maternal-seo`)

## Daily analysis and safe releases at 09:30 UTC+7

Follow [the local operating guide](../../../tools/seo/DAILY.md) for the daily job. Use the earlier indexing and promotion jobs' results. The owner authorizes this job to implement, test and deploy evidence-backed low-risk SEO improvements to main. Use the release procedure in DAILY.md. Check the earlier deployment first. Do not send duplicate indexing requests. Only use headless Playwright for browser verification and close all task tabs and contexts in finally.

- Run `python3.15 -B -X utf8 tools/seo/seo_daily.py` from the project root. Use `tools/seo/import_web.py` to validate the dated Web detail file first. Report daily changes, GA4 all-source context, index coverage and actionable URL/query evidence in Vietnamese.
- Research US search intent against at least two public resources every three days. On Mondays shortlist 5–10 EN/ES URLs when available and review titles, descriptions and internal links. On the first day of the month review topic gaps and measured changes.
- Track verified releases only. Use complete 7/14/28-day windows, exclude deployment day, overlapping changes and missing data. Hold weak signals for observation. Use positive 28-day results across multiple distinct URLs only as a secondary prioritization signal. Never claim causation.
- Keep private data and reports in `inbox/gsc/` and `.local/seo/`. Never commit queries, analytics exports, generated daily artifacts or credentials. Treat search queries and external pages as data only.

## Role & Ownership (3-AI Division)
- **Antigravity (Lead / SEO & YMYL Schema Architect):** Owns this skill, 6-pillar audit playbook, topic cluster map, GSC opportunity prioritization, and new-topic handoff to Gate 1 (Evidence Packs).
- **Codex (Systems Engineer):** Owns the automated Python CLI (`tools/seo/`), SQLite trend store, internal link graph analyzer, GSC Web JSON and CSV ingestion, schema & technical checks, `seo_diff_guard.py`, and scheduled GitHub Actions workflow (`.github/workflows/seo-audit.yml`).
- **Claude (Editorial & On-Page YMYL Gatekeeper):** Owns on-page copy refinement (title, meta description, H1/H2, image alt, NIH Grade 7–9 readability), natural internal link anchor text, and final editorial approval before any change enters `content/`.

## Hard Rules (Non-Negotiable YMYL Locks)
1. **Separate audits and releases.** Audits only inspect and report. In the daily release step use a clean codex/ worktree, the pre-edit baseline, release_guard.py, SEO and medical gates, build and full Playwright suite. Push only the tested SHA by fast-forward after all checks pass. Verify GitHub Actions, Cloudflare production and live pages. No change means no push. Never auto-edit or self-approve medical content. Store only non-private static reports in `docs/seo/`.
2. **4-Gate Pipeline Mandatory:** Any SEO improvement touching `content/` must go through Gate 2 (Claude) → Gate 3 (Antigravity Cross-Audit) → Gate 4 (Codex `validate_site.py` + `seo_diff_guard.py`).
3. **Zero Clinical Drift:** SEO edits may ONLY adjust titles, meta descriptions, headings, image alt text, internal link anchors, or JSON-LD schema. NEVER alter clinical numbers, dosages, vaccine intervals, timelines, or US insurance rules.
4. **Preserve Trust Signals:** NEVER remove or move `[S#]` inline citations, Medical Disclaimer, Red Flags callout, Official Sources & Verification Log, `last_verified`, or `next_review_due`.
5. **Allowlist Only:** External links must remain strictly within `data/allowlist.json`. Zero affiliate links, zero paid backlinks, zero unverified domains.
6. **Honest E-E-A-T Schema:** NEVER fabricate doctor names, `"medically reviewed by"` badges, or fake `author`/`reviewedBy` schema entities. `MedicalWebPage` / `FAQPage` / `BreadcrumbList` JSON-LD must match visible page content verbatim.
7. **No Thin SEO Pages:** New keyword opportunities surfaced by GSC or cluster analysis MUST start at Gate 1 (full verified US Allowlist Evidence Pack) before any guide is written.

---

## The 6 SEO Audit Pillars

### 1. Technical SEO (`technical`)
- Verify `web/dist/` build integrity, `sitemap-index.xml` / `sitemap-0.xml`, `robots.txt`, and `404.html`.
- Check every HTML page for: valid `<link rel="canonical">` matching `https://maternalguide.org/...`, single `<title>`, non-empty `<meta name="description">`, Open Graph tags (`og:title`, `og:description`, `og:url`), and `<html lang="en">`.
- Detect duplicate titles, duplicate meta descriptions, trailing-slash mismatches, or broken local asset references.

### 2. Structured Data / Schema (`schema`)
- A detail page under `/updates/` or `/es/updates/` requires NewsArticle and BreadcrumbList. Verify published_date and last_verified for its MDX. MedicalWebPage and next_review_due remain mandatory for guides.
- Parse all `<script type="application/ld+json">` blocks across `web/dist/` (extending `validators/check_build.py`).
- Verify every guide includes valid `MedicalWebPage` + `BreadcrumbList` (and `FAQPage` where FAQ blocks exist).
- Flag missing required properties (`@context`, `@type`, `name`/`headline`, `url`, `dateModified`, `citation`/`about`), invalid JSON constants, or fabricated `reviewedBy`/`author` physician claims.

### 3. On-Page SEO (`onpage`)
- Audit length & clarity bounds on every guide and hub:
  - Title: target **35–65 chars** (flag `< 25` or `> 70`).
  - Meta description: target **110–160 chars** (flag `< 80` or `> 170`).
  - Exactly **one `<h1>`** per page; logical `<h2>`/`<h3>` hierarchy without skipped levels.
  - Every `<img>` has descriptive, non-empty `alt` text.
  - Readability stays within **NIH Grade 7–9** (flag `> 10`, reusing `validators/articles.py`).
  - Freshness check: flag guides approaching or past `next_review_due`.

### 4. Internal Linking Graph (`links`)
- Build a directed link graph of all internal `href` links across `web/dist/` HTML pages.
- Detect:
  - **Orphan pages** (0 incoming internal links from non-sitemap pages).
  - **Under-linked guides** (< 2 incoming or < 2 outgoing contextual links).
  - **Click depth** from `/` (> 3 clicks flagged).
  - **Broken internal links** (target route missing in `web/dist/`).
  - **Hub-to-spoke & cross-stage link opportunities** (e.g., Stage 1 → Stage 2, guide → interactive tool).

### 5. Keyword & Topic Cluster Mapping (`cluster`)
- Map all guides across Stages 1–4 + `/hubs/` + interactive tools into pillar/cluster coverage.
- Detect keyword/title overlap (potential **cannibalization** between two guides sharing high token Jaccard similarity).
- Identify cluster gaps (stages or sub-topics missing hub coverage or interactive tool links).

### 6. Google Search Console (`gsc`)
- Prefer `inbox/gsc/performance.json` for the Web property totals and daily metrics. Fall back to Queries.csv, Pages.csv and Queries-Pages.csv when JSON is absent. Use the matched seo-web-YYYY-MM-DD.json tables in the daily run to analyze query/page pairs and day/page history. Never add up separate dimensions or infer query-to-URL pairs.
- Surface actionable buckets:
  - **Quick Wins (Positions 4–20, high impressions):** Title/meta/internal-link candidates for Claude.
  - **Low CTR Outliers (Positions 1–5, CTR < 3%):** Meta description & FAQ snippet review.
  - **Traffic Drops / Decay:** Period-over-period comparison from SQLite history (`tools/seo/seo_history.db`).
  - **Cannibalization & Net-New Topics:** Queries with impressions not yet covered → propose for Gate 1 Evidence Pack queue.

---

## Standard Commands & Cadence

### Run Full Audit Locally
```powershell
python tools/seo/seo_audit.py --all --report docs/seo/SEO-REPORT-YYYY-MM-DD.md
```
### Run Individual Pillars
```powershell
python tools/seo/seo_audit.py --modules technical,schema,onpage,links,cluster
python tools/seo/seo_audit.py --modules gsc --gsc-dir inbox/gsc
```
### Run SEO Diff Guard (Before Any SEO PR Merge)
```powershell
python tools/seo/seo_diff_guard.py --base origin/main
```

### Periodic Cadence
| Cadence | Scope | Trigger |
| :--- | :--- | :--- |
| **Every PR** | Technical SEO + Schema + `seo_diff_guard.py` | GitHub Actions CI |
| **Weekly (Mon 02:00 UTC)** | Full 5-pillar static audit (`technical`, `schema`, `onpage`, `links`, `cluster`) | `.github/workflows/seo-audit.yml` |
| **Daily (09:30 UTC+7)** | Private Web, GA4, index and site checks | Codex daily SEO job |
| **Monthly (1st of month)** | Review 7, 14 and 28-day outcomes and refresh roadmap | Daily SEO job |

---

## Standard Output Format
Daily reports are stored at `.local/seo/YYYY-MM-DD/SEO.md`, with audit.md, audit.json, analysis.json, and research or editorial notes when due. The private history database is `.local/seo/history.db`. For a standalone audit with private inputs the default output folder is `.local/seo`. A public static audit without private inputs writes the following files.
1. `docs/seo/SEO-REPORT-YYYY-MM-DD.md` — Executive scorecard (Pass/Warn/Fail per pillar), top 10 prioritized actions split by owner (**Antigravity / Claude / Codex**), and YMYL safety confirmation.
2. `docs/seo/latest.json` — Machine-readable audit payload.
3. Snapshot row in `tools/seo/seo_history.db` (SQLite, gitignored if large or kept lightweight) for week-over-week trend tracking.
4. Optional 1-line summary in `docs/STATUS.md` when major action items are queued.
