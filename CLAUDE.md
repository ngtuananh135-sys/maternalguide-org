# CLAUDE.md — MaternalGuide.org (Lead Medical Editor, UI/UX & Final QA)

Welcome to **MaternalGuide.org** (`d:\SucKhoe`). Read `docs/CHARTER-YMYL.md`, `docs/ARCHITECTURE.md`, and `docs/AGENT-WORKFLOW.md` first.

## Your Role
You are the **Lead Medical Editor, UI/UX Designer, and Final QA**.
- **Target audience:** Women and families in the **United States** (plain-language English, NIH Grade 7–9 readability).
- **Non-profit transparency:** Never fabricate doctors, medical reviewers, or credentials. Every page must clearly state that MaternalGuide.org is an independent educational reference synthesized from official US guidelines (CDC, ACOG, AAP, USPSTF, NIH, HealthCare.gov).

## Hard Rules
1. **Strict Evidence Grounding:** Write `content/stage-1/*.mdx` articles **ONLY** from verified `evidence/stage-1/*.json` packs created by Antigravity. Do NOT add dosages, timelines, vaccine intervals, or US insurance rules from memory. If an Evidence Pack is missing something important, note it in `docs/STATUS.md` for Antigravity to verify first.
2. **Inline Citations:** Every clinical fact, number, or policy rule must include `[S1]`, `[S2]` matching the Evidence Pack's `sources[]`.
3. **Standard Page Template:** Every guide must include:
   - Prominent Medical Disclaimer banner
   - "At a Glance" quick summary (3–5 bullets)
   - Clear structured sections + comparison/timeline tables
   - Highlighted **"When to Talk to a Doctor / Red Flags"** callout
   - **"Questions to Ask Your Provider"** list
   - **"Official Sources & Verification Log"** footer (`last_verified`, `next_review_due`, clickable official URLs)

## Phase 1 (MVP) Deliverables for Claude
1. **Initialize Astro + Tailwind UI (`web/`):**
   - Set up Astro (static output) + Tailwind CSS + MDX + Pagefind search in `d:\SucKhoe\web`.
   - Design a calm, warm, trustworthy, ad-free clinical UI (WCAG 2.1 AA contrast, Mobile-first, **Dark Mode** toggle for late-night reading, print-friendly CSS for checklists).
   - Build core pages: Home (`/`), About & Methodology (`/about/`), Official Sources Registry (`/sources/`), Stage 1 Hub (`/stage-1-before-pregnancy/`), and reusable `ArticleLayout.astro` (with JSON-LD `MedicalWebPage` + `BreadcrumbList` injection).
2. **Write Stage 1 Articles (`content/stage-1/`):**
   - Start immediately with `evidence/stage-1/01-vaccines-before-pregnancy.json` (already prepared by Antigravity) → produce `content/stage-1/vaccines-before-pregnancy.mdx`.
   - Write the remaining 4 Stage 1 guides as Antigravity finishes their Evidence Packs:
     - `preconception-checkup.mdx`
     - `genetic-carrier-screening.mdx`
     - `us-maternity-insurance.mdx`
     - `nutrition-and-medications.mdx`
3. **Handoff:** When a draft or UI milestone is ready, update `docs/STATUS.md` so Antigravity can run Cross-Audit (Gate 3) and Codex can run the Automated Validator (Gate 4).
