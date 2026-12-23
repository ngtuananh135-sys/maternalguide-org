import {test} from './fixtures';
import {expect} from '@playwright/test';
import {readFileSync} from 'node:fs';

for (const lang of ['', 'es/']) {
  for (const path of ['stage-2-pregnancy/prenatal-visit-schedule', 'stage-3-postpartum/pumping-and-breast-milk-storage-cdc-rules']) {
    test('Consent and chart ' + lang + path, async ({page,context}) => {
      const html = readFileSync('dist/' + lang + path + '/index.html','utf8');
      await page.setViewportSize({width:390,height:844});
      await context.route('**/*', r => r.request().resourceType() === 'document'
        ? r.fulfill({body:html,contentType:'text/html'}) : r.abort());
      await page.addInitScript(()=>{
        Object.defineProperty(navigator,'webdriver',{get:()=>false});
        Object.defineProperty(navigator,'userAgent',{get:()=> 'Mozilla/5.0 Chrome/132.0'});
      });
      await page.clock.install();
      await page.goto('https://maternalguide.org/'+lang+path+'/');
      const jump = page.getByRole('link',{name:/^(Visit schedule|Storage chart|Calendario de consultas|Tabla de conservación)$/});
      expect(await jump.evaluate((a:any)=>!!document.getElementById(decodeURIComponent(a.hash.slice(1))))).toBe(true);
      const deep = () => page.evaluate(()=> (window as any).dataLayer?.filter((x:any)=>x[1]==='engaged_guide_read').length || 0);
      const scroll = () => page.evaluate(()=>{window.scrollTo(0,document.documentElement.scrollHeight);window.dispatchEvent(new Event('scroll'));});
      await scroll();
      await page.clock.runFor(46000);
      expect(await deep()).toBe(0);
      await page.locator('#cookie-accept-btn').evaluate((b:HTMLElement)=>b.click());
      await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
      await page.clock.runFor(46000);
      await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:false});document.dispatchEvent(new Event('visibilitychange'))});
      await scroll();
      await page.clock.runFor(44000);
      expect(await deep()).toBe(0);
      await page.clock.runFor(2000);
      expect(await deep()).toBe(1);
      await scroll();
      await page.clock.runFor(46000);
      expect(await deep()).toBe(1);
    });
  }
}
