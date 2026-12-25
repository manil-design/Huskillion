/* Huskillion renderer. Public API: window.DawgArt
   Style rules: one pixel grid, muted colours, smooth sky gradients, slow motion, one sky event at a time. */
const FOUNTAIN_X = 240, FOUNTAIN_BASIN_Y = 234, FOUNTAIN_WIDTH = 158;
(() => {
'use strict';
const W = 480, H = 270, O = '#1c1630', PAN = 1.1;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let ctx, canvas, T = 0, last = null, alt = 0, goal = 0, vel = 0;
let burst = null, sadUntil = 0, rocketAt = null, rocketDone = false, huskyY = FOUNTAIN_BASIN_Y - 31;
function setSource(image,src) {
  image.onerror=()=>{ image.onerror=null; image.src=src.replace(/\.png$/,'.webp'); };
  image.src=src;
}
const load = src => { const i = new Image(); setSource(i,src); return i; };

const ground = [['bg-sky.png', .55], ['bg-buildings.png', .8], ['bg-front.png', 1]]
  .map(([f,speed],i) => ({ layer: {bitmap:load(f)}, speed }));
const clamp = v => Math.max(0, Math.min(1, v));
const snap = v => Math.round(v * 4) / 4;
const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(snap(x), snap(y), w, h); };
const disc = (x, y, r, c) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); R(x - w, y + j, w * 2 + 1, 1, c); } };
const alpha = a => { ctx.globalAlpha = clamp(a); };
const band = (a, b) => clamp((alt - a) / 50) * clamp((b - alt) / 50);
let seed = 11;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

// Soft, continuous glows behind the stars.
const NEBULAE = [[90,101,150,95,'128,87,183'],[402,182,140,90,'63,146,180'],[400,25,100,55,'165,90,121']];
function glow(deep) {
  if (!deep) return;
  NEBULAE.forEach(([x,y,w,h,rgb],i)=>{
    ctx.save();
    ctx.translate(x+Math.sin(T*.04+i*3)*14,y+(alt-700)*.12);
    ctx.scale(w,h);
    const fade=ctx.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,'rgba('+rgb+',0.19)');
    fade.addColorStop(1,'rgba('+rgb+',0)');
    ctx.globalAlpha=deep;
    ctx.fillStyle=fade;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  });
}
const STARS = Array.from({ length: 190 }, () => ({ x: rnd() * W, y: rnd() * H, p: rnd() * 6.28, s: .4 + rnd() * 1.4,
  big: rnd() < .07, c: ['#ffffff', '#ffffff', '#cfe4ff', '#ffe3a3', '#e0c4ff'][rnd() * 5 | 0] }));
