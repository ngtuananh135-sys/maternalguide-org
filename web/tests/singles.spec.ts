import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { legacyPlanPrefixes, totals } from '../src/lib/library-counts';

test('Count individual care questions once per bilingual ID, outside plans and lookups', () => {
  const read = (lang:string, section:string, n:number) =>
    JSON.parse(readFileSync('dist/library/20261221/'+lang+'-'+section+'-'+n+'.json','utf8'));
  const normalize = (s:string) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const refs = new Set(['medlineplus.gov','www.cdc.gov','womenshealth.gov']);
  // Restrict the new NIH citations to the reviewed NIDDK pages.
  const niddkPages = new Set([
    'https://www.niddk.nih.gov/health-information/diabetes/diabetes-pregnancy',
    'https://www.niddk.nih.gov/health-information/digestive-diseases/celiac-disease/eating-diet-nutrition',
    'https://www.niddk.nih.gov/health-information/digestive-diseases/celiac-disease/treatment',
    'https://www.niddk.nih.gov/health-information/digestive-diseases/lactose-intolerance/eating-diet-nutrition',
    'https://www.niddk.nih.gov/health-information/digestive-diseases/lactose-intolerance/treatment',
  ]);
  const domains: string[] = JSON.parse(readFileSync('../data/allowlist.json','utf8')).domains.map((d:{domain:string})=>d.domain);
  const prefixes:string[] = [];
  const seen = new Set<string>();
  const totalsByStage = [0,0,0,0,0];
  const errors:string[] = [];
  for(const n of [1,2,3,4]){
    for(const g of read('en','plans',n))prefixes.push(g.prefix);
    for(const name of ['care','lookup']){
      for(const l of ['en','es'])for(const [id,q,a] of read(l,name,n).rows){
        seen.add(id);
        seen.add(normalize(q));
        seen.add(normalize(a));
        if(name==='care' && l==='en')totalsByStage[n]++;
      }
    }
  }
  expect(prefixes).toEqual(legacyPlanPrefixes);
  for(const n of [1,2,3,4]){
    const en = read('en','single',n), es = read('es','single',n);
    expect(en.rows.length).toBeGreaterThan(0);
    expect(en.rows.length).toBe(es.rows.length);
    totalsByStage[n] += en.rows.length;
    for(let i=0;i<en.rows.length;i++){
      const id=en.rows[i][0];
      if(seen.has(id)||prefixes.some(x=>id.startsWith(x))||!new RegExp('^MG'+n+'-[a-f0-9]{14}$').test(id))errors.push(id);
      seen.add(id);
      const digits=(s:string)=>s.match(/\d+/g)?.sort().join('|')||'';
      if(digits(en.rows[i][1]+' '+en.rows[i][2])!==digits(es.rows[i][1]+' '+es.rows[i][2]))errors.push('numbers '+id);
      for(const data of [en,es]){
        const [key,q,a,t,,,links,,kind] = data.rows[i];
        if(key!==id || !q.endsWith('?') || (data===es&&!q.includes('¿')) || !data.topics[t] ||
          !['nlm','practical'].includes(kind) || kind!==en.rows[i][8] || !links.length || a.length<60)errors.push('fields '+id);
        for(const s of [q,a]){
          const text=normalize(s);
          if(seen.has(text))errors.push('duplicate '+id);
          seen.add(text);
        }
        for(const link of links){
          const url=new URL(data.sources[link]);
          const approved = domains.some(d=>url.hostname===d||url.hostname.endsWith('.'+d));
          const reviewed = refs.has(url.hostname)||niddkPages.has(url.href);
          if(url.protocol!=='https:'||url.username||url.password||url.port||!approved||!reviewed)errors.push('source '+id);
        }
      }
    }
  }
  totalsByStage[0]=totalsByStage.reduce((a,b)=>a+b);
  expect(totalsByStage).toEqual(totals.care);
  expect(errors).toEqual([]);
});
