// UI internationalization for MaternalGuide.org.
// Locales: 'en' (default, unprefixed URLs) and 'es' (US Spanish, es-US, under /es/).
// Spanish uses formal "usted", plain language (NIH grade 7–9), and the wording
// used by CDC/ACOG/AAP Spanish-language patient materials.
// NOTE: only UI chrome lives here. Medical content is written in content/es/
// from verified Evidence Packs, never from this dictionary.

export type Locale = 'en' | 'es';

export const LOCALES: readonly Locale[] = ['en', 'es'] as const;
export const DEFAULT_LOCALE: Locale = 'en';

/** BCP 47 tags for <html lang>, hreflang and Intl. */
export const LOCALE_TAG: Record<Locale, string> = { en: 'en-US', es: 'es-US' };

/** OpenGraph locale tags. */
export const OG_LOCALE: Record<Locale, string> = { en: 'en_US', es: 'es_US' };

/** Name of each language written in that language (for the switcher). */
export const LOCALE_NAME: Record<Locale, string> = { en: 'English', es: 'Español' };

/** Detect the locale from a URL pathname: '/es' or '/es/...' → 'es', else 'en'. */
export function localeFromPath(pathname: string): Locale {
  return /^\/es(\/|$)/i.test(pathname) ? 'es' : 'en';
}

/** Remove a leading locale prefix: '/es/about/' → '/about/', '/es' → '/'. */
export function stripLocale(pathname: string): string {
  const stripped = pathname.replace(/^\/es(?=\/|$)/i, '');
  return stripped === '' ? '/' : stripped;
}

/**
 * Point an internal path at a locale: localizePath('/about/', 'es') → '/es/about/'.
 * Idempotent (already-prefixed paths are normalized first). External URLs,
 * protocol links (mailto:, tel:), hash-only and query-only links are returned unchanged.
 */
export function localizePath(path: string, locale: Locale): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  const base = stripLocale(path);
  if (locale === DEFAULT_LOCALE) return base;
  return base === '/' ? `/${locale}/` : `/${locale}${base}`;
}

/** Format a YYYY-MM-DD date: en → "December 18, 2026", es → "18 de diciembre de 2026". */
export function formatDateLocale(iso: string, locale: Locale): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(LOCALE_TAG[locale], {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  });
}

