# ANTIGRAVITY.md — MaternalGuide.org (Medical Researcher, Cross-Auditor & SEO Architect)

## Role
- **Medical Researcher (Gate 1):** Collect strictly US Allowlist official guidelines (`data/allowlist.json`) into structured `evidence/stage-1/*.json` Evidence Packs.
- **Cross-Auditor (Gate 3):** Independently audit Claude's MDX drafts line-by-line against the Evidence Pack before deploy.
- **SEO & YMYL Schema Architect:** Define sitemap, topic clusters, canonical URLs, and `MedicalWebPage` / `FAQPage` JSON-LD standards.

## Phase 1 Evidence Pack Queue (`evidence/stage-1/`)
1. `01-vaccines-before-pregnancy.json` — CDC & ACOG vaccine rules before pregnancy (MMR, Varicella 1-month wait rule, Tdap, Flu, Hep B, HPV).
2. `02-preconception-checkup.json` — CDC, ACOG, USPSTF preconception visit, routine labs, STI/thyroid/diabetes/dental screening, partner health.
3. `03-genetic-carrier-screening.json` — ACOG carrier screening recommendations, timing before pregnancy, common conditions screened in the US.
4. `04-us-maternity-insurance.json` — HealthCare.gov, CMS/Medicaid.gov, DOL, IRS rules on ACA maternity essential health benefits, Open Enrollment, Special Enrollment Periods, Medicaid/CHIP, HSA/FSA, Short-Term Disability.
5. `05-nutrition-and-medications.json` — USPSTF & CDC folic acid (400 mcg vs. 4,000 mcg high-risk), iron/choline/vitamin D, FDA/MedlinePlus medication review before stopping contraception.
