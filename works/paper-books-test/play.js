// 獨立遊玩版：不用答題，點土地就會長大。整個 garden 資料夾可以搬到別的專案使用。
import {loadBook,webgl,poster,posterURL,GROWTH} from './garden.js';
import {Press} from './print.js';

const CSS=`.gp{--b:#08162a;--i:#f4e8d0;--c:#1b3350;--f:#28503f;--l:#f4e8d040;--h:#b5414c;--d:#dd9c3c}
.gp,.gp *{box-sizing:border-box}.gp{position:relative;display:flex;flex-direction:column;width:100%;height:100%;background:var(--b);color:var(--i);font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;overflow:hidden}
.gp-s{position:relative;flex:1;min-height:0}.gp-s canvas{position:absolute;inset:0;width:100%;height:100%}
.gp-b{flex:none;width:min(760px,100%);margin:0 auto;padding:4px 16px max(16px,env(safe-area-inset-bottom));text-align:center}
.gp-t{min-height:3.1em;margin:0 0 10px;font-size:18px;line-height:1.55;display:grid;place-items:center;text-wrap:balance}
.gp-l{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.gp button{font:inherit;color:inherit;cursor:pointer;border-radius:10px;border:1px solid var(--l);background:var(--c);min-height:56px;padding:6px 2px;font-weight:700;font-size:16px}
.gp button:focus-visible{outline:3px solid #dd9c3c;outline-offset:2px}.gp-l i{display:block;margin-top:4px;font-style:normal;font-size:12px;letter-spacing:3px;color:var(--d)}.gp-l [data-full]{background:var(--f)}.gp-l [aria-disabled=true]{opacity:.55}
.gp-r{display:flex;gap:8px;margin-top:8px}.gp-r button{flex:1;min-height:50px}.gp .gp-h{background:var(--h);border-color:var(--h);color:#fff}.gp [hidden]{display:none!important}
@media(max-height:520px){.gp-t{min-height:1.6em;margin-bottom:6px;font-size:16px}.gp button{min-height:44px}}`;

/**
 * 在 el 裡放一本可以玩的書；el 要有寬高。
 * 每塊土地點 3 次：樹苗 → 半開 → 滿開；前四塊都滿開，中央才會解鎖。
 */
