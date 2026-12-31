const $=i=>document.getElementById(i),v=$('v'),ch=$('ch');let cur=-1;
ch.innerHTML=S.map((s,i)=>`<button data-i="${i}" style="--k:${s[4]}">${s[1]}</button>`).join('');const B=[...ch.children];
const at=()=>{const x=v.currentTime,D=v.duration||59.17;let k=0;S.forEach((s,i)=>{if(x>=s[0]-.06)k=i});B.forEach((b,i)=>{const e=i<S.length-1?S[i+1][0]:D;b.style.setProperty('--p',Math.max(0,Math.min(1,(x-S[i][0])/(e-S[i][0]))))});
 if(k!==cur){cur=k;const s=S[k];$('t').textContent=s[1];$('e').textContent=s[2];$('d').textContent=s[3];document.documentElement.style.setProperty('--c',s[4]);B.forEach((b,i)=>b.setAttribute('aria-current',i===k))}};
ch.onclick=e=>{const b=e.target.closest('button');if(b){v.currentTime=S[b.dataset.i][0];v.play().catch(()=>{})}};
const tick=()=>{at();if(!v.paused)requestAnimationFrame(tick)};v.onplay=tick;v.onseeked=v.ontimeupdate=at;at();
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)v.play().catch(()=>{});
