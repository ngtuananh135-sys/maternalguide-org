import { totals } from '../src/lib/library-counts';
import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { test } from './fixtures';

for (const loc of ['en','es']) {
  const es=loc==='es';
  const prefix=es?'/es':'';
  const url=prefix+'/hubs/questions/';
  test(loc+' family library, independent groups and bilingual permalinks',async ({page,baseURL})=>{
    test.setTimeout(90000);
    const errors:string[]=[];
    page.on('pageerror',err=>errors.push(String(err)));
    await page.route('**/*',route=>{
      const u=new URL(route.request().url());
      if(u.origin===baseURL)return route.continue();
      return route.abort();
    });
    await page.goto(prefix+'/stage-3-postpartum/');
    await page.locator('main a[href$="questions/#care-3"]').click();
    const count=page.locator('#ql-count');
    const verify=async (n:number)=>expect.poll(async()=>Number((await count.innerText()).replace(/\D/g,''))).toEqual(n);
    await verify(totals.care[3]);
    const term=page.locator('#ql-query');
    await term.fill(es?'leche materna sobrante':'leftover breast milk');
    const first=page.locator('#ql-results details').first();
    await expect(first).toHaveAttribute('data-key','MG3-e8fd8c53757691');
    await first.locator('summary').click();
    await expect(first.locator('.ql-answer')).toContainText(es?'2 horas siguientes al final de la toma':'2 hours of the end of the feed');
    await expect(first.locator('.ql-sources a').first()).toHaveAttribute('href',/cdc.gov.*faqs/);
    const audit=await new AxeBuilder({page}).include('#library').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    expect(audit.violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary])).toEqual([]);
    await first.locator('.ql-actions a').click();
    await expect(page.locator('details[open] .ql-answer')).toContainText(es?'end of the feed':'al final de la toma');
    await page.goto(url);
    await verify(totals.care[0]);
    await page.click('[data-mode="plan"]');
    await verify(18679);
    await page.selectOption('#ql-topic',{label:es?'Leche materna y vuelta al trabajo':'Breast milk and returning to work'});
    await verify(3060);
    const choices=page.locator('#ql-needs button');
    for(const i of [16,13,12,5])await choices.nth(i).click();
    await verify(1);
    await expect(first.locator('li')).toHaveCount(4);
    await expect(first.locator('.ql-plan')).toContainText(es?'al final de la toma':'finishes feeding');
    for(const li of await first.locator('li').all())await expect(li.locator('a').first()).toHaveAttribute('href',/^https:/);
    await expect(choices.nth(0)).toBeDisabled();
    const planId=await first.getAttribute('data-key');
    await choices.nth(16).click();
    await verify(15);
    await choices.nth(16).click();
    await verify(1);
    await expect(first).toHaveAttribute('data-key',planId!);
    for(const width of [320,375,768,1280]){
      await page.setViewportSize({width,height:850});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    const checked=await new AxeBuilder({page}).include('#library').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    expect(checked.violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary])).toEqual([]);
    await first.locator('.ql-actions a').click();
    await expect(page.locator('details[open]')).toHaveAttribute('data-key',planId!);
    await expect(page.locator('details[open] .ql-plan')).toContainText(es?'finishes feeding':'al final de la toma');
    await page.goto(url);
    await verify(totals.care[0]);
    for(const [name,counts] of [['care',totals.care],['lookup',[18679,2664,4723,3748,7544]]] as const){
      await page.locator('[data-mode="'+name+'"]').click();
      for(const i of [1,2,3,4,0]){
        await page.locator('#library [data-stage="'+i+'"]').click();
        await verify(counts[i]);
        for(const btn of await page.locator('#ql-examples button').all()){
          await btn.click();
          expect(await page.locator('#ql-results details').count(),await btn.innerText()).toBeGreaterThan(0);
        }
      }
      await page.click('#ql-reset');
      await page.click('#ql-next');
      await expect(page.locator('#ql-page')).toHaveText(/^2 /);
      await page.click('#ql-back');
    }
    await page.selectOption('#ql-area','California');
    await expect(first).toContainText(/California|CA /);
    await term.fill('zzzzxzxqz');
    await expect(page.locator('.ql-empty')).toBeVisible();
    await page.click('#ql-reset');
    await verify(18679);
    for(const width of [320,375,768,1280]){
      await page.setViewportSize({width,height:850});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await first.locator('summary').click();
    await page.goto(url+'#care-3-MG3-601b56f95b8ff6');
    await verify(totals.care[3]);
    await expect(page.locator('#ql-results details[open]')).toContainText('38°C');
    await page.goto(url+'#care-3-MG3-00e13e060d0e11');
    await expect(page.locator('details[open] .ql-plan li')).toHaveCount(4);
    await expect(page).toHaveURL(/#plan-3-MG3-00e13e060d0e11$/);
    expect(errors).toEqual([]);
  });
}
