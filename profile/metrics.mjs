const day = 86400000;
export const dateKey = t => new Date(t).toISOString().slice(0,10);
export function timeline(days) {
  if(!days.length) throw Error('Empty contribution calendar');
  const d = days.slice().sort((a,b)=>a.date.localeCompare(b.date));
  let total=0, run=0, best=0, start='', end='';
  for(const [i,v] of d.entries()){
    if(!Number.isSafeInteger(v.count)||v.count<0||!Number.isFinite(Date.parse(v.date))) throw Error('Invalid day');
    if(i && Date.parse(v.date)-Date.parse(d[i-1].date)!==day) throw Error('Calendar gap');
    total+=v.count;
    run=v.count?run+1:0;
    if(run>best){best=run;start=d[i-run+1].date; end=v.date;}
  }
  const current=run || (d.at(-1).count===0?d.slice(0,-1).reverse().findIndex(x=>!x.count):0);
  return {days:d,total,best,start,end,current:current<0?d.length-1:current};
}
export function shares(sizes){
  const rows=Object.entries(sizes).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  if(rows.length>6) rows.splice(5,rows.length-5,['Other',rows.slice(5).reduce((s,x)=>s+x[1],0)]);
  const sum=rows.reduce((s,x)=>s+x[1],0);
  const q=rows.map(([name,v])=>({name,exact:v/sum*100,pct:Math.floor(v/sum*100)}));
  const rest=100-q.reduce((s,x)=>s+x.pct,0);
  q.slice().sort((a,b)=>(b.exact-b.pct)-(a.exact-a.pct)).slice(0,rest).forEach(x=>x.pct++);
  return q.filter(x=>x.pct);
}
