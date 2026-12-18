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
    blurb: 'Checkups, vaccines, carrier screening, insurance, nutrition and medicines to sort out before you try to conceive.',
    live: true,
  },
  {
    id: 'stage-2',
    path: '/stage-2-pregnancy/',
    name: 'Pregnancy',
    short: 'Stage 2',
    blurb: 'Trimester-by-trimester and week-by-week US prenatal visits, screenings, vaccines (Tdap & RSV), urgent warning signs, and leave rights.',
    live: true,
  },
  {
    id: 'stage-3',
    path: '/stage-3-postpartum/',
    name: 'Postpartum (0–12 weeks)',
    short: 'Stage 3',
    blurb: 'Fourth trimester recovery, ACOG 3-to-12-week checkups, urgent maternal warning signs, mental health support, and breastfeeding.',
    live: true,
  },
  {
    id: 'stage-4',
    path: '/stage-4-baby-0-to-3/',
    name: 'Baby & Toddler (0–3 years)',
    short: 'Stage 4',
    blurb: 'AAP safe sleep & well-child visits, CDC childhood vaccines, starting solids & allergens, fever emergency rules, and milestones.',
    live: true,
  },
] as const;

export function stageById(id: string) {
  return STAGES.find((s) => s.id === id);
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
