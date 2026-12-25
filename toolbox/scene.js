// 3D 場景播放器：預先算好的角度，整個物件慢慢左右轉，也能用手指拖曳
// FR：各類別的角度張數。只有 1 張的類別顯示靜態圖 _10
export const FR={play:41,film:41,trip:41,paper:41,work:41},still=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const thumb=(root,id)=>`${root}scene/pro_${id}_T.webp`;
export function scene(box,root,onTap){
 const cv=box.querySelector('canvas'),g=cv.getContext('2d'),cache={};let id='',N=1,f=0,drag=null,t=0,last=0,shown='',hold=0;cv.width=1200;cv.height=750;let vd=null;// 新年祈福：循環影片（籤筒與香煙），減少動態時只顯示靜態圖
 const film=k=>{const y=k==='luck';if(y&&!vd){vd=document.createElement('video');Object.assign(vd,{muted:true,loop:true,playsInline:true,poster:root+'scene/luck.webp',...(!still?{src:root+'scene/luck.mp4'}:{})});vd.setAttribute('muted','');vd.setAttribute('playsinline','');box.append(vd)}if(vd){vd.hidden=!y;y&&!still?vd.play().catch(()=>{}):vd.pause()}cv.style.visibility=y?'hidden':''};
 document.addEventListener('visibilitychange',()=>{
  if(vd&&!vd.hidden&&!still)document.hidden?vd.pause():vd.play().catch(()=>{})
 })
 const cnt=k=>FR[k]||1;
 const load=k=>{const n=cnt(k),c=n>1?n>>1:0,a=cache[k]||=Array(n);const get=i=>a[i]||(a[i]=Object.assign(new Image(),{src:`${root}scene/pro_${k}_${String(n>1?i:10).padStart(2,'0')}.webp`}));get(c).decode?.().catch(()=>{}).then(()=>{if(still)return;for(const s of[4,2,1])for(let i=0;i<n;i+=s)get(i)});return a};
 const near=(a,i)=>{for(let d=0;d<N;d++)for(const j of[i-d,i+d])if(a[j]?.complete&&a[j].naturalWidth)return j;return-1};
 const tick=n=>{requestAnimationFrame(tick);const dt=Math.min(.05,(n-last)/1000||0);last=n;if(!id||document.hidden)return;if(!drag&&!still&&N>1){if(hold>0)hold-=dt;else{t+=dt*.42;const h=(N-1)/2;f+=(h+h*.96*Math.sin(t)-f)*Math.min(1,dt*2.5)}}
  // 相鄰兩格依小數位置疊化，轉動不頓
  const a=cache[id],ok=j=>a[j]?.complete&&a[j].naturalWidth,p=Math.max(0,Math.min(N-1,f)),lo=Math.floor(p),q=p-lo;let i=lo,m=0;
  if(ok(lo)&&(q<.04||!ok(lo+1)))i=lo;else if(ok(lo))m=q;else i=near(a,Math.round(p));
  const key=id+i+'|'+m.toFixed(2);if(i<0||shown===key)return;shown=key;g.globalAlpha=1;g.drawImage(a[i],0,0,1200,750);if(m){g.globalAlpha=m;g.drawImage(a[i+1],0,0,1200,750)}};requestAnimationFrame(tick);
 box.addEventListener('pointerdown',e=>{drag={x:e.clientX,f,m:0};box.setPointerCapture(e.pointerId)});
 box.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(d));f=Math.max(0,Math.min(N-1,drag.f-d/box.clientWidth*N*1.4))});
 const up=e=>{if(!drag)return;const tap=drag.m<8&&e.type==='pointerup';drag=null;hold=1.5;t=N>1?Math.asin(Math.max(-1,Math.min(1,(f/(N-1)*2-1)/.96))):0;if(tap)onTap?.()};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 return{pre(k){if(k!=='luck'){const n=cnt(k),c=n>1?n>>1:0,a=cache[k]||=Array(n);a[c]||=Object.assign(new Image(),{src:`${root}scene/pro_${k}_${String(n>1?c:10).padStart(2,'0')}.webp`})}},show(k){film(k);if(k==='luck'){id='';shown='';return}N=cnt(k);load(k);id=k;t=0;f=(N-1)/2}}}
export const paint=c=>{const s=document.documentElement.style;s.setProperty('--bg',c.bg);s.setProperty('--ink',c.ink);s.setProperty('--hot',c.hot);document.querySelector('meta[name=theme-color]').content=c.bg};
