// Shared editorial groups for the stage filters. Keep links crawlable without JavaScript.
type Topic = { en: string; es: string; slugs: string[] };
const topics: Topic[] = [
  // Stage 1
  {
    en: 'Checkups and screening', es: 'Consultas y pruebas',
    slugs: [
      'choosing-an-obgyn-or-midwife-us',
      'dental-and-gum-health-before-pregnancy',
      'genetic-carrier-screening',
      'preconception-checkup',
      'sti-testing-and-treatment-before-pregnancy',
      'vaccines-before-pregnancy',
    ],
  },
  {
    en: 'Fertility', es: 'Fertilidad',
    slugs: [
      'age-35-and-older-pregnancy-planning',
      'endometriosis-and-fertility',
      'fertility-and-when-to-seek-help',
      'fibroids-and-pregnancy-planning',
      'ivf-iui-and-fertility-treatments-overview',
      'male-fertility-and-partner-health',
      'ovulation-tracking-and-fertile-window',
      'pcos-and-getting-pregnant',
      'stopping-birth-control-to-conceive',
    ],
  },
  {
    en: 'Health conditions and medicines', es: 'Enfermedades y medicamentos',
    slugs: [
      'autoimmune-conditions-before-pregnancy',
      'chronic-conditions-before-pregnancy',
      'high-risk-pregnancy-mfm-preconception',
      'mental-health-and-antidepressants-before-pregnancy',
      'seizure-disorders-and-epilepsy-before-pregnancy',
      'thyroid-health-before-pregnancy',
    ],
  },
  {
    en: 'Nutrition and daily life', es: 'Alimentación y vida diaria',
    slugs: [
      'folic-acid-and-neural-tube-defects',
      'healthy-weight-and-bmi-before-pregnancy',
      'lifestyle-and-workplace-hazards',
      'nutrition-and-medications',
      'travel-zika-and-infections-before-pregnancy',
    ],
  },
  {
    en: 'Insurance, costs and leave', es: 'Seguro, gastos y licencias',
    slugs: [
      'financial-and-leave-planning',
      'medicaid-and-chip-eligibility-before-pregnancy',
      'short-term-disability-and-paid-family-leave-us',
      'us-maternity-insurance',
    ],
  },
  // Stage 2
  {
    en: 'Visits and trimesters', es: 'Consultas y trimestres',
    slugs: [
      'first-trimester-weeks-1-to-13',
      'multiple-pregnancy-twins-and-triplets',
      'prenatal-visit-schedule',
      'second-trimester-weeks-14-to-27',
      'third-trimester-weeks-28-to-40',
    ],
  },
  {
    en: 'Tests, scans and vaccines', es: 'Pruebas, ecografías y vacunas',
    slugs: [
      'prenatal-genetic-testing',
      'rh-factor-and-rhogam-in-pregnancy',
      'tdap-flu-rsv-covid-vaccines-in-pregnancy',
      'ultrasounds-in-pregnancy-what-to-expect',
    ],
  },
  {
    en: 'Nutrition and daily life', es: 'Alimentación y vida diaria',
    slugs: [
      'exercise-and-physical-activity-in-pregnancy',
      'food-fish-and-medication-safety',
      'pregnancy-weight-gain-guidelines',
      'sleep-positions-and-insomnia-in-pregnancy',
      'travel-flying-and-seatbelt-safety-pregnancy',
    ],
  },
  {
    en: 'Common symptoms', es: 'Síntomas frecuentes',
    slugs: [
      'anemia-and-iron-deficiency-in-pregnancy',
      'heartburn-constipation-and-hemorrhoids-pregnancy',
      'morning-sickness-and-hyperemesis-gravidarum',
      'utis-yeast-and-bv-infections-in-pregnancy',
    ],
  },
  {
    en: 'Warning signs and complications', es: 'Señales de alerta y complicaciones',
    slugs: [
      'blood-clots-dvt-and-pe-in-pregnancy-and-postpartum',
      'cholestasis-of-pregnancy-icp',
      'gestational-diabetes-and-preeclampsia',
      'kick-counts-and-fetal-movement',
      'placenta-previa-and-placental-abruption',
      'pregnancy-loss-and-ectopic-pregnancy',
      'pregnancy-red-flags-and-workplace-rights',
      'preterm-labor-and-cervical-insufficiency',
    ],
  },
  {
    en: 'Labor and birth', es: 'Trabajo de parto y parto',
    slugs: [
      'breech-baby-and-ecv-options',
      'labor-delivery-and-birth-options',
      'labor-induction-reasons-and-methods',
      'vbac-and-tolac-after-c-section',
    ],
  },
  {
    en: 'Workplace rights', es: 'Derechos laborales',
    slugs: [
      'workplace-accommodations-pwfa-and-fmla',
    ],
  },
  // Stage 3
  {
    en: 'Checkups and recovery', es: 'Consultas y recuperación',
    slugs: [
      'c-section-and-vaginal-recovery',
      'diastasis-recti-and-pelvic-floor-recovery',
      'perineal-tears-episiotomy-and-healing',
      'postpartum-checkups-and-recovery',
      'postpartum-contraception-and-spacing',
      'postpartum-exercise-and-returning-to-fitness',
      'postpartum-hair-loss-night-sweats-and-body-changes',
    ],
  },
  {
    en: 'Warning signs and follow-up', es: 'Señales de alerta y seguimiento',
    slugs: [
      'gestational-diabetes-postpartum-glucose-test',
      'postpartum-hemorrhage-and-normal-lochia',
      'postpartum-infections-uterus-uti-wound',
      'postpartum-preeclampsia-and-blood-pressure',
      'postpartum-thyroiditis-and-fatigue',
      'postpartum-warning-signs',
    ],
  },
  {
    en: 'Mental health and family support', es: 'Salud mental y apoyo familiar',
    slugs: [
      'partner-support-sleep-shifts-and-visitor-safety',
      'postpartum-anxiety-ocd-and-psychosis',
      'postpartum-mental-health',
      'recovery-after-miscarriage-or-pregnancy-loss',
    ],
  },
  {
    en: 'Feeding, nursing and formula', es: 'Lactancia y fórmula',
    slugs: [
      'alcohol-caffeine-and-diet-while-breastfeeding',
      'breastfeeding-latch-milk-supply-and-cluster-feeding',
      'formula-feeding-and-safe-preparation',
      'mastitis-engorgement-and-clogged-ducts',
      'medications-while-breastfeeding',
      'pumping-and-breast-milk-storage-cdc-rules',
    ],
  },
  {
    en: 'Newborn care', es: 'Cuidado del recién nacido',
    slugs: [
      'newborn-jaundice-weight-loss-and-diaper-counts',
      'newborn-screening-blood-spot-and-hearing-test',
      'umbilical-cord-and-newborn-bath-care',
    ],
  },
  {
    en: 'Paperwork, insurance and work', es: 'Trámites, seguro y trabajo',
    slugs: [
      'breast-pumps-and-lactation-coverage-under-aca',
      'breastfeeding-and-lactation-rights',
      'newborn-paperwork-insurance-30-days',
      'returning-to-work-pump-act-and-pumping-plan',
    ],
  },
  // Stage 4
  {
    en: 'Visits, vaccines and screening', es: 'Consultas, vacunas y pruebas',
    slugs: [
      'baby-growth-charts-who-cdc-and-weight-gain',
      'child-vaccine-schedule-0-to-3',
      'iron-anemia-and-lead-screening-9-to-24-months',
      'premature-baby-adjusted-age-and-nicu-follow-up',
      'rsv-antibody-nirsevimab-and-flu-shots-0-to-3',
      'vision-and-hearing-checks-0-to-3',
      'well-child-visits-0-to-3',
    ],
  },
  {
    en: 'Development and behavior', es: 'Desarrollo y comportamiento',
    slugs: [
      'autism-speech-and-early-intervention',
      'baby-development-0-to-6-months',
      'baby-development-6-to-12-months',
      'bilingual-speech-and-language-development-0-to-3',
      'potty-training-readiness-signs-18-to-36-months',
      'reading-play-and-brain-development-0-to-3',
      'toddler-development-12-to-24-months',
      'toddler-development-24-to-36-months',
      'toddler-tantrums-biting-and-positive-discipline',
      'tummy-time-and-flat-head-prevention',
    ],
  },
  {
    en: 'Sleep and daily routines', es: 'Sueño y rutinas',
    slugs: [
      'baby-sleep-schedules-and-nap-transitions-0-to-3',
      'colic-reflux-spit-up-and-soothing-crying',
      'dental-screen-time-and-sleep-transitions',
      'pacifier-thumb-sucking-and-weaning-safely',
      'safe-sleep-and-newborn-care',
      'sleep-regressions-night-wakings-and-night-terrors',
      'teething-relief-and-unsafe-teething-products',
    ],
  },
  {
    en: 'Food, allergies and nutrition', es: 'Alimentos, alergias y nutrición',
    slugs: [
      'choking-hazards-and-safe-food-prep-0-to-3',
      'constipation-in-babies-and-toddlers',
      'feeding-solids-and-allergens',
      'food-allergies-and-anaphylaxis-in-babies',
      'picky-eating-and-toddler-nutrition-1-to-3',
      'sugar-honey-juice-and-plant-milks-under-3',
      'transitioning-to-whole-milk-and-cups-at-12-months',
      'vitamin-d-and-iron-supplements-for-babies',
      'weaning-from-breastfeeding-or-bottles-0-to-2',
    ],
  },
  {
    en: 'Fever, illness and care', es: 'Fiebre y enfermedades',
    slugs: [
      'acetaminophen-and-ibuprofen-dosing-safety-0-to-3',
      'common-childhood-illnesses-and-er',
      'croup-bronchiolitis-and-barking-cough',
      'diaper-rash-cradle-cap-and-baby-eczema',
      'ear-infections-in-babies-and-toddlers',
      'febrile-seizures-in-babies-and-toddlers',
      'fever-illness-and-milestones-0-to-3',
      'hand-foot-and-mouth-and-roseola-rashes',
      'pink-eye-thrush-and-common-skin-infections-0-to-3',
      'stomach-flu-vomiting-diarrhea-and-dehydration',
      'utis-in-babies-and-toddlers',
      'wheezing-asthma-and-seasonal-allergies-toddlers',
    ],
  },
  {
    en: 'Safety at home and away', es: 'Seguridad en casa y fuera',
    slugs: [
      'babyproofing-room-by-room-and-cpsc-recalls',
      'car-seat-and-home-safety',
      'head-bumps-falls-and-concussions-0-to-3',
      'poison-control-button-batteries-and-choking-first-aid',
      'sunscreen-bug-spray-and-heat-safety-babies',
      'traveling-with-babies-and-toddlers-flying-and-car-trips',
      'water-safety-and-swim-lessons-toddlers',
    ],
  },
  {
    en: 'Childcare and family support', es: 'Cuidado infantil y apoyo familiar',
    slugs: [
      'choosing-safe-childcare-and-daycare-licensing-us',
      'daycare-illnesses-and-health-readiness',
      'wic-chip-medicaid-and-early-head-start-0-to-3',
    ],
  },
];

export const topicBySlug = new Map<string, Topic>();
for (const topic of topics) {
  for (const slug of topic.slugs) {
    if (topicBySlug.has(slug)) throw new Error(`Duplicate guide topic: ${slug}`);
    topicBySlug.set(slug, topic);
  }
}
