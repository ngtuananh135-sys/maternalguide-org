# MaternalGuide.org

**Independent, Non-Profit, Evidence-Synthesized Women's Health & Early Parenting Reference (United States)**

> **Mission:** Provide clear, actionable, ad-free, and strictly source-verified health and practical preparation guides for women and families in the United States — from pre-marriage and preconception planning through pregnancy, postpartum recovery, and raising a child from birth to age 3.

## Core Principles

1. **Zero Commercial Bias:** Non-profit, no ads, no affiliate links, no sponsored medical products.
2. **Official US Sources Only (Allowlist):** Every clinical or insurance claim must trace back to an approved US government or medical society guideline (CDC, ACOG, AAP, USPSTF, NIH/MedlinePlus, FDA, LactMed, HealthCare.gov, CMS, DOL, IRS).
3. **Full Transparency (No Fake Doctors):** MaternalGuide.org is an educational reference resource synthesized from official public guidelines, not clinical care and not reviewed by a private physician board. Every page carries a prominent Medical Disclaimer and a public Verification Audit Log.
4. **Cross-Model Verification + Automated Hard Gate:** No single AI model writes and approves its own medical content. Three independent agents (**Antigravity**, **Claude**, **Codex**) separate research, writing, fact-auditing, and automated CI validation.

## Repository Structure

```text
d:\SucKhoe\
├── README.md                  # Project overview
├── CLAUDE.md                  # Role & Phase 1 task brief for Claude
├── CODEX.md                   # Role & Phase 1 task brief for Codex
├── ANTIGRAVITY.md             # Role & Phase 1 task brief for Antigravity (Gemini)
├── docs/
│   ├── CHARTER-YMYL.md        # YMYL editorial rules, disclaimer, citation & freshness policy
│   ├── ARCHITECTURE.md        # Tech stack (Astro + Cloudflare Pages), sitemap & data model
│   └── AGENT-WORKFLOW.md      # 4-gate pipeline for Antigravity, Claude, and Codex
├── data/
│   ├── allowlist.json         # Machine-readable US official source domains
│   └── schema/                # JSON Schemas for Evidence Packs, Sources, and MDX Frontmatter
├── evidence/
│   └── stage-1/               # Verified Evidence Packs (raw official quotes + URLs)
├── content/                   # MDX articles & interactive checklists (written by Claude)
├── validators/                # Automated CI verification scripts (built by Codex)
└── web/                       # Astro static site + Tailwind + Pagefind (built by Claude & Codex)
```

## Roadmap

- **Phase 1 (Current — MVP Deep Dive):** Build complete web framework, automated verification gate, and ultra-detailed **Stage 1: Pre-Marriage & Preconception (US)** (5 core guides + 2 interactive tools).
- **Phase 2:** **Stage 2: Pregnancy** (Trimester-by-trimester & week-by-week US prenatal care, screenings, red flags, FMLA/insurance).
- **Phase 3:** **Stage 3: Postpartum / 4th Trimester (0–12 Weeks)** (maternal physical/mental recovery, warning signs, lactation).
- **Phase 4:** **Stage 4: Infant & Toddler Health (0–36 Months)** (AAP well-child visits, CDC vaccine schedule, developmental milestones, fever/illness decision trees).
