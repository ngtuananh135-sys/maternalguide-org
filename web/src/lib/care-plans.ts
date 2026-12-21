// Reviewed bilingual blocks share immutable group prefixes and local step codes.
// Each unordered set of four needs belongs to one group and has one permalink.
export type Step = {code:string; label:string; step:string; refs:string[]};
export type Group = {
  prefix:string; title:string; question:string;
  items:Step[]; sources:Record<string,[string,string]>;
};
export type Plan = {group:Group; steps:Step[]};

export function* plans(group:Group, es:boolean) {
  const items=group.items, n=items.length;
  for(let a=0;a<n-3;a++) for(let b=a+1;b<n-2;b++)
    for(let c=b+1;c<n-1;c++) for(let d=c+1;d<n;d++) {
      const steps=[items[a],items[b],items[c],items[d]];
      const labels=steps.map(s=>s.label);
      const last=labels.pop()!;
      const joiner=es?(/^(?:i|hi)[^aeiou]/i.test(last)?' e ':' y '):', and ';
      const q=group.question.replace('{}',labels.join(', ')+joiner+last);
      const id=group.prefix+steps.map(s=>s.code).join('');
      yield {id,q,plan:{group,steps}};
    }
}
