/**
 * Every interactive tool, in both languages. Home, stage pages, /tools/ and the
 * "Helpful tools" block under each guide all read this list, so a new tool only
 * needs one entry here plus its two pages.
 */
type ToolCopy = { title: string; blurb: string };

export interface ToolRoute {
  /** English path; Spanish is the same path under /es/. */
  path: string;
  /** Additional reading in both languages. Exclude guides already linked in the tool. */
  guideSlugs: readonly string[];
  en: ToolCopy;
  es: ToolCopy;
}

export const toolRoutes: readonly ToolRoute[] = [
  {
    path: '/stage-1-before-pregnancy/tools/preconception-checklist/',
    guideSlugs: [
      'preconception-checkup',
      'genetic-carrier-screening',
      'vaccines-before-pregnancy',
    ],
    en: { title: 'Preconception Checklist', blurb: 'Track preparations by month and print a copy for your next visit.' },
    es: { title: 'Lista de preparación para el embarazo', blurb: 'Organice sus preparativos por mes e imprima la lista para su consulta.' },
  },
  {
    path: '/stage-1-before-pregnancy/tools/insurance-readiness/',
    guideSlugs: [
      'us-maternity-insurance',
      'financial-and-leave-planning',
      'short-term-disability-and-paid-family-leave-us',
    ],
    en: { title: 'US Maternity Insurance Readiness Worksheet', blurb: 'Take questions to HR or your insurer and save your answers in one place.' },
    es: { title: 'Hoja de preparación para el seguro de maternidad en EE. UU.', blurb: 'Guarde las respuestas de Recursos Humanos o de su aseguradora.' },
  },
  {
    path: '/stage-2-pregnancy/tools/prenatal-timeline/',
    guideSlugs: [
      'prenatal-visit-schedule',
      'ultrasounds-in-pregnancy-what-to-expect',
      'tdap-flu-rsv-covid-vaccines-in-pregnancy',
    ],
    en: { title: 'US Due Date & Prenatal Timeline Calculator', blurb: 'Personalized US milestone dates for NIPT, 18–22w anatomy scan, glucose test, Tdap, RSV, and GBS.' },
    es: { title: 'Calculadora del calendario prenatal', blurb: 'Calcule su semana de embarazo y las fechas estimadas de consultas, ecografías, análisis y vacunas.' },
  },
  {
    path: '/stage-2-pregnancy/tools/fish-and-food-safety/',
    guideSlugs: [
      'nutrition-and-medications',
      'alcohol-caffeine-and-diet-while-breastfeeding',
    ],
    en: { title: 'Fish Mercury & Pregnancy Food Safety Lookup', blurb: 'Search official FDA/EPA fish categories and CDC Listeria food safety rules during pregnancy.' },
    es: { title: 'Pescado y seguridad alimentaria', blurb: 'Consulte las categorías de pescado de la FDA y la EPA y las recomendaciones de los CDC para prevenir la listeriosis.' },
  },
  {
    path: '/stage-2-pregnancy/tools/hospital-bag-and-birth-plan/',
    guideSlugs: [
      'labor-delivery-and-birth-options',
      'third-trimester-weeks-28-to-40',
      'labor-induction-reasons-and-methods',
    ],
    en: { title: 'Hospital Bag & Birth Preferences Checklist', blurb: 'Private, printable packing checklist and worksheet to discuss your birth preferences.' },
    es: { title: 'Maleta para el hospital y preferencias para el parto', blurb: 'Prepare su maleta e imprima una lista privada para hablar sobre sus preferencias para el parto.' },
  },
  {
    path: '/stage-2-pregnancy/tools/prenatal-visit-questions/',
    guideSlugs: [
      'blood-clots-dvt-and-pe-in-pregnancy-and-postpartum',
      'heartburn-constipation-and-hemorrhoids-pregnancy',
      'multiple-pregnancy-twins-and-triplets',
      'preterm-labor-and-cervical-insufficiency',
      'sleep-positions-and-insomnia-in-pregnancy',
      'utis-yeast-and-bv-infections-in-pregnancy',
    ],
    en: { title: 'My Prenatal Visit Questions', blurb: 'Choose up to three questions from our pregnancy guides, put them in order and print a visit sheet in English, Spanish or both.' },
    es: { title: 'Mis preguntas para la consulta prenatal', blurb: 'Elija hasta tres preguntas de nuestras guías de embarazo, ordénelas e imprima una hoja para su consulta en español, inglés o ambos idiomas.' },
  },
  {
    path: '/stage-2-pregnancy/tools/activity-log/',
    guideSlugs: [
      'exercise-and-physical-activity-in-pregnancy',
      'postpartum-exercise-and-returning-to-fitness',
      'diastasis-recti-and-pelvic-floor-recovery',
    ],
    en: { title: 'Pregnancy & Postpartum Activity Log', blurb: 'Keep a weekly record of activity during pregnancy and after birth. Print your minutes, notes and any limits discussed with your care team.' },
    es: { title: 'Registro de actividad física durante el embarazo y el posparto', blurb: 'Anote su actividad durante el embarazo y después del parto. Imprima un resumen semanal con los minutos, sus notas y los límites que acordó con su equipo.' },
  },
  {
    path: '/stage-3-postpartum/tools/newborn-30-day-checklist/',
    guideSlugs: [
      'newborn-paperwork-insurance-30-days',
      'wic-chip-medicaid-and-early-head-start-0-to-3',
      'medicaid-and-chip-eligibility-before-pregnancy',
    ],
    en: { title: 'Newborn 30-Day Insurance & Paperwork Checklist', blurb: 'Calculate health plan deadlines from the birth date and track birth certificate, SSN, FMLA, and WIC tasks.' },
    es: { title: 'Primeros 30 días del recién nacido', blurb: 'Calcule los plazos del seguro según la fecha de nacimiento y lleve un registro del acta de nacimiento, el SSN, la FMLA y el WIC.' },
  },
  {
    path: '/stage-3-postpartum/tools/postpartum-recovery-log/',
    guideSlugs: [
      'c-section-and-vaginal-recovery',
      'perineal-tears-episiotomy-and-healing',
      'postpartum-hair-loss-night-sweats-and-body-changes',
      'postpartum-hemorrhage-and-normal-lochia',
      'postpartum-infections-uterus-uti-wound',
    ],
    en: { title: 'Postpartum Recovery Log & Contact Card', blurb: 'Record changes after birth and questions for your care team. Print your recovery log or a separate card with the contacts you choose.' },
    es: { title: 'Registro de recuperación posparto y tarjeta de contactos', blurb: 'Anote cambios después del parto y preguntas para su equipo de atención. Imprima su registro o una tarjeta aparte con sus contactos.' },
  },
  {
    path: '/stage-3-postpartum/tools/milk-storage-labels/',
    guideSlugs: [
      'pumping-and-breast-milk-storage-cdc-rules',
      'formula-feeding-and-safe-preparation',
      'returning-to-work-pump-act-and-pumping-plan',
    ],
    en: { title: 'Breast Milk & Formula Storage Labels', blurb: 'Make printable labels for bottles of breast milk or formula. Record when you pumped or prepared each bottle, moved it and handed it over.' },
    es: { title: 'Etiquetas para conservar leche materna y fórmula infantil', blurb: 'Cree etiquetas para cada biberón de leche materna o fórmula. Anote la hora de extracción o preparación, los cambios de lugar y la entrega.' },
  },
  {
    path: '/stage-3-postpartum/tools/postpartum-follow-up-planner/',
    guideSlugs: [
      'gestational-diabetes-postpartum-glucose-test',
      'postpartum-preeclampsia-and-blood-pressure',
      'postpartum-thyroiditis-and-fatigue',
    ],
    en: { title: 'Postpartum Follow-up Planner', blurb: 'Organize visits and lab tests after birth using dates from your care team. Track what is done, print a list or download a private calendar reminder.' },
    es: { title: 'Agenda de controles y análisis posparto', blurb: 'Anote las fechas de citas y análisis que le dio su equipo después del parto. Marque lo que ya hizo, imprima la lista o descargue un recordatorio.' },
  },
  {
    path: '/stage-4-baby-0-to-3/tools/well-child-tracker/',
    guideSlugs: [
      'well-child-visits-0-to-3',
      'child-vaccine-schedule-0-to-3',
      'baby-growth-charts-who-cdc-and-weight-gain',
    ],
    en: { title: 'Well-Child & Vaccine Tracker', blurb: 'Generate personalized US calendar dates for all 12 AAP well-child visits, CDC immunizations, and autism screenings.' },
    es: { title: 'Registro de consultas de niño sano y vacunas', blurb: 'Genere fechas en su calendario para las 12 consultas de niño sano de la AAP, las vacunas de los CDC y las pruebas de detección del autismo.' },
  },
  {
    path: '/stage-4-baby-0-to-3/tools/milestone-tracker/',
    guideSlugs: [
      'baby-development-0-to-6-months',
      'baby-development-6-to-12-months',
      'toddler-development-12-to-24-months',
      'toddler-development-24-to-36-months',
    ],
    en: { title: 'Milestone Tracker (2m–36m)', blurb: 'Interactive communication, social, and motor checklists by age with 9m, 18m, 24m, and 30m AAP screening reminders.' },
    es: { title: 'Registro de hitos del desarrollo (2–36 meses)', blurb: 'Listas interactivas de comunicación, habilidades sociales y movimiento por edad, con recordatorios de las pruebas de la AAP a los 9, 18, 24 y 30 meses.' },
  },
  {
    path: '/stage-4-baby-0-to-3/tools/fever-and-symptom-helper/',
    guideSlugs: [
      'common-childhood-illnesses-and-er',
      'febrile-seizures-in-babies-and-toddlers',
    ],
    en: { title: 'Fever & Symptom Action Helper', blurb: 'Select child age, temperature, and warning signs to see AAP call-doctor vs. ER thresholds and weight-based medicine rules.' },
    es: { title: 'Ayuda para la fiebre y los síntomas', blurb: 'Elija la edad del niño, la temperatura y las señales de alerta para ver cuándo llamar al médico o ir a la sala de emergencias según la AAP, y las reglas de dosis por peso.' },
  },
  {
    path: '/stage-4-baby-0-to-3/tools/solids-and-allergen-tracker/',
    guideSlugs: [
      'food-allergies-and-anaphylaxis-in-babies',
    ],
    en: { title: 'First Solids & Top-9 Allergen Tracker', blurb: 'Track safe food textures (6m–12m+) and the 9 major FDA/AAP allergens with private browser storage and 1-click PDF print.' },
    es: { title: 'Registro de primeros sólidos y de los 9 alérgenos principales', blurb: 'Lleve la cuenta de las texturas seguras (6–12+ meses) y de los 9 alérgenos principales de la FDA y la AAP, con almacenamiento privado en su navegador e impresión en PDF.' },
  },
  {
    path: '/stage-4-baby-0-to-3/tools/babyproofing-checklist/',
    guideSlugs: [
      'poison-control-button-batteries-and-choking-first-aid',
      'head-bumps-falls-and-concussions-0-to-3',
    ],
    en: { title: 'Room-by-Room Babyproofing Checklist', blurb: 'Filter AAP & CPSC home safety steps by mobility stage (rolling, crawling, walking) to secure furniture, stairs, and meds.' },
    es: { title: 'Lista de seguridad para el bebé, cuarto por cuarto', blurb: 'Filtre los pasos de seguridad en el hogar de la AAP y la CPSC según la etapa de movimiento (rodar, gatear, caminar) para asegurar muebles, escaleras y medicamentos.' },
  },
  {
    path: '/stage-4-baby-0-to-3/tools/car-seat-finder/',
    guideSlugs: [
      'car-seat-and-home-safety',
      'traveling-with-babies-and-toddlers-flying-and-car-trips',
      'safe-sleep-and-newborn-care',
    ],
    en: { title: 'Car Seat Stage Finder', blurb: 'Match your child’s age, weight, and height to rear-facing, forward-facing, and harness safety guidelines.' },
    es: { title: 'Selector de asiento para el auto', blurb: 'Consulte las recomendaciones de la AAP y los CDC para elegir entre un asiento orientado hacia atrás o hacia adelante con arnés de 5 puntos.' },
  },
  {
    path: '/stage-4-baby-0-to-3/tools/diaper-skin-diary/',
    guideSlugs: [
      'constipation-in-babies-and-toddlers',
      'diaper-rash-cradle-cap-and-baby-eczema',
    ],
    en: { title: 'Diaper & Skin Diary', blurb: 'Log diaper changes, bowel movements and changes you notice on the skin under the diaper. Print one day of notes for your child’s visit.' },
    es: { title: 'Diario de cambios de pañal y de la piel', blurb: 'Anote los cambios de pañal, las deposiciones y lo que observa en la piel debajo del pañal. Imprima las notas de un día para la consulta de su bebé.' },
  },
];

/** Look up a tool by the last part of its path, e.g. "milestone-tracker". */
export function toolBySlug(slug: string): ToolRoute {
  const tool = toolRoutes.find(({ path }) => path.endsWith(`/tools/${slug}/`));
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
}
