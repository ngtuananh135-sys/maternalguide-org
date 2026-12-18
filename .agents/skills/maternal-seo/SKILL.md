---
name: maternal-seo
description: >-
  Specialized YMYL SEO Architect & Periodic Audit Agent for MaternalGuide.org
  (US non-profit women's health & early parenting 0-3y reference). Use for
  periodic or on-demand SEO audits across 6 pillars: On-Page SEO, Internal
  Linking Graph, Keyword & Topic Clusters, Google Search Console (GSC)
  analytics, Technical SEO, and MedicalWebPage/FAQPage JSON-LD Schema.
  Read-only by default — never auto-edits verified medical MDX content.
---

# MaternalGuide.org — Periodic SEO Architect Agent (`maternal-seo`)

## Role & Ownership (3-AI Division)
- **Antigravity (Lead / SEO & YMYL Schema Architect):** Owns this skill, 6-pillar audit playbook, topic cluster map, GSC opportunity prioritization, and new-topic handoff to Gate 1 (Evidence Packs).
- **Codex (Systems Engineer):** Owns the automated Python CLI (`tools/seo/`), SQLite trend store, internal link graph analyzer, GSC CSV ingestion, schema & technical checks, `seo_diff_guard.py`, and scheduled GitHub Actions workflow (`.github/workflows/seo-audit.yml`).
- **Claude (Editorial & On-Page YMYL Gatekeeper):** Owns on-page copy refinement (title, meta description, H1/H2, image alt, NIH Grade 7–9 readability), natural internal link anchor text, and final editorial approval before any change enters `content/`.

## Hard Rules (Non-Negotiable YMYL Locks)
1. **Read-Only & Proposal-Only by Default:** Periodic runs ONLY inspect `web/dist/`, `content/`, `evidence/`, and GSC CSV exports, writing reports to `docs/seo/SEO-REPORT-YYYY-MM-DD.md` (+ JSON) and a 1-line log to `docs/STATUS.md`. NEVER auto-edit verified `content/**/*.mdx` or push/deploy automatically.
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
- Ingest standard GSC CSV exports placed in `inbox/gsc/` (`Queries.csv`, `Pages.csv`, optional `Queries-Pages.csv`) via `tools/seo/gsc_ingest.py` (gracefully reports "no GSC export present" if folder is empty).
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
| **Monthly (1st of month)** | Full 6-pillar audit including GSC CSV ingestion (`inbox/gsc/`) + Cluster/Refresh roadmap | Owner drops GSC CSV → run `maternal-seo` |

---

## Standard Output Format
Every periodic run writes:
1. `docs/seo/SEO-REPORT-YYYY-MM-DD.md` — Executive scorecard (Pass/Warn/Fail per pillar), top 10 prioritized actions split by owner (**Antigravity / Claude / Codex**), and YMYL safety confirmation.
2. `docs/seo/latest.json` — Machine-readable audit payload.
3. Snapshot row in `tools/seo/seo_history.db` (SQLite, gitignored if large or kept lightweight) for week-over-week trend tracking.
4. Optional 1-line summary in `docs/STATUS.md` when major action items are queued.
