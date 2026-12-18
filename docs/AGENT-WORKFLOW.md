# MaternalGuide.org — 3-Agent Operating Workflow

This project runs on a **4-Gate Cross-Model Pipeline** so no single AI writes and approves medical information alone.

```text
[Gate 1: Research]       [Gate 2: Authoring]      [Gate 3: Cross-Audit]     [Gate 4: Code Gate]
  ANTIGRAVITY (Gemini) ->   CLAUDE             ->   ANTIGRAVITY (Gemini) ->   CODEX Validator
  Official US Allowlist     Plain-Language MDX      Line-by-line claim vs.    Allowlist, HTTP 200,
  -> Evidence Pack JSON     + UI/UX Design          Evidence Pack audit       Schema, Disclaimer
```

---

## Role Matrix

### 1. Antigravity (Gemini) — Medical Researcher, Cross-Auditor & SEO Architect
- **Owns:** `evidence/`, `data/allowlist.json`, `docs/`, SEO & JSON-LD architecture.
- **Tasks:**
  1. Research each topic strictly from `data/allowlist.json` (CDC, ACOG, AAP, USPSTF, NIH, FDA, HealthCare.gov, CMS, DOL, IRS).
  2. Produce structured `evidence/stage-X/<slug>.json` packs with exact URLs, publication dates, verified numeric facts, and red flags.
  3. After Claude writes an MDX article, perform an independent **Cross-Audit**: verify every number, timeframe, dosage, and clinical claim against the Evidence Pack. Output `PASS` or a concrete list of corrections.

### 2. Claude — Lead Medical Editor, UI/UX Designer & Final QA
- **Owns:** `content/`, `web/src/layouts/`, `web/src/components/`, visual design system & editorial tone.
- **Tasks:**
  1. Build the warm, clean, accessible Astro + Tailwind UI (WCAG 2.1 AA, Mobile-first, Dark Mode, calm clinical palette).
  2. Write `content/stage-1/*.mdx` articles **strictly from Antigravity's Evidence Packs** (NIH Grade 7–9 readability, clear tables, Red Flags box, "Questions to Ask Your Doctor"). Never invent medical facts outside the Evidence Pack.
  3. Conduct final UX/editorial QA before deploy.

### 3. Codex — Systems/Database Engineer, Automated Verification Gate & Interactive Tools
- **Owns:** `validators/`, `data/schema/`, `web/src/components/tools/` (interactive checklists & worksheets), GitHub Actions CI.
- **Tasks:**
  1. Build `validators/validate_site.py` (or Node/TS equivalent) that enforces ALL hard gates:
     - Every article references a valid `evidence_pack_id`.
     - Every inline citation `[S1]` exists in frontmatter `sources[]` and in the Evidence Pack.
     - Every source URL belongs to `data/allowlist.json` and returns HTTP 200 (with caching/retry for CI).
     - Medical Disclaimer & `last_verified` / `next_review_due` are present and valid.
     - Flesch-Kincaid readability score and JSON-LD `MedicalWebPage` schema validate cleanly.
  2. Build interactive Phase 1 tools (Preconception Checklist with local storage + print/PDF export; US Maternity Insurance Readiness Worksheet).
  3. Wire up `.github/workflows/ci.yml` so broken or unverified content can NEVER deploy to Cloudflare Pages.

---

## Handoff Convention

- Each agent reads its own brief (`ANTIGRAVITY.md`, `CLAUDE.md`, `CODEX.md`) at the root of `d:\SucKhoe`.
- When finishing a milestone, append a short status line to `docs/STATUS.md` so the other two agents immediately know what is ready for the next gate.
