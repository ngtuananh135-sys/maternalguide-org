/**
 * Every interactive tool, in both languages. Home, stage pages, /tools/ and the
 * "Helpful tools" block under each guide all read this list, so a new tool only
 * needs one entry here plus its two pages.
 */
type ToolCopy = { title: string; blurb: string };

export interface ToolRoute {
  /** English path; Spanish is the same path under /es/. */
  path: string;
  en: ToolCopy;
  es: ToolCopy;
}

export const toolRoutes: readonly ToolRoute[] = [
  {
    path: '/stage-1-before-pregnancy/tools/preconception-checklist/',
    en: { title: 'Preconception Checklist', blurb: 'Track preparations by month and print a copy for your next visit.' },
    es: { title: 'Lista de preparación para el embarazo', blurb: 'Organice sus preparativos por mes e imprima la lista para su consulta.' },
  },
  {
    path: '/stage-1-before-pregnancy/tools/insurance-readiness/',
    en: { title: 'US Maternity Insurance Readiness Worksheet', blurb: 'Take questions to HR or your insurer and save your answers in one place.' },
    es: { title: 'Hoja de preparación para el seguro de maternidad en EE. UU.', blurb: 'Guarde las respuestas de Recursos Humanos o de su aseguradora.' },
  },
  {
    path: '/stage-2-pregnancy/tools/prenatal-timeline/',
    en: { title: 'US Due Date & Prenatal Timeline Calculator', blurb: 'Personalized US milestone dates for NIPT, 18–22w anatomy scan, glucose test, Tdap, RSV, and GBS.' },
    es: { title: 'Calculadora del calendario prenatal', blurb: 'Calcule su semana de embarazo y las fechas estimadas de consultas, ecografías, análisis y vacunas.' },
  },
  {
    path: '/stage-2-pregnancy/tools/fish-and-food-safety/',
    en: { title: 'Fish Mercury & Pregnancy Food Safety Lookup', blurb: 'Search official FDA/EPA fish categories and CDC Listeria food safety rules during pregnancy.' },
    es: { title: 'Pescado y seguridad alimentaria', blurb: 'Consulte las categorías de pescado de la FDA y la EPA y las recomendaciones de los CDC para prevenir la listeriosis.' },
  },
  {
    path: '/stage-2-pregnancy/tools/hospital-bag-and-birth-plan/',
    en: { title: 'Hospital Bag & Birth Preferences Checklist', blurb: 'Private, printable packing checklist and worksheet to discuss your birth preferences.' },
    es: { title: 'Maleta para el hospital y preferencias para el parto', blurb: 'Prepare su maleta e imprima una lista privada para hablar sobre sus preferencias para el parto.' },
  },
  {
    path: '/stage-3-postpartum/tools/newborn-30-day-checklist/',
    en: { title: 'Newborn 30-Day Insurance & Paperwork Checklist', blurb: 'Calculate health plan deadlines from the birth date and track birth certificate, SSN, FMLA, and WIC tasks.' },
    es: { title: 'Primeros 30 días del recién nacido', blurb: 'Calcule los plazos del seguro según la fecha de nacimiento y lleve un registro del acta de nacimiento, el SSN, la FMLA y el WIC.' },
  },
  {
    path: '/stage-4-baby-0-to-3/tools/well-child-tracker/',
    en: { title: 'Well-Child & Vaccine Tracker', blurb: 'Generate personalized US calendar dates for all 12 AAP well-child visits, CDC immunizations, and autism screenings.' },
    es: { title: 'Registro de consultas de niño sano y vacunas', blurb: 'Genere fechas en su calendario para las 12 consultas de niño sano de la AAP, las vacunas de los CDC y las pruebas de detección del autismo.' },
  },
  {
    path: '/stage-4-baby-0-to-3/tools/milestone-tracker/',
    en: { title: 'Milestone Tracker (2m–36m)', blurb: 'Interactive communication, social, and motor checklists by age with 9m, 18m, 24m, and 30m AAP screening reminders.' },
    es: { title: 'Registro de hitos del desarrollo (2–36 meses)', blurb: 'Listas interactivas de comunicación, habilidades sociales y movimiento por edad, con recordatorios de las pruebas de la AAP a los 9, 18, 24 y 30 meses.' },
  },
  {
    path: '/stage-4-baby-0-to-3/tools/fever-and-symptom-helper/',
    en: { title: 'Fever & Symptom Action Helper', blurb: 'Select child age, temperature, and warning signs to see AAP call-doctor vs. ER thresholds and weight-based medicine rules.' },
    es: { title: 'Ayuda para la fiebre y los síntomas', blurb: 'Elija la edad del niño, la temperatura y las señales de alerta para ver cuándo llamar al médico o ir a la sala de emergencias según la AAP, y las reglas de dosis por peso.' },
  },
  {
    path: '/stage-4-baby-0-to-3/tools/solids-and-allergen-tracker/',
    en: { title: 'First Solids & Top-9 Allergen Tracker', blurb: 'Track safe food textures (6m–12m+) and the 9 major FDA/AAP allergens with private browser storage and 1-click PDF print.' },
    es: { title: 'Registro de primeros sólidos y de los 9 alérgenos principales', blurb: 'Lleve la cuenta de las texturas seguras (6–12+ meses) y de los 9 alérgenos principales de la FDA y la AAP, con almacenamiento privado en su navegador e impresión en PDF.' },
  },
  {
    path: '/stage-4-baby-0-to-3/tools/babyproofing-checklist/',
    en: { title: 'Room-by-Room Babyproofing Checklist', blurb: 'Filter AAP & CPSC home safety steps by mobility stage (rolling, crawling, walking) to secure furniture, stairs, and meds.' },
    es: { title: 'Lista de seguridad para el bebé, cuarto por cuarto', blurb: 'Filtre los pasos de seguridad en el hogar de la AAP y la CPSC según la etapa de movimiento (rodar, gatear, caminar) para asegurar muebles, escaleras y medicamentos.' },
  },
  {
    path: '/stage-4-baby-0-to-3/tools/car-seat-finder/',
    en: { title: 'Car Seat Stage Finder', blurb: 'Match your child’s age, weight, and height to rear-facing, forward-facing, and harness safety guidelines.' },
    es: { title: 'Selector de asiento para el auto', blurb: 'Consulte las recomendaciones de la AAP y los CDC para elegir entre un asiento orientado hacia atrás o hacia adelante con arnés de 5 puntos.' },
  },
];

/** Look up a tool by the last part of its path, e.g. "milestone-tracker". */
export function toolBySlug(slug: string): ToolRoute {
  const tool = toolRoutes.find(({ path }) => path.endsWith(`/tools/${slug}/`));
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
}
