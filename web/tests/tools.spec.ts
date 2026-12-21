import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { test } from './fixtures';
import { toolBySlug } from '../src/lib/tool-routes';
import { exerciseDiary } from './diaries';
import { exercisePlanner } from './planners';

// Keep the expected URLs explicit so a missing page fails CI.
const stages = {
  'stage-1-before-pregnancy': ['preconception-checklist', 'insurance-readiness'],
  'stage-2-pregnancy': ['prenatal-timeline', 'fish-and-food-safety', 'hospital-bag-and-birth-plan', 'prenatal-visit-questions', 'activity-log'],
  'stage-3-postpartum': ['newborn-30-day-checklist', 'postpartum-recovery-log', 'milk-storage-labels', 'postpartum-follow-up-planner'],
  'stage-4-baby-0-to-3': [
    'well-child-tracker', 'milestone-tracker', 'car-seat-finder',
    'babyproofing-checklist', 'solids-and-allergen-tracker', 'fever-and-symptom-helper', 'diaper-skin-diary',
  ],
};

async function exercise(page: Page, tool: string, language: string) {
  switch (tool) {
    case 'activity-log':
    case 'postpartum-follow-up-planner':
    case 'diaper-skin-diary':
      await exerciseDiary(page, tool, language, checkPage);
      break;
    case 'postpartum-recovery-log':
    case 'milk-storage-labels':
    case 'prenatal-visit-questions':
      await exercisePlanner(page, tool, language);
      break;
    case 'prenatal-timeline':
      await page.locator('#calc-mode').selectOption('due');
      await page.locator('#calc-date').fill('2028-02-29');
      await page.locator('#calc-btn').click();
      await expect(page.locator('#timeline-summary')).toContainText('2028');
      await expect(page.locator('#timeline-body tr').first()).toBeVisible();
      break;
    case 'well-child-tracker':
      await page.locator('#dob-input').fill('2024-02-29');
      await page.locator('#dob-btn').click();
      await expect(page.locator('#wc-summary')).toContainText('2024');
      await expect(page.locator('#wc-body tr').first()).toBeVisible();
      break;
    case 'fish-and-food-safety': {
      const fish = language === 'es' ? 'Salmón' : 'Salmon';
      const matches = page.locator('#fish-results h2');
      await page.locator('#fish-search').fill('no_such_fish');
      await expect(matches).toHaveCount(0);
      await page.locator('#fish-search').fill(fish);
      await expect(matches).toHaveText([fish]);
      break;
    }
    case 'fever-and-symptom-helper':
      await page.locator('#fh-flags [data-sev="er"]').first().check();
      await expect(page.locator('#fh-result')).toContainText('911');
      break;
    case 'car-seat-finder': {
      const result = page.locator('#cs-result h2');
      const initial = await result.innerText();
      await page.locator('#cs-age').fill('36');
      await page.locator('#cs-wt').fill('40');
      await page.locator('#cs-limit').selectOption('yes');
      await page.locator('#cs-btn').click();
      await expect(result).toBeVisible();
      await expect(result).not.toHaveText(initial);
      break;
    }
    default: {
      // The seven checklists and planners should restore selections locally.
      const first = page.locator('main').getByRole('checkbox').first();
      await expect(first).not.toBeChecked();
      await first.check();
      await page.reload();
      await expect(first).toBeChecked();
    }
  }
}

async function checkPage(page: Page) {
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect.soft(overflow, 'Horizontal overflow in pixels').toBeLessThanOrEqual(1);

  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect.soft(violations.map(({ id, nodes }) => ({
    id, targets: nodes.map(node => node.target), problem: nodes[0].failureSummary,
  }))).toEqual([]);
}

for (const [stage, tools] of Object.entries(stages)) {
  for (const tool of tools) {
    for (const language of ['en', 'es']) {
      const path = '/' + stage + '/tools/' + tool + '/';
      test(language + ' ' + tool, async ({ page, baseURL }) => {
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
        // Never send synthetic tool inputs to analytics or other external services.
        await page.route('**/*', route => {
          const url = new URL(route.request().url());
          if (url.origin === baseURL) return route.continue();
          if (url.hostname === 'fonts.googleapis.com') {
            return route.fulfill({ contentType: 'text/css', body: '' });
          }
          if (url.hostname === 'static.cloudflareinsights.com') {
            return route.fulfill({ contentType: 'text/javascript', body: '' });
          }
          errors.push('Unexpected external request to ' + url.origin);
          return route.abort();
        });
        const current = (language === 'es' ? '/es' : '') + path;
        const other = (language === 'en' ? '/es' : '') + path;
        const response = await page.goto(current);
        expect(response?.status()).toBe(200);
        await expect(page.locator('html')).toHaveAttribute('lang', language + '-US');
        await expect(page.locator('[data-lang-switch] a')).toHaveAttribute('href', other);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://maternalguide.org' + current);
        await expect(page.locator('main h1')).toBeVisible();
        const reading = page.getByRole('region', {
          name: language === 'es' ? 'Guías relacionadas' : 'Related guides', exact: true,
        });
        await expect(reading).toBeVisible();
        const links = reading.getByRole('link');
        const { guideSlugs } = toolBySlug(tool);
        expect(guideSlugs.length).toBeGreaterThan(0);
        await expect(links).toHaveCount(guideSlugs.length);
        for (const [i, slug] of guideSlugs.entries()) {
          const link = links.nth(i);
          const href = await link.getAttribute('href');
          expect(href).toMatch(language === 'es' ? /^\/es\/stage-/ : /^\/stage-/);
          expect(href?.split('/').at(-2)).toBe(slug);
          await expect(page.locator(`main a[href="${href}"]`)).toHaveCount(1);
          const target = await page.request.get(href!, { maxRedirects: 0 });
          expect(target.status()).toBe(200);
          const guide = await page.evaluate(({ html, current }) => {
            const doc = new DOMParser().parseFromString(html, 'text/html');
            return {
              lang: doc.documentElement.lang,
              title: doc.querySelector('h1')?.textContent?.trim(),
              reciprocal: !!doc.querySelector(`main a[href="${current}"]`),
            };
          }, { html: await target.text(), current });
          expect(guide).toEqual({ lang: language + '-US', title: (await link.innerText()).trim(), reciprocal: true });
        }
        await checkPage(page);
        await page.locator('#cookie-decline-btn').click();
        await exercise(page, tool, language);
        await checkPage(page);
        expect(errors).toEqual([]);
      });
    }
  }
}
