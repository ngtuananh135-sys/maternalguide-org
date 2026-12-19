import { test as base, expect, type Page } from '@playwright/test';

// Only track tabs in this test's isolated context, including temporary popups.
// Playwright's built-in fixtures dispose of the context and browser afterwards.
export const test = base.extend<{ ownedTabs: void }>({
  ownedTabs: [async ({ context }, use, testInfo) => {
    const tabs = new Set<Page>();
    const record = (page: Page) => {
      if (tabs.has(page)) return;
      tabs.add(page);
      testInfo.annotations.push({ type: 'tab', description: `${testInfo.testId}/${tabs.size}` });
    };
    context.on('page', record);
    context.pages().forEach(record);
    try {
      await use();
    } finally {
      for (const page of tabs) {
        if (!page.isClosed()) await page.close();
      }
      context.off('page', record);
      expect(context.pages()).toHaveLength(0);
    }
  }, { auto: true }],
});