const en = {
  // Site
  'site.tagline': 'Independent, non-profit, source-verified guides for US families — from planning a pregnancy to age 3.',
  'site.badge': 'Independent US Non-Profit Educational Reference',
  'site.sourcesOnly': 'Official CDC, ACOG, AAP, USPSTF, NIH & HealthCare.gov sources only',
  'site.emergency': 'Emergency',

  // Navigation
  'nav.skip': 'Skip to content',
  'nav.main': 'Main',
  'nav.menu': 'Menu',
  'nav.home': 'Home',
  'nav.stage1': 'Before Pregnancy',
  'nav.stage2': 'Pregnancy',
  'nav.stage3': 'Postpartum',
  'nav.stage4': 'Baby 0–3',
  'nav.updates': 'Updates',
  'nav.tools': 'Tools',
  'nav.hubs': 'Topic Hubs',
  'nav.sources': 'Sources',
  'nav.about': 'About',
  'nav.search': 'Search',
  'nav.searchLabel': 'Search guides',
  'nav.stages': 'Stages:',
  'nav.lifeStages': 'Life stages',
  'nav.breadcrumb': 'Breadcrumb',
  'nav.language': 'Language',
  'nav.switchLanguage': 'Leer en español',

  // Stages
  'stage.1.name': 'Before Pregnancy',
  'stage.1.age': 'Planning',
  'stage.2.name': 'Pregnancy',
  'stage.2.age': 'Weeks 1–40',
  'stage.3.name': 'Postpartum',
  'stage.3.age': '0–12 Weeks',
  'stage.4.name': 'Baby & Toddler',
  'stage.4.age': '0–3 Years',

  // Theme
  'theme.toDark': 'Switch to dark mode',
  'theme.toLight': 'Switch to light mode',
  'theme.title': 'Light / Warm Night (True Tone)',

  // Article template
  'article.atAGlance': 'At a Glance',
  'article.redFlags': 'When to Talk to a Doctor / Red Flags',
  'article.emergency911': 'In an emergency, call',
  'article.providerQuestions': 'Questions to Ask Your Provider',
  'article.providerQuestionsHint': 'Print this page or save it to your phone to bring to your visit.',
  'article.sourcesLog': 'Official Sources & Verification Log',
  'article.lastVerified': 'Last verified',
  'article.nextReview': 'Next review',
  'article.nextReviewDue': 'Next review due',
  'article.everyMonths': 'every {n} months',
  'article.print': 'Print this guide',
  'article.sourcesCount': '{n} sources',
  'article.verified': 'Verified',
  'article.published': 'Published',
  'article.notTranslated': 'This guide is not yet available in Spanish.',

  // Disclaimer (verbatim, docs/CHARTER-YMYL.md §1, v1.0)
  'disclaimer.label': 'Medical disclaimer',
  'disclaimer.title': 'Educational Reference Only — Not Medical Advice',
  'disclaimer.body': 'MaternalGuide.org is an independent, non-profit educational resource synthesized strictly from publicly available official US clinical and government guidelines (such as CDC, ACOG, AAP, USPSTF, NIH, FDA, and HealthCare.gov). It is not reviewed by a private physician board and does not replace individualized care from a licensed healthcare provider.',
  'disclaimer.emergency': 'If you are experiencing a medical emergency, call {911} (or go to the nearest emergency room).',
  'disclaimer.mentalHealth': 'For urgent mental health support in the US, call or text {988}, or call the National Maternal Mental Health Hotline at {tlc}.',

  // Footer
  'footer.about': 'About & Methodology',
  'footer.sources': 'Official Sources',
  'footer.privacy': 'Privacy & Cookies',
  'footer.cookies': 'Cookie Preferences',
  'footer.blurb': 'non-profit, ad-free, no affiliate links. Every guide is synthesized from official US sources and carries a public verification log.',
  'footer.nav': 'Footer',

  // Tools and related links
  'tools.heading': 'Interactive Tools',
  'tools.private': 'Private · Your answers stay on your device',
  'tools.open': 'Open tool',
  'tools.all': 'All tools',
  'tools.pageTitle': 'Pregnancy and Baby Tools',
  'tools.pageDescription': '{n} free checklists, calculators and trackers for US families, from planning a pregnancy to age 3. Your answers stay on your device.',
  'related.guides': 'Related guides',
  'related.tools': 'Helpful tools',

  // Misc
  'ui.clear': 'Clear',
  'ui.cancel': 'Cancel',
  'ui.yesClear': 'Yes, clear',
  'ui.progress': 'Your progress',
  'ui.questionsForVisit': 'Questions for my visit',
  'ui.alsoAvailable': 'Also available',
  'ui.readGuide': 'Read guide',
  'ui.notFound': 'Page not found',
} as const;

export type UIKey = keyof typeof en;

