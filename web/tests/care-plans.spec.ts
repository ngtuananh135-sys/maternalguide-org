import { totals } from '../src/lib/library-counts';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { plans, type Group } from '../src/lib/care-plans';

test('Each four-need plan is distinct, bilingual and cited step by step',()=>{
  const path='dist/library/20261221/';
  const read=(lang:string,group:string,n:number)=>JSON.parse(readFileSync(path+lang+'-'+group+'-'+n+'.json','utf8'));
  const norm=(s:string)=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const ids=new Set<string>();
  const questions=[new Set<string>(),new Set<string>()];
  const actions=[new Set<string>(),new Set<string>()];
  const errors:string[]=[];
  let topics=0,steps=0;
  const sizes=[2710,4075,4600,7294];
  for(const [i,count] of sizes.entries()){
    const n=i+1;
    for(const group of ['care','single','lookup'])for(const row of read('en',group,n).rows)ids.add(row[0]);
    const data:Group[][]=['en','es'].map((lang,k)=>{
      for(const row of read(lang,'care',n).rows)questions[k].add(norm(row[1]));
      return read(lang,'plans',n);
    });
    expect(data[0].length).toBe(data[1].length);
    let found=0;
    for(const [j,en] of data[0].entries()){
      const es=data[1][j];
      topics++;
      steps+=en.items.length;
      expect(es.prefix).toBe(en.prefix);
      expect(es.items.length).toBe(en.items.length);
      for(const [a,g] of [en,es].entries()){
        expect(new Set(g.items.map(i=>norm(i.step))).size).toBe(g.items.length);
        expect(new Set(g.items.map(i=>norm(i.label))).size).toBe(g.items.length);
        expect(g.question).toContain('{}');
        for(const [k,item] of g.items.entries()){
          expect(item.code).toBe(en.items[k].code);
          expect(item.refs).toEqual(en.items[k].refs);
          expect(item.refs.length).toBeGreaterThan(0);
          expect(item.step.length).toBeGreaterThan(18);
          expect(item.step.match(/\d+/g)).toEqual(en.items[k].step.match(/\d+/g));
          if(a)expect(item.step).not.toBe(en.items[k].step);
          for(const ref of item.refs){
            const [url,title]=g.sources[ref];
            expect(url).toBe(en.sources[ref][0]);
            expect(url).toMatch(/^https:\/\/(www\.cdc\.gov|womenshealth\.gov)\//);
            expect(title).toBeTruthy();
          }
        }
      }
      const other=plans(es,true);
      for(const p of plans(en,false)){
        const t=other.next().value;
        if(!t||t.id!==p.id||!new RegExp('^MG'+n+'-[0-9a-f]{14}$').test(p.id)||ids.has(p.id))throw Error(p.id);
        ids.add(p.id);
        found++;
        for(const [k,row] of [p,t].entries()){
          const q=norm(row.q);
          const actionsKey=row.plan.steps.map(s=>norm(s.step)).sort().join('|');
          if(!row.q.endsWith('?')||(k===1&&!row.q.includes('¿'))||row.q.includes('{}')||
            row.plan.steps.length!==4||questions[k].has(q)||actions[k].has(actionsKey))errors.push(row.id);
          questions[k].add(q);
          actions[k].add(actionsKey);
        }
      }
      expect(other.next().done).toBe(true);
    }
    expect(found).toBe(count);
  }
  expect(errors.slice(0,5)).toEqual([]);
  expect([topics,steps,ids.size,actions[0].size,actions[1].size]).toEqual([20,263,totals.care[0]+totals.plan[0]+totals.lookup[0],18679,18679]);
});
