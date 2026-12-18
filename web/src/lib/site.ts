import fs from 'node:fs';
import path from 'node:path';

export const SITE = {
  name: 'MaternalGuide.org',
  url: 'https://maternalguide.org',
  email: 'contact@maternalguide.org',
  tagline: 'Independent, non-profit, source-verified guides for US families — from planning a pregnancy to age 3.',
};

export const ANALYTICS = {
  /** GA4 Measurement ID for MaternalGuide.org (overridable via PUBLIC_GA_MEASUREMENT_ID). */
  gaMeasurementId: (import.meta.env.PUBLIC_GA_MEASUREMENT_ID ?? 'G-81PEN3RMYV').trim(),
  /** Optional Google Ads Conversion ID (e.g. AW-1234567890 via PUBLIC_GOOGLE_ADS_ID). */
  googleAdsId: (import.meta.env.PUBLIC_GOOGLE_ADS_ID ?? '').trim(),
  /** Optional Cloudflare Web Analytics token (left empty when Cloudflare Pages auto-inject is enabled). */
  cfBeaconToken: (import.meta.env.PUBLIC_CF_BEACON_TOKEN ?? '').trim(),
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
    bandClass: 'from-brand-900/90 via-brand-900/65 to-transparent',
    tag: 'Immunizations',
  },
  {
    title: 'Safe Sleep & Newborn Care',
    subtitle: 'AAP firm, bare crib & newborn basics',
    href: '/stage-4-baby-0-to-3/safe-sleep-and-newborn-care/',
    image: '/images/topic-sleep-care.jpg',
    imageAlt: 'Newborn baby sleeping safely on their back in a bare wooden crib',
    bandClass: 'from-sage-700/90 via-sage-700/65 to-transparent',
    tag: 'AAP Safe Sleep',
  },
  {
    title: 'Starting Solids & Allergens',
    subtitle: 'Readiness signs, iron-rich foods & peanut timing',
    href: '/stage-4-baby-0-to-3/feeding-solids-and-allergens/',
    image: '/images/topic-nutrition.jpg',
    imageAlt: 'Wholesome bowls of fresh berries, avocado, leafy greens, and steamed vegetables',
    bandClass: 'from-amber-600/90 via-amber-600/65 to-transparent',
    tag: 'Nutrition',
  },
  {
    title: 'Prenatal Visit Schedule',
    subtitle: 'Week-by-week US screenings & labs',
    href: '/stage-2-pregnancy/prenatal-visit-schedule/',
    image: '/images/stage-2-pregnancy.jpg',
    imageAlt: 'Expectant mother in warm sunlight resting hands on her belly',
    bandClass: 'from-slate-900/90 via-slate-900/65 to-transparent',
    tag: 'Prenatal Care',
  },
] as const;

export function stageById(id: string) {
  return STAGES.find((s) => s.id === id);
}