const es: Record<UIKey, string> = {
  // Sitio
  'site.tagline': 'Guías independientes, sin fines de lucro y verificadas con fuentes oficiales para familias en los EE. UU., desde la planificación del embarazo hasta los 3 años.',
  'site.badge': 'Referencia educativa independiente y sin fines de lucro de los EE. UU.',
  'site.sourcesOnly': 'Solo fuentes oficiales: CDC, ACOG, AAP, USPSTF, NIH y HealthCare.gov',
  'site.emergency': 'Emergencias',

  // Navegación
  'nav.skip': 'Saltar al contenido',
  'nav.main': 'Principal',
  'nav.menu': 'Menú',
  'nav.home': 'Inicio',
  'nav.stage1': 'Antes del embarazo',
  'nav.stage2': 'Embarazo',
  'nav.stage3': 'Posparto',
  'nav.stage4': 'Bebé de 0 a 3',
  'nav.updates': 'Novedades',
  'nav.tools': 'Herramientas',
  'nav.hubs': 'Temas',
  'nav.sources': 'Fuentes',
  'nav.about': 'Quiénes somos',
  'nav.search': 'Buscar',
  'nav.searchLabel': 'Buscar guías',
  'nav.stages': 'Etapas:',
  'nav.lifeStages': 'Etapas de la vida',
  'nav.breadcrumb': 'Ruta de navegación',
  'nav.language': 'Idioma',
  'nav.switchLanguage': 'Read in English',

  // Etapas
  'stage.1.name': 'Antes del embarazo',
  'stage.1.age': 'Planificación',
  'stage.2.name': 'Embarazo',
  'stage.2.age': 'Semanas 1–40',
  'stage.3.name': 'Posparto',
  'stage.3.age': '0–12 semanas',
  'stage.4.name': 'Bebé y niño pequeño',
  'stage.4.age': '0–3 años',

  // Tema
  'theme.toDark': 'Cambiar a modo oscuro',
  'theme.toLight': 'Cambiar a modo claro',
  'theme.title': 'Claro / Noche cálida',

  // Plantilla de artículo
  'article.atAGlance': 'Resumen rápido',
  'article.redFlags': 'Cuándo hablar con su médico / Señales de alerta',
  'article.emergency911': 'En caso de emergencia, llame al',
  'article.providerQuestions': 'Preguntas para su proveedor de atención médica',
  'article.providerQuestionsHint': 'Imprima esta página o guárdela en su teléfono para llevarla a su cita.',
  'article.sourcesLog': 'Fuentes oficiales y registro de verificación',
  'article.lastVerified': 'Última verificación',
  'article.nextReview': 'Próxima revisión',
  'article.nextReviewDue': 'Próxima revisión prevista',
  'article.everyMonths': 'cada {n} meses',
  'article.print': 'Imprimir esta guía',
  'article.sourcesCount': '{n} fuentes',
  'article.verified': 'Verificado',
  'article.published': 'Publicado',
  'article.notTranslated': 'Esta guía todavía no está disponible en español.',

  // Aviso médico (traducción de docs/CHARTER-YMYL.md §1, v1.0 — requiere revisión Gate 3)
  'disclaimer.label': 'Aviso médico',
  'disclaimer.title': 'Solo para fines educativos — No es consejo médico',
  'disclaimer.body': 'MaternalGuide.org es un recurso educativo independiente y sin fines de lucro, elaborado únicamente a partir de guías clínicas y gubernamentales oficiales de los EE. UU. disponibles al público (como CDC, ACOG, AAP, USPSTF, NIH, FDA y HealthCare.gov). No lo revisa un consejo médico privado y no reemplaza la atención personalizada de un proveedor de atención médica con licencia.',
  'disclaimer.emergency': 'Si tiene una emergencia médica, llame al {911} (o vaya a la sala de emergencias más cercana).',
  'disclaimer.mentalHealth': 'Para recibir apoyo urgente de salud mental en los EE. UU., llame o envíe un mensaje de texto al {988}, o llame a la Línea Nacional de Salud Mental Materna (National Maternal Mental Health Hotline) al {tlc}.',

  // Pie de página
  'footer.about': 'Quiénes somos y metodología',
  'footer.sources': 'Fuentes oficiales',
  'footer.privacy': 'Privacidad y cookies',
  'footer.cookies': 'Preferencias de cookies',
  'footer.blurb': 'sin fines de lucro, sin anuncios y sin enlaces de afiliados. Cada guía se elabora a partir de fuentes oficiales de los EE. UU. e incluye un registro público de verificación.',
  'footer.nav': 'Pie de página',

  // Herramientas y enlaces relacionados
  'tools.heading': 'Herramientas interactivas',
  'tools.private': 'Privadas · Sus respuestas se quedan en su dispositivo',
  'tools.open': 'Abrir herramienta',
  'tools.all': 'Todas las herramientas',
  'tools.pageTitle': 'Herramientas para el embarazo y el bebé',
  'tools.pageDescription': '{n} listas, calculadoras y registros gratuitos para familias en los EE. UU., desde antes del embarazo hasta los 3 años. Sus respuestas se quedan en su dispositivo.',
  'related.guides': 'Guías relacionadas',
  'related.tools': 'Herramientas útiles',

  // Varios
  'ui.clear': 'Borrar',
  'ui.cancel': 'Cancelar',
  'ui.yesClear': 'Sí, borrar',
  'ui.progress': 'Su progreso',
  'ui.questionsForVisit': 'Preguntas para mi cita',
  'ui.alsoAvailable': 'También disponible',
  'ui.readGuide': 'Leer la guía',
  'ui.notFound': 'Página no encontrada',
};

export const UI: Record<Locale, Record<UIKey, string>> = { en, es };

/**
 * Look up a UI string. `{name}` placeholders are filled from `vars`.
 * Falls back to English if a Spanish key is ever missing.
 */
export function t(locale: Locale, key: UIKey, vars?: Record<string, string | number>): string {
  let s = UI[locale]?.[key] ?? en[key];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

/** Bound translator: const tr = useTranslations(localeFromPath(Astro.url.pathname)). */
export function useTranslations(locale: Locale) {
  return (key: UIKey, vars?: Record<string, string | number>) => t(locale, key, vars);
}