// Sky colors are keyed to real HUD feet. Interpolate smoothly between keys,
// then shade the full viewport in one pass. No image tiles or texture noise.
const ramps=[
 [0,'589cda','95cef5','d2e8fb'],
 [240,'548dd3','83b9ef','cfe5fa'],
 [420,'686fb8','99a2da','f5c7bd'],
 [560,'66649e','c997ab','ffcf9c'],
 [640,'454682','a679a4','ffc194'],
 [770,'222e60','56548f','d897ae'],
 [900,'101b43','222e66','616297'],
 [1040,'0a1231','131e4a','2c4379'],
 [1210,'0b0c25','101536','1d2756'],
 [1400,'06071a','0e0c27','17193e']
].map(([f,...a])=>[f,...a.map(s=>[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)))]);
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
function rgbBlend(a,b,t){return 'rgb('+a.map((v,i)=>(v+(b[i]-v)*t).toFixed(2)).join(',')+')'}
function atmosphere(ft){
  let i=1;
  while(i<ramps.length-1 && ft>ramps[i][0])i++;
  const a=ramps[i-1],b=ramps[i],t=ease((ft-a[0])/(b[0]-a[0]));
  const g=ctx.createLinearGradient(0,0,0,H);
  [0,.49,1].forEach((p,j)=>g.addColorStop(p,rgbBlend(a[j+1],b[j+1],t)));
  R(0,0,W,H,g);
}
// Each silhouette is plotted by hand, then sampled into pixel steps once.
function contour(vertices){
  let top=[],i=1;
  for(let x=0;x<=W;x++){
    while(i<vertices.length-1&&vertices[i][0]<x)i++;
    const [x0,y0]=vertices[i-1],[x1,y1]=vertices[i];
    top.push(Math.round(y0+(x-x0)*(y1-y0)/(x1-x0)));
  }
  return top;
}
const banks=[
 contour([[0,6],[8,5],[12,1],[20,0],[27,3],[32,11],[35,19],[43,17],[52,20],[56,26],[57,31],[70,32],[79,39],[81,45],[94,44],[107,51],[120,52],[124,48],[136,46],[141,49],[145,54],[157,55],[163,61],[183,60],[195,64],[220,65],[240,68],[276,64],[299,65],[310,60],[319,59],[326,61],[344,56],[356,55],[370,49],[377,42],[386,40],[393,42],[405,41],[409,35],[415,31],[425,31],[431,33],[436,24],[443,20],[451,21],[454,13],[461,9],[474,8],[480,11]]),
 contour([[0,34],[11,29],[21,29],[27,34],[36,35],[50,44],[61,42],[68,45],[74,52],[98,53],[106,59],[132,63],[150,60],[164,61],[173,67],[199,69],[211,74],[242,73],[252,70],[266,70],[273,73],[287,72],[299,69],[317,68],[330,62],[348,64],[368,61],[376,58],[384,59],[396,55],[407,48],[416,47],[423,49],[429,44],[437,43],[444,45],[455,39],[462,33],[469,30],[480,30]]),
 contour([[0,63],[9,56],[19,55],[27,58],[31,64],[50,63],[62,68],[82,69],[96,76],[119,76],[127,73],[140,72],[149,77],[171,78],[181,81],[215,83],[232,86],[268,84],[282,79],[308,79],[328,74],[342,74],[355,77],[380,73],[394,66],[403,65],[415,68],[433,64],[444,59],[454,58],[466,53],[480,51]])
];
let cloudBank;
function twilight(ft){
  const fade=ease((ft-275)/190)*(1-ease((ft-695)/170));
  if(!fade)return;
  const base=91+(ft-600)*.46;
  if(!cloudBank){
  cloudBank=document.createElement("canvas");cloudBank.width=W;cloudBank.height=165;
  const ctx=cloudBank.getContext("2d"),base=0,drift=0;
  const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const colors=[['#ffdbac','#f6b69f','#c98fa3'],['#ffbe9e','#d695ac','#a07fad'],['#edabc2','#af8cbb','#817ab0']];
  ctx.save();
  // Feather the cloud base into the low sky without a horizontal cut.
  const g=ctx.createLinearGradient(0,base+72,0,base+161);
  g.addColorStop(0,'#7978ac');g.addColorStop(1,'rgba(121,120,172,0)');

  for(let j=0;j<3;j++){
    const edge=banks[j],pal=colors[j];
    const dx=(j-1)*drift;
    for(let x=0;x<W;x++){
      const i=Math.max(0,Math.min(W,x+dx)),y=base+edge[i];
      const lit=2+Math.max(0,edge[Math.min(W,i+4)]-edge[i]);
      const mid=lit+5+Math.round(2*Math.sin(x*.09+j));
      R(x,y,1,lit,pal[0]);R(x,y+lit,1,mid-lit,pal[1]);
      if(j<2) R(x,y+mid,1,Math.max(0,base+banks[j+1][x]-y-mid),pal[2]);
      else R(x,y+mid,1,Math.max(0,base+165-y-mid),g);
    }
  }
  ctx.restore();
  }
  alpha(fade); ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(cloudBank,0,base);ctx.restore();alpha(1);
}
function orbit(ft){
  const y=253+(ft-955)*.93;
  if(y>-55&&y<H+4){
    const a=ease((ft-680)/130);
    ctx.save();ctx.translate(240,y+12);alpha(a);stamp("rim",480,40,()=>{const y=-12,a=1;
    for(let x=0;x<W;x++){
      const h=y+Math.round((x-240)**2/2300);
      alpha(.1*a);R(x-240,h-3,1,8,'#8ad6ff');
      alpha(.64*a);R(x-240,h,1,1,'#a6ddff');
      alpha(.23*a);R(x-240,h+1,1,3,'#76baff');
    }});ctx.restore();
  }
  alpha(1);
  const py=Math.round(70+(ft-1180)*.74);
  if(py<-30||py>H+30)return;
  const px=Math.round(240+Math.min(147,83*canvas.clientWidth/canvas.clientHeight));
  const ring=sign=>{for(let i=-25;i<=25;i++)R(px+i,py+Math.round(-.31*i+sign*4*Math.sqrt(1-(i/25)**2)),1,2,sign<0?'#685789':'#dfabd1')};
  ring(-1);disc(px,py,13,'#503e7d');
  for(let j=-12;j<=12;j++){
    const r=Math.floor(Math.sqrt(160-j*j));
    R(px-r,py+j,Math.round(r*1.55),1,j<-6?'#edbad0':j<-2?'#cc8fba':j<1?'#e4a3bc':j<6?'#aa78ad':'#785d98');
  }
  ring(1);
}
// Precompute horizontal pixel runs for each puff. The palette contains no dithering.
const shades=['#b3cfed','#cee5fa','#e9f5ff','#ffffff'];
function buildCloud(parts){
  const runs=[];
  for(let y=0;y<32;y++){
    let last=-1,start=0;
    for(let x=0;x<=64;x++){
      let tone=-1;
      for(const [cx,cy,rx,ry] of parts){
        const u=(x-cx)/rx,v=(y-cy)/ry;
        if(u*u+v*v>1)continue;
        const light=v+u*.38;
        tone=Math.max(tone,light<-.42?3:light<.2?2:light<.68?1:0);
      }
      if(tone!==last){
        if(last>=0)runs.push([start,y,x-start,shades[last]]);
        start=x;last=tone;
      }
    }
  }
  return runs;
}
const cloudsA=buildCloud([[30,23,26,5],[11,21,9,5],[19,17,8,8],[31,14,12,12],[44,18,9,8],[53,22,7,5]]);
const cloudsB=buildCloud([[29,23,25,4],[10,22,7,4],[22,18,10,8],[34,15,9,10],[45,20,9,6],[53,23,6,3]]);
const CLOUDS = [[8,18,1.6,3,.5,cloudsA],[353,37,1.35,4,.8,cloudsB],[290,2,.88,2,.3,cloudsA],[103,66,.94,2.5,.35,cloudsB]];
function clouds(){
  if(alt>=310)return;
  alpha(clamp((310-alt)/130)*.96);
  for(const [x,y,k,v,depth,shape] of CLOUDS){
    const w=64*k,left=(x+w+T*v)%(W+w)-w,top=y+alt*depth;
    if(top>H)continue;
    ctx.save();ctx.translate(left+32*k,top+16*k);ctx.scale(k,k);stamp(shape,64,32,()=>{for(const [i,j,n,c] of shape){
      R(i-32,j-16,n,1,c);
    }});ctx.restore();
  }
  alpha(1);
}
function stars() {
  const a = clamp((alt - 330) / 200);
  if (!a) return;
  for (const s of STARS) {
    const y = (s.y + alt * .08 * s.s) % H, k = .55 + .45 * Math.sin(T * s.s + s.p);
    alpha(a * k); R(s.x, y, s.s > 1.4 ? 1.5 : 1, s.s > 1.4 ? 1.5 : 1, s.c);
    if (s.big) { alpha(a * k * .8); R(s.x - 3, y, 7, 1, s.c); R(s.x, y - 3, 1, 7, s.c); alpha(a * k * .25); disc(snap(s.x), snap(y), 3, s.c); }
  }
}
function sky() {
  const ft=alt*2;
  atmosphere(ft);
  twilight(ft);
  orbit(ft);
  const deep = clamp((alt - 430) / 150);
  glow(deep);
  stars();
  clouds();
  const p = (T % 11) / 1.2; // a single shooting star now and then
  if (alt > 520 && p < 1) for (let k = 0; k < 16; k++) { alpha((1 - k / 16) * Math.sin(p * Math.PI)); R(420 - p * 130 + k * 3, 24 + p * 52 - k * 1.2, 2, 1, '#ffe9b0'); }
  alpha(1);
}
function scenery(cam) {
  for (const l of ground) {
    const img = l.layer.bitmap; if (!img.width || img.complete === false) continue;
    const y = snap(cam * l.speed);
    if (y >= H) continue;
    ctx.drawImage(img, 0, y, W, H);
    if (!l.night) { // dusk copy with the same silhouette
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop';
      g.fillStyle = '#2a2260'; g.fillRect(0, 0, c.width, c.height); l.night = c;
    }
    alpha(.08 + .65 * clamp((alt - 80) / 300)); ctx.drawImage(l.night, 0, y, W, H); alpha(1);
    if (l === ground[0]) glints(y); // also mutes the daytime colours
  }
}
// Sprites use local pixel coordinates. Each encounter gets one altitude window.
const ink='#100d22',purple='#57319a',lilac='#a18ae8',gold='#ffcd46',ice='#b6d6f5',white='#fffaf1';
const glyphs={S:[15,16,16,14,1,1,30],A:[14,17,17,31,17,17,17],R:[30,17,17,30,20,18,17],P:[30,17,17,30,16,16,16],W:[17,17,17,21,21,21,10]};
function letter(c,x,y,color){
  glyphs[c].forEach((bits,j)=>{for(let i=0;i<5;i++)if(bits&(16>>i))R(x+i,y+j,1,1,color)});
}
function star(x,y,r,c){
  R(x-r,y,r*2+1,1,c);R(x,y-r,1,r*2+1,c);R(x-1,y-1,3,3,c);R(x,y,1,1,white);
}
// Each unchanging part has its own small texture. Draw it once at 4x
// resolution, then let the compositor move it on fractional coordinates.
const textures=new Map();
function stamp(id,w,h,paint){
  let image=textures.get(id);
  if(!image){
    image=document.createElement('canvas');image.width=w*4;image.height=h*4;
    const target=ctx;
    try{
      ctx=image.getContext('2d');ctx.setTransform(4,0,0,4,w*2,h*2);paint();
    }finally{ctx=target}
    textures.set(id,image);
  }
  ctx.drawImage(image,-w/2,-h/2,w,h);
}
function rocketFire(k){
  const opacity=ctx.globalAlpha;
  for(let i=0;i<9;i++){
    const p=(T*.71+i/9)%1;
    ctx.save();ctx.translate(Math.sin(i*5.4+p*3)*p*5,51+p*45);
    const size=.4+.8*p;ctx.scale(size,size);
    alpha(opacity*.26*Math.sin(p*Math.PI));
    stamp('smoke',16,16,()=>disc(0,0,6,ice));ctx.restore();
  }
  ctx.save();ctx.translate(0,42);
  ctx.scale(1+.045*Math.sin(T*8),1+.085*Math.sin(T*11)+.045*Math.sin(T*17)+k*.48);
  stamp('plume',14,48,()=>{
    for(let y=0;y<22;y++){
      const half=Math.floor(4*(1-y/22));
      R(-half,y,2*half+1,1,y<10?'#ff8c36':'#ffd04d');
      if(half>0)R(1-half,y,2*half-1,1,y<7?'#f2fdff':'#ffefa0');
    }
  });
  ctx.restore();
  stamp('sarp',40,100,rocketBody);
}
function bird(k){
  for(let n=0;n<3;n++){
    const phase=T*(4.3+n*.16)+n*1.48;
    ctx.save();
    ctx.translate((n-1)*(15+k*3)+Math.sin(phase*.42)*1.3,(n===1?-5:3)+.9*Math.sin(phase-.55)-n*k*2);
    for(const dir of [-1,1]){
      ctx.save();ctx.scale(dir,1);ctx.rotate(-.07-.55*Math.sin(phase));
      stamp('wing',16,8,()=>{R(0,-1,4,2,'#243755');R(3,-2,3,2,'#243755');R(6,-2,1,1,'#243755')});
      ctx.restore();
    }
    R(-1,0,3,2,'#243755');R(0,1,2,1,white);
    ctx.restore();
  }
}
function balloons(k){
  const colors=[purple,gold,lilac];
  const swing=Math.sin(T*1.25)*1.6;
  for(let i=0;i<3;i++){
    const phase=T*(1.22+i*.13)+i*2;
    const x=[-9,9,0][i]+1.3*Math.sin(phase)+swing;
    const y=[-3,0,-13][i]+1.6*Math.cos(phase)-k*(i+1);
    const dx=-x-swing*.5,dy=22-y-6;
    ctx.save();ctx.translate(x,y+6);ctx.rotate(-Math.atan2(dx,dy));
    ctx.fillStyle=white;ctx.fillRect(-.36,0,.72,Math.hypot(dx,dy)+1);ctx.restore();
    ctx.save();ctx.translate(x,y);
    stamp('latex'+i,20,24,()=>{
      disc(0,0,7,ink);disc(0,0,6,colors[i]);R(-1,6,3,3,colors[i]);R(-4,-3,2,3,white);
    });
    ctx.restore();
  }
  ctx.save();ctx.translate(-swing*.5,22);ctx.rotate(-swing*.055);
  R(-5,0,10,2,ink);R(-4,2,8,6,purple);R(-3,3,6,1,gold);ctx.restore();
}
function rocketBody(){
  R(-5,37,11,6,ink);R(-3,38,7,3,'#75809c');R(-4,41,9,1,ice);
  // Swept fins with gold tips
  for(let j=0;j<23;j++){
    const w=7+Math.min(10,Math.floor(j*.7));
    if(j>17){
      for(const sign of [-1,1]){
        const n=5-(j-18);R(sign<0?-17:18-n,17+j,n,1,ink);
      }
    }else{
      R(-w,17+j,2*w+1,1,ink);
      R(2-w,17+j,2*w-3,1,j>14?gold:purple);
    }
  }
  for(let j=0;j<22;j++){
    const w=Math.min(7,Math.floor(j*.38)+1);
    R(-w,j-48,w*2+1,1,ink);
    if(w>=2)R(1-w,j-48,2*w-1,1,j>18?gold:purple);
    if(w>3&&j<=18)R(2-w,j-48,2,1,lilac);
  }
  R(-7,-26,15,64,ink);R(-6,-25,13,61,white);
  R(3,-25,4,61,'#b6bfdc');R(5,-25,2,61,'#8591b5');
  R(-6,-24,13,2,ink);R(-6,-21,13,2,gold);
  for(let i=0;i<4;i++)letter('SARP'[i],-2,-16+i*9,ink);
  R(-6,21,13,2,gold);R(-6,24,13,11,purple);letter('W',-2,26,gold);
  R(-1,34,3,5,ink);R(0,35,1,3,lilac);
}
// Assemble on a small pixel grid. Cache the completed outline with the sprite.
function outlined(paint){
 const pixels=new Map();
 function box(x,y,w,h,c){
   for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)pixels.set((j+40)*100+i+50,c);
 }
 paint(box);
 for(const n of pixels.keys())for(const d of [-100,-1,1,100]){
   const v=n+d;if(!pixels.has(v))R(v%100-50,Math.floor(v/100)-40,1,1,ink);
 }
 for(const [n,c] of pixels)R(n%100-50,Math.floor(n/100)-40,1,1,c);
}
function floatplane(B){
 const red='#e44935',sun='#ff8751',shade='#a32d3e',blue='#345175',steel='#86a5c2',glass='#6ac5e5';
 // Far pontoon and diagonal braces
 for(let i=0;i<7;i++){B(1-i,5+i,1,1,steel);B(11+i,5+i,1,1,steel)}
 B(-12,10,28,2,steel);B(16,9,4,2,steel);B(19,8,2,2,white);
 B(-10,11,27,1,blue);
 for(let j=0;j<8;j++){B(-1-Math.floor(j*.6),6+j,1,1,white);B(8+Math.floor(j*.55),6+j,1,1,white)}
 B(-9,13,26,2,white);B(-11,13,2,1,steel);B(-7,15,22,1,steel);
 B(16,12,4,2,white);B(19,11,3,2,white);B(21,10,2,2,white);
 B(-6,14,22,1,red);B(16,13,3,1,red);
 // Rudder, tailplane and tapered fuselage
 for(let j=0;j<10;j++) B(-25+Math.floor(j/4),-12+j,4+Math.floor(j*.67),1,j===0?sun:j===4||j===5?white:red);
 B(-27,-4,13,2,shade);B(-26,-4,11,1,sun);
 for(let i=0;i<23;i++){
   const h=2+Math.floor(i*.29);
   B(-22+i,-3,1,h,white);B(-22+i,h-4,1,1,shade);
   B(-22+i,-3+Math.floor(i*.14),1,1,red);
 }
 B(-4,-5,20,11,white);B(-2,6,17,1,steel);
 B(14,-3,7,8,red);B(20,-2,2,6,shade);B(15,-3,5,1,sun);B(15,4,5,1,shade);
 B(-4,0,19,2,red);B(1,2,13,1,shade);
 B(-8,-7,18,7,white);B(-10,-5,4,4,white);
 for(const x of [-8,-4,0,4]){B(x,-6,3,5,blue);B(x,-6,3,2,glass);B(x,-6,1,1,white)}
 for(let j=0;j<6;j++){B(8,-7+j,2+j,1,white);B(8,-7+j,1+j,1,j<3?glass:blue)}
 B(8,-6,2,1,white);B(16,-1,3,1,ink);B(16,1,3,1,ink);
 // High wing
 B(-13,-9,30,2,shade);B(-10,-10,24,2,white);B(-14,-9,4,2,red);B(12,-9,5,2,red);
 for(let j=0;j<9;j++)B(-8+j,-6+j,1,1,steel);
}
function plane(k){
 stamp('floatplane',64,40,()=>outlined(floatplane));
 const span=10*Math.cos(T*15);
 ctx.save();ctx.translate(24,1);
 ctx.globalAlpha*=.38;ctx.fillStyle=ice;ctx.fillRect(-.7,-10,1.4,20);
 ctx.globalAlpha/=.38;
 ctx.fillStyle=white;ctx.fillRect(-.65,-Math.abs(span),1.3,Math.abs(span)*2);
 for(const side of [-1,1])ctx.fillRect(-.8,span*side-1,1.6,2);
 R(-2,-1,4,3,ink);R(-1,-1,2,2,gold);ctx.restore();
}
function envelope(B){
 const radii=[3,6,8,9,10,11,11,12,12,12,12,12,12,12,11,11,10,9,8,7,6,4,2,1];
 radii.forEach((w,j)=>{
   const y=j-27;
   B(-w,y,2*w+1,1,j<14?white:ice);
   B(w-Math.floor(w*.28),y,Math.floor(w*.28)+1,1,'#91a6cf');
   if(w>4)B(-Math.round(w*.65),y,1,1,'#deebfa');
   B(-Math.floor(w*.29),y,2*Math.floor(w*.29)+1,1,j<13?'#8159c4':purple);
   if(j===16||j===17)B(-w,y,2*w+1,1,gold);
 });
 B(-2,-3,5,2,ink);B(-1,-3,3,1,gold);
}
function sensor(B){
 B(-7,1,15,8,white);B(-6,0,13,1,ice);B(-6,9,13,1,'#7188b1');
 B(-6,2,4,6,gold);B(-5,2,1,6,'#fff0a0');B(-1,2,7,6,purple);
 B(0,3,5,4,ink);B(1,3,3,3,'#48b6de');B(1,3,2,1,white);
 B(5,-4,1,5,white);B(4,-5,3,2,'#ff7454');
 B(-4,10,2,3,ice);B(-5,13,4,1,white);
}
function balloon(k){
 stamp('weather-envelope',32,60,()=>outlined(envelope));
 const sway=Math.sin(T*1.9)*.095+k*.14;
 ctx.save();ctx.translate(0,-1);ctx.rotate(sway);
 for(const sign of [-1,1]){
  ctx.save();ctx.rotate(sign*.39);
  ctx.fillStyle=ink;ctx.fillRect(-.7,0,1.4,13);ctx.fillStyle=white;ctx.fillRect(-.35,0,.7,13);ctx.restore();
 }
 ctx.translate(0,11);ctx.rotate(-sway*.65);
 stamp('sensor',20,32,()=>outlined(sensor));
 ctx.globalAlpha*=.5+.5*Math.cos(T*4);
 R(4,-5,3,2,'#fff9b5');ctx.restore();
}
function satellite(k){
 R(-21,-1,43,3,ink);
 for(const x of [-25,9]){
  R(x,-6,17,13,ink);R(x+1,-5,15,11,'#749be6');
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)R(x+2+i*5,-4+j*5,4,4,'#284288');
 }
 R(-7,-8,15,17,ink);R(-6,-7,13,15,gold);R(-4,-6,9,13,white);
 R(-2,-16,3,9,ice);R(-7,-16,13,3,ice);R(-5,-13,9,2,white);
 R(-2,-19,3,3,gold);disc(0,0,4,ink);disc(0,0,2,'#64e4ff');
 if(k>0||Math.sin(T*3)>.5)star(0,-19,3,white);
}
function constellation(k){
 const pts=[[-22,-17],[-10,-9],[9,-9],[21,-17],[20,3],[12,13],[0,18],[-12,13],[-20,3],[-22,-17]];
 for(let i=1;i<pts.length;i++){
  const [x,y]=pts[i-1],[u,v]=pts[i];
  for(let j=0;j<20;j++)R(Math.round(x+(u-x)*j/20),Math.round(y+(v-y)*j/20),1,1,'#ac8ec2');
 }
 pts.concat([[-9,1],[9,1],[0,8]]).forEach(([x,y],i)=>star(x,y,Math.round(2+k+Math.sin(T*2+i)),gold));
}
const stops=[
 [105,-1,bird],[222,1,balloons],[370,-1,plane],[525,1,bird],
 [675,-1,balloon],[900,1,rocketFire],[1080,-1,satellite],[1325,-1,constellation]
].map(([ft,side,draw])=>({ft,side,draw,hit:-10}));
let solo=false;
let hits=[],zoom=1,flight=null,kick=0;
function props(){
  hits=[];
  const sideSpace=Math.min(157,88*canvas.clientWidth/canvas.clientHeight);
  for(const item of stops){
    const {ft,side,draw}=item,diff=alt*2-ft;
    if(solo && stops.some(o=>Math.abs(o.ft-alt*2)<Math.abs(diff)))continue;
    const isRocket=draw===rocketFire;
    const amount=ease(1-Math.abs(diff)/(isRocket?205:174));
    if(!amount)continue;
    const tap=clamp((T-item.hit)/1.15);
    const reaction=Math.sin(Math.PI*ease(tap));
    const k=still?0:Math.max(kick*.35,reaction);
    const x=240+side*sideSpace+Math.sin(T*(isRocket?.36:.51)+ft)*Math.min(isRocket?5:12,sideSpace*.14);
    const y=131+diff*(isRocket?.42:.75)+(isRocket?2.3:3.2)*Math.sin(T*1.27+ft)-k*(isRocket?34:16);
    const size=Math.min(1,sideSpace/58)*(isRocket?.84:1);
    hits.push({x,y,item,rx:(draw===plane?30:27)*size,ry:(isRocket?50:draw===balloon?29:26)*size});
    ctx.save();ctx.translate(x,y);ctx.scale(size,size);
    if(draw===satellite||draw===plane)ctx.rotate(draw===plane?-.045+.032*Math.sin(T*1.36)-k*.14:-.32+.075*Math.sin(T*2)-k*.26);
    alpha(amount);
    draw(k);
    ctx.restore();
  }
}
function hitTest(e){
  const r=canvas.getBoundingClientRect(),scale=Math.max(r.width/W,r.height/H)*zoom;
  const x=240+(e.clientX-r.left-r.width/2)/scale,y=135+(e.clientY-r.top-r.height/2)/scale;
  return hits.find(h=>Math.abs(h.x-x)<h.rx&&Math.abs(h.y-y)<h.ry);
}
function activate(e){
  const h=hitTest(e); if(!h||still)return;
  e.preventDefault();h.item.hit=T;
}
/* ---- fountain: every droplet is a function of time, so motion never stutters ---- */
function fountain(top, cam) {
  const base = FOUNTAIN_BASIN_Y + cam, h = Math.max(1, base - top);
  for (let y = 0; y < Math.min(h, H - top); y++) { // tapered column: dark rim, pale body, white core
    const f = y / h, half = 4 + f * f * 4 + Math.sin(y * .28 - T * 9) * .9, sway = Math.sin(y * .07 - T * 4) * .8;
    R(FOUNTAIN_X - half - 1 + sway, top + y, half * 2 + 2, 1, '#4f8fd0');
    R(FOUNTAIN_X - half + sway, top + y, half * 2, 1, '#a9daf5');
    R(FOUNTAIN_X - half * .45 + sway, top + y, half * .9, 1, '#eefaff');
  }
  for (let y = (T * 80) % 14; y < h && top + y < H; y += 14) R(FOUNTAIN_X - 2, top + y, 1.5, 6, '#ffffff');
  for (let i = -2; i <= 2; i++) disc(snap(FOUNTAIN_X + i * 5), snap(top + 3 + Math.abs(i) + Math.sin(T * 7 + i * 2)), 4 - Math.abs(i), i % 2 ? '#d5effc' : '#ffffff'); // crown
  for (let i = 0; i < 56; i++) {
    const u = (T * .6 + i * .618) % 1, side = i % 2 ? 1 : -1, size = u < .55 ? 2 : 1;
    alpha(1 - u * u * u);
    R(FOUNTAIN_X + side * (6 + u * (10 + i * 7 % 30)), top + 3 - 4 * u * (1 - u) * (6 + i % 12) + u * u * 40, size, size + (u > .6 ? 1 : 0), i % 3 ? '#e6f7ff' : '#a9daf5');
  }
  if(base>H+18){alpha(1);return;}
  for (let k = 0; k < 3; k++) { // ripples across the basin
    const p = (T * .45 + k / 3) % 1, rx = 10 + p * (FOUNTAIN_WIDTH / 2 - 14);
    alpha((1 - p) * .8); for (let q = 0; q < 6.28; q += 2 / rx) R(FOUNTAIN_X + Math.cos(q) * rx, base + Math.sin(q) * rx * .17, 1.5, 1, '#bfe4fb');
  }
  alpha(1);
  for (let i = -4; i <= 4; i++) disc(snap(FOUNTAIN_X + i * 3.5), snap(base - Math.abs(Math.sin(T * 8 + i * 1.7)) * (4 - Math.abs(i) * .6)), Math.abs(i) > 2 ? 1 : 3, '#f4fcff');
}
/* ---- glints sliding across Lake Washington ---- */
function glints(y) {
  for (let i = 0; i < 34; i++) {
    const x = (i * 89 + T * (3 + i % 4)) % W;
    alpha(.55 * Math.max(0, Math.sin(T * 1.3 + i * 2.4))); R(x, y + 170 + i * 13 % 28, 4 + i % 4, .75, '#d8f0ff');
  }
  alpha(1);
}
/* ---- score burst: dotted gold rays, bigger for rarer answers ---- */
function sparkle(dt) {
  if (!burst) return;
  burst.age += dt;
  const purpleBurst=burst.points===85;
  const p=burst.age/(purpleBurst?.66:1.19);
  if (p >= 1) { burst = null; return; }
  const rays=purpleBurst?8:19, reach=purpleBurst?35:70, ease = 1 - (1 - p) ** 3;
  for (let i = 0; i < rays; i++) for (let k = 0; k < 6; k++) {
    const q = i / rays * 6.283 + .2, d = 16 + ease * reach - k * 4;
    alpha((1 - p) * (1 - k / 7)); R(FOUNTAIN_X + Math.cos(q) * d, huskyY - 14 + Math.sin(q) * d * .85, k < 2 ? 2 : 1, k < 2 ? 2 : 1, purpleBurst?(k<3?'#d8adff':'#9451e8'):(k<3?'#ffe9a0':'#f7c600'));
  }
  alpha(1);
}
// Left half of the husky; mirrored at draw time. k outline, g grey, w white, p pink, e eye, v purple, y gold
const HALF = [
  '..kk........', '..kgk.......', '..kgpk......', '..kgppkkkkkk', '..kggggggggw', '.kgggggggggw', '.kgggwwggggw',
  '.kggwwwwgggw', 'kggwwkewwggw', 'kgwwwkkwwwww', 'kwwwwwwwwwkk', '.kwwwwwwwwwk', '..kwwwwwwkkk', '...kkwwwwwpp',
  '..kvvkkkkkkk', '.kvvvvvvvvvv', '.kvvyyyyyyyy', 'kvvkvvvvvvvv', 'kvvkvvvvvvvv', 'kwwkvyyyyyyy', 'kwwkvvvvvvvv',
  '.kk.kkkkkkkk', '...kwwwk....', '...kwwwk....', '...kkkkk....'];
