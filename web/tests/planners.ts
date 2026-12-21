import { expect, type Page } from '@playwright/test';

const marker = 'PRIVATE-42 <img src=x>';

export async function exercisePlanner(page: Page, tool: string, language: string) {
  const es = language === 'es';
  const url = page.url();
  await page.evaluate(() => {
    window.print = () => document.body.setAttribute('data-test-print', 'yes');
  });
  const requests: string[] = [];
  page.on('request', req => requests.push(req.url() + (req.postData() || '')));
  const list = page.locator('#entry-list .pl-item');
  const add = page.locator('#entry-add');
  const time = page.locator('#entry-time');
  const error = page.locator('#entry-error');
  const paper = async (id: string) => {
    await page.locator(id).click();
    await expect(page.locator('body')).toHaveAttribute('data-test-print', 'yes');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#pl-clear')).toBeHidden();
    await expect(page.locator('#tool-guides-heading')).toBeHidden();
  };
  const screen = async () => {
    await page.emulateMedia({ media: 'screen' });
    await page.evaluate(() => {
      document.body.removeAttribute('data-test-print');
      window.dispatchEvent(new Event('afterprint'));
    });
  };

  if (tool === 'postpartum-recovery-log') {
    const warning = (es ? '/es' : '') + '/stage-3-postpartum/postpartum-warning-signs/';
    await expect(page.locator('#planner a[href="tel:911"]')).toBeVisible();
    await expect(page.locator('#recovery-help')).toHaveAttribute('href', warning);
    expect(await page.locator('#recovery-help').evaluate(el =>
      !!(el.compareDocumentPosition(document.getElementById('pl-app')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    const reply = await page.request.get(warning, { maxRedirects: 0 });
    expect(reply.status()).toBe(200);
    expect(await reply.text()).toContain('href="' + new URL(url).pathname + '"');
    await page.locator('#contact-0').fill('Test office');
    await page.locator('#phone-0').fill('555-0100');
    await time.fill('2028-03-01T06:10');
    await page.locator('#entry-note').fill('   ');
    await add.click();
    await expect(error).not.toBeEmpty();
    await page.locator('#entry-note').fill(marker);
    await add.click();
    await time.fill('2028-02-29T23:45');
    await page.locator('#entry-note').fill('Earlier');
    await add.click();
    await expect(list.first()).toContainText('Earlier');
    await list.first().getByRole('button').first().click();
    await page.locator('#entry-ask').fill('Edited?');
    await add.click();
    await expect(list).toHaveCount(2);
    await expect(list.first()).toContainText('Edited?');
    await paper('#print-card');
    await expect(page.locator('#card-copy')).toContainText('555-0100');
    await expect(page.locator('#log-sheet')).toBeHidden();
    await screen();
    await paper('#print-log');
    await expect(list.last()).toContainText(marker);
    await expect(list.last()).toBeVisible();
    await expect(page.locator('#card-copy')).toBeVisible();
    await screen();
  } else if (tool === 'milk-storage-labels') {
    await page.locator('#bottle').fill(marker);
    await time.fill('2028-02-29T23:50');
    await add.click();
    await expect(error).toContainText(es ? 'contenido' : 'contents');
    await page.locator('input[value=breast]').check();
    await page.locator('#move-add').click();
    const moves = page.locator('#moves input');
    await moves.nth(0).fill('2028-02-29T00:01');
    await moves.nth(1).fill('Blue bag');
    await add.click();
    await expect(error).not.toBeEmpty();
    await moves.first().fill('2028-03-01T00:01');
    await page.locator('#move-add').click();
    await moves.nth(2).fill('2028-03-01T00:12');
    await moves.nth(3).fill('Box');
    await page.locator('#handoff').fill('2028-03-01T00:10');
    await add.click();
    await expect(error).not.toBeEmpty();
    await expect(list).toHaveCount(0);
    await page.locator('#handoff').fill('2028-03-01T00:15');
    await add.click();
    await page.locator('input[value=formula]').check();
    await expect(page.locator('#when-label')).toContainText(es ? 'preparación' : 'Prepared');
    await page.locator('#bottle').fill('B');
    await time.fill('2028-03-01T02:05');
    await add.click();
    await expect(list).toHaveCount(2);
    await expect(list.first()).toContainText(es ? 'Leche materna' : 'Breast milk');
    await expect(list.first()).toContainText(/mar[^·]*2028 · 00:15/i);
    await expect(list.first()).toContainText('Blue bag');
    await expect(list.last()).toContainText(es ? 'Fórmula infantil' : 'Infant formula');
    await expect(list.last()).not.toContainText('Box');
    await paper('#print-labels');
    await expect(page.locator('#log-sheet h2')).toBeHidden();
    await expect(list.first()).toBeVisible();
    await screen();
    await paper('#print-log');
    await expect(page.locator('#log-sheet h2')).toBeVisible();
    await screen();
    page.once('dialog', d => d.accept());
    await list.last().getByRole('button').last().click();
    await expect(list).toHaveCount(1);
  } else {
    const topics = page.locator('#visit-topics details');
    await expect(topics).toHaveCount(6);
    await expect(topics.locator('input')).toHaveCount(24);
    for (const index of [2, 3]) {
      await topics.nth(index).locator('summary').click();
      await topics.nth(index).locator('input').first().check();
    }
    const rows = page.locator('#visit-list .pl-item');
    const first = topics.nth(2).locator('input').first();
    await rows.first().locator('textarea').fill(marker);
    await rows.first().getByRole('button').nth(1).click();
    await topics.first().locator('input').first().check();
    await expect(topics.first().locator('input').nth(1)).toBeDisabled();
    await expect(rows).toHaveCount(3);
    const mode = page.locator('#visit-language');
    await mode.selectOption(es ? 'en' : 'es');
    await expect(rows.nth(1).locator('textarea')).toHaveValue(marker);
    await mode.selectOption('both');
    for (const lang of ['en', 'es']) {
      await expect(rows.nth(1)).toContainText((await first.getAttribute('data-' + lang))!);
      await expect(rows.nth(1)).toContainText((await first.getAttribute('data-source-' + lang))!);
    }
    await paper('#visit-print');
    await expect(rows.nth(1).locator('.pl-answer')).toBeVisible();
    await expect(rows.nth(1).locator('.pl-answer')).toHaveText(marker);
    await screen();
    await rows.last().getByRole('button').last().click();
    await expect(topics.first().locator('input').nth(1)).toBeEnabled();
  }
  expect(page.url()).toBe(url);
  await expect(page.locator('#pl-app img')).toHaveCount(0);
  expect(requests.filter(request => request.includes('PRIVATE-42'))).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, (window as any).dataLayer]))).not.toContain('PRIVATE-42');
  page.once('dialog', d => d.accept());
  await page.locator('#pl-clear').click();
  await expect(page.locator('#pl-app .pl-item')).toHaveCount(0);
  await expect(page.locator('#pl-app')).not.toContainText(marker);
}
