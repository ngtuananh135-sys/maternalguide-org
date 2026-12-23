import { test } from './fixtures';
import { expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const html = readFileSync('dist/index.html', 'utf8');
const home = 'https://maternalguide.org/';

for (const variant of ['internal', 'preview', 'webdriver', 'test', 'debug', 'bot', 'visitor', 'denied']) {
  test('Analytics gate ' + variant, async ({page, context}) => {
    const tags: string[] = [];
    await context.route('**/*', route => {
      const req = route.request();
      if (req.resourceType() === 'document') return route.fulfill({body:html, contentType:'text/html'});
      if (req.url().includes('googletagmanager.com/gtag/js')) tags.push(req.url());
      return route.abort();
    });
    await page.addInitScript(v => {
      if (v !== 'webdriver') Object.defineProperty(navigator, 'webdriver', {get: () => false});
      Object.defineProperty(navigator, 'userAgent', {get: () => v === 'bot' ? 'Googlebot' : 'Mozilla/5.0 Chrome/132.0'});
      localStorage.setItem('mg_cookie_consent_v1', v === 'denied' ? 'declined' : 'accepted');
    }, variant);
    const tag = () => page.evaluate(() => Boolean((window as any).__mgGaLoaded));
    const suffix = ({internal:'#mg-internal', test:'#mg-test', debug:'?gtm_latency=1'} as Record<string,string>)[variant] || '';
    await page.goto(variant === 'preview' ? 'https://maternalguide-org.pages.dev/' : home + suffix);
    expect(await tag()).toBe(variant === 'visitor');
    if (variant === 'internal') await page.getByText(/Đánh dấu nội bộ/).click();
    if (suffix) {
      await page.goto(home + 'es/');
      expect(await tag()).toBe(false);
    }
    expect(tags.length).toBe(variant === 'visitor' ? 1 : 0);
    if (variant === 'internal') {
      await page.goto(home + '#mg-external');
      await page.getByText(/Bỏ đánh dấu nội bộ/).click();
      await page.goto(home + 'es/');
      expect(await tag()).toBe(true);
      expect(tags).toHaveLength(1);
    }
  });
}
