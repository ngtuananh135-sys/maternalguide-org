import { toolRoutes } from './tool-routes';
// Locale-aware helpers that depend on site data (stages, core routes).
// Kept apart from i18n.ts so the UI dictionary stays free of site imports.
import { STAGES, stageById, guideUrl } from './site';
import { type Locale, type UIKey, DEFAULT_LOCALE, localizePath, stripLocale, t } from './i18n';

/** Pages that exist in BOTH English and Spanish (unprefixed EN paths). */
export const CORE_PATHS: readonly string[] = [
  '/',
  '/about/',
  '/sources/',
  '/search/',
  '/privacy/',
  '/tools/',
  '/hubs/',
  '/hubs/how/',
  '/hubs/questions/',
  '/hubs/insurance-and-benefits/',
  '/hubs/medication-and-food-safety/',
  '/hubs/vaccines-and-screenings/',
  ...toolRoutes.map(({ path }) => path),
  ...STAGES.map((s) => s.path),
];

/** Normalize a pathname to the site's trailing-slash form. */
function withSlash(p: string): string {
  return p.endsWith('/') ? p : `${p}/`;
}

/** True when the (EN or ES) pathname is a core page that has both language versions. */
export function isCorePath(pathname: string): boolean {
  return CORE_PATHS.includes(withSlash(stripLocale(pathname)));
}

/** hreflang alternates for a core page, or undefined for any other page. */
export function coreAlternates(pathname: string): { en: string; es: string } | undefined {
  if (!isCorePath(pathname)) return undefined;
  const base = withSlash(stripLocale(pathname));
  return { en: base, es: localizePath(base, 'es') };
}

/**
 * Where the language switcher should send the reader so it never lands on a 404:
 * core pages map 1:1; anything under a stage (guides) falls back to that
 * stage's hub in the target language; everything else falls back to home.
 */
export function switchLanguageHref(pathname: string, target: Locale): string {
  const base = withSlash(stripLocale(pathname));
  if (CORE_PATHS.includes(base)) return localizePath(base, target);
  const stage = STAGES.find((s) => base.startsWith(s.path));
  return localizePath(stage ? stage.path : '/', target);
}

const STAGE_ES: Record<string, { short: string; blurb: string; imageAlt: string }> = {
  'stage-1': {
    short: 'Etapa 1',
    blurb: 'Chequeos, vacunas, pruebas de portador genético, seguro médico, nutrición y medicamentos que conviene revisar antes de intentar quedar embarazada.',
    imageAlt: 'Pareja joven sonriendo y haciendo planes juntos en una mesa de cocina iluminada por el sol',
  },
  'stage-2': {
    short: 'Etapa 2',
    blurb: 'Consultas prenatales en los EE. UU. por trimestre y por semana, pruebas de detección, vacunas (Tdap y VSR), señales de alerta urgentes y derechos de licencia.',
    imageAlt: 'Futura mamá con las manos sobre su vientre bajo una luz natural cálida',
  },
  'stage-3': {
    short: 'Etapa 3',
    blurb: 'Recuperación en el “cuarto trimestre”, chequeos de ACOG entre las 3 y 12 semanas, señales de alerta maternas urgentes, apoyo de salud mental y lactancia.',
    imageAlt: 'Mamá reciente abrazando con calma a su bebé recién nacido dormido en una habitación luminosa',
  },
  'stage-4': {
    short: 'Etapa 4',
    blurb: 'Sueño seguro y consultas de niño sano de la AAP, vacunas infantiles de los CDC, inicio de alimentos sólidos y alérgenos, reglas de emergencia por fiebre e hitos del desarrollo.',
    imageAlt: 'Niño pequeño feliz jugando con bloques de madera junto a su mamá o papá sonriente',
  },
};

export type LocalizedStage = {
  id: string;
  path: string;
  name: string;
  short: string;
  ageLabel: string;
  blurb: string;
  image: string;
  imageAlt: string;
  accentBar: string;
  live: boolean;
};

/** A stage with its labels and path in the requested locale. */
export function localizedStage(id: string, locale: Locale = DEFAULT_LOCALE): LocalizedStage | undefined {
  const s = stageById(id);
  if (!s) return undefined;
  const base: LocalizedStage = {
    id: s.id, path: s.path, name: s.name, short: s.short, ageLabel: s.ageLabel,
    blurb: s.blurb, image: s.image, imageAlt: s.imageAlt, accentBar: s.accentBar, live: s.live,
  };
  if (locale === DEFAULT_LOCALE) return base;
  const n = s.id.slice(-1) as '1' | '2' | '3' | '4';
  const es = STAGE_ES[s.id];
  return {
    ...base,
    path: localizePath(s.path, locale),
    name: t(locale, `stage.${n}.name` as UIKey),
    ageLabel: t(locale, `stage.${n}.age` as UIKey),
    short: es?.short ?? s.short,
    blurb: es?.blurb ?? s.blurb,
    imageAlt: es?.imageAlt ?? s.imageAlt,
  };
}

/** All stages, localized. */
export function localizedStages(locale: Locale = DEFAULT_LOCALE): LocalizedStage[] {
  return STAGES.map((s) => localizedStage(s.id, locale)!);
}

/** Guide URL in the requested locale: /stage-1-before-pregnancy/x/ or /es/stage-1-before-pregnancy/x/. */
export function localizedGuideUrl(stage: string, slug: string, locale: Locale = DEFAULT_LOCALE): string {
  return localizePath(guideUrl(stage, slug), locale);
}
