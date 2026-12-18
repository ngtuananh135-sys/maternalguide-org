"""Generate and validate Google Ads Editor CSV import files for MaternalGuide.org ($10/day US Search)."""

from __future__ import annotations

import csv
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent
CAMPAIGN = "MG_US_Search_CoreGuides_10USD"
TRACKING_TEMPLATE = (
    "{lpurl}?utm_source=google&utm_medium=cpc"
    "&utm_campaign=mg_us_search_coreguides"
    "&utm_content={adgroupid}&utm_term={keyword}"
)

AD_GROUPS = [
    {
        "name": "AG1_Stage2_Prenatal_Schedule",
        "status": "Enabled",
        "max_cpc": "0.75",
        "url": "https://maternalguide.org/stage-2-pregnancy/prenatal-visit-schedule/",
        "path1": "pregnancy",
        "path2": "visit-schedule",
        "keywords": [
            ("prenatal visit schedule", "Exact"),
            ("prenatal appointment schedule", "Exact"),
            ("prenatal appointment schedule by week", "Phrase"),
            ("how often are prenatal visits", "Phrase"),
            ("obgyn appointment schedule pregnancy", "Phrase"),
            ("what happens at each prenatal visit", "Phrase"),
            ("pregnancy checkup schedule week by week", "Phrase"),
            ("first prenatal visit what to expect", "Phrase"),
        ],
        "headlines": [
            "Prenatal Visit Schedule (US)",
            "Week-by-Week Prenatal Visits",
            "What Happens at Each Checkup",
            "ACOG & CDC Verified Guide",
            "1st to 3rd Trimester Labs",
            "Questions to Ask Your OB-GYN",
            "100% Ad-Free Parent Resource",
            "Clear US Pregnancy Timeline",
            "Free Printable Visit Guide",
            "Know Every Screening by Week",
            "Independent Non-Profit Guide",
            "MaternalGuide.org (US)",
        ],
        "descriptions": [
            "See how often prenatal visits happen and which US screenings occur each trimester.",
            "Plain-language pregnancy visit guide built strictly from ACOG, CDC, and USPSTF rules.",
            "Prepare for every OB-GYN or midwife checkup with printable checklists and source links.",
            "100% ad-free, non-profit US maternal health reference. No sign-up or paywall required.",
        ],
    },
    {
        "name": "AG2_Stage3_Breast_Milk_Storage",
        "status": "Enabled",
        "max_cpc": "0.60",
        "url": "https://maternalguide.org/stage-3-postpartum/pumping-and-breast-milk-storage-cdc-rules/",
        "path1": "postpartum",
        "path2": "milk-storage",
        "keywords": [
            ("cdc breast milk storage guidelines", "Exact"),
            ("breast milk storage guidelines", "Exact"),
            ("how long is breast milk good for", "Phrase"),
            ("breast milk storage chart cdc", "Phrase"),
            ("4 4 6 rule breast milk", "Phrase"),
            ("how long can pumped milk sit out", "Phrase"),
            ("thawing frozen breast milk cdc", "Phrase"),
            ("storing pumped breast milk safely", "Phrase"),
        ],
        "headlines": [
            "CDC Breast Milk Storage Rules",
            "4 Hours, 4 Days, 6 Months",
            "Safe Pumped Milk Chart (US)",
            "Room Temp, Fridge & Freezer",
            "Safe Thawing & Warming Rules",
            "CDC Verified Parent Guide",
            "100% Ad-Free & Printable",
            "Pumping & Storage Made Clear",
            "Quick Fridge & Freezer Guide",
            "No Ads. Official US Sources.",
            "Save or Print for Your Fridge",
            "MaternalGuide.org (US)",
        ],
        "descriptions": [
            "Quick CDC 4-4-6 chart for room temp, fridge, and freezer breast milk storage times.",
            "Safe thawing, warming, and leftover bottle rules verified directly from CDC guidance.",
            "Clear, ad-free postpartum reference you can print for home or daycare. No sign-up needed.",
            "Every time limit and safety step links straight to official US CDC source pages.",
        ],
    },
    {
        "name": "AG3_Stage4_Starting_Solids",
        "status": "Enabled",
        "max_cpc": "0.65",
        "url": "https://maternalguide.org/stage-4-baby-0-to-3/feeding-solids-and-allergens/",
        "path1": "baby-0-to-3",
        "path2": "solids-guide",
        "keywords": [
            ("starting solids baby", "Exact"),
            ("when to start solid foods baby", "Phrase"),
            ("signs baby is ready for solids", "Phrase"),
            ("introducing allergens to baby", "Phrase"),
            ("first solid foods for 6 month old", "Phrase"),
            ("foods to avoid under 1 year", "Phrase"),
            ("aap starting solids guidelines", "Phrase"),
            ("introducing peanut to baby guidelines", "Phrase"),
        ],
        "headlines": [
            "Starting Solids Guide (AAP)",
            "Signs Baby Is Ready for Food",
            "Safe Allergen Introduction",
            "Foods to Avoid Under Age 1",
            "Iron-Rich First Baby Foods",
            "AAP & CDC Verified Guide",
            "Peanut & Egg Timing Explained",
            "Choking Safety & Prep Tips",
            "100% Ad-Free US Parent Guide",
            "Free Printable Feeding Guide",
            "Independent Non-Profit Site",
            "MaternalGuide.org (US)",
        ],
        "descriptions": [
            "Learn readiness signs around 6 months, iron-rich first foods, and safe allergen timing.",
            "Clear US feeding guide built from AAP and CDC rules, including foods to avoid under age 1.",
            "Practical, ad-free guide with choking-safe textures and questions for your doctor.",
            "Every recommendation links directly to official US pediatric sources. Free, no sign-up.",
        ],
    },
    {
        "name": "AG4_Stage1_Preconception_Checkup",
        "status": "Paused",
        "max_cpc": "0.75",
        "url": "https://maternalguide.org/stage-1-before-pregnancy/preconception-checkup/",
        "path1": "preconception",
        "path2": "checkup-guide",
        "keywords": [
            ("preconception checkup checklist", "Exact"),
            ("preconception appointment what to expect", "Phrase"),
            ("pre pregnancy checkup blood tests", "Phrase"),
            ("what to ask at preconception visit", "Phrase"),
            ("planning pregnancy doctor visit", "Phrase"),
            ("preconception screening labs", "Phrase"),
        ],
        "headlines": [
            "Preconception Checkup Guide",
            "Labs & Screenings to Review",
            "Before You Try to Conceive",
            "CDC & ACOG Verified Checklist",
            "Questions for Your Doctor",
            "Review Vaccines & Medicines",
            "100% Ad-Free US Resource",
            "Free Printable Visit List",
            "Clear Pre-Pregnancy Steps",
            "Independent Non-Profit Guide",
            "MaternalGuide.org (US)",
        ],
        "descriptions": [
            "See routine labs, vaccine checks, and health screenings to discuss before pregnancy.",
            "Plain-language preconception checklist built strictly from CDC, ACOG, and USPSTF guidance.",
            "Walk into your visit prepared with printable questions and official US source links.",
            "Independent, ad-free maternal health reference for US families. No account required.",
        ],
    },
    {
        "name": "AG5_Stage4_Child_Vaccines_0_3",
        "status": "Paused",
        "max_cpc": "0.65",
        "url": "https://maternalguide.org/stage-4-baby-0-to-3/child-vaccine-schedule-0-to-3/",
        "path1": "baby-0-to-3",
        "path2": "vaccines-0-3",
        "keywords": [
            ("cdc child vaccine schedule", "Exact"),
            ("baby vaccine schedule by age", "Phrase"),
            ("infant immunization schedule cdc", "Phrase"),
            ("2 month 4 month 6 month vaccines", "Phrase"),
            ("12 month vaccines checklist", "Phrase"),
            ("birth to age 3 vaccine schedule", "Phrase"),
        ],
        "headlines": [
            "CDC Child Vaccine Schedule",
            "Birth to Age 3 Shots by Age",
            "Clear Baby Immunization Chart",
            "2m, 4m, 6m & 12m Visit Guide",
            "CDC & AAP Verified Reference",
            "What to Expect After Shots",
            "Questions for Your Doctor",
            "100% Ad-Free Parent Resource",
            "Free Printable Vaccine Guide",
            "Official US Source Links",
            "MaternalGuide.org (US)",
        ],
        "descriptions": [
            "Easy-to-read birth-to-age-3 immunization timeline verified directly from CDC schedules.",
            "See which vaccines happen at each well-child visit and when to call your pediatrician.",
            "Calm, ad-free, non-profit US parenting reference with direct links to official CDC pages.",
            "Print your visit checklist before well-child appointments. Free with no sign-up required.",
        ],
    },
]

