import type { Locale } from './i18n';

// Short search and social titles. The article H1, breadcrumbs and schema keep the full headline.
const titles: Record<string, Partial<Record<Locale, string>>> = {
  'anemia-and-iron-deficiency-in-pregnancy': {
    en: "Iron Deficiency in Pregnancy, From Screening to Supplements",
  },
  'blood-clots-dvt-and-pe-in-pregnancy-and-postpartum': {
    en: "Blood Clots During Pregnancy and the First 12 Weeks After Birth",
  },
  'breastfeeding-and-lactation-rights': {
    en: "Breastfeeding Basics, LactMed and Mastitis Warning Signs",
    es: "Lactancia, seguridad de medicamentos y señales de mastitis",
  },
  'c-section-and-vaginal-recovery': {
    en: "C-Section and Vaginal Birth Recovery, Healing and Incision Care",
  },
  'cholestasis-of-pregnancy-icp': {
    en: "Cholestasis of Pregnancy, Severe Itching and Testing",
  },
  'croup-bronchiolitis-and-barking-cough': {
    en: "Croup and Bronchiolitis Symptoms and When to Seek Help",
  },
  'daycare-illnesses-and-health-readiness': {
    en: "Daycare Illnesses, Vaccines and First-Year Health Rules",
  },
  'dental-and-gum-health-before-pregnancy': {
    en: "Dental Health Before Pregnancy, From Cleanings to X-Rays",
  },
  'dental-screen-time-and-sleep-transitions': {
    en: "Baby Teeth, Screen Time, Lead Testing and Toddler Sleep",
  },
  'diastasis-recti-and-pelvic-floor-recovery': {
    en: "Pelvic Floor Recovery and Diastasis Recti After Birth",
    es: "Piso pélvico, pérdidas de orina y diástasis posparto",
  },
  'ear-infections-in-babies-and-toddlers': {
    en: "Ear Infection Symptoms and Treatment in Babies and Toddlers",
    es: "Otitis en bebés y niños pequeños, dolor de oído y tratamiento",
  },
  'endometriosis-and-fertility': {
    en: "Planning a Pregnancy With Endometriosis",
  },
  'febrile-seizures-in-babies-and-toddlers': {
    en: "Febrile Seizures in Children and When to Call 911",
    es: "Convulsiones febriles en niños y cuándo llamar al 911",
  },
  'fertility-and-when-to-seek-help': {
    en: "When to Seek a Fertility Evaluation in the US",
    es: "Cuándo pedir una evaluación de fertilidad en EE. UU.",
  },
  'fever-illness-and-milestones-0-to-3': {
    es: "Fiebre e hitos del desarrollo en bebés y niños",
  },
  'first-trimester-weeks-1-to-13': {
    en: "First Trimester Symptoms, Lab Tests and Genetic Screening",
  },
  'flowers-foods-bread-recall-december-2026': {
    en: "Flowers Foods Bread Recall in December 2026 by Brand and State",
  },
  'folic-acid-and-neural-tube-defects': {
    en: "Folic Acid Before Pregnancy and High-Risk Dose Guidance",
  },
  'food-allergies-and-anaphylaxis-in-babies': {
    es: "Alergias alimentarias en bebés y cómo reconocer la anafilaxia",
  },
  'formula-feeding-and-safe-preparation': {
    en: "How to Prepare, Store and Warm Infant Formula Safely",
    es: "Cómo preparar, guardar y calentar la fórmula infantil",
  },
  'genetic-carrier-screening': {
    en: "Genetic Carrier Screening Before Pregnancy",
  },
  'gestational-diabetes-and-preeclampsia': {
    en: "Gestational Diabetes and Preeclampsia Screening in the US",
  },
  'gestational-diabetes-postpartum-glucose-test': {
    en: "Postpartum Glucose Testing After Gestational Diabetes",
    es: "Prueba de glucosa posparto tras la diabetes gestacional",
  },
  'head-bumps-falls-and-concussions-0-to-3': {
    es: "Golpes en la cabeza y caídas en niños, ¿cuándo ir a urgencias?",
  },
  'heartburn-constipation-and-hemorrhoids-pregnancy': {
    en: "Heartburn, Constipation and Hemorrhoids in Pregnancy",
  },
  'high-risk-pregnancy-mfm-preconception': {
    en: "When to See an MFM Specialist Before Pregnancy",
  },
  'iron-anemia-and-lead-screening-9-to-24-months': {
    es: "Detección de anemia y plomo en niños de 9 a 24 meses",
  },
  'ivf-iui-and-fertility-treatments-overview': {
    en: "US Fertility Treatments Including Medication, IUI and IVF",
  },
  'kick-counts-and-fetal-movement': {
    en: "How to Track Fetal Movement and Count Kicks in Late Pregnancy",
  },
  'licb-button-cell-battery-recall-december-2026': {
    en: "LiCB Battery Recall for CR1225 and CR1632 Button and Coin Cells",
  },
  'lifestyle-and-workplace-hazards': {
    en: "Alcohol, Tobacco, Cannabis and Work Risks Before Pregnancy",
  },
  'mastitis-engorgement-and-clogged-ducts': {
    en: "Breast Engorgement, Clogged Ducts and Signs of Mastitis",
    es: "Congestión mamaria, conductos tapados y señales de mastitis",
  },
  'medicaid-and-chip-eligibility-before-pregnancy': {
    en: "How to Apply for Medicaid and CHIP Pregnancy Coverage",
  },
  'medications-while-breastfeeding': {
    en: "How to Check Medicines While Breastfeeding With NIH LactMed",
    es: "Cómo consultar en LactMed los medicamentos durante la lactancia",
  },
  'morning-sickness-and-hyperemesis-gravidarum': {
    en: "Morning Sickness and Hyperemesis Gravidarum Warning Signs",
  },
  'multiple-pregnancy-twins-and-triplets': {
    en: "Prenatal Care and Delivery Planning for Twins and Multiples",
  },
  'newborn-jaundice-weight-loss-and-diaper-counts': {
    en: "Newborn Jaundice, Weight Loss and Diapers in the First 2 Weeks",
  },
  'newborn-paperwork-insurance-30-days': {
    en: "How to Add Your Newborn to Your Health Insurance",
    es: "Cómo agregar a su recién nacido al seguro médico",
  },
  'newborn-screening-blood-spot-and-hearing-test': {
    es: "Pruebas de sangre, audición y corazón del recién nacido",
  },
  'nutrition-and-medications': {
    en: "Folic Acid, Food and Medicines Before Pregnancy",
  },
  'partner-support-sleep-shifts-and-visitor-safety': {
    en: "Partner Support, Sleep Shifts and Newborn Health",
    es: "Apoyo de la pareja, turnos de sueño y visitas al recién nacido",
  },
  'perineal-tears-episiotomy-and-healing': {
    es: "Recuperación tras desgarros vaginales o episiotomía",
  },
  'picky-eating-and-toddler-nutrition-1-to-3': {
    es: "Porciones y alimentación selectiva en niños de 1 a 3 años",
  },
  'pink-eye-thrush-and-common-skin-infections-0-to-3': {
    es: "Conjuntivitis, algodoncillo e impétigo de 0 a 3 años",
  },
  'poison-control-button-batteries-and-choking-first-aid': {
    es: "Poison Control, pilas de botón y atragantamiento en niños",
  },
  'postpartum-mental-health': {
    en: "Baby Blues, Postpartum Depression and Anxiety",
    es: "Tristeza, depresión y ansiedad posparto y cómo buscar apoyo",
  },
  'postpartum-preeclampsia-and-blood-pressure': {
    es: "Preeclampsia y presión arterial alta después del parto",
  },
  'postpartum-warning-signs': {
    es: "Señales de alerta posparto y cuándo llamar al 911",
  },
  'potty-training-readiness-signs-18-to-36-months': {
    en: "Potty Training Readiness and First Steps at 18–36 Months",
    es: "Cómo saber si su hijo está listo para dejar el pañal",
  },
  'preconception-checkup': {
    en: "What to Review at Your Preconception Checkup",
    es: "Qué revisar en el chequeo antes del embarazo",
  },
  'pregnancy-red-flags-and-workplace-rights': {
    en: "Pregnancy Warning Signs and Newborn Health Plan Enrollment",
  },
  'premature-baby-adjusted-age-and-nicu-follow-up': {
    es: "Edad corregida y seguimiento del bebé prematuro tras la NICU",
  },
  'preterm-labor-and-cervical-insufficiency': {
    en: "Signs of Preterm Labor and Cervical Insufficiency",
  },
  'pumping-and-breast-milk-storage-cdc-rules': {
    en: "Pumping and Storing Breast Milk Under CDC Guidelines",
    es: "Cómo guardar la leche materna según los CDC",
  },
  'reading-play-and-brain-development-0-to-3': {
    es: "Lectura, juego y desarrollo cerebral de 0 a 3 años",
  },
  'recovery-after-miscarriage-or-pregnancy-loss': {
    en: "Physical and Emotional Recovery After Pregnancy Loss",
    es: "Recuperación tras un aborto espontáneo o pérdida del embarazo",
  },
  'returning-to-work-pump-act-and-pumping-plan': {
    es: "Lactancia al volver al trabajo y derechos bajo la ley PUMP",
  },
  'rsv-antibody-nirsevimab-and-flu-shots-0-to-3': {
    en: "RSV Protection With Nirsevimab and First Flu Shots",
    es: "Nirsevimab contra el VRS y primeras vacunas contra la gripe",
  },
  'safe-sleep-and-newborn-care': {
    es: "Sueño seguro, asiento de auto y cuidados del recién nacido",
  },
  'second-trimester-weeks-14-to-27': {
    en: "Second Trimester Anatomy Scan, Glucose Test and Milestones",
  },
  'seizure-disorders-and-epilepsy-before-pregnancy': {
    es: "Epilepsia y ácido fólico antes del embarazo",
  },
  'short-term-disability-and-paid-family-leave-us': {
    en: "Short-Term Disability, Paid Family Leave and FMLA Planning",
    es: "Incapacidad, licencia familiar pagada y FMLA antes del embarazo",
  },
  'sleep-regressions-night-wakings-and-night-terrors': {
    es: "Regresiones del sueño y terrores nocturnos de 0 a 3 años",
  },
  'sti-testing-and-treatment-before-pregnancy': {
    es: "Pruebas y tratamiento de ITS antes del embarazo",
  },
  'stomach-flu-vomiting-diarrhea-and-dehydration': {
    en: "Stomach Flu in Babies and Toddlers and Signs of Dehydration",
  },
  'third-trimester-weeks-28-to-40': {
    en: "Third Trimester Vaccines, GBS Testing and Signs of Labor",
    es: "Tercer trimestre del embarazo, vacunas y señales de parto",
  },
  'thyroid-health-before-pregnancy': {
    en: "Hypothyroidism and Hyperthyroidism Before Pregnancy",
    es: "Hipotiroidismo e hipertiroidismo antes del embarazo",
  },
  'toddler-development-12-to-24-months': {
    es: "Primeros pasos y palabras del niño de 12 a 24 meses",
  },
  'toddler-development-24-to-36-months': {
    es: "Desarrollo de 24 a 36 meses, juego y preparación preescolar",
  },
  'toddler-tantrums-biting-and-positive-discipline': {
    en: "Toddler Tantrums, Biting and Positive Discipline",
  },
  'travel-zika-and-infections-before-pregnancy': {
    en: "Travel, Zika, Toxoplasmosis and CMV Before Pregnancy",
    es: "Viajes, zika, toxoplasmosis y CMV antes del embarazo",
  },
  'ultrasounds-in-pregnancy-what-to-expect': {
    en: "Pregnancy Ultrasounds From Dating to the Anatomy Scan",
  },
  'us-baby-gear-and-formula-recall-safety-guide': {
    en: "Baby Gear and Infant Formula Recall Checklist for US Parents",
  },
  'us-maternity-insurance': {
    en: "US Health Insurance and Enrollment Before Pregnancy",
    es: "Seguro médico antes del embarazo y plazos en EE. UU.",
  },
  'utis-in-babies-and-toddlers': {
    es: "Cómo reconocer una infección urinaria en bebés y niños",
  },
  'utis-yeast-and-bv-infections-in-pregnancy': {
    en: "UTIs, Yeast Infections and Bacterial Vaginosis in Pregnancy",
  },
  'vision-and-hearing-checks-0-to-3': {
    en: "Baby Vision Milestones and Toddler Hearing Screening",
  },
};

export function articleTitle(slug: string, locale: Locale, headline: string): string {
  return titles[slug]?.[locale] ?? headline;
}