export function mountPlay(el,{book='sakura',onDone}={}){
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches,box=document.createElement('div');box.className='gp';
  box.innerHTML=`<style>${CSS}</style><div class="gp-s"></div><div class="gp-b"><p class="gp-t" role="status"></p><div class="gp-l" role="group" aria-label="選一塊土地" hidden></div><div class="gp-r"><button class="gp-h" data-o>翻開這本書</button><button data-p hidden>存成圖片</button><button data-w hidden>存成全景</button><button data-n hidden>重新開始</button></div></div>`;
  el.appendChild(box);const $=s=>box.querySelector(s),stage=$('.gp-s'),say=t=>$('.gp-t').textContent=t;
  let gone=false,g=null,b=null,build=null,long=false,L,busy=false,opened=false,want=null,turn=0,pic=poster(stage,book,'cover');
  // 每一區三個階段對應的進度；書本整體進度由總點數決定
  const at=(i,l)=>{const G=GROWTH[i];return[G.open[0],G.rise[0]-.1,G.rise[1],90][l]},Q=()=>[...L.map((l,i)=>at(i,l)),L.reduce((a,l)=>a+l,0)*6];
  const play={start:null,kid:null,tap:i=>i===-1?(opened?null:openBook()):opened&&grow(i)};
  const chips=()=>{$('.gp-l').innerHTML=b.places.map((n,i)=>{const lock=i===4&&L.slice(0,4).some(l=>l<3);return`<button data-i="${i}" ${L[i]===3?'data-full':''} aria-disabled="${lock}" aria-label="${n}，${lock?'還沒解鎖':['還沒開始','第一階段','第二階段','完成'][L[i]]}">${n}<i aria-hidden="true">${lock?'未解鎖':'●'.repeat(L[i])+'○'.repeat(3-L[i])}</i></button>`}).join('')};
  const flat=()=>{pic.src=posterURL(stage,book,opened?Q()[5]:'cover');pic.alt=b.name};
  // 3D 還沒準備好就點了也沒關係：先記住，準備好立刻接著演
  const move=o=>{if(!g){flat();want=o;return}g.act({...o,instant:still})};
  function reset(){L=[0,0,0,0,0];opened=false;play.start=Q();play.open=0;play.kid={a:b.stops[0],b:b.stops[0],u:1};$('.gp-l').hidden=true;$('[data-o]').hidden=false;$('[data-p]').hidden=$('[data-w]').hidden=$('[data-n]').hidden=true;$('[data-o]').textContent=b.words.begin||'翻開這本書';say(b.words.cover||'輕點封面，翻開這本書。')}
  function openBook(){if(opened||!b)return;opened=true;$('[data-o]').hidden=true;$('.gp-l').hidden=false;$('[data-p]').hidden=false;$('[data-w]').hidden=!long;chips();move({open:1,T:2.6,tail:.2});say(b.words.first||'點一塊土地，看看會長出什麼。')}
  function grow(i){if(!(i>=0))return;const four=L.slice(0,4);
    if(i===4&&four.some(l=>l<3)){say(`${b.words.lock}還差 ${four.reduce((a,l)=>a+3-l,0)} 下。`);return}
    if(L[i]===3){say(i===4?b.lines[4][2]:`${b.places[i]}${b.words.full}，點別的地方看看。`);return}
    L[i]++;const end=L.every(l=>l===3);const k=play.kid,p=[k.a[0]+(k.b[0]-k.a[0])*k.u,k.a[1]+(k.b[1]-k.a[1])*k.u];play.kid={a:p,b:b.stops[i],u:still?1:0};
    move({Q:Q(),T:end?4.6:L[i]===2?2.4:1.9,tail:end?1.4:1,near:end?null:b.regions[i],burst:end});chips();
    const last=!end&&L.slice(0,4).every(l=>l===3)&&i!==4;say(last?`${b.lines[i][2]}${b.words.open}`:b.lines[i][L[i]-1]);if(end){$('[data-n]').hidden=false;onDone?.(book)}}
  /** 存成 1080×1350；wide 為整張長卷的橫式全景 2400×1080 */
  async function picture(wide){if(busy)return;busy=true;const old=$('.gp-t').textContent;say('正在準備圖片…');await new Promise(r=>setTimeout(r,60));
    try{const{default:T}=await import(`./books/${book}-type.js`),W=wide?2400:1080,H=wide?1080:1350;let c;
      if(g)c=g.picture(W,H,wide);else{c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),i=pic;x.fillStyle='#0e2136';x.fillRect(0,0,W,H);const s=Math.min(W/i.naturalWidth,H/i.naturalHeight);x.drawImage(i,(W-i.naturalWidth*s)/2,(H-i.naturalHeight*s)/2,i.naturalWidth*s,i.naturalHeight*s)}
      const x=c.getContext('2d');x.setTransform(1,0,0,-1,0,H);const p=new Press(x,b.ink);p.text(T,b.name,W/2,H-112,74,'cream',.18);p.line(p.poly([[W/2-150,H-138],[W/2+150,H-138]],false),'gold',3);
      const blob=await new Promise(r=>c.toBlob(r,'image/png')),f=new File([blob],`${book}-${W}x${H}.png`,{type:'image/png'});
      if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')save(f)}}else save(f);say(old)}
    catch(e){console.error(e);say('圖片沒有存成功，請再按一次。')}finally{busy=false}}
  const save=f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8e3)};
  function start(){g?.destroy();g=null;want=null;reset();flat();if(webgl())make()}
  async function make(){const me=++turn;try{const x=await build(stage,b,{play,alive:()=>!gone&&me===turn,onLost(){g?.destroy();g=null;flat();setTimeout(()=>{if(gone)return;play.start=Q();play.open=opened?1:0;make()},400)}});if(gone||me!==turn)return x.destroy();g=x;stage.querySelector('canvas').setAttribute('aria-label',`${b.name}，紙雕立體書`);if(want){const o=want;want=null;g.act({...o,Q:Q(),open:opened?1:0,instant:still})}}catch(e){if(e.message!=='closed'){console.error(e);flat()}}}
  box.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!b)return;if(t.dataset.i)grow(+t.dataset.i);else if('o'in t.dataset)openBook();else if('p'in t.dataset)picture();else if('w'in t.dataset)picture(true);else if('n'in t.dataset){if(!g)return start();reset();g.act({Q:Q(),open:0,T:1.5,tail:.1,instant:still})}});
  loadBook(book).then(m=>{if(gone)return;b=m.book;build=m.build;long=!!m.long;const u=b.mood.ui;if(u)for(const[k,v]of[['b',u.bg],['i',u.ink],['c',u.chip],['f',u.full],['l',u.line],['h',u.hot],['d',u.dot]])box.style.setProperty('--'+k,v);start()}).catch(e=>{console.error(e);say('書打不開。請檢查網路，再重新整理。')});
  return{destroy(){if(gone)return;gone=true;g?.destroy();g=null;box.remove()}}}