NEGATIVE_KEYWORDS = [
    # Commercial / shopping intent
    "buy", "price", "cost", "amazon", "walmart", "target", "shop", "store",
    "coupon", "discount", "sale", "brand", "brands", "reviews", "best pump",
    "stroller", "crib for sale", "formula coupon", "insurance quote",
    # Local clinic / medical services / legal
    "near me", "clinic", "hospital billing", "doctor near me", "obgyn near me",
    "lawyer", "lawsuit", "malpractice",
    # Career / school / academic
    "jobs", "salary", "career", "degree", "school", "course", "certification",
    "rn", "nurse salary", "medical school", "quizlet",
    # Non-US regions
    "uk", "nhs", "canada", "australia", "india", "philippines", "singapore",
    # Forums / video / unrelated
    "reddit", "youtube", "tiktok", "pinterest", "dog", "cat", "puppy", "veterinary",
    # Sensitive / policy-risk terms
    "buy online", "prescription online", "rx", "abortion",
]

SITELINKS = [
    {
        "text": "Free Planning Tools",
        "desc1": "Checklists & trackers (no login).",
        "desc2": "Data stays private on your device.",
        "url": "https://maternalguide.org/stage-2-pregnancy/tools/prenatal-timeline/",
    },
    {
        "text": "Safe Sleep & Newborn",
        "desc1": "AAP firm, bare crib basics.",
        "desc2": "Verified US newborn safety guide.",
        "url": "https://maternalguide.org/stage-4-baby-0-to-3/safe-sleep-and-newborn-care/",
    },
    {
        "text": "Official US Sources",
        "desc1": "CDC, ACOG, AAP, USPSTF & FDA.",
        "desc2": "Every claim linked & date-verified.",
        "url": "https://maternalguide.org/sources/",
    },
    {
        "text": "About MaternalGuide",
        "desc1": "Independent, ad-free US reference.",
        "desc2": "Read our verification standards.",
        "url": "https://maternalguide.org/about/",
    },
]

