import {readFile,writeFile,mkdir,readdir,unlink} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import * as icons from 'simple-icons';
import subset from 'subset-font';
import {timeline,shares,dateKey} from './metrics.mjs';
const local=path=>new URL(path,import.meta.url);
const read=async path=>JSON.parse(await readFile(local(path),'utf8'));
const cfg=await read('config.json'), portrait=await read('portrait.json');
const require=createRequire(import.meta.url);
const mono=await readFile(require.resolve('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2'));
const themes={
  dark:{bg:'#101614',panel:'#151e1b',line:'#293831',dim:'#a6b8ae',ink:'#f1f7f1',acid:'#c2f968',grid:['#1d2a25','#2d4434','#416b39','#77ad42','#bafa61'],face:['#203329','#365235','#50703a','#739540','#9cc94d','#c5ed75','#e5ffb8'],colors:['#bbf760','#6fd5c2','#8ea9ff','#e9c379','#f99780','#b59abf']},
  light:{bg:'#f7faf1',panel:'#eff4e9',line:'#d6e2cf',dim:'#465b4e',ink:'#13251e',acid:'#356819',grid:['#e3ebdc','#cfdfb5','#9fc97a','#599b33','#326c18'],face:['#152b21','#254332','#3a5e37','#56783b','#7e9e4b','#a8c66c','#d9edaf'],colors:['#477d25','#148071','#536fc2','#af731e','#c85542','#81548e']}
};
let data;
try{data=await read('data/github.json');}catch(e){if(e.code!=='ENOENT')throw e;}
if(data&&data.username!==cfg.username) throw Error('Snapshot belongs to a different account');
const sample=!data;
if(sample){
  const days=Array.from({length:365},(_,i)=>({date:dateKey(Date.UTC(2026,11,24)-(364-i)*86400000),count:i%13===0||i%17<2?0:((i*37+i*i*11)%7)+1}));
  data={stats:[248,32,15,48,16],calendar:timeline(days),languages:shares({TypeScript:49,JavaScript:31,CSS:11,HTML:6,Java:3})};
}
if(portrait.length!==40||!portrait.every(row=>/^[0-7]{40}$/.test(row)))throw Error('Invalid portrait grid');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const text=(x,y,v,size,c,anchor='start')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="${anchor}">${esc(v)}</text>`;
const box=(x,y,w,h,c,r=0,other='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${other}/>`;
const path=(d,c,width=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const group=(s,cl='rise',delay=0)=>`<g class="${cl}" style="animation-delay:${(delay-4.8).toFixed(2)}s">${s}</g>`;
const grid=(x,y,n,col)=>box(x,y,n,n,col,n*.18);
const title=(p,s)=>grid(38,38,16,p.acid)+text(72,56,s,31,p.ink);
const number=n=>n.toLocaleString('en-US');
const note=(p,x)=>sample?text(x,55,'Sample data',22,p.dim,'end'):'';
const css=`
text{font-family:Profile,'DejaVu Sans Mono',monospace;font-weight:600}
.rise,.flip,.drop,.pulse,.reveal{transform-box:fill-box;transform-origin:center;animation:in 12s infinite both}
.flip{animation-name:turn}.drop{animation-name:fall}.pulse{animation-name:glow}.reveal{animation-name:draw}
@keyframes in{0%,2%{opacity:0;transform:scale(.2)}9%,89%{opacity:1;transform:scale(1)}96%,100%{opacity:0;transform:scale(.2)}}
@keyframes turn{0%,2%{opacity:0;transform:scaleX(.05)}9%,89%{opacity:1;transform:scaleX(1)}96%,100%{opacity:0;transform:scaleX(.05)}}
@keyframes fall{0%,2%{opacity:0;transform:translateY(-42px)}10%,89%{opacity:1;transform:translateY(0)}96%,100%{opacity:0;transform:translateY(-20px)}}
@keyframes glow{0%,2%{opacity:0}8%,89%{opacity:1}14%{opacity:.78}20%{opacity:1}96%,100%{opacity:0}}
@keyframes draw{0%,2%{opacity:0;transform:scaleY(0);transform-origin:top}16%,89%{opacity:1;transform:scaleY(1);transform-origin:top}96%,100%{opacity:0;transform:scaleY(0);transform-origin:top}}
@media(prefers-reduced-motion:reduce){.rise,.flip,.drop,.pulse,.reveal{animation:none!important;opacity:1;transform:none}}
`;
const cards=new Map(), output=new Map(), fonts=new Map();
function add(id,w,h,alt,fn,url=''){cards.set(id,{w,h,alt,fn,url});}
const letters={
  U:'10001 10001 10001 10001 10001 10001 01110',
  T:'11111 00100 00100 00100 00100 00100 00100',
  K:'10001 10010 10100 11000 10100 10010 10001',
  A:'01110 10001 10001 11111 10001 10001 10001',
  R:'11110 10001 10001 11110 10100 10010 10001',
  S:'01111 10000 10000 01110 00001 00001 11110',
  H:'10001 10001 10001 11111 10001 10001 10001'
};
add('header',1280,420,cfg.displayName+' — '+cfg.role+' · '+cfg.location,p=>{
  let out=box(29,29,362,362,p.line,17);
  out+=box(30,30,360,360,p.panel,16);
  for(let y=0;y<40;y++)for(let x=0;x<40;x++){
    const v=Number(portrait[y][x]);
    const t=grid(31.1+x*9,31.1+y*9,6.9,v?p.face[v-1]:p.grid[0]);
    out+=v?group(t,'rise',(x+y)*.019):t;
  }
  const names=cfg.name.split('').map(c=>letters[c]?.split(' '));
  const rows=Array.from({length:7},(_,i)=>names.map(n=>n[i]).join('0'));
  out+=text(444,79,cfg.displayName,27,p.ink)+text(1240,79,'@'+cfg.username,24,p.dim,'end');
  const step=Math.min(19,792/rows[0].length);
  for(let y=0;y<7;y++)for(let x=0;x<rows[y].length;x++){
    const dx=444+x*step,dy=116+y*step;
    out+=grid(dx,dy,step-3,p.grid[Math.floor((Math.sin(x*17+y*11.6)+1)*.97)]);
    if(rows[y][x]==='1') out+=group(grid(dx,dy,step-3,p.acid),'pulse',.5+x*.038+y*.02);
  }
  out+=text(444,319,cfg.role,40,p.ink);
  out+=grid(445,352,14,p.acid)+text(476,366,cfg.location,25,p.dim);
  return out;
});
add('about',1280,360,cfg.about.map(a=>a[1]).join(' '),p=>{
  let out=title(p,'About')+text(1240,56,'git log --graph',23,p.dim,'end');
  out+=group(path('M46 111V303',p.grid[3],4),'reveal');
  cfg.about.forEach(([label,line],i)=>{
    const y=113+i*62;
    const hex=createHash('sha1').update(line).digest('hex').slice(0,7);
    out+=group(grid(35,y-11,22,p.acid)+text(78,y+9,hex,24,p.acid)+ text(224,y+9,line,24,p.ink)+text(1238,y+9,label,23,p.dim,'end'),'rise',.36*i);
  });
  return out;
});
const logo=(n,x,y,s,c)=>{
  const d=icons['si'+n]?.path;
  if(d)return `<path fill="${c}" transform="translate(${x} ${y}) scale(${s/24})" d="${d}"/>`;
  if(n==='in')return text(x+s/2,y+s*.81,'in',s*1.05,c,'middle');
  return path(`M${x} ${y+6}h${s}v${s-12}h-${s}Z m0 0l${s/2} ${(s-12)*.6}l${s/2} -${(s-12)*.6}`,c,3);
};
add('stack',1280,398,'Tools: '+cfg.stack.map(a=>a[0]).join(', '),p=>{
  let out=title(p,'Tech stack');
  cfg.stack.forEach(([name,icon],i)=>{
    const x=34+(i%8)*153,y=87+Math.floor(i/8)*146;
    out+=group(box(x,y,140,132,p.panel,13)+logo(icon,x+44,y+18,52,p.acid)+text(x+70,y+106,name,20,p.ink,'middle'),'flip',i*.112);
  });
  return out;
});
const art={
  canvas:['111111111','100000001','100440001','104004001','100004001','100000220','100000212','111110022','000000002'],
  tasks:['111111111','100000001','102011101','100000001','102011101','100000001','104011101','100000001','111111111'],
  cube:['000010000','001141100','112222211','122212221','122212221','122212221','112212211','001111100','000010000'],
  chat:['111111100','100000100','102220100','100000100','111100111','010100001','000104401','000100001','000111101']
};
const wrap=(str,len)=>str.split(' ').reduce((lines,w)=>{
  if((lines.at(-1)+' '+w).length<=len)lines[lines.length-1]=(lines.at(-1)+' '+w).trim();
  else lines.push(w);
  return lines;
},['']);
cfg.projects.forEach((v,i)=>{
  add('project-'+i,630,270,v.name+' — '+v.description+' '+v.tags.join(', '),p=>{
    let out=box(30,29,84,84,p.panel,12);
    for(const [yy,row] of art[v.art].entries())for(const [xx,k] of [...row].entries()){
      if(k==='0')continue;
      out+=group(grid(38+xx*7.7,37+yy*7.7,6.5,k==='1'?p.acid:k==='2'?p.grid[3]:p.ink),'rise',(xx+yy)*.049);
    }
    out+=text(138,83,v.name,34,p.ink)+path('M567 81l24 -24m-23 0h23v23',p.acid,3);
    wrap(v.description,39).forEach((line,i)=>out+=text(31,151+33*i,line,24,p.ink));
    out+=text(31,239,v.tags.join('  /  '),21,p.dim);
    return out;
  },'https://github.com/'+cfg.username+'/'+v.repo);
});
cfg.links.forEach(([name,icon,url],i)=>add('link-'+i,304,90,name,p=>group(logo(icon,34,26,38,p.acid),'flip',i*.18)+text(94,55,name,28,p.ink),url));
async function draw(id,theme){
  const p=themes[theme], {w,h,fn}=cards.get(id);
  const content=fn(p);
  const chars=[...new Set([...content.matchAll(/<text [^>]*>(.*?)<\/text>/g)].flatMap(m=>[...m[1]]))].sort().join('');
  if(!fonts.has(chars)) fonts.set(chars, (await subset(mono,chars,{targetFormat:'woff2'})).toString('base64'));
  const font=fonts.get(chars);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(cards.get(id).alt)}"><style>@font-face{font-family:Profile;font-weight:600;src:url(data:font/woff2;base64,${font}) format('woff2')}${css}</style>${box(1,1,w-2,h-2,p.bg,22,'stroke="'+p.line+'" stroke-width="2"')}${content}</svg>\n`;
  output.set(id+'-'+theme,svg);
  await writeFile(local('cards/'+id+'-'+theme+'.svg'),svg);
}
const altSample=sample?'Sample data. ':'';
const statNames=['Commits','PRs','Issues','Stars','Repos'];
add('stats',630,390,altSample+statNames.map((s,i)=>s+': '+data.stats[i]).join(', '),p=>{
  let out=title(p,'Activity')+note(p,590);
  const max=Math.max(1,...data.stats);
  data.stats.forEach((n,i)=>{
    const x=85+i*115,nBlocks=n?Math.max(1,Math.ceil(Math.log1p(n)/Math.log1p(max)*7)):0;
    for(let j=0;j<nBlocks;j++){
      const color=p.grid[Math.floor(j/8*3)+2];
      out+=group(box(x-31,281-j*21,62,16,color,4),'drop',i*.19+j*.1);
    }
    out+=text(x,264-nBlocks*21,number(n),n>9999?23:29,p.ink,'middle')+text(x,322,statNames[i],21,p.dim,'middle');
  });
  out+=path('M36 341H594',p.line,2)+text(315,372,'365 days  /  Stars and repos: all time',20,p.dim,'middle');
  return out;
});
add('languages',630,390,altSample+'Public code by bytes: '+data.languages.map(r=>r.name+' '+r.pct+'%').join(', '),p=>{
  let out=title(p,'Languages')+note(p,590);
  let k=0;
  data.languages.forEach(({name,pct},i)=>{
    const y=110+i*39;
    out+=grid(323,y-16,16,p.colors[i])+text(354,y,name.length>15?name.slice(0,13)+'…':name,21,p.ink)+text(590,y,pct+'%',22,p.dim,'end');
    for(let j=0;j<pct;j++,k++)out+=group(grid(38+(k%10)*25,88+25*Math.floor(k/10),20,p.colors[i]),'rise',k*.019);
  });
  if(!k)out+=text(315,209,'No public language data',25,p.dim,'middle');
  out+=path('M36 341H594',p.line,2)+text(315,372,'Public repositories by code size',20,p.dim,'middle');
  return out;
});
const cal=data.calendar,dayMs=86400000;
const shortDate=s=>new Date(s).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
add('streak',1280,354,altSample+'Last 365 days. '+cal.total+' contributions. Current streak: '+cal.current+' days. Longest streak: '+cal.best+' days.',p=>{
  let out=title(p,'Contributions')+note(p,1240);
  const offset=new Date(cal.days[0].date).getUTCDay();
  const max=Math.max(1,...cal.days.map(d=>d.count));
  const step=16.6;
  for(let i=0;i<cal.days.length;i++){
    const cur=cal.days[i],x=39+Math.floor((i+offset)/7)*step,y=119+((offset+i)%7)*step;
    const intensity=cur.count?Math.ceil(Math.sqrt(cur.count/max)*4):0;
    out+=grid(x,y,13,p.grid[intensity]);
    if(cur.date>=cal.start&&cur.date<=cal.end)out+=group(grid(x,y,13,p.acid),'pulse',.5+1.8*(Date.parse(cur.date)-Date.parse(cal.start))/Math.max(dayMs,cal.best*dayMs));
    if(cur.date.endsWith('-01'))out+=text(x,100,new Date(cur.date).toLocaleDateString('en-US',{month:'short',timeZone:'UTC'}),18,p.dim);
  }
  out+=text(38,303,shortDate(cal.days[0].date)+' – '+shortDate(cal.days.at(-1).date)+' · 365 days',22,p.dim);
  out+=text(894,303,'Less',18,p.dim,'end')+p.grid.map((c,i)=>grid(906+20*i,288,15,c)).join('')+text(1017,303,'More',18,p.dim);
  out+=path('M950 85V233',p.line,2);
  const stats=[['Contributions',number(cal.total)],['Current streak',cal.current+'d'],['Longest streak',cal.best+'d']];
  stats.forEach(([a,b],i)=>out+=text(982,116+i*53,a,21,p.dim)+text(1240,116+i*53,b,26,p.ink,'end'));
  if(cal.best)out+=text(1240,260,shortDate(cal.start)+' – '+shortDate(cal.end),19,p.acid,'end');
  return out;
});
add('footer',1280,114,'git push origin main — Everything up-to-date',p=>{
  let out=text(36,67,'git push origin main',26,p.ink);
  for(let i=0;i<28;i++)out+=group(grid(420+17*i,49,13,p.acid),'rise',i*.06);
  return out+group(text(1240,67,'Everything up-to-date',24,p.dim,'end'),'pulse',1.7);
});
await mkdir(local('cards/'),{recursive:true});
for(const id of cards.keys()) for(const theme of Object.keys(themes))await draw(id,theme);
for(const name of await readdir(local('cards/'))) if(name.endsWith('.svg')&&!output.has(name.slice(0,-4)))await unlink(local('cards/'+name));
const asset=(id,theme,preview)=>preview?'data:image/svg+xml;base64,'+Buffer.from(output.get(id+'-'+theme)).toString('base64'):'./profile/cards/'+id+'-'+theme+'.svg';
function image(id,width,preview){
  const card=cards.get(id);
  const img=`<picture><source media="(prefers-color-scheme: dark)" srcset="${asset(id,'dark',preview)}"><img width="${width}%" alt="${esc(card.alt)}" src="${asset(id,'light',preview)}"></picture>`;
  return card.url?`<a href="${esc(card.url)}">${img}</a>`:img;
}
const row=(ids,width,preview)=>'<p align="center">'+ids.map(id=>image(id,width,preview)).join(' ')+'</p>';
const demos=cfg.projects.filter(a=>a.demo).map(a=>`<a href="${esc(a.demo)}">${esc(a.name)}</a>`).join(' · ');
function content(preview){
  const line=(ids,w=100)=>row(ids,w,preview);
  return [
    line(['header']),line(['about']),
    '<h2>Selected projects</h2>',
    line(['project-0','project-1'],49),line(['project-2','project-3'],49),
    '<p align="center"><strong>Live demos:</strong> '+demos+'</p>',
    line(['stack']),line(['stats','languages'],49),line(['streak']),
    line(cfg.links.map((_,i)=>'link-'+i),23),line(['footer'])
  ].join('\n\n')+'\n';
}
await writeFile(local('../README.md'),content(false));
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(cfg.displayName)} | Profile preview</title>
<style>
:root{color-scheme:dark;--bg:#0d1117;--fg:#f0f6fc;--muted:#9aafbc;--line:#30363d;--link:#b7f460}
:root.light{color-scheme:light;--bg:white;--fg:#1f2328;--muted:#57606a;--line:#d0d7de;--link:#326917}
body{font:16px/1.5 system-ui,sans-serif;background:var(--bg);color:var(--fg);margin:0;padding:0 14px 45px}
main,nav{max-width:850px;margin:auto}
nav{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:14px 0;position:sticky;top:0;background:var(--bg);z-index:5}
nav span{color:var(--muted);font-size:14px}
button{font:600 14px system-ui;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--fg);padding:7px 12px;cursor:pointer}
button[aria-pressed=true]{color:var(--link);border-color:var(--link)}
a{color:var(--link);text-decoration:none}a:hover{text-decoration:underline}
img{height:auto;vertical-align:middle}
p{margin:0 0 12px}h2{font-size:23px;border-bottom:1px solid var(--line);margin:22px 0 15px;padding-bottom:7px}
p:has(picture){display:flex;align-items:center;gap:12px;justify-content:space-between}
a:has(picture){display:block;flex:1;min-width:0}a img,p:has(picture)>picture img{width:100%}
p:has(picture)>picture{flex:1;min-width:0}
@media(max-width:580px){p:has(picture){gap:6px}p:has(>a:nth-of-type(2):last-of-type>picture),p:has(>picture:nth-of-type(2)){flex-direction:column}p:has(>a:nth-of-type(2):last-of-type>picture)>a,p:has(>picture:nth-of-type(2))>picture{width:100%}p:has(>a:nth-of-type(4)>picture){display:grid;grid-template-columns:1fr 1fr}nav span{font-size:12px}nav button{padding:6px 9px}h2{font-size:20px}}
</style>
<nav><span>Profile preview${sample?' · Sample activity':''}</span><div><button id="dark" aria-pressed="true">Dark</button> <button id="light" aria-pressed="false">Light</button> <button id="motion">Pause</button></div></nav>
<main>${content(true)}</main>
<script>
const root=document.documentElement, motion=document.getElementById('motion');
let theme='dark', paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const entries=[...document.querySelectorAll('picture')].map(p=>{
 const s=p.querySelector('source'),img=p.querySelector('img'),d=s.srcset,l=img.src;s.remove();return {img,d,l};
});
function show(){
 root.classList.toggle('light',theme==='light');
 for(const t of ['dark','light'])document.getElementById(t).setAttribute('aria-pressed',String(t===theme));
 motion.textContent=paused?'Play':'Pause';
 entries.forEach(({img,d,l})=>{
  let src=theme==='dark'?d:l;
  if(paused) src='data:image/svg+xml;base64,'+btoa(atob(src.split(',')[1]).replace('<style>','<style>g{animation:none!important;opacity:1!important;transform:none!important}'));
  if(img.src!==src)img.src=src;
 });
}
for(const t of ['dark','light'])document.getElementById(t).onclick=()=>{theme=t;show()};
motion.onclick=()=>{paused=!paused;show()};
show();
</script></html>`;
await writeFile(local('preview.html'),html);
console.log('Wrote '+output.size+' SVGs, README and preview.');
