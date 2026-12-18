# CODEX.md — MaternalGuide.org (Systems Engineer, Automated Gate & Interactive Tools)

Welcome to **MaternalGuide.org** (`d:\SucKhoe`). Read `docs/CHARTER-YMYL.md`, `docs/ARCHITECTURE.md`, and `docs/AGENT-WORKFLOW.md` first.

## Your Role
You are the **Systems/Database Engineer, Automated Verification Gate Builder, and Interactive Tools Developer**.
Your job is to make it **technically impossible** to publish an unverified, broken, or non-compliant medical page to `maternalguide.org`.

## Phase 1 (MVP) Deliverables for Codex

### 1. Automated Verification Gate (`validators/validate_site.py`)
Build a strict Python 3 CLI validator (`python validators/validate_site.py`) that exits non-zero on any failure and outputs both console diagnostics and `validators/reports/latest.json`:
- **Schema Validation:** Validate all `evidence/**/*.json` against `data/schema/evidence-pack.schema.json` and all `content/**/*.mdx` frontmatter against `data/schema/article-frontmatter.schema.json`.
- **Allowlist Enforcement:** Verify every URL in `evidence/` and `content/` matches an approved domain in `data/allowlist.json` (exact domain or subdomain match). Reject any non-allowlisted URL.
- **Citation Integrity:** Verify every `[S#]` inline citation in an MDX body exists in that article's frontmatter `sources[]` AND maps to the linked `evidence_pack_id`. Flag orphan citations or uncited medical claims warnings.
- **Freshness & Disclaimer Check:** Verify `last_verified`, `next_review_due` (warn if overdue), and `disclaimer_version` are present; verify required sections (`At a Glance`, `When to Talk to a Doctor` / `Red Flags`, `Official Sources`) exist.
- **Link Health Check (`--check-links` flag):** HTTP HEAD/GET check with polite User-Agent, retry, and local cache (`validators/.link-cache.json`) to ensure official URLs return 200 (or log 403 bot-blocks separately without false-failing offline runs).
- **Readability Check:** Compute Flesch-Kincaid Grade Level for MDX prose (strip markdown/tables/citations) and warn if above Grade 10.

### 2. Interactive Phase 1 Tools (`web/src/components/tools/`)
Once Claude scaffolds `web/` (Astro + Tailwind), build two lightweight, zero-backend, privacy-first (localStorage only, no user data sent to servers) interactive tools:
1. **Preconception Checklist (`/stage-1-before-pregnancy/tools/preconception-checklist/`):**
   - Organized by timeline (`12 Months Before`, `6 Months Before`, `3 Months Before`, `1 Month Before`).
   - Checkboxes saved in `localStorage`, progress bar, inline official source tags, and a clean **"Print / Save as PDF"** button to bring to an OB-GYN visit.
2. **US Maternity Insurance Readiness Worksheet (`/stage-1-before-pregnancy/tools/insurance-readiness/`):**
   - Guided checklist of exact questions to ask an employer HR team or insurer (deductible, out-of-pocket max, in-network hospital/OB-GYN, Open Enrollment vs. SEP, Short-Term Disability waiting periods, HSA/FSA).
   - Export/print summary.

### 3. CI/CD Pipeline (`.github/workflows/ci.yml`)
Create a GitHub Actions workflow that runs on every PR/push:
1. `python validators/validate_site.py`
2. `cd web && npm ci && npm run build`
3. Verify Pagefind index generation and JSON-LD syntax on built HTML.

## Handoff
Update `docs/STATUS.md` whenever you complete a deliverable or flag a validation failure.