CALLOUTS = [
    "100% Ad-Free Resource",
    "CDC, ACOG & AAP Verified",
    "No Sign-Up Required",
    "Printable Parent Guides",
]


def validate_limits() -> None:
    errors: list[str] = []
    for ag in AD_GROUPS:
        if len(ag["path1"]) > 15:
            errors.append(f"{ag['name']} path1 > 15: {ag['path1']}")
        if len(ag["path2"]) > 15:
            errors.append(f"{ag['name']} path2 > 15: {ag['path2']}")
        if not (3 <= len(ag["headlines"]) <= 15):
            errors.append(f"{ag['name']} headlines count {len(ag['headlines'])}")
        for h in ag["headlines"]:
            if len(h) > 30:
                errors.append(f"{ag['name']} headline > 30 ({len(h)}): {h}")
        if not (2 <= len(ag["descriptions"]) <= 4):
            errors.append(f"{ag['name']} descriptions count {len(ag['descriptions'])}")
        for d in ag["descriptions"]:
            if len(d) > 90:
                errors.append(f"{ag['name']} description > 90 ({len(d)}): {d}")
    for sl in SITELINKS:
        if len(sl["text"]) > 25:
            errors.append(f"Sitelink text > 25 ({len(sl['text'])}): {sl['text']}")
        if len(sl["desc1"]) > 35:
            errors.append(f"Sitelink desc1 > 35 ({len(sl['desc1'])}): {sl['desc1']}")
        if len(sl["desc2"]) > 35:
            errors.append(f"Sitelink desc2 > 35 ({len(sl['desc2'])}): {sl['desc2']}")
    for c in CALLOUTS:
        if len(c) > 25:
            errors.append(f"Callout > 25 ({len(c)}): {c}")

    if errors:
        raise ValueError("Google Ads character limit violations:\n" + "\n".join(errors))