const PAL = { k: O, g: '#737b95', w: '#f8f5ec', p: '#ee93a6', e: '#49a3da', v: '#4b2e83', y: '#f7c600' };
let jacket=0, helmet=0;
function suit(x,y,dt){
  jacket=alt>=310 ? Math.min(1,jacket+dt*1.7) : 0;
  helmet=alt>=390 ? Math.min(1,helmet+dt*1.3) : 0;
  if(!jacket) return;
  const white='#f6fbff', shade='#b8c9e2';
  const lift=still?0:Math.round(13*(1-jacket)**3);
  ctx.save();ctx.beginPath();ctx.rect(x-18,y-13,36,13);ctx.clip();
  const b=y+lift;
  R(x-10,b-11,20,9,O);R(x-9,b-10,18,7,white);R(x-9,b-5,18,2,shade);
  for(const side of [-1,1]){
    const u=x+side*11;
    R(u-2,b-10,5,8,O);R(u-1,b-9,3,6,white);R(u-1,b-6,3,2,PAL.y);
    R(x+side*6-3,b-4,6,4,O);R(x+side*6-2,b-3,4,2,shade);
  }
  R(x-5,b-9,10,5,PAL.v);R(x-4,b-8,4,1,'#83e6ff');R(x+2,b-8,2,2,PAL.y);
  ctx.restore();
  if(!helmet)return;
  const cy=y-19-(still?0:Math.round(42*(1-helmet)**3));
  for(let j=-13;j<=11;j++){
    const w=Math.min(15,Math.round(Math.sqrt(225-j*j)));
    R(x-w,cy+j,2*w,1,(j<-10||j>9)?O:'rgba(126,212,255,.14)');
    if(j>=-11 && j<=10){
      for(const u of [x-w,x+w-3]){R(u,cy+j,3,1,O);R(u+1,cy+j,1,1,white);}
    }
  }
  R(x-8,cy-12,16,2,white);R(x-11,cy-10,22,1,shade);
  R(x-10,cy+10,20,1,white);R(x-9,cy+11,18,1,PAL.v);
  for(const u of [x-16,x+12]){R(u,cy-2,4,7,O);R(u+1,cy-1,2,5,PAL.y);}
  R(x-11,cy-7,2,3,white);R(x-9,cy-8,3,1,white);
}
function husky(x, y) { // x = centre, y = feet
  const wag = Math.sin(T * 5) * 2;
  disc(x + 13 + wag, y - 9, 6, O); disc(x + 13 + wag, y - 9, 5, PAL.g); disc(x + 15 + wag, y - 12, 2, PAL.w);
  ctx.save();ctx.translate(x,y-13);stamp("dubs",28,28,()=>{const x=0,y=13;
  HALF.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return;
    R(x - 12 + i, y - 25 + j, 1, 1, PAL[ch]); R(x + 11 - i, y - 25 + j, 1, 1, PAL[ch]);
  }));
  });ctx.restore();
}
// Mallard facing right: g head, e eye, y bill, w collar, b chest, s body, k tail
const DUCK = ['.......ggg..', '.......gegyy', '.......ggg..', 'k......www..', 'kssssssbbb..', '.sssddssbb..', '..ssssssb...'];
const DUCK_PAL = { g: '#1f7a4d', e: '#14101f', y: '#f7b32b', w: '#ffffff', b: '#7a4636', s: '#b9b0a6', d: '#7d7480', k: '#2a2436' };
// [y, speed, phase]
const DUCKS = [[227, 9, 0], [232, 7, 90], [237, 11, 170]];
function ducks() {
  const min = 175, span = 305 - 175 - 12;
  for (const [y, speed, phase] of DUCKS) {
    const p = (phase + T * speed) % (span * 2), right = p < span;
    const x = Math.round(min + (right ? p : span * 2 - p));
    const top = y - 6 + Math.round((Math.sin(T * 3 + phase) + 1) / 2);
    DUCK.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch !== '.') R(x + (right ? i : 11 - i), top + j, 1, 1, DUCK_PAL[ch]);
    }));
    for (let i = 1; i <= 3; i++) { // wake trails behind the direction of travel
      const wx = right ? x - i * 4 : x + 10 + i * 4;
      if (wx >= min && wx <= 303) { R(wx, y + 1 - i, 2, 1, '#f4fffe'); R(wx, y + 1 + i, 2, 1, '#f4fffe'); }
    }
  }
}
function launch(points,land,progress){
  if(still || !points || goal<=alt){
    alt=goal;progress?.(1);land?.();return;
  }
  const power=points/100;
  flight={start:alt,finish:goal,age:0,duration:.46+power*.74+(points===100?.32:0),power,land,progress,points};
}
function frame(t) {
  const dt=last===null?0:Math.min(.05,Math.max(0,(t-last)/1000));last=t;
  T=still?0:T+dt;
  let offset=0,land;
  zoom=1;kick=0;
  if(flight){
    const f=flight,p=clamp((f.age+=dt)/f.duration),s=f.power;
    const camera=ease((p-.09)/.64),catchup=ease((p-.28)/.63);
    const windup=Math.sin(Math.PI*clamp(p/.22));
    const lift=Math.sin(Math.PI*clamp((p-.32)/.68));
    const thrust=Math.sin(Math.PI*clamp((p-.11)/.69));
    const travel=camera-catchup;
    const rare=f.points===100, trueHusky=f.points===85;
    kick=rare?thrust:trueHusky?.38*thrust:0;
    alt=f.start+(f.finish-f.start)*camera;
    zoom=1+(rare?1:trueHusky?.43:0)*(.024*windup+.078*thrust);
    offset=rare?windup*6+travel*45-lift*53:
      trueHusky?windup*4+travel*25-lift*28:
      (1.5+2*s)*windup-(6+11*s)*Math.sin(Math.PI*ease((p-.13)/.87));
    f.progress?.(catchup);
    if((rare||trueHusky)&&p>.17&&!f.fired){f.fired=true;burst={points:f.points,age:0}}
    if(p>=1){alt=f.finish;land=f.land;flight=null;zoom=1;kick=0;offset=0}
  }else alt=goal;
  const cam=alt*PAN,low=FOUNTAIN_BASIN_Y-34;
  ctx.save();ctx.translate(240,135);ctx.scale(zoom,zoom);ctx.translate(-240,-135);
  sky();scenery(cam);props();
  if(cam<56){ctx.save();ctx.translate(0,cam);ducks();ctx.restore();}
  if(flight?.points===100 && kick>0){
    for(let i=0;i<28;i++){
      const z=(i*.617+T*1.35)%1;
      alpha(kick*.72*Math.sin(z*Math.PI));
      R(240+(i%2?1:-1)*(29+(i*37)%143),z*310-27,1,4+kick*14,i%3?white:gold);
    }
    alpha(1);
  }
  huskyY=low+3+offset+Math.sin(T*1.8)*2+(performance.now()<sadUntil?3:0);
  fountain(snap(huskyY-3),cam);
  husky(FOUNTAIN_X,snap(huskyY));
  suit(FOUNTAIN_X,snap(huskyY),dt);sparkle(dt);
  ctx.restore();
  requestAnimationFrame(frame);
  land?.();
}
window.DawgArt = {
  WIDTH: W, HEIGHT: H, skyVersion: 'code-6',
  init(el) {
    if (canvas) return;
    canvas = el; canvas.width = W * 4; canvas.height = H * 4; // 1920x1080, so painted art keeps its detail
    ctx = canvas.getContext('2d'); ctx.setTransform(4, 0, 0, 4, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low';
    canvas.style.imageRendering = 'auto';
    canvas.addEventListener('pointerdown',activate);
    canvas.addEventListener('pointermove',e=>{canvas.style.cursor=hitTest(e)&&!still?'pointer':''});
    requestAnimationFrame(frame);
  },
  launch,
  isolate(on){solo=!!on;},
  seek(feet){flight=null;burst=null;alt=goal=700*clamp(feet/1400);jacket=alt>=310?1:0;helmet=alt>=390?1:0;},
  setAltitude(score) { goal = Math.max(0, Math.min(700, score)); },
  splash(points) { if (!still && (points===85 || points===100)) burst = { points, age: 0 }; },
  miss() { sadUntil = performance.now() + 700; },
  reset() { flight=null;stops.forEach(o=>o.hit=-10); jacket = helmet = 0; alt = goal = vel = 0; burst = rocketAt = null; rocketDone = false; },
  getHuskyPosition() {
    const r = canvas.getBoundingClientRect(), k = Math.max(r.width / W, r.height / H);
    return { x: r.left + (r.width - W * k) / 2 + FOUNTAIN_X * k, y: r.top + (r.height - H * k) / 2 + (huskyY - 30) * k };
  }
};
addEventListener('load', () => { if (!window.DawgGame) window.DawgArt.init(document.getElementById('scene')); });
})();
