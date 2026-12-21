import { plans, type Plan, type Group } from './care-plans';
type Mode = 'care' | 'lookup';
type Row = [string,string,string,number,number,number,number[],string,string,string];
type Chunk = {rows:Row[];areas:string[];periods:string[];topics:string[];sources:string[]};
type Item = ReturnType<typeof unpack> & {plan?:Plan};

function normal(s:string) {
  return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
    .replace(/\bbreastmilk\b/g,'breast milk')
    .replace(/\b(refrigerator|refrigerated)\b/g,'fridge')
    .replace(/\b(nevera|heladera|refrigerada)\b/g,'refrigerador')
    .replace(/\btemp\b/g,'temperature')
    .replace(/\bvisitas prenatales\b/g,'consultas prenatales');
}

function unpack(data:Chunk, stage:number, row:Row) {
  const [id,q,a,t,p,y,refs,path,kind,loc] = row;
  const topic=data.topics[t], area=data.areas[p], period=data.periods[y];
  const alias:Record<string,string>={
    'MG3-e8fd8c53757691':'leftover breast milk unfinished bottle leche materna sobrante sobro sobra restos',
    'MG3-58e1cf42fbf7f4':'milk fridge storage fresh expressed breast milk leche materna refrigerador',
    'MG3-0ac41166b8421c':'milk room temperature breast milk leche materna temperatura ambiente',
    'MG3-8f8908bdb7813c':'thawed breast milk defrosted leche descongelada',
  };
  const headline=normal(q+' '+(alias[id]||''));
  return {id,q,a,topic,area,period,links:refs.map(n=>data.sources[n]),path,kind,loc,stage,
    headline, index:headline+' '+normal([topic,area,period,id,loc].join(' '))};
}