def build_csv() -> None:
    validate_limits()

    headers = [
        "Campaign",
        "Campaign Status",
        "Campaign Type",
        "Networks",
        "Budget",
        "Budget type",
        "Bid Strategy Type",
        "Maximum CPC bid limit",
        "Location",
        "Location targeting method",
        "Languages",
        "Tracking template",
        "Ad Group",
        "Ad Group Status",
        "Max CPC",
        "Keyword",
        "Criterion Type",
        "Ad type",
        "Final URL",
        "Path 1",
        "Path 2",
        *[f"Headline {i}" for i in range(1, 16)],
        *[f"Description {i}" for i in range(1, 5)],
        "Link Text",
        "Description Line 1",
        "Description Line 2",
        "Callout text",
    ]

    rows: list[dict[str, str]] = []

    # 1. Campaign row
    rows.append(
        {
            "Campaign": CAMPAIGN,
            "Campaign Status": "Paused",  # Imported Paused so owner verifies billing & settings before enabling
            "Campaign Type": "Search",
            "Networks": "Google search",
            "Budget": "10.00",
            "Budget type": "Daily",
            "Bid Strategy Type": "Maximize clicks",
            "Maximum CPC bid limit": "0.75",
            "Location": "United States",
            "Location targeting method": "Location of presence",
            "Languages": "en",
            "Tracking template": TRACKING_TEMPLATE,
        }
    )

    # 2. Ad Groups, Keywords, and RSAs
    for ag in AD_GROUPS:
        rows.append(
            {
                "Campaign": CAMPAIGN,
                "Ad Group": ag["name"],
                "Ad Group Status": ag["status"],
                "Max CPC": ag["max_cpc"],
            }
        )
        for kw, match_type in ag["keywords"]:
            rows.append(
                {
                    "Campaign": CAMPAIGN,
                    "Ad Group": ag["name"],
                    "Keyword": kw,
                    "Criterion Type": match_type,
                }
            )
        ad_row: dict[str, str] = {
            "Campaign": CAMPAIGN,
            "Ad Group": ag["name"],
            "Ad type": "Responsive search ad",
            "Final URL": ag["url"],
            "Path 1": ag["path1"],
            "Path 2": ag["path2"],
        }
        for idx, h in enumerate(ag["headlines"], start=1):
            ad_row[f"Headline {idx}"] = h
        for idx, d in enumerate(ag["descriptions"], start=1):
            ad_row[f"Description {idx}"] = d
        rows.append(ad_row)

    # 3. Campaign-level Negative Keywords
    for neg in NEGATIVE_KEYWORDS:
        rows.append(
            {
                "Campaign": CAMPAIGN,
                "Keyword": neg,
                "Criterion Type": "Campaign Negative Phrase",
            }
        )

    # 4. Sitelink Assets
    for sl in SITELINKS:
        rows.append(
            {
                "Campaign": CAMPAIGN,
                "Link Text": sl["text"],
                "Description Line 1": sl["desc1"],
                "Description Line 2": sl["desc2"],
                "Final URL": sl["url"],
            }
        )

    # 5. Callout Assets
    for callout in CALLOUTS:
        rows.append(
            {
                "Campaign": CAMPAIGN,
                "Callout text": callout,
            }
        )

    out_path = OUT_DIR / "google-ads-editor-import.csv"
    with out_path.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=headers, extrasaction="ignore")
        writer.writeheader()
        for r in rows:
            writer.writerow(r)

    print(f"OK: Generated {out_path} ({len(rows)} rows, 0 character-limit errors)")


if __name__ == "__main__":
    build_csv()
