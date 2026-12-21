import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

test('all public answers have a localized question, a source and a corresponding translation', () => {
  const root = resolve('dist');
  const domains: string[] = JSON.parse(readFileSync('../data/allowlist.json','utf8')).domains.map((d:{domain:string})=>d.domain);
  const totals = {care:[336,277,252,456],lookup:[2664,4723,3748,7544]};
  const ids = new Set<string>();
  const pages = new Map<string,string>();
  const problems:string[]=[];
  for (const group of ['care','lookup'] as const) for (const [i,size] of totals[group].entries()) {
    const chunks = ['en','es'].map(locale =>
      JSON.parse(readFileSync(resolve(root,'library','20261221',locale+'-'+group+'-'+(i+1)+'.json'),'utf8')));
    for (const data of chunks) {
      expect(data.rows.length).toBe(size);
      for (const source of data.sources) {
        const u=new URL(source);
        if (u.protocol!=='https:' || u.username || u.password ||
          !domains.some(d=>u.hostname===d||u.hostname.endsWith('.'+d))) problems.push(source);
      }
    }
    for (let n=0;n<size;n++){
      const id=chunks[0].rows[n][0];
      if (ids.has(id)||!id.startsWith('MG'+(i+1)+'-')||id!==chunks[1].rows[n][0]) problems.push(id);
      ids.add(id);
      for (const [j,chunk] of chunks.entries()) {
        const [,q,a,t,p,y,refs,path,kind]=chunk.rows[n];
        if (!q.endsWith('?') || (j===1&&!q.includes('¿')) || !a.trim() || !chunk.topics[t] ||
          !chunk.periods[y] || typeof chunk.areas[p]!=='string' || !refs.length ||
          refs.some((ref:number)=>!chunk.sources[ref]) || (kind==='guide')!==Boolean(path)) problems.push(id);
        if (path) {
          const [page,anchor]=path.split('#');
          if(!page.startsWith((j?'/es':'')+'/stage-'+(i+1)+'-') || page.includes('..')) throw Error(path);
          if (!pages.has(page)) pages.set(page,readFileSync(resolve(root,'.'+page,'index.html'),'utf8'));
          if (!pages.get(page)?.includes('id="'+anchor+'"')) problems.push(path);
        }
      }
    }
  }
  expect(problems.slice(0,8)).toEqual([]);
  expect(ids.size).toBe(20000);
  expect(pages.size).toBe(292);
});
