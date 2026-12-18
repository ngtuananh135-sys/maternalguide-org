# MaternalGuide.org — System Architecture & Phase 1 Blueprint

## 1. Tech Stack (Non-Profit, ~\$0/month Hosting)

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Domain & DNS** | **Cloudflare Registrar** (`maternalguide.org`) | At-cost renewal, built-in WHOIS privacy, zero DNS hop to Cloudflare Pages. |
| **Hosting & CDN** | **Cloudflare Pages** | Free unlimited bandwidth, instant US edge delivery, automatic GitHub deploys. |
| **Web Framework** | **Astro** (Static Site Generation + MDX) | Near-zero client JS, 99–100 Lighthouse/Core Web Vitals for YMYL SEO. |
| **Styling** | **Tailwind CSS** | Clean, accessible clinical design system with Dark Mode support. |
| **Interactive Tools** | **Preact / Vanilla TS islands** (inside Astro) | Hydrate only interactive checklists & calculators; keep article pages 100% static. |
| **Search** | **Pagefind** | Free, static, instant client-side search across all guides & checklists. |
| **Content & Audit DB** | **Git-backed JSON + MDX** (+ optional SQLite/Supabase index) | Public version history boosts non-profit trust; easy for 3 agents + CI to validate. |
| **CI Verification Gate** | **Python 3 + Node (GitHub Actions)** | Blocks build if any citation, allowlist domain, disclaimer, or schema check fails. |

---

## 2. Full 4-Stage Sitemap (Long-Term Vision)

```text
/                                   # Home: Journey selector (Stages 1–4) + Transparency pledge
/about/                             # Mission, non-profit pledge, how our 4-gate verification works
/sources/                           # Public Official US Source Registry & Audit Log

/stage-1-before-pregnancy/          # ★ PHASE 1 (MVP DEEP DIVE)
  ├── /preconception-checkup/       # Health checkup, labs, OB-GYN vs PCP, partner health
  ├── /genetic-carrier-screening/   # ACOG carrier screening guide & timing
  ├── /vaccines-before-pregnancy/   # Live vaccines (MMR, Varicella) 1–3 mo rule + routine shots
  ├── /us-maternity-insurance/      # ACA, Employer plans, Open Enrollment, Medicaid, HSA/FSA, STD
  ├── /nutrition-and-medications/   # Folic acid (400 vs 4,000 mcg), prenatal vitamins, med review
  └── /tools/
      ├── /preconception-checklist/ # Interactive 12-6-3-1 month checklist (print/PDF ready)
      └── /insurance-readiness/     # Interactive US maternity insurance Q&A worksheet

/stage-2-pregnancy/                 # Phase 2: Trimesters, prenatal visit schedule, screenings, red flags
/stage-3-postpartum/                # Phase 3: 4th trimester (0–12 wks) maternal physical & mental health
/stage-4-baby-0-to-3/               # Phase 4: AAP well-child schedule, vaccines, milestones, fever guide
```

---

## 3. Data Model (Decoupled Evidence & Content)

To prevent hallucination and enable automated auditing, **Evidence** and **Articles** are stored separately:

1. **Allowlist (`data/allowlist.json`):** Approved official US domains and authority metadata.
2. **Evidence Packs (`evidence/stage-1/*.json`):** Created by **Antigravity**. Contains structured verified facts (`claims[]`), exact verbatim quotes or summaries, official URLs, publication/update dates, and `verified_by`.
3. **MDX Articles (`content/stage-1/*.mdx`):** Written by **Claude** strictly from an Evidence Pack. Frontmatter includes `evidence_pack_id`, `sources[]`, `last_verified`, `next_review_due`, `disclaimer_version`, and `seo_schema`.
4. **Checklists (`content/tools/*.json`):** Structured task lists with timeline buckets (`12m`, `6m`, `3m`, `1m`), source IDs, and printable labels.
5. **Audit Reports (`validators/reports/`):** Machine-generated JSON pass/fail logs proving every article passed all gates before deployment.

---

## 4. SEO & Schema.org Strategy (YMYL)

Every guide page automatically outputs validated JSON-LD:
- `MedicalWebPage` (with `medicalAudience: Patient`, `lastReviewed`, `citation[]` pointing to official CDC/ACOG/NIH URLs, `publisher: MaternalGuide.org`)
- `BreadcrumbList` (reflecting the life-stage hierarchy)
- `FAQPage` (for the "Questions to Ask Your Provider" / common Q&A section when applicable)
- Canonical URLs (`https://maternalguide.org/...`), clean sitemap.xml, and `robots.txt`.