export function startLibrary() {
  const root=document.querySelector<HTMLElement>('#library')!;
  const lang=root.dataset.locale==='es'?'es':'en';
  const es=lang==='es';
  const byId=<T extends HTMLElement=HTMLElement>(s:string)=>document.getElementById('ql-'+s) as T;
  const query=byId<HTMLInputElement>('query'), topic=byId<HTMLSelectElement>('topic');
  const area=byId<HTMLSelectElement>('area'), period=byId<HTMLSelectElement>('period');
  const results=byId('results'), count=byId('count'), range=byId('range');
  const next=byId<HTMLButtonElement>('next'),back=byId<HTMLButtonElement>('back');
  const stages=Array.from(root.querySelectorAll<HTMLButtonElement>('button[data-stage]'));
  const tabs=Array.from(root.querySelectorAll<HTMLButtonElement>('button[data-mode]'));
  const types=Array.from(root.querySelectorAll<HTMLButtonElement>('button[data-type]'));
  let subset='all';
  const selected=new Set<string>();
  const fmt=(v:number)=>v.toLocaleString(es?'es-US':'en-US');
  const node=<K extends keyof HTMLElementTagNameMap>(tag:K,txt='',style='')=>{
    const el=document.createElement(tag);
    if(txt)el.textContent=txt;
    if(style)el.className=style;
    return el;
  };
  const link=(href:string,text:string)=>{
    const a=node('a',text);
    a.href=href;
    if(href.startsWith('https://')){ a.target='_blank'; a.rel='noopener noreferrer'; }
    return a;
  };
  const names=stages.map(s=>s.textContent?.trim().replace(/^[1-4](?=\D)/,'')||'');
  let mode:Mode='care',stage=0,serial=0,page=0,busy=false,opened='';
  let pool:Item[]=[],matches:Item[]=[];
  const pageSize=10;
  const cache=new Map<string,Promise<Item[]>>();
  function get(group:Mode,n:number) {
    const key=lang+'-'+group+'-'+n;
    if(!cache.has(key)){
      const read=async<T>(name:string)=>{
        const r=await fetch('/library/20261221/'+name+'.json',{credentials:'omit'});
        if(!r.ok)throw Error('data');
        return r.json() as Promise<T>;
      };
      const job=Promise.all([read<Chunk>(key), group==='care'?read<Group[]>(lang+'-plans-'+n):[]])
        .then(([data,groups])=>{
          const plain:Item[]=data.rows.map(r=>unpack(data,n,r));
          if(!groups.length)return plain;
          const bundles=groups.map(g=>{
            const topic=normal(g.title);
            return Array.from(plans(g,es),item=>{
              const headline=normal(item.q);
              return {...item,a:'',topic:g.title,area:'',period:'2026-12-21',links:[],
                path:'',kind:'plan',loc:'',stage:n,headline,index:headline+' '+topic+' '+item.id.toLowerCase()};
            });
          });
          // Rotate through topics, varying the starting need instead of showing near-identical neighbors.
          const out:Item[]=[];
          for(let i=0;i<Math.max(...bundles.map(b=>b.length));i++){
            for(const b of bundles)if(i<b.length)out.push(b[(i*(b.length%101===0?1:101))%b.length]);
          }
          // Introduce the plan picker without burying short answers in the feed.
          const feed:Item[]=[];
          let j=0;
          for(const [i,x] of plain.entries()){
            feed.push(x);
            if(i%2===1 && j<out.length)feed.push(out[j++]);
          }
          return feed.concat(out.slice(j));
        })
        .catch(e=>{cache.delete(key);throw e});
      cache.set(key,job);
    }
    return cache.get(key)!;
  }
  let displayedHash=location.hash;
  function address(){
    const hash='#'+mode+'-'+stage+(opened?'-'+opened:'');
    if(location.hash!==hash)history.replaceState(null,'',location.pathname+hash);
    displayedHash=hash;
    document.querySelectorAll<HTMLAnchorElement>('header a[hreflang]').forEach(a=>{
      if(a.pathname.endsWith('/hubs/questions/'))a.hash=hash;
    });
  }
  const options=(field:HTMLSelectElement,values:string[],label:string)=>{
    field.replaceChildren(new Option(label,''));
    for(const s of values) field.add(new Option(s,s));
  };
  const accepts=(x:Item)=>subset==='all'||(subset==='plan')===!!x.plan;
  function builder(){
    const box=byId('needs');
    box.replaceChildren();
    const group=pool.find(x=>x.plan&&x.topic===topic.value)?.plan?.group;
    byId('builder').hidden=mode!=='care'||(!group&&subset!=='plan');
    const hint=byId('hint');
    if(!group){
      hint.textContent=es?'Elija un tema para combinar cuatro necesidades.':'Choose a topic to build a plan for four needs.';
      return;
    }
    hint.textContent=(es?'Elija cuatro necesidades':'Choose four needs')+' · '+selected.size+' / 4';
    for(const item of group.items){
      const btn=node('button',item.label);
      btn.type='button';
      btn.disabled=selected.size===4&&!selected.has(item.code);
      btn.setAttribute('aria-pressed',String(selected.has(item.code)));
      btn.onclick=()=>{
        query.value='';
        if(selected.has(item.code))selected.delete(item.code);else selected.add(item.code);
        builder();
        (box.children[group.items.indexOf(item)] as HTMLButtonElement).focus({preventScroll:true});
        search(selected.size===4?group.prefix+[...selected].sort().join(''):'',false);
      };
      box.append(btn);
    }
  }
  function filters(slot=0){
    selected.clear();
    byId('types').hidden=mode!=='care';
    types.forEach(b=>{b.disabled=busy;b.setAttribute('aria-pressed',String(b.dataset.type===subset))});
    const n=pool.reduce((s,x)=>s+Number(!!x.plan),0);
    byId('singles').textContent=busy?'':fmt(pool.length-n);
    byId('plans').textContent=busy?'':fmt(n);
    const values=(arr:Item[],key:'topic'|'area'|'period')=>Array.from(new Set(arr.map(v=>v[key]).filter(Boolean))).sort((a,b)=>a.localeCompare(b,lang));
    if(slot===0)options(topic,values(pool.filter(accepts),'topic'),es?'Todos los temas':'All topics');
    builder();
    const tt=pool.filter(x=>!topic.value||topic.value===x.topic);
    if(slot<2)options(area,values(tt,'area'),es?'Todos los lugares':'All locations');
    const pp=tt.filter(x=>!area.value||area.value===x.area);
    options(period,values(pp,'period').reverse(),es?'Todos los períodos':'All periods');
    byId('location').hidden=mode==='care'||area.length<2;
    byId('date').hidden=mode==='care'||period.length<3;
  }
  function search(reveal='',scroll=true){
    if(busy)return;
    const text=normal(query.value);
    let words=text.split(' ').filter(Boolean);
    const stop=new Set('how long can does do for stay last good at in the is are to i my a of y la el mi se de es a los las por en que con cuanto tiempo dura puede puedo estar'.split(' '));
    const key=words.filter(s=>!stop.has(s));
    if(key.length)words=key;
    const score=(x:Item)=>x.headline.includes(text)?0:words.every(w=>x.headline.includes(w))?1:2;
    matches=pool.filter(x=>accepts(x)&&(!selected.size||x.plan&&[...selected].every(code=>x.plan!.steps.some(s=>s.code===code)))&&(!area.value||area.value===x.area)&&(!period.value||period.value===x.period)
      &&(!topic.value||topic.value===x.topic)&&words.every(w=>x.index.includes(w)));
    if(text)matches.sort((a,b)=>score(a)-score(b)||Number(!!a.plan)-Number(!!b.plan));
    const pos=reveal?matches.findIndex(r=>r.id===reveal):-1;
    page=pos<0?0:Math.floor(pos/pageSize);
    opened=pos<0?'':reveal;
    paint();
    if(opened&&scroll)results.querySelector('details[open]')?.scrollIntoView({block:'start'});
  }
  function card(x:Item){
    const box=node('details');
    box.dataset.key=x.id;
    const summary=node('summary');
    const info=node('span','','ql-tag');
    info.append(node('b',names[x.stage]),node('span',x.topic));
    if(x.plan)info.append(node('span',es?'Plan combinado':'Combined plan'));
    summary.append(info,node('span',x.q,'ql-title'));
    box.append(summary);
    const body=node('div','','ql-answer');
    if(x.plan){
      const ol=node('ol','','ql-plan');
      ol.setAttribute('role','list');
      for(const step of x.plan.steps){
        const li=node('li');
        li.append(node('strong',step.label),node('p',step.step));
        for(const ref of step.refs){
          const [url,title]=x.plan.group.sources[ref];
          li.append(link(url,title+' ↗'));
        }
        ol.append(li);
      }
      body.append(ol,node('small',es?'Lista parcial para situaciones no urgentes. En una emergencia en EE. UU., llame al 911.':'Focused checklist for non-urgent needs. In a US emergency, call 911.'));
    }else{
      const p=node('p',x.a);
      p.lang=lang;
      body.append(p);
      if(x.path)body.append(link(x.path,es?'Guía completa y señales de alarma →':'Full guide and warning signs →'));
      if(x.kind==='nlm'){
        body.append(node('p',es?'Cortesía de MedlinePlus, Biblioteca Nacional de Medicina de EE. UU.':'Courtesy of MedlinePlus from the National Library of Medicine','ql-credit'));
      }
      const line=node('div','','ql-sources');
      line.append(node('strong',(es?'Fuentes':'Sources')+' · '+x.period));
      x.links.forEach((url,i)=>{
        const u=new URL(url);
        const site=u.hostname.replace(/^www\./,'');
        const src=link(url,'['+(i+1)+'] '+site+' ↗');
        src.title=decodeURI(u.pathname);
        line.append(src);
      });
      body.append(line);
      if(x.loc)body.append(node('small',x.loc));
    }
    const actions=node('div','','ql-actions');
    const other=link((es?'':'/es')+'/hubs/questions/#'+mode+'-'+stage+'-'+x.id,es?'English':'Español');
    other.lang=es?'en':'es';
    const copy=node('button',es?'Copiar enlace':'Copy link','ql-link');
    copy.type='button';
    copy.onclick=async()=>{
      const url=location.origin+location.pathname+'#'+mode+'-'+stage+'-'+x.id;
      try{await navigator.clipboard.writeText(url);copy.textContent=es?'Enlace copiado':'Link copied'}
      catch{const input=node('input');input.value=url;input.readOnly=true;input.setAttribute('aria-label',es?'Enlace':'Link');copy.replaceWith(input);input.select()}
    };
    actions.append(other,copy);
    body.append(actions);
    box.append(body);
    box.open=opened===x.id;
    box.addEventListener('toggle',()=>{
      // A pending toggle from the previous results must never overwrite a newly followed link.
      if(!box.isConnected || location.hash!==displayedHash || busy)return;
      if(box.open)opened=x.id;
      else if(opened===x.id)opened='';
      address();
    });
    return box;
  }
  function paint(){
    const size=matches.length,start=page*pageSize, end=Math.min(start+pageSize,size);
    count.textContent=fmt(size)+' '+(es?(size===1?'resultado':'resultados'):(size===1?'result':'results'));
    range.textContent=size?fmt(start+1)+'–'+fmt(end)+' / '+fmt(size):'';
    results.replaceChildren(...matches.slice(start,end).map(card));
    if(!size){
      results.append(node('p',es?'Pruebe otra palabra, quite los filtros o cambie de sección.':'Try another word, clear filters or switch sections.','ql-empty'));
    }
    byId('pages').hidden=size<=pageSize;
    byId('page').textContent=(page+1)+' / '+Math.ceil(size/pageSize);
    back.disabled=page===0;next.disabled=end>=size;
    address();
  }
  function examples(){
    const care=mode==='care';
    const ideas=care
      ? (es?[['Leche sobrante','Ácido fólico','Consultas prenatales','Boca abajo'],['Ácido fólico','Fertilidad','Varicela'],['Consultas prenatales','Diabetes','Ecografía'],['Leche sobrante','Refrigerador','Mastitis'],['Boca abajo','Vacunas','Sueño']]:
        [['Leftover milk','Folic acid','Prenatal visits','Tummy time'],['Folic acid','Fertility','Chickenpox'],['Prenatal visits','Diabetes','Ultrasound'],['Leftover milk','Fridge','Mastitis'],['Tummy time','Vaccines','Sleep']])
      : (es?[['California','Cesáreas','Peso','2025'],['Óvulos','Embriones','Florida'],['Cesáreas','Texas','2025'],['Lactancia','New York','2024'],['Perímetro','Peso','Vacunas']]:
        [['California','C-section','Weight','2025'],['Egg freezing','Embryos','Florida'],['C-section','Texas','2025'],['Breastfeeding','New York','2024'],['Head circumference','Weight','Vaccination']]);
    const box=byId('examples');
    box.hidden=subset==='plan';
    box.replaceChildren(document.createTextNode(es?'Pruebe':'Try'));
    for(const t of ideas[stage]){
      const btn=node('button',t);
      btn.type='button';
      btn.onclick=()=>{filters();query.value=t;search()};
      box.append(btn);
    }
  }
  async function load(reveal=''){
    const seq=++serial;
    busy=true;
    pool=[];opened='';query.value='';
    const care=mode==='care';
    tabs.forEach(s=>s.setAttribute('aria-pressed',String(s.dataset.mode===mode)));
    stages.forEach(s=>s.setAttribute('aria-pressed',String(Number(s.dataset.stage)===stage)));
    query.placeholder=care?(es?'Busque una pregunta o un tema':'Search a question or topic'):(es?'Busque un lugar, un centro o una medida':'Search a place, facility or measure');
    byId('note').textContent=care
      ? (es?'Información educativa. En una emergencia en EE. UU., llame al 911.':'For education only. In a US emergency, call 911.')
      : (es?'Consulte el período de cada dato. Confirme los servicios actuales con el centro. Las tasas y los percentiles no son metas personales.':'Check the period on each record. Confirm current services with the facility. Rates and percentiles are not individual targets.');
    filters();topic.disabled=true;
    byId('examples').replaceChildren();range.textContent='';
    count.textContent=es?'Cargando…':'Loading…';
    results.replaceChildren();byId('pages').hidden=true;
    try{
      const chunks=await Promise.all((stage?[stage]:[1,2,3,4]).map(n=>get(mode,n)));
      if(seq!==serial)return;
      // Interleave stages so the first page covers the entire family journey.
      const max=Math.max(...chunks.map(c=>c.length));
      for(let i=0;i<max;i++)for(const c of chunks)if(c[i])pool.push(c[i]);
      busy=false;topic.disabled=false;
      filters();examples();search(query.value?'':reveal);
    }catch{
      if(seq!==serial)return;
      busy=false;
      count.textContent=es?'No se pudo cargar la biblioteca.':'The library could not load.';
      const retry=node('button',es?'Reintentar':'Try again','ql-link');
      retry.onclick=()=>load(reveal);
      results.replaceChildren(retry);
    }
  }
  for(const btn of types)btn.onclick=()=>{
    subset=btn.dataset.type!;
    query.value='';
    filters();examples();search();
  };
  for(const btn of tabs)btn.onclick=()=>{subset='all';mode=btn.dataset.mode as Mode;load()};
  for(const btn of stages)btn.onclick=()=>{stage=Number(btn.dataset.stage);load()};
  query.oninput=()=>{
    if(selected.size){selected.clear();builder()}
    search();
  };
  query.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&!event.isComposing&&!busy){
      count.focus();
      count.scrollIntoView({block:'start'});
    }
  });
  topic.onchange=()=>{if(subset==='plan')query.value='';filters(1);search()};
  area.onchange=()=>{filters(2);search()};
  period.onchange=()=>search();
  byId('reset').onclick=()=>{query.value='';filters();search();query.focus()};
  function go(dir:number){page+=dir;opened='';paint();count.focus();count.scrollIntoView({block:'start'})}
  next.onclick=()=>go(1);
  back.onclick=()=>go(-1);
  const fromURL=()=>{
    const m=location.hash.match(/^#(care|lookup)-([0-4])(?:-(MG[1-4]-[a-f0-9]{14}))?$/);
    if(location.hash==='#main' && (busy||pool.length))return;
    subset='all';
    mode=m?.[1]==='lookup'?'lookup':'care';
    stage=Number(m?.[2]||0);
    load(m?.[3]||'');
  };
  byId('app').hidden=false;
  window.addEventListener('hashchange',fromURL);
  fromURL();
}
