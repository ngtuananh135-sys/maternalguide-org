import { type ToolRoute, toolBySlug } from './tool-routes';

type Guide = { stage: string; slug: string };

/**
 * Hand-picked "Related guides" and "Helpful tools" per guide, shared by both languages.
 * Format: 'guide-slug': 'guide guide guide | tool tool'. Tools are optional.
 * A guide missing here still gets links (see relatedFor), so adding one is optional.
 * An unknown slug fails the build.
 */
const RELATED: Record<string, string> = {
  // Stage 1
  'age-35-and-older-pregnancy-planning': 'fertility-and-when-to-seek-help genetic-carrier-screening high-risk-pregnancy-mfm-preconception prenatal-genetic-testing | preconception-checklist',
  'autoimmune-conditions-before-pregnancy': 'high-risk-pregnancy-mfm-preconception chronic-conditions-before-pregnancy nutrition-and-medications thyroid-health-before-pregnancy | preconception-checklist',
  'choosing-an-obgyn-or-midwife-us': 'preconception-checkup us-maternity-insurance prenatal-visit-schedule labor-delivery-and-birth-options | insurance-readiness hospital-bag-and-birth-plan',
  'chronic-conditions-before-pregnancy': 'high-risk-pregnancy-mfm-preconception preconception-checkup autoimmune-conditions-before-pregnancy gestational-diabetes-and-preeclampsia seizure-disorders-and-epilepsy-before-pregnancy | preconception-checklist',
  'dental-and-gum-health-before-pregnancy': 'preconception-checkup nutrition-and-medications lifestyle-and-workplace-hazards | preconception-checklist',
  'endometriosis-and-fertility': 'fertility-and-when-to-seek-help ivf-iui-and-fertility-treatments-overview fibroids-and-pregnancy-planning pcos-and-getting-pregnant | preconception-checklist',
  'fertility-and-when-to-seek-help': 'ovulation-tracking-and-fertile-window male-fertility-and-partner-health ivf-iui-and-fertility-treatments-overview age-35-and-older-pregnancy-planning | preconception-checklist',
  'fibroids-and-pregnancy-planning': 'endometriosis-and-fertility fertility-and-when-to-seek-help preconception-checkup high-risk-pregnancy-mfm-preconception | preconception-checklist',
  'financial-and-leave-planning': 'short-term-disability-and-paid-family-leave-us us-maternity-insurance workplace-accommodations-pwfa-and-fmla newborn-paperwork-insurance-30-days | insurance-readiness newborn-30-day-checklist',
  'folic-acid-and-neural-tube-defects': 'nutrition-and-medications preconception-checkup seizure-disorders-and-epilepsy-before-pregnancy first-trimester-weeks-1-to-13 | preconception-checklist',
  'genetic-carrier-screening': 'prenatal-genetic-testing preconception-checkup age-35-and-older-pregnancy-planning newborn-screening-blood-spot-and-hearing-test | preconception-checklist',
  'healthy-weight-and-bmi-before-pregnancy': 'nutrition-and-medications pcos-and-getting-pregnant pregnancy-weight-gain-guidelines preconception-checkup | preconception-checklist',
  'high-risk-pregnancy-mfm-preconception': 'chronic-conditions-before-pregnancy age-35-and-older-pregnancy-planning autoimmune-conditions-before-pregnancy preterm-labor-and-cervical-insufficiency prenatal-genetic-testing gestational-diabetes-and-preeclampsia | preconception-checklist',
  'ivf-iui-and-fertility-treatments-overview': 'fertility-and-when-to-seek-help male-fertility-and-partner-health us-maternity-insurance multiple-pregnancy-twins-and-triplets fibroids-and-pregnancy-planning | insurance-readiness',
  'lifestyle-and-workplace-hazards': 'nutrition-and-medications male-fertility-and-partner-health travel-zika-and-infections-before-pregnancy workplace-accommodations-pwfa-and-fmla | preconception-checklist',
  'male-fertility-and-partner-health': 'fertility-and-when-to-seek-help ovulation-tracking-and-fertile-window lifestyle-and-workplace-hazards sti-testing-and-treatment-before-pregnancy | preconception-checklist',
  'medicaid-and-chip-eligibility-before-pregnancy': 'us-maternity-insurance financial-and-leave-planning newborn-paperwork-insurance-30-days wic-chip-medicaid-and-early-head-start-0-to-3 | insurance-readiness newborn-30-day-checklist',
  'mental-health-and-antidepressants-before-pregnancy': 'nutrition-and-medications preconception-checkup postpartum-mental-health postpartum-anxiety-ocd-and-psychosis | preconception-checklist',
  'nutrition-and-medications': 'folic-acid-and-neural-tube-defects healthy-weight-and-bmi-before-pregnancy food-fish-and-medication-safety preconception-checkup lifestyle-and-workplace-hazards | preconception-checklist fish-and-food-safety',
  'ovulation-tracking-and-fertile-window': 'stopping-birth-control-to-conceive fertility-and-when-to-seek-help pcos-and-getting-pregnant male-fertility-and-partner-health | preconception-checklist',
  'pcos-and-getting-pregnant': 'ovulation-tracking-and-fertile-window fertility-and-when-to-seek-help healthy-weight-and-bmi-before-pregnancy endometriosis-and-fertility | preconception-checklist',
  'preconception-checkup': 'vaccines-before-pregnancy genetic-carrier-screening dental-and-gum-health-before-pregnancy choosing-an-obgyn-or-midwife-us fertility-and-when-to-seek-help ovulation-tracking-and-fertile-window mental-health-and-antidepressants-before-pregnancy | preconception-checklist',
  'seizure-disorders-and-epilepsy-before-pregnancy': 'folic-acid-and-neural-tube-defects high-risk-pregnancy-mfm-preconception nutrition-and-medications chronic-conditions-before-pregnancy | preconception-checklist',
  'short-term-disability-and-paid-family-leave-us': 'financial-and-leave-planning us-maternity-insurance workplace-accommodations-pwfa-and-fmla returning-to-work-pump-act-and-pumping-plan | insurance-readiness newborn-30-day-checklist',
  'sti-testing-and-treatment-before-pregnancy': 'preconception-checkup vaccines-before-pregnancy travel-zika-and-infections-before-pregnancy utis-yeast-and-bv-infections-in-pregnancy male-fertility-and-partner-health | preconception-checklist',
  'stopping-birth-control-to-conceive': 'ovulation-tracking-and-fertile-window preconception-checkup folic-acid-and-neural-tube-defects postpartum-contraception-and-spacing | preconception-checklist',
  'thyroid-health-before-pregnancy': 'preconception-checkup chronic-conditions-before-pregnancy autoimmune-conditions-before-pregnancy postpartum-thyroiditis-and-fatigue | preconception-checklist',
  'travel-zika-and-infections-before-pregnancy': 'vaccines-before-pregnancy sti-testing-and-treatment-before-pregnancy lifestyle-and-workplace-hazards travel-flying-and-seatbelt-safety-pregnancy | preconception-checklist',
  'us-maternity-insurance': 'medicaid-and-chip-eligibility-before-pregnancy financial-and-leave-planning newborn-paperwork-insurance-30-days choosing-an-obgyn-or-midwife-us dental-and-gum-health-before-pregnancy | insurance-readiness',
  'vaccines-before-pregnancy': 'preconception-checkup tdap-flu-rsv-covid-vaccines-in-pregnancy travel-zika-and-infections-before-pregnancy child-vaccine-schedule-0-to-3 | preconception-checklist',

  // Stage 2
  'anemia-and-iron-deficiency-in-pregnancy': 'prenatal-visit-schedule food-fish-and-medication-safety postpartum-hemorrhage-and-normal-lochia second-trimester-weeks-14-to-27 | prenatal-timeline',
  'blood-clots-dvt-and-pe-in-pregnancy-and-postpartum': 'pregnancy-red-flags-and-workplace-rights postpartum-warning-signs travel-flying-and-seatbelt-safety-pregnancy c-section-and-vaginal-recovery | prenatal-visit-questions',
  'breech-baby-and-ecv-options': 'labor-delivery-and-birth-options third-trimester-weeks-28-to-40 vbac-and-tolac-after-c-section ultrasounds-in-pregnancy-what-to-expect rh-factor-and-rhogam-in-pregnancy | hospital-bag-and-birth-plan',
  'cholestasis-of-pregnancy-icp': 'third-trimester-weeks-28-to-40 labor-induction-reasons-and-methods kick-counts-and-fetal-movement pregnancy-red-flags-and-workplace-rights | prenatal-timeline',
  'exercise-and-physical-activity-in-pregnancy': 'pregnancy-weight-gain-guidelines sleep-positions-and-insomnia-in-pregnancy postpartum-exercise-and-returning-to-fitness pregnancy-red-flags-and-workplace-rights | activity-log',
  'first-trimester-weeks-1-to-13': 'prenatal-visit-schedule morning-sickness-and-hyperemesis-gravidarum prenatal-genetic-testing second-trimester-weeks-14-to-27 food-fish-and-medication-safety pregnancy-loss-and-ectopic-pregnancy | prenatal-timeline',
  'food-fish-and-medication-safety': 'nutrition-and-medications pregnancy-weight-gain-guidelines morning-sickness-and-hyperemesis-gravidarum alcohol-caffeine-and-diet-while-breastfeeding | fish-and-food-safety',
  'gestational-diabetes-and-preeclampsia': 'prenatal-visit-schedule postpartum-preeclampsia-and-blood-pressure gestational-diabetes-postpartum-glucose-test pregnancy-red-flags-and-workplace-rights | prenatal-timeline',
  'heartburn-constipation-and-hemorrhoids-pregnancy': 'morning-sickness-and-hyperemesis-gravidarum sleep-positions-and-insomnia-in-pregnancy food-fish-and-medication-safety third-trimester-weeks-28-to-40 | prenatal-visit-questions',
  'kick-counts-and-fetal-movement': 'third-trimester-weeks-28-to-40 pregnancy-red-flags-and-workplace-rights preterm-labor-and-cervical-insufficiency placenta-previa-and-placental-abruption | prenatal-timeline',
  'labor-delivery-and-birth-options': 'labor-induction-reasons-and-methods vbac-and-tolac-after-c-section breech-baby-and-ecv-options c-section-and-vaginal-recovery | hospital-bag-and-birth-plan',
  'labor-induction-reasons-and-methods': 'labor-delivery-and-birth-options third-trimester-weeks-28-to-40 vbac-and-tolac-after-c-section cholestasis-of-pregnancy-icp | hospital-bag-and-birth-plan',
  'morning-sickness-and-hyperemesis-gravidarum': 'first-trimester-weeks-1-to-13 food-fish-and-medication-safety heartburn-constipation-and-hemorrhoids-pregnancy pregnancy-weight-gain-guidelines | prenatal-timeline',
  'multiple-pregnancy-twins-and-triplets': 'preterm-labor-and-cervical-insufficiency ultrasounds-in-pregnancy-what-to-expect pregnancy-weight-gain-guidelines premature-baby-adjusted-age-and-nicu-follow-up prenatal-visit-schedule anemia-and-iron-deficiency-in-pregnancy | prenatal-visit-questions',
  'placenta-previa-and-placental-abruption': 'pregnancy-red-flags-and-workplace-rights ultrasounds-in-pregnancy-what-to-expect preterm-labor-and-cervical-insufficiency postpartum-hemorrhage-and-normal-lochia labor-delivery-and-birth-options | prenatal-timeline',
  'pregnancy-loss-and-ectopic-pregnancy': 'recovery-after-miscarriage-or-pregnancy-loss pregnancy-red-flags-and-workplace-rights postpartum-mental-health rh-factor-and-rhogam-in-pregnancy',
  'pregnancy-red-flags-and-workplace-rights': 'gestational-diabetes-and-preeclampsia postpartum-warning-signs preterm-labor-and-cervical-insufficiency workplace-accommodations-pwfa-and-fmla blood-clots-dvt-and-pe-in-pregnancy-and-postpartum cholestasis-of-pregnancy-icp | newborn-30-day-checklist insurance-readiness',
  'pregnancy-weight-gain-guidelines': 'healthy-weight-and-bmi-before-pregnancy food-fish-and-medication-safety exercise-and-physical-activity-in-pregnancy gestational-diabetes-and-preeclampsia | fish-and-food-safety',
  'prenatal-genetic-testing': 'genetic-carrier-screening ultrasounds-in-pregnancy-what-to-expect first-trimester-weeks-1-to-13 age-35-and-older-pregnancy-planning | prenatal-timeline',
  'prenatal-visit-schedule': 'first-trimester-weeks-1-to-13 ultrasounds-in-pregnancy-what-to-expect tdap-flu-rsv-covid-vaccines-in-pregnancy prenatal-genetic-testing morning-sickness-and-hyperemesis-gravidarum | prenatal-timeline',
  'preterm-labor-and-cervical-insufficiency': 'pregnancy-red-flags-and-workplace-rights multiple-pregnancy-twins-and-triplets premature-baby-adjusted-age-and-nicu-follow-up kick-counts-and-fetal-movement | prenatal-visit-questions',
  'rh-factor-and-rhogam-in-pregnancy': 'prenatal-visit-schedule pregnancy-loss-and-ectopic-pregnancy third-trimester-weeks-28-to-40 newborn-jaundice-weight-loss-and-diaper-counts breech-baby-and-ecv-options | prenatal-timeline',
  'second-trimester-weeks-14-to-27': 'third-trimester-weeks-28-to-40 ultrasounds-in-pregnancy-what-to-expect gestational-diabetes-and-preeclampsia first-trimester-weeks-1-to-13 pregnancy-weight-gain-guidelines heartburn-constipation-and-hemorrhoids-pregnancy | prenatal-timeline',
  'sleep-positions-and-insomnia-in-pregnancy': 'heartburn-constipation-and-hemorrhoids-pregnancy exercise-and-physical-activity-in-pregnancy third-trimester-weeks-28-to-40 | prenatal-visit-questions',
  'tdap-flu-rsv-covid-vaccines-in-pregnancy': 'vaccines-before-pregnancy prenatal-visit-schedule rsv-antibody-nirsevimab-and-flu-shots-0-to-3 child-vaccine-schedule-0-to-3 | prenatal-timeline',
  'third-trimester-weeks-28-to-40': 'labor-delivery-and-birth-options kick-counts-and-fetal-movement tdap-flu-rsv-covid-vaccines-in-pregnancy newborn-paperwork-insurance-30-days sleep-positions-and-insomnia-in-pregnancy | hospital-bag-and-birth-plan prenatal-timeline',
  'travel-flying-and-seatbelt-safety-pregnancy': 'blood-clots-dvt-and-pe-in-pregnancy-and-postpartum travel-zika-and-infections-before-pregnancy second-trimester-weeks-14-to-27 traveling-with-babies-and-toddlers-flying-and-car-trips | prenatal-timeline',
  'ultrasounds-in-pregnancy-what-to-expect': 'prenatal-visit-schedule prenatal-genetic-testing second-trimester-weeks-14-to-27 placenta-previa-and-placental-abruption | prenatal-timeline',
  'utis-yeast-and-bv-infections-in-pregnancy': 'pregnancy-red-flags-and-workplace-rights preterm-labor-and-cervical-insufficiency sti-testing-and-treatment-before-pregnancy postpartum-infections-uterus-uti-wound | prenatal-visit-questions',
  'vbac-and-tolac-after-c-section': 'labor-delivery-and-birth-options c-section-and-vaginal-recovery labor-induction-reasons-and-methods postpartum-contraception-and-spacing | hospital-bag-and-birth-plan',
  'workplace-accommodations-pwfa-and-fmla': 'short-term-disability-and-paid-family-leave-us financial-and-leave-planning returning-to-work-pump-act-and-pumping-plan pregnancy-red-flags-and-workplace-rights | insurance-readiness prenatal-timeline',

  // Stage 3
  'alcohol-caffeine-and-diet-while-breastfeeding': 'medications-while-breastfeeding breastfeeding-and-lactation-rights breastfeeding-latch-milk-supply-and-cluster-feeding food-fish-and-medication-safety | fish-and-food-safety',
  'breast-pumps-and-lactation-coverage-under-aca': 'returning-to-work-pump-act-and-pumping-plan pumping-and-breast-milk-storage-cdc-rules us-maternity-insurance breastfeeding-and-lactation-rights | insurance-readiness',
  'breastfeeding-and-lactation-rights': 'breastfeeding-latch-milk-supply-and-cluster-feeding medications-while-breastfeeding mastitis-engorgement-and-clogged-ducts returning-to-work-pump-act-and-pumping-plan alcohol-caffeine-and-diet-while-breastfeeding | solids-and-allergen-tracker',
  'breastfeeding-latch-milk-supply-and-cluster-feeding': 'breastfeeding-and-lactation-rights mastitis-engorgement-and-clogged-ducts newborn-jaundice-weight-loss-and-diaper-counts vitamin-d-and-iron-supplements-for-babies | well-child-tracker',
  'c-section-and-vaginal-recovery': 'postpartum-checkups-and-recovery postpartum-warning-signs postpartum-infections-uterus-uti-wound perineal-tears-episiotomy-and-healing | postpartum-recovery-log',
  'diastasis-recti-and-pelvic-floor-recovery': 'postpartum-exercise-and-returning-to-fitness perineal-tears-episiotomy-and-healing c-section-and-vaginal-recovery postpartum-checkups-and-recovery | activity-log',
  'formula-feeding-and-safe-preparation': 'breastfeeding-and-lactation-rights pumping-and-breast-milk-storage-cdc-rules colic-reflux-spit-up-and-soothing-crying transitioning-to-whole-milk-and-cups-at-12-months breastfeeding-latch-milk-supply-and-cluster-feeding | milk-storage-labels',
  'gestational-diabetes-postpartum-glucose-test': 'gestational-diabetes-and-preeclampsia postpartum-checkups-and-recovery postpartum-contraception-and-spacing healthy-weight-and-bmi-before-pregnancy | postpartum-follow-up-planner',
  'mastitis-engorgement-and-clogged-ducts': 'breastfeeding-latch-milk-supply-and-cluster-feeding breastfeeding-and-lactation-rights postpartum-infections-uterus-uti-wound medications-while-breastfeeding',
  'medications-while-breastfeeding': 'breastfeeding-and-lactation-rights alcohol-caffeine-and-diet-while-breastfeeding postpartum-mental-health postpartum-contraception-and-spacing',
  'newborn-jaundice-weight-loss-and-diaper-counts': 'newborn-screening-blood-spot-and-hearing-test breastfeeding-latch-milk-supply-and-cluster-feeding well-child-visits-0-to-3 umbilical-cord-and-newborn-bath-care | well-child-tracker',
  'newborn-paperwork-insurance-30-days': 'us-maternity-insurance medicaid-and-chip-eligibility-before-pregnancy wic-chip-medicaid-and-early-head-start-0-to-3 financial-and-leave-planning | newborn-30-day-checklist insurance-readiness',
  'newborn-screening-blood-spot-and-hearing-test': 'newborn-jaundice-weight-loss-and-diaper-counts vision-and-hearing-checks-0-to-3 well-child-visits-0-to-3 genetic-carrier-screening child-vaccine-schedule-0-to-3 | well-child-tracker',
  'partner-support-sleep-shifts-and-visitor-safety': 'postpartum-mental-health safe-sleep-and-newborn-care colic-reflux-spit-up-and-soothing-crying postpartum-warning-signs | newborn-30-day-checklist',
  'perineal-tears-episiotomy-and-healing': 'c-section-and-vaginal-recovery diastasis-recti-and-pelvic-floor-recovery postpartum-infections-uterus-uti-wound postpartum-hemorrhage-and-normal-lochia | postpartum-recovery-log',
  'postpartum-anxiety-ocd-and-psychosis': 'postpartum-mental-health postpartum-warning-signs partner-support-sleep-shifts-and-visitor-safety mental-health-and-antidepressants-before-pregnancy',
  'postpartum-checkups-and-recovery': 'postpartum-warning-signs c-section-and-vaginal-recovery postpartum-mental-health postpartum-contraception-and-spacing diastasis-recti-and-pelvic-floor-recovery perineal-tears-episiotomy-and-healing gestational-diabetes-postpartum-glucose-test postpartum-hair-loss-night-sweats-and-body-changes | newborn-30-day-checklist',
  'postpartum-contraception-and-spacing': 'postpartum-checkups-and-recovery stopping-birth-control-to-conceive medications-while-breastfeeding vbac-and-tolac-after-c-section | preconception-checklist',
  'postpartum-exercise-and-returning-to-fitness': 'diastasis-recti-and-pelvic-floor-recovery postpartum-checkups-and-recovery c-section-and-vaginal-recovery exercise-and-physical-activity-in-pregnancy | activity-log',
  'postpartum-hair-loss-night-sweats-and-body-changes': 'postpartum-thyroiditis-and-fatigue postpartum-checkups-and-recovery postpartum-hemorrhage-and-normal-lochia postpartum-mental-health | postpartum-recovery-log',
  'postpartum-hemorrhage-and-normal-lochia': 'postpartum-warning-signs postpartum-infections-uterus-uti-wound c-section-and-vaginal-recovery anemia-and-iron-deficiency-in-pregnancy | postpartum-recovery-log',
  'postpartum-infections-uterus-uti-wound': 'postpartum-warning-signs mastitis-engorgement-and-clogged-ducts c-section-and-vaginal-recovery perineal-tears-episiotomy-and-healing utis-yeast-and-bv-infections-in-pregnancy | postpartum-recovery-log',
  'postpartum-mental-health': 'postpartum-anxiety-ocd-and-psychosis partner-support-sleep-shifts-and-visitor-safety postpartum-checkups-and-recovery recovery-after-miscarriage-or-pregnancy-loss medications-while-breastfeeding',
  'postpartum-preeclampsia-and-blood-pressure': 'postpartum-warning-signs gestational-diabetes-and-preeclampsia postpartum-checkups-and-recovery blood-clots-dvt-and-pe-in-pregnancy-and-postpartum | postpartum-follow-up-planner',
  'postpartum-thyroiditis-and-fatigue': 'thyroid-health-before-pregnancy postpartum-hair-loss-night-sweats-and-body-changes postpartum-mental-health postpartum-checkups-and-recovery | postpartum-follow-up-planner',
  'postpartum-warning-signs': 'postpartum-preeclampsia-and-blood-pressure postpartum-hemorrhage-and-normal-lochia postpartum-infections-uterus-uti-wound blood-clots-dvt-and-pe-in-pregnancy-and-postpartum c-section-and-vaginal-recovery | postpartum-recovery-log',
  'pumping-and-breast-milk-storage-cdc-rules': 'returning-to-work-pump-act-and-pumping-plan breast-pumps-and-lactation-coverage-under-aca formula-feeding-and-safe-preparation breastfeeding-latch-milk-supply-and-cluster-feeding | milk-storage-labels',
  'recovery-after-miscarriage-or-pregnancy-loss': 'pregnancy-loss-and-ectopic-pregnancy postpartum-mental-health preconception-checkup | preconception-checklist',
  'returning-to-work-pump-act-and-pumping-plan': 'pumping-and-breast-milk-storage-cdc-rules breast-pumps-and-lactation-coverage-under-aca workplace-accommodations-pwfa-and-fmla choosing-safe-childcare-and-daycare-licensing-us | milk-storage-labels',
  'umbilical-cord-and-newborn-bath-care': 'safe-sleep-and-newborn-care newborn-jaundice-weight-loss-and-diaper-counts diaper-rash-cradle-cap-and-baby-eczema baby-development-0-to-6-months baby-sleep-schedules-and-nap-transitions-0-to-3 | well-child-tracker',

  // Stage 4
  'acetaminophen-and-ibuprofen-dosing-safety-0-to-3': 'fever-illness-and-milestones-0-to-3 common-childhood-illnesses-and-er teething-relief-and-unsafe-teething-products poison-control-button-batteries-and-choking-first-aid | fever-and-symptom-helper',
  'autism-speech-and-early-intervention': 'bilingual-speech-and-language-development-0-to-3 toddler-development-12-to-24-months well-child-visits-0-to-3 vision-and-hearing-checks-0-to-3 | milestone-tracker well-child-tracker',
  'baby-development-0-to-6-months': 'baby-development-6-to-12-months tummy-time-and-flat-head-prevention reading-play-and-brain-development-0-to-3 safe-sleep-and-newborn-care | milestone-tracker well-child-tracker',
  'baby-development-6-to-12-months': 'baby-development-0-to-6-months toddler-development-12-to-24-months feeding-solids-and-allergens babyproofing-room-by-room-and-cpsc-recalls | milestone-tracker well-child-tracker babyproofing-checklist',
  'baby-growth-charts-who-cdc-and-weight-gain': 'well-child-visits-0-to-3 feeding-solids-and-allergens picky-eating-and-toddler-nutrition-1-to-3 premature-baby-adjusted-age-and-nicu-follow-up | well-child-tracker',
  'baby-sleep-schedules-and-nap-transitions-0-to-3': 'safe-sleep-and-newborn-care sleep-regressions-night-wakings-and-night-terrors dental-screen-time-and-sleep-transitions | babyproofing-checklist',
  'babyproofing-room-by-room-and-cpsc-recalls': 'car-seat-and-home-safety poison-control-button-batteries-and-choking-first-aid head-bumps-falls-and-concussions-0-to-3 water-safety-and-swim-lessons-toddlers | babyproofing-checklist',
  'bilingual-speech-and-language-development-0-to-3': 'autism-speech-and-early-intervention reading-play-and-brain-development-0-to-3 vision-and-hearing-checks-0-to-3 toddler-development-12-to-24-months | milestone-tracker',
  'car-seat-and-home-safety': 'babyproofing-room-by-room-and-cpsc-recalls traveling-with-babies-and-toddlers-flying-and-car-trips water-safety-and-swim-lessons-toddlers | car-seat-finder babyproofing-checklist',
  'child-vaccine-schedule-0-to-3': 'well-child-visits-0-to-3 rsv-antibody-nirsevimab-and-flu-shots-0-to-3 tdap-flu-rsv-covid-vaccines-in-pregnancy daycare-illnesses-and-health-readiness | well-child-tracker',
  'choking-hazards-and-safe-food-prep-0-to-3': 'feeding-solids-and-allergens poison-control-button-batteries-and-choking-first-aid picky-eating-and-toddler-nutrition-1-to-3 | solids-and-allergen-tracker babyproofing-checklist',
  'choosing-safe-childcare-and-daycare-licensing-us': 'daycare-illnesses-and-health-readiness returning-to-work-pump-act-and-pumping-plan wic-chip-medicaid-and-early-head-start-0-to-3 safe-sleep-and-newborn-care | babyproofing-checklist',
  'colic-reflux-spit-up-and-soothing-crying': 'safe-sleep-and-newborn-care pacifier-thumb-sucking-and-weaning-safely partner-support-sleep-shifts-and-visitor-safety formula-feeding-and-safe-preparation | fever-and-symptom-helper',
  'common-childhood-illnesses-and-er': 'fever-illness-and-milestones-0-to-3 croup-bronchiolitis-and-barking-cough stomach-flu-vomiting-diarrhea-and-dehydration rsv-antibody-nirsevimab-and-flu-shots-0-to-3 febrile-seizures-in-babies-and-toddlers | fever-and-symptom-helper',
  'constipation-in-babies-and-toddlers': 'picky-eating-and-toddler-nutrition-1-to-3 potty-training-readiness-signs-18-to-36-months feeding-solids-and-allergens transitioning-to-whole-milk-and-cups-at-12-months | diaper-skin-diary',
  'croup-bronchiolitis-and-barking-cough': 'common-childhood-illnesses-and-er wheezing-asthma-and-seasonal-allergies-toddlers rsv-antibody-nirsevimab-and-flu-shots-0-to-3 fever-illness-and-milestones-0-to-3 | fever-and-symptom-helper',
  'daycare-illnesses-and-health-readiness': 'choosing-safe-childcare-and-daycare-licensing-us child-vaccine-schedule-0-to-3 hand-foot-and-mouth-and-roseola-rashes pink-eye-thrush-and-common-skin-infections-0-to-3 | fever-and-symptom-helper well-child-tracker',
  'dental-screen-time-and-sleep-transitions': 'teething-relief-and-unsafe-teething-products baby-sleep-schedules-and-nap-transitions-0-to-3 iron-anemia-and-lead-screening-9-to-24-months pacifier-thumb-sucking-and-weaning-safely weaning-from-breastfeeding-or-bottles-0-to-2 | well-child-tracker',
  'diaper-rash-cradle-cap-and-baby-eczema': 'umbilical-cord-and-newborn-bath-care pink-eye-thrush-and-common-skin-infections-0-to-3 food-allergies-and-anaphylaxis-in-babies sunscreen-bug-spray-and-heat-safety-babies',
  'ear-infections-in-babies-and-toddlers': 'fever-illness-and-milestones-0-to-3 acetaminophen-and-ibuprofen-dosing-safety-0-to-3 vision-and-hearing-checks-0-to-3 common-childhood-illnesses-and-er pacifier-thumb-sucking-and-weaning-safely | fever-and-symptom-helper',
  'febrile-seizures-in-babies-and-toddlers': 'fever-illness-and-milestones-0-to-3 acetaminophen-and-ibuprofen-dosing-safety-0-to-3 common-childhood-illnesses-and-er | fever-and-symptom-helper',
  'feeding-solids-and-allergens': 'choking-hazards-and-safe-food-prep-0-to-3 food-allergies-and-anaphylaxis-in-babies vitamin-d-and-iron-supplements-for-babies sugar-honey-juice-and-plant-milks-under-3 | solids-and-allergen-tracker',
  'fever-illness-and-milestones-0-to-3': 'acetaminophen-and-ibuprofen-dosing-safety-0-to-3 common-childhood-illnesses-and-er febrile-seizures-in-babies-and-toddlers utis-in-babies-and-toddlers wheezing-asthma-and-seasonal-allergies-toddlers | fever-and-symptom-helper milestone-tracker',
  'food-allergies-and-anaphylaxis-in-babies': 'feeding-solids-and-allergens diaper-rash-cradle-cap-and-baby-eczema wheezing-asthma-and-seasonal-allergies-toddlers | solids-and-allergen-tracker',
  'hand-foot-and-mouth-and-roseola-rashes': 'daycare-illnesses-and-health-readiness fever-illness-and-milestones-0-to-3 pink-eye-thrush-and-common-skin-infections-0-to-3 stomach-flu-vomiting-diarrhea-and-dehydration | fever-and-symptom-helper',
  'head-bumps-falls-and-concussions-0-to-3': 'babyproofing-room-by-room-and-cpsc-recalls poison-control-button-batteries-and-choking-first-aid common-childhood-illnesses-and-er | babyproofing-checklist',
  'iron-anemia-and-lead-screening-9-to-24-months': 'vitamin-d-and-iron-supplements-for-babies well-child-visits-0-to-3 picky-eating-and-toddler-nutrition-1-to-3 transitioning-to-whole-milk-and-cups-at-12-months | well-child-tracker',
  'pacifier-thumb-sucking-and-weaning-safely': 'safe-sleep-and-newborn-care colic-reflux-spit-up-and-soothing-crying dental-screen-time-and-sleep-transitions ear-infections-in-babies-and-toddlers',
  'picky-eating-and-toddler-nutrition-1-to-3': 'sugar-honey-juice-and-plant-milks-under-3 choking-hazards-and-safe-food-prep-0-to-3 transitioning-to-whole-milk-and-cups-at-12-months baby-growth-charts-who-cdc-and-weight-gain | solids-and-allergen-tracker',
  'pink-eye-thrush-and-common-skin-infections-0-to-3': 'daycare-illnesses-and-health-readiness diaper-rash-cradle-cap-and-baby-eczema hand-foot-and-mouth-and-roseola-rashes | fever-and-symptom-helper',
  'poison-control-button-batteries-and-choking-first-aid': 'babyproofing-room-by-room-and-cpsc-recalls choking-hazards-and-safe-food-prep-0-to-3 acetaminophen-and-ibuprofen-dosing-safety-0-to-3 head-bumps-falls-and-concussions-0-to-3 | babyproofing-checklist',
  'potty-training-readiness-signs-18-to-36-months': 'toddler-development-24-to-36-months constipation-in-babies-and-toddlers toddler-tantrums-biting-and-positive-discipline utis-in-babies-and-toddlers | milestone-tracker',
  'premature-baby-adjusted-age-and-nicu-follow-up': 'preterm-labor-and-cervical-insufficiency baby-growth-charts-who-cdc-and-weight-gain rsv-antibody-nirsevimab-and-flu-shots-0-to-3 baby-development-0-to-6-months | well-child-tracker milestone-tracker',
  'reading-play-and-brain-development-0-to-3': 'bilingual-speech-and-language-development-0-to-3 baby-development-6-to-12-months toddler-development-24-to-36-months dental-screen-time-and-sleep-transitions tummy-time-and-flat-head-prevention | milestone-tracker',
  'rsv-antibody-nirsevimab-and-flu-shots-0-to-3': 'tdap-flu-rsv-covid-vaccines-in-pregnancy child-vaccine-schedule-0-to-3 croup-bronchiolitis-and-barking-cough common-childhood-illnesses-and-er | well-child-tracker',
  'safe-sleep-and-newborn-care': 'baby-sleep-schedules-and-nap-transitions-0-to-3 tummy-time-and-flat-head-prevention pacifier-thumb-sucking-and-weaning-safely umbilical-cord-and-newborn-bath-care | babyproofing-checklist car-seat-finder',
  'sleep-regressions-night-wakings-and-night-terrors': 'baby-sleep-schedules-and-nap-transitions-0-to-3 safe-sleep-and-newborn-care dental-screen-time-and-sleep-transitions toddler-tantrums-biting-and-positive-discipline | babyproofing-checklist',
  'stomach-flu-vomiting-diarrhea-and-dehydration': 'common-childhood-illnesses-and-er daycare-illnesses-and-health-readiness fever-illness-and-milestones-0-to-3 constipation-in-babies-and-toddlers | fever-and-symptom-helper',
  'sugar-honey-juice-and-plant-milks-under-3': 'transitioning-to-whole-milk-and-cups-at-12-months feeding-solids-and-allergens picky-eating-and-toddler-nutrition-1-to-3 dental-screen-time-and-sleep-transitions | solids-and-allergen-tracker',
  'sunscreen-bug-spray-and-heat-safety-babies': 'water-safety-and-swim-lessons-toddlers traveling-with-babies-and-toddlers-flying-and-car-trips diaper-rash-cradle-cap-and-baby-eczema',
  'teething-relief-and-unsafe-teething-products': 'dental-screen-time-and-sleep-transitions acetaminophen-and-ibuprofen-dosing-safety-0-to-3 choking-hazards-and-safe-food-prep-0-to-3 baby-development-6-to-12-months | fever-and-symptom-helper',
  'toddler-development-12-to-24-months': 'toddler-development-24-to-36-months baby-development-6-to-12-months autism-speech-and-early-intervention toddler-tantrums-biting-and-positive-discipline | milestone-tracker well-child-tracker',
  'toddler-development-24-to-36-months': 'toddler-development-12-to-24-months potty-training-readiness-signs-18-to-36-months reading-play-and-brain-development-0-to-3 autism-speech-and-early-intervention | milestone-tracker well-child-tracker',
  'toddler-tantrums-biting-and-positive-discipline': 'toddler-development-12-to-24-months toddler-development-24-to-36-months sleep-regressions-night-wakings-and-night-terrors potty-training-readiness-signs-18-to-36-months | milestone-tracker',
  'transitioning-to-whole-milk-and-cups-at-12-months': 'weaning-from-breastfeeding-or-bottles-0-to-2 sugar-honey-juice-and-plant-milks-under-3 iron-anemia-and-lead-screening-9-to-24-months picky-eating-and-toddler-nutrition-1-to-3 | solids-and-allergen-tracker',
  'traveling-with-babies-and-toddlers-flying-and-car-trips': 'car-seat-and-home-safety sunscreen-bug-spray-and-heat-safety-babies child-vaccine-schedule-0-to-3 | car-seat-finder',
  'tummy-time-and-flat-head-prevention': 'baby-development-0-to-6-months safe-sleep-and-newborn-care reading-play-and-brain-development-0-to-3 | milestone-tracker',
  'utis-in-babies-and-toddlers': 'fever-illness-and-milestones-0-to-3 potty-training-readiness-signs-18-to-36-months constipation-in-babies-and-toddlers common-childhood-illnesses-and-er | fever-and-symptom-helper',
  'vision-and-hearing-checks-0-to-3': 'newborn-screening-blood-spot-and-hearing-test well-child-visits-0-to-3 ear-infections-in-babies-and-toddlers autism-speech-and-early-intervention | well-child-tracker milestone-tracker',
  'vitamin-d-and-iron-supplements-for-babies': 'feeding-solids-and-allergens iron-anemia-and-lead-screening-9-to-24-months breastfeeding-latch-milk-supply-and-cluster-feeding formula-feeding-and-safe-preparation | solids-and-allergen-tracker',
  'water-safety-and-swim-lessons-toddlers': 'babyproofing-room-by-room-and-cpsc-recalls sunscreen-bug-spray-and-heat-safety-babies car-seat-and-home-safety | babyproofing-checklist',
  'weaning-from-breastfeeding-or-bottles-0-to-2': 'transitioning-to-whole-milk-and-cups-at-12-months breastfeeding-and-lactation-rights feeding-solids-and-allergens mastitis-engorgement-and-clogged-ducts | solids-and-allergen-tracker',
  'well-child-visits-0-to-3': 'child-vaccine-schedule-0-to-3 baby-growth-charts-who-cdc-and-weight-gain autism-speech-and-early-intervention vision-and-hearing-checks-0-to-3 | well-child-tracker milestone-tracker',
  'wheezing-asthma-and-seasonal-allergies-toddlers': 'croup-bronchiolitis-and-barking-cough food-allergies-and-anaphylaxis-in-babies common-childhood-illnesses-and-er | fever-and-symptom-helper',
  'wic-chip-medicaid-and-early-head-start-0-to-3': 'medicaid-and-chip-eligibility-before-pregnancy newborn-paperwork-insurance-30-days choosing-safe-childcare-and-daycare-licensing-us picky-eating-and-toddler-nutrition-1-to-3 | newborn-30-day-checklist well-child-tracker',
};

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean);

/** Guides in the same stage that share the most words in their slug. */
function closest<T extends Guide>(stage: string, slug: string, all: readonly T[]): T[] {
  const own = new Set(slug.split('-').filter((w) => w.length > 3));
  const score = (g: T) => g.slug.split('-').filter((w) => own.has(w)).length;
  return all
    .filter((g) => g.stage === stage && g.slug !== slug)
    .sort((a, b) => score(b) - score(a) || a.slug.localeCompare(b.slug))
    .slice(0, 4);
}

export function relatedFor<T extends Guide>(stage: string, slug: string, all: readonly T[]): { guides: T[]; tools: ToolRoute[] } {
  const picks = RELATED[slug];
  if (!picks) return { guides: closest(stage, slug, all), tools: [] };
  const [guideSlugs, toolSlugs = ''] = picks.split('|');
  const guides = words(guideSlugs).map((s) => {
    const guide = all.find((g) => g.slug === s);
    if (!guide || s === slug) throw new Error(`Bad related guide "${s}" listed for "${slug}" in lib/related.ts`);
    return guide;
  });
  return { guides, tools: words(toolSlugs).map(toolBySlug) };
}
