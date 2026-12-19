import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === baseURL) return route.continue();
    if (url.hostname === 'fonts.googleapis.com') return route.fulfill({ contentType: 'text/css', body: '' });
    if (url.hostname === 'static.cloudflareinsights.com') return route.fulfill({ contentType: 'text/javascript', body: '' });
    return route.abort();
  });
});

async function checkAccess(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(result.violations.map(v => [v.id, v.nodes[0].target, v.nodes[0].failureSummary])).toEqual([]);
}

for (const prefix of ['', '/es']) {
  const es = !!prefix;
  const lang = es ? 'es' : 'en';
  test(`${lang} home, menu and tool directory`, async ({ page }) => {
    await page.goto(prefix + '/');
    await expect(page.locator('#cookie-consent-banner a')).toHaveAttribute('href', prefix + '/privacy/');
    await expect(page.locator('#cookie-decline-btn')).toHaveText(es ? 'Solo esenciales' : 'Essential only');
    await page.locator('#cookie-decline-btn').click();
    await page.locator('[data-menu-toggle]').click();
    await expect(page.locator('#site-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#site-menu')).toBeHidden();
    await page.locator('main a[href="' + prefix + '/tools/"]').first().click();
    await expect(page.locator('main a[href*="/tools/"]')).toHaveCount(12);
    await checkAccess(page);
  });

  test(`${lang} guide sections and citations`, async ({ page }) => {
    await page.goto(prefix + '/stage-2-pregnancy/prenatal-visit-schedule/');
    await page.locator('#cookie-decline-btn').click();
    for (const id of ['at-a-glance', 'red-flags', 'official-sources']) {
      await page.locator('article header a[href="#' + id + '"]').click();
      await expect(page.locator(':target')).toHaveAttribute('id', id);
      await expect(page.locator('main #' + id)).toBeInViewport();
    }
    const cite = page.locator('a.cite').first();
    await expect(cite).toHaveAccessibleName(es ? /Fuente/ : /Source/);
    await cite.click();
    await expect(page.locator('#official-sources :target')).toBeInViewport();
    await expect(page.locator('[aria-labelledby="related-heading"] a').first()).toHaveAttribute('href', new RegExp('^' + prefix + '/stage-'));
    await checkAccess(page);
  });

  test(`${lang} keyword, age and topic filters`, async ({ page }) => {
    await page.goto(prefix + '/stage-4-baby-0-to-3/');
    await page.locator('#cookie-decline-btn').click();
    await page.locator('a[href="#guide-library"]').click();
    const library = page.locator('#guide-library');
    const cards = library.locator('li:visible');
    const initial = await cards.count();
    expect(initial).toBeGreaterThan(0);
    await expect(library.locator('input')).toBeInViewport();
    await library.locator('input').fill(es ? 'sueño' : 'sleep');
    const matches = await cards.count();
    expect(matches).toBeGreaterThan(0);
    if (es) {
      await library.locator('input').fill('sueno');
      await expect(cards).toHaveCount(matches);
    }
    await library.locator('input').clear();
    await library.locator('select').selectOption({ index: 1 });
    expect(await cards.count()).toBeGreaterThan(0);
    expect(await cards.count()).toBeLessThan(initial);
    await library.locator('[data-age-tab="0-3m"]').click();
    const topic = await library.locator('select').inputValue();
    for (const card of await cards.all()) {
      await expect(card).toHaveAttribute('data-topic', topic);
      await expect(card).toHaveAttribute('data-age-bands', /0-3m|^$/);
    }
    await library.locator('[data-clear]').click();
    await expect(cards).toHaveCount(initial);
    await expect(library.locator('select')).toHaveValue('');
  });

  test(`${lang} Pagefind and source registry`, async ({ page }) => {
    await page.goto(prefix + '/search/');
    await page.locator('#cookie-decline-btn').click();
    await page.locator('#search input').first().fill(es ? 'fiebre' : 'fever');
    await expect(page.locator('.pagefind-ui__result-link').first()).toHaveAttribute('href', new RegExp('^' + prefix + '/stage-'));
    await expect(page.locator('#search')).toContainText(es ? 'Etapa' : 'Stage');
    await expect(page.locator('#search')).toContainText(es ? 'Herramienta' : 'Tool');
    await page.goto(prefix + '/sources/');
    const sources = page.locator('[data-source-list] li:visible');
    const total = await sources.count();
    await page.locator('[data-source-filter] input').fill('CDC');
    expect(await sources.count()).toBeGreaterThan(0);
    expect(await sources.count()).toBeLessThan(total);
  });
}

test('updates link to exact source IDs', async ({ page }) => {
  for (const slug of ['flowers-foods-bread-recall-december-2026', 'us-baby-gear-and-formula-recall-safety-guide']) {
    await page.goto('/updates/' + slug + '/');
    if (await page.locator('#cookie-decline-btn').isVisible()) await page.locator('#cookie-decline-btn').click();
    await page.locator('a.cite').first().click();
    await expect(page.locator('li:target')).toBeInViewport();
    await checkAccess(page);
  }
});

test.describe('Static article discovery', () => {
  test.use({ javaScriptEnabled: false });
  for (const prefix of ['', '/es']) {
    test(`recent articles on ${prefix || '/'} are crawlable without JavaScript`, async ({ page }) => {
      await page.goto(prefix + '/');
      const recent = page.locator('[data-recent-articles]');
      const links = recent.locator('li a');
      const hrefs = await links.evaluateAll(nodes => nodes.map(a => a.getAttribute('href')));
      expect(hrefs.length).toBeGreaterThan(0);
      expect(new Set(hrefs).size).toBe(hrefs.length);
      const guides = hrefs.filter(href => href?.startsWith(prefix + '/stage-'));
      expect(guides.length).toBeGreaterThan(0);
      if (prefix) expect(guides.length).toBe(hrefs.length);
      else expect(hrefs.some(href => href?.startsWith('/updates/'))).toBe(true);
      for (const section of await recent.locator('section').all()) {
        const dates = await section.locator('time').evaluateAll(nodes => nodes.map(t => t.getAttribute('datetime')));
        expect(dates).toEqual([...dates].sort().reverse());
      }
      expect(await page.locator('body').evaluate(body => body.scrollWidth)).toBeLessThanOrEqual(375);
      await page.goto(guides[0]!);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://maternalguide.org' + guides[0]);
    });
  }
});
