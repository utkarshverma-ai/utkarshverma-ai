// The profile stores only a 40x40 shade map. The source photograph stays local.
import sharp from 'sharp';
import {writeFile} from 'node:fs/promises';
const [src, x='0.15', y='0.047', side='0.69'] = process.argv.slice(2);
if (!src) throw new Error('Usage: npm run portrait -- /path/photo.png [left top side] (fractions of width/height)');
const photo=sharp(src).rotate();
const {width:w,height:h}=await photo.metadata();
const size=Math.round(Math.min(w,h)*Number(side));
const raw=await photo.extract({left:Math.round(w*x),top:Math.round(h*y),width:size,height:size}).resize(40,40,{fit:'fill'}).removeAlpha().toColourspace('srgb').raw().toBuffer();
const shades=[];
for(let i=0;i<raw.length;i+=3){
  const [r,g,b]=raw.subarray(i,i+3);
  const light=r*.28+g*.58+b*.14;
  const bg=g>r*1.025&&g>b*1.45&&g>124;
  const tone=bg?0:1+[26,57,93,131,170,211].filter(t=>light>t).length;
  shades.push(tone);
}
const lines=Array.from({length:40},(_,i)=>shades.slice(i*40,i*40+40).join(''));
await writeFile(new URL('./portrait.json',import.meta.url),JSON.stringify(lines,null,2)+'\n');
