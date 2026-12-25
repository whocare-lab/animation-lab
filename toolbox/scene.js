// 3D 場景播放器：21 張預先算好的角度，慢慢左右轉，也能用手指拖曳
export const N=21,ROT=false,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const thumb=(root,id)=>`${root}scene/pro_${id}_T.webp`;
export function scene(box,root,onTap){
 const cv=box.querySelector('canvas'),g=cv.getContext('2d'),cache={};let id='',f=10,drag=null,t=0,last=0,shown='',hold=0;cv.width=1200;cv.height=750;
 const load=k=>{const a=cache[k]||=Array(N);const get=i=>a[i]||(a[i]=Object.assign(new Image(),{src:`${root}scene/pro_${k}_${String(i).padStart(2,'0')}.webp`}));get(10).decode?.().catch(()=>{}).then(()=>{if(ROT)for(let i=0;i<N;i++)get(i)});return a};
 const near=(a,i)=>{for(let d=0;d<N;d++)for(const j of[i-d,i+d])if(a[j]?.complete&&a[j].naturalWidth)return j;return-1};
 const tick=n=>{requestAnimationFrame(tick);const dt=Math.min(.05,(n-last)/1000||0);last=n;if(!id)return;if(!drag&&!still&&ROT){if(hold>0)hold-=dt;else{t+=dt*.55;f+=(10+9.5*Math.sin(t)-f)*Math.min(1,dt*2.5)}}
  const i=near(cache[id],Math.max(0,Math.min(N-1,Math.round(f))));if(i<0||shown===id+i)return;shown=id+i;g.drawImage(cache[id][i],0,0,1200,750)};requestAnimationFrame(tick);
 box.addEventListener('pointerdown',e=>{drag={x:e.clientX,f,m:0};box.setPointerCapture(e.pointerId)});
 box.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(d));f=Math.max(0,Math.min(N-1,drag.f-d/box.clientWidth*30))});
 const up=e=>{if(!drag)return;const tap=drag.m<8&&e.type==='pointerup';drag=null;hold=1.5;t=Math.asin(Math.max(-1,Math.min(1,(f-10)/9.5)));if(tap)onTap?.()};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 return{show(k){load(k);id=k;t=0;if(!still)f=5;else f=10}}}
export const paint=c=>{const s=document.documentElement.style;s.setProperty('--bg',c.bg);s.setProperty('--ink',c.ink);s.setProperty('--hot',c.hot);document.querySelector('meta[name=theme-color]').content=c.bg};
