# MaternalGuide.org — YMYL Editorial Charter & Verification Policy

**Scope:** United States (US clinical guidelines, US vaccines, US health insurance & workplace benefits).  
**Status:** Mandatory rules for all agents (**Antigravity**, **Claude**, **Codex**).

---

## 1. Transparency & Medical Disclaimer (Mandatory on Every Page)

MaternalGuide.org does **not** employ an internal board of physicians and must **never** fabricate physician authors, fake medical credentials, or implied doctor review.

Every health/guidance page MUST display the following notice visibly near the top or bottom (and in the site footer):

> **Educational Reference Only — Not Medical Advice**  
> MaternalGuide.org is an independent, non-profit educational resource synthesized strictly from publicly available official US clinical and government guidelines (such as CDC, ACOG, AAP, USPSTF, NIH, FDA, and HealthCare.gov). It is not reviewed by a private physician board and does not replace individualized care from a licensed healthcare provider. If you are experiencing a medical emergency, call **911** (or go to the nearest emergency room). For urgent mental health support in the US, call or text **988**, or call the National Maternal Mental Health Hotline at **1-833-TLC-MAMA (1-833-852-6262)**.

---

## 2. Official US Source Allowlist

Content may **ONLY** cite domains listed in `data/allowlist.json`. Secondary blogs, news outlets, commercial parenting sites, and unverified forums are strictly prohibited.

### Tier 1 — Primary Clinical & Public Health Authorities
- **CDC** (`cdc.gov`) — Immunization schedules, preconception health, infectious diseases, developmental milestones.
- **ACOG** (`acog.org`) — OB-GYN clinical guidance, prenatal testing, carrier screening, maternal care.
- **AAP / HealthyChildren.org** (`aap.org`, `healthychildren.org`) — Pediatric care, infant/toddler health, safe sleep, well-child visits.
- **USPSTF** (`uspreventiveservicestaskforce.org`) — Preventive screening recommendations & folic acid grades.
- **NIH / MedlinePlus / NICHD / LactMed** (`nih.gov`, `medlineplus.gov`, `nichd.nih.gov`, `ncbi.nlm.nih.gov`) — Evidence summaries, medications during pregnancy/lactation.
- **FDA** (`fda.gov`) — Medication safety, food safety (fish/mercury, listeria), vaccine approvals.
- **HRSA / Office on Women's Health** (`womenshealth.gov`, `hrsa.gov`) — Women's preventive services, maternal mental health hotline.

### Tier 2 — US Insurance, Legal & Financial Authorities
- **HealthCare.gov** (`healthcare.gov`) — ACA Marketplace, Open Enrollment, Special Enrollment Periods, maternity coverage rules.
- **CMS / Medicaid.gov** (`cms.gov`, `medicaid.gov`) — Medicaid/CHIP pregnancy & 12-month postpartum coverage.
- **US Department of Labor** (`dol.gov`) — FMLA job-protected leave, PUMP Act workplace lactation rights.
- **IRS** (`irs.gov`) — HSA/FSA eligible medical expenses for pregnancy & childbirth.

---

## 3. Inline Citation & Claim-Verification Rules

1. **No Unsupported Claims:** Every numeric value (dosage, week/month timeline, fever threshold, enrollment window, waiting period) and every clinical recommendation MUST have an inline citation `[S1]`, `[S2]` mapped to `sources` in the article frontmatter and to an approved `Evidence Pack`.
2. **Zero Hallucination Policy:** The writer (**Claude**) may NOT add medical facts, dosages, or insurance rules from memory if they are not present in the verified `Evidence Pack`. If something important is missing, return the draft to **Antigravity** to research and verify from the Allowlist first.
3. **Guideline Conflict Handling:** When two Tier 1 agencies differ (e.g., CDC vs. ACOG nuance), explicitly state both organizations and their dates rather than blending them silently.
4. **Red Flags Box:** Every clinical page must include a clearly styled **"When to Contact a Doctor / Seek Urgent Care"** box grounded in official sources.

---

## 4. Plain Language & Accessibility Standard

- **Reading Level:** Target **Flesch-Kincaid Grade 7–9** (aligned with NIH Plain Language guidelines) so stressed parents can scan and act quickly.
- **Page Structure (Standard Template):**
  1. Quick Summary ("At a Glance" — 3 to 5 bullet takeaways)
  2. Step-by-Step Practical Guidance (clear headings, tables, timelines)
  3. Red Flags / When to Seek Medical Care
  4. Questions to Ask Your Provider (OB-GYN / Primary Care / Insurer)
  5. Official Sources & Verification Audit Log (`last_verified`, `next_review_due`, list of exact official URLs)
- **Accessibility:** WCAG 2.1 AA contrast, semantic HTML, keyboard navigation, and comfortable **Dark Mode** for late-night mobile reading.

---

## 5. Freshness & Re-Verification Schedule

Medical and insurance guidelines change regularly (annual vaccine updates, ACA enrollment dates). Every article MUST carry:
- `last_verified`: `YYYY-MM-DD`
- `review_interval_months`: `6` (vaccines, ACA/insurance) or `12` (stable preconception/anatomy topics)
- `next_review_due`: `YYYY-MM-DD`

Codex's automated validator flags overdue articles and checks all cited URLs for HTTP 200 availability.
