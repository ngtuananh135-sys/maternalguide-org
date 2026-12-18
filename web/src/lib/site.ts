export const SITE = {
  name: 'MaternalGuide.org',
  url: 'https://maternalguide.org',
  tagline: 'Independent, non-profit, source-verified guides for US families — from planning a pregnancy to age 3.',
};

export const DISCLAIMER_VERSION = '1.0';

export const STAGES = [
  {
    id: 'stage-1',
    path: '/stage-1-before-pregnancy/',
    name: 'Before Pregnancy',
    short: 'Stage 1',
    ageLabel: 'Planning',
    blurb: 'Checkups, vaccines, carrier screening, insurance, nutrition and medicines to sort out before you try to conceive.',
    image: '/images/stage-1-before.jpg',
    imageAlt: 'Young couple smiling and planning together at a sunlit kitchen table',
    accentBar: 'bg-sage-500',
    live: true,
  },
  {
    id: 'stage-2',
    path: '/stage-2-pregnancy/',
    name: 'Pregnancy',
    short: 'Stage 2',
    ageLabel: 'Weeks 1–40',
    blurb: 'Trimester-by-trimester and week-by-week US prenatal visits, screenings, vaccines (Tdap & RSV), urgent warning signs, and leave rights.',
    image: '/images/stage-2-pregnancy.jpg',
    imageAlt: 'Expectant mother gently resting her hands on her baby bump in warm natural light',
    accentBar: 'bg-brand-600',
    live: true,
  },
  {
    id: 'stage-3',
    path: '/stage-3-postpartum/',
    name: 'Postpartum',
    short: 'Stage 3',
    ageLabel: '0–12 Weeks',
    blurb: 'Fourth trimester recovery, ACOG 3-to-12-week checkups, urgent maternal warning signs, mental health support, and breastfeeding.',
    image: '/images/stage-3-postpartum.jpg',
    imageAlt: 'New mother peacefully cradling her sleeping newborn baby in a bright room',
    accentBar: 'bg-amber-500',
    live: true,
  },
  {
    id: 'stage-4',
    path: '/stage-4-baby-0-to-3/',
    name: 'Baby & Toddler',
    short: 'Stage 4',
    ageLabel: '0–3 Years',
    blurb: 'AAP safe sleep & well-child visits, CDC childhood vaccines, starting solids & allergens, fever emergency rules, and milestones.',
    image: '/images/stage-4-baby.jpg',
    imageAlt: 'Happy toddler playing with natural wooden blocks alongside a smiling parent',
    accentBar: 'bg-coral-500',
    live: true,
  },
] as const;

export const FEATURED_TOPICS = [
  {
    title: 'Child Vaccine Schedule (0–3)',
    subtitle: 'CDC routine immunizations & timing',
    href: '/stage-4-baby-0-to-3/child-vaccine-schedule-0-to-3/',
    image: '/images/topic-vaccines.jpg',
    imageAlt: 'Friendly pediatrician smiling with a healthy baby and parent in a bright clinic',
    bandClass: 'from-brand-900/85 via-brand-800/75 to-brand-800/55',
    tag: 'Immunizations',
  },
  {
    title: 'Safe Sleep & Newborn Care',
    subtitle: 'AAP firm, bare crib & newborn basics',
    href: '/stage-4-baby-0-to-3/safe-sleep-and-newborn-care/',
    image: '/images/topic-sleep-care.jpg',
    imageAlt: 'Newborn baby sleeping safely on their back in a bare wooden crib',
    bandClass: 'from-sage-700/85 via-sage-600/75 to-sage-600/55',
    tag: 'AAP Safe Sleep',
  },
  {
    title: 'Starting Solids & Allergens',
    subtitle: 'Readiness signs, iron-rich foods & peanut timing',
    href: '/stage-4-baby-0-to-3/feeding-solids-and-allergens/',
    image: '/images/topic-nutrition.jpg',
    imageAlt: 'Wholesome bowls of fresh berries, avocado, leafy greens, and steamed vegetables',
    bandClass: 'from-amber-600/85 via-amber-500/75 to-amber-500/55',
    tag: 'Nutrition',
  },
  {
    title: 'Prenatal Visit Schedule',
    subtitle: 'Week-by-week US screenings & labs',
    href: '/stage-2-pregnancy/prenatal-visit-schedule/',
    image: '/images/stage-2-pregnancy.jpg',
    imageAlt: 'Expectant mother in warm sunlight resting hands on her belly',
    bandClass: 'from-slate-900/85 via-slate-800/75 to-slate-800/55',
    tag: 'Prenatal Care',
  },
] as const;

export function stageById(id: string) {
  return STAGES.find((s) => s.id === id);
}

export function guideImage(stage: string, slug: string): { src: string; alt: string } {
  if (slug.includes('vaccine')) {
    return { src: '/images/topic-vaccines.jpg', alt: 'Friendly pediatrician with baby and parent' };
  }
  if (slug.includes('nutrition') || slug.includes('solids') || slug.includes('feeding')) {
    return { src: '/images/topic-nutrition.jpg', alt: 'Wholesome fresh foods for maternal and infant nutrition' };
  }
  if (slug.includes('safe-sleep')) {
    return { src: '/images/topic-sleep-care.jpg', alt: 'Newborn baby sleeping safely on their back in a bare crib' };
  }
  const s = stageById(stage);
  return {
    src: s?.image ?? '/images/hero-family.jpg',
    alt: s?.imageAlt ?? 'Warm family health guide illustration',
  };
}

export function guideUrl(stage: string, slug: string) {
  const s = stageById(stage);
  return `${s?.path ?? `/${stage}/`}${slug}/`;
}

export function formatDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  });
}