export function guideImage(stage: string, slug: string): { src: string; alt: string } {
  const guidesDir = path.join(process.cwd(), 'public', 'images', 'guides');
  for (const ext of ['webp', 'png', 'jpg']) {
    if (fs.existsSync(path.join(guidesDir, `${slug}.${ext}`))) {
      return {
        src: `/images/guides/${slug}.${ext}`,
        alt: `Editorial health illustration for ${slug.replace(/-/g, ' ')}`,
      };
    }
  }
  if (slug.includes('vaccine') || slug.includes('rsv') || slug.includes('flu')) {
    return { src: '/images/topic-vaccines.jpg', alt: 'Friendly pediatrician with baby and parent' };
  }
  if (slug.includes('insurance') || slug.includes('leave') || slug.includes('medicaid') || slug.includes('disability') || slug.includes('workplace') || slug.includes('paperwork') || slug.includes('pump-act') || slug.includes('aca') || slug.includes('financial')) {
    return { src: '/images/topic-insurance-leave.jpg', alt: 'Expectant couple planning US maternity insurance, leave, and newborn benefits' };
  }
  if (slug.includes('mental') || slug.includes('anxiety') || slug.includes('partner') || slug.includes('miscarriage') || slug.includes('pregnancy-loss')) {
    return { src: '/images/topic-mental-health.jpg', alt: 'Supportive partner offering tea to a resting mother in calm natural light' };
  }
  if (slug.includes('labor') || slug.includes('delivery') || slug.includes('vbac') || slug.includes('breech') || slug.includes('c-section') || slug.includes('perineal') || slug.includes('lochia') || slug.includes('hemorrhage') || slug.includes('recovery') || slug.includes('pelvic')) {
    return { src: '/images/topic-labor-birth.jpg', alt: 'Sunlit hospital birthing suite with hospital bag and newborn bassinet' };
  }
  if (slug.includes('preeclampsia') || slug.includes('diabetes') || slug.includes('glucose') || slug.includes('blood-clots') || slug.includes('anemia') || slug.includes('cholestasis') || slug.includes('thyroid') || slug.includes('chronic') || slug.includes('autoimmune') || slug.includes('seizure') || slug.includes('warning-signs') || slug.includes('red-flags')) {
    return { src: '/images/topic-blood-pressure-medical.jpg', alt: 'Home blood pressure monitor and health notebook on a sunlit bedside table' };
  }
  if (slug.includes('car-seat') || slug.includes('water-safety') || slug.includes('sunscreen') || slug.includes('travel') || slug.includes('hazards')) {
    return { src: '/images/topic-car-seat-safety.jpg', alt: 'Parent safely buckling a toddler into a rear-facing car safety seat' };
  }
  if (slug.includes('illness') || slug.includes('fever') || slug.includes('croup') || slug.includes('ear-infection') || slug.includes('stomach-flu') || slug.includes('hand-foot') || slug.includes('febrile') || slug.includes('allergy') || slug.includes('allergies') || slug.includes('constipation') || slug.includes('diaper-rash') || slug.includes('teething') || slug.includes('colic') || slug.includes('daycare')) {
    return { src: '/images/topic-pediatric-illness.jpg', alt: 'Parent comforting a cozy toddler on a sofa with thermometer and water' };
  }
  if (slug.includes('milestone') || slug.includes('autism') || slug.includes('potty') || slug.includes('tantrum') || slug.includes('vision') || slug.includes('screen-time') || slug.includes('dental')) {
    return { src: '/images/topic-toddler-milestones.jpg', alt: 'Toddler stacking wooden blocks and reading a picture book with a parent' };
  }
  if (slug.includes('checkup') || slug.includes('obgyn') || slug.includes('ultrasound') || slug.includes('genetic') || slug.includes('carrier') || slug.includes('fertility') || slug.includes('ovulation') || slug.includes('pcos') || slug.includes('endometriosis') || slug.includes('fibroids') || slug.includes('ivf') || slug.includes('mfm') || slug.includes('age-35') || slug.includes('sti') || slug.includes('rh-factor') || slug.includes('placenta') || slug.includes('preterm') || slug.includes('multiple') || slug.includes('screening') || slug.includes('well-child')) {
    return { src: '/images/topic-clinic-checkup.jpg', alt: 'OB-GYN doctor speaking warmly with a patient in a bright US clinic room' };
  }
  if (slug.includes('nutrition') || slug.includes('solids') || slug.includes('feeding') || slug.includes('milk') || slug.includes('food') || slug.includes('fish') || slug.includes('formula') || slug.includes('choking') || slug.includes('picky') || slug.includes('vitamin') || slug.includes('folic') || slug.includes('weight') || slug.includes('alcohol') || slug.includes('medication')) {
    return { src: '/images/topic-nutrition.jpg', alt: 'Wholesome fresh foods for maternal and infant nutrition' };
  }
  if (slug.includes('sleep') || slug.includes('tummy') || slug.includes('jaundice') || slug.includes('cord')) {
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
