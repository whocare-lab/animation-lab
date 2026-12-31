// 工具箱畫面：選分類就直接看到工具，左右滑看下一個。入口頁與各分類頁共用。
import{CATS,COUNT,SALT}from'./data.js';import{scene,thumb,paint,still}from'./scene.js';
const D=document.documentElement,root=D.dataset.root||'./',own=D.dataset.cat,$=i=>document.getElementById(i);let cur=null;
const lk=t=>t.lock?` data-lock="${t.lock}"`:'';const href=u=>u.replace(/^\.\.\/\.\.\//,root+'../');
const directory=document.createElement('a')
directory.className='directory'
directory.href=root+'directory/'
directory.textContent='工具索引'
$('n').after(directory)
const s=scene($('dio'),root);$('n').textContent=COUNT+' 個免費工具';
$('cats').innerHTML=CATS.map(c=>`<button role="tab" id="c-${c.id}" aria-controls="tools" data-id="${c.id}"><i>${c.name}</i><b>${c.tab}</b></button>`).join('');
const pic=t=>t.vid&&!still&&!navigator.connection?.saveData?`<video data-v="${root}img/${t.img}.mp4" poster="${root}img/${t.img}.webp" muted loop playsinline preload="none"></video>`:t.img?`<img src="${root}img/${t.img}.webp" alt="" draggable="false">`:`<ul>${t.words.map(w=>`<li>${w}</li>`).join('')}</ul>`;
const visible=new Set()
function playback(v){
 if(!visible.has(v)||document.hidden||!v.isConnected){v.pause();return}
 if(!v.hasAttribute('src'))v.src=v.dataset.v
 v.play().catch(()=>{})
}
const io=new IntersectionObserver(entries=>{
 for(const {target,intersectionRatio} of entries){
  if(intersectionRatio>=.35&&target.isConnected)visible.add(target)
  else visible.delete(target)
  playback(target)
 }
},{threshold:[0,.35]})
document.addEventListener('visibilitychange',()=>visible.forEach(playback))

const rail=$('tools'),cards=()=>[...rail.children];
const now=()=>{const x=rail.scrollLeft,o=rail.firstElementChild.offsetLeft;return cards().reduce((b,c,i)=>Math.abs(c.offsetLeft-o-x)<Math.abs(cards()[b].offsetLeft-o-x)?i:b,0)};
const to=i=>{const a=cards(),c=a[Math.max(0,Math.min(a.length-1,i))];rail.scrollTo({left:c.offsetLeft-rail.firstElementChild.offsetLeft,behavior:still?'auto':'smooth'})};
const pos=()=>{const n=cur.tools.length,end=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-4,i=now();$('at').textContent=`${Math.min(n,i+1)} / ${n}`;$('pv').disabled=rail.scrollLeft<8;$('nx').disabled=end};
export function show(id,user){cur=CATS.find(c=>c.id===id)||CATS[0];paint(cur);s.show(cur.id);
 $('t').dataset.section=String(CATS.indexOf(cur)+1).padStart(2,'0')+'   /   '+String(CATS.length).padStart(2,'0')
 io.disconnect();visible.forEach(v=>v.pause());visible.clear();$('t').textContent=cur.name;$('l').textContent=cur.line;const nx=CATS[(CATS.indexOf(cur)+1)%CATS.length];
 rail.innerHTML=cur.tools.map(t=>`<li id="tool-${t.img}"><a class="cv" href="${href(t.url)||'#'}"${lk(t)} tabindex="-1" aria-hidden="true">${pic(t)}</a><h2><a href="${href(t.url)||'#'}"${lk(t)}>${t.t}</a></h2><p>${t.one}</p>${t.note?`<p class="nt">${t.note}${['packaging','asic','ai-asic'].includes(t.img)?` <a class="ic-guide" href="${root}ic/">三支動畫怎麼選？</a>`:''}</p>`:''}<div class="ac"><a class="go" href="${href(t.url)||'#'}"${lk(t)}>${t.url.includes('github.com')?'看說明與下載':'打開來用'}</a><details><summary>怎麼用</summary><ol>${t.how.map(h=>`<li>${h}</li>`).join('')}</ol>${t.home?`<a href="https://vocus.cc/salon/iiStone" target="_blank" rel="noopener">方格子｜枕著光飛翔</a>`:t.post?`<a href="https://vocus.cc/article/${t.post}" target="_blank" rel="noopener">方格子｜看我怎麼做</a>`:t.src?`<a href="${t.src}">原始碼</a>`:''}</details></div></li>`).join('')+`<li class="nxt"><button data-id="${nx.id}"><img src="${thumb(root,nx.id)}" alt="" loading="lazy"><span>接著看<b>${nx.name}</b></span></button></li>`;
 rail.scrollLeft=0
 for(const v of rail.querySelectorAll('video')){
  v.onerror=()=>{
   visible.delete(v);io.unobserve(v)
   const img=new Image();img.alt='';img.src=v.poster;v.replaceWith(img)
  }
  io.observe(v)
 }
 for(const b of $('cats').children){const y=b.dataset.id===cur.id;b.setAttribute('aria-selected',y);b.tabIndex=y?0:-1;if(y&&user)b.scrollIntoView({block:'nearest',inline:'center'})}
 rail.setAttribute('aria-labelledby','c-'+cur.id);pos();document.title=(own||user?cur.name+'｜':'')+'石頭哥工具箱';if(user){
 stop()
 const page=own===cur.id?location.pathname:'#'+cur.id
 history.replaceState(null,'',page)
 try{sessionStorage.setItem('box',cur.id)}catch{}}}
$('cats').onclick=e=>{const b=e.target.closest('button');b&&show(b.dataset.id,1)};
$('cats').onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();show(CATS[(CATS.indexOf(cur)+d+CATS.length)%CATS.length].id,1);$('c-'+cur.id).focus()}};
rail.addEventListener('scroll',()=>requestAnimationFrame(pos),{passive:true});addEventListener('resize',pos);
rail.onclick=e=>{const b=e.target.closest('.nxt button');if(b){show(b.dataset.id,1);scrollTo({top:0,behavior:still?'auto':'smooth'});$('c-'+cur.id).focus({preventScroll:true})}};
$('pv').onclick=()=>to(now()-1);$('nx').onclick=()=>to(now()+1);
const KW={'AI 概論與應用課程':'明新科大 人工智慧 AI 概論 課程 上課 學生 十八週 講義 旅遊 濟州島 澳門 短影音 接案 報價 鯨魚','石頭哥放映室':'歌曲 音樂 mv 日落 半杯溫水 海角 遺失物小鎮 黑貓 熬夜 夢 狐狸 青蛙 創作','日系手寫穿搭':'grok 日文 標註 姿態 提示詞','漫畫吉他演奏':'grok 音樂 分格 提示詞','城市立體模型':'微縮 等距 grok 竹北 台北 東京 巴黎 提示詞','藍牙尋物雷達':'手機不見 找耳機 airpods 遺失','旅行點檢表':'行李 打包 長輩','歐元換台幣':'匯率 換算 購物','拆給你看':'3d 分解圖 爆炸圖 珍珠奶茶 漢堡','英文論文精讀':'文獻 翻譯 pdf','文獻綜整':'文獻探討 研究缺口','擴容：48 張卡片':'情緒 委屈 壓力 職場','職涯六站地圖':'履歷 面試 轉職','AI 雷達':'github 新工具','枕著光飛翔 3D 展覽':'畫廊 美術館 貓 九份 藝術','來料品質迴歸分析':'品管 統計','廟宇求籤':'抽籤 籤詩 靈籤 拜拜 過年','易經卜卦':'占卜 算命 六十四卦 過年','寶寶命名':'嬰兒 取名 筆畫 姓名','八字五行':'算命 生辰 命盤'};
const esc=x=>x.replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
$('q').oninput=e=>{const w=e.target.value.trim().toLowerCase().split(/\s+/).filter(Boolean);if(!w.length){$('hits').innerHTML='';return}
 const r=CATS.flatMap(c=>c.tools.map(t=>({c,t}))).filter(({c,t})=>{const x=[c.name,c.tab,t.t,t.one,...t.how,KW[t.t]||''].join(' ').toLowerCase();return w.every(k=>x.includes(k))});
 $('hits').innerHTML=r.length?r.map(({c,t})=>`<li><a href="${esc(href(t.url)||'#')}"${lk(t)}><b>${esc(t.t)}</b><small>${esc(c.name)}：${esc(t.one)}</small></a></li>`).join(''):'<li><p>找不到，換個說法試試，或點上面的分類慢慢看。</p></li>'};
let ask;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
if(matchMedia('(display-mode:standalone)').matches||navigator.standalone)$('app').hidden=true;addEventListener('appinstalled',()=>$('app').hidden=true);
$('inst').onclick=()=>{if(ask){ask.prompt();ask=null;return}const i=/iphone|ipad/i.test(navigator.userAgent);$('tip').textContent=i?'用 Safari 打開這一頁，點「分享」，再點「加入主畫面」。':'打開瀏覽器選單，選「安裝應用程式」或「加到主畫面」。';$('tip').hidden=false};
// 學號核對：網址用學號加密，核對只在這台裝置進行，不送出也不保存學號
const dg=$('gate'),U8=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));let want='',key=null;
const open_=async(k,x)=>{const[i,c]=x.split('.').map(U8);return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:i},k,c))};
document.addEventListener('click',async e=>{const a=e.target.closest('[data-lock]');if(!a)return;e.preventDefault();want=a.dataset.lock;if(key){location.href=await open_(key,want);return}$('sid').value='';$('gm').textContent='';dg.showModal();$('sid').focus()});
$('gx').onclick=()=>dg.close();dg.onclick=e=>{if(e.target===dg)dg.close()};
$('gf').onsubmit=async e=>{e.preventDefault();const v=$('sid').value.normalize('NFKC').trim().toLowerCase();if(!v){$('gm').textContent='請輸入學號。';return}$('gk').disabled=true;$('gm').textContent='核對中…';
 try{const k=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:U8(SALT),iterations:600000},await crypto.subtle.importKey('raw',new TextEncoder().encode(v),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['decrypt']);const u=await open_(k,want);key=k;dg.close();location.href=u}catch{$('gm').textContent='這個學號目前沒有閱讀權限。';$('sid').select()}$('gk').disabled=false};
// 首頁輪播：每次打開隨機從一類開始，每 8 秒換下一類；讀者一動手就停在那一類，也可以按暫停
const SEC=8,pb=$('pp'),box=document.querySelector('.st'),body=document.body;let auto=false,left=SEC,prev=0,hov=false;
function stop(){auto=false;body.classList.remove('auto');pb.textContent='▶';pb.setAttribute('aria-label','開始輪播')}
const start=()=>{history.replaceState(null,'',location.pathname+location.search);auto=true;left=SEC;body.classList.add('auto');pb.textContent='❚❚';pb.setAttribute('aria-label','暫停輪播');s.pre(nxt().id)},nxt=()=>CATS[(CATS.indexOf(cur)+1)%CATS.length];
const swap=()=>{show(nxt().id);left=SEC;s.pre(nxt().id);for(const e of[box,rail]){e.classList.remove('sw');void e.offsetWidth;e.classList.add('sw')}};
const beat=n=>{const d=Math.min(.1,(n-prev)/1e3||0);prev=n;if(auto&&!hov&&!document.hidden&&scrollY<innerHeight*.5&&!dg.open){left-=d;if(left<=0)swap()}$('cats').style.setProperty('--p',auto?Math.min(1,1-left/SEC).toFixed(3):0);requestAnimationFrame(beat)};
function openFragment(){
 const hash=location.hash.slice(1)
 const category=CATS.find(c=>c.id===hash||c.tools.some(t=>'tool-'+t.img===hash))
 if(!category)return false
 show(category.id)
 const card=$(hash)
 if(card&&rail.contains(card)) {
  rail.scrollLeft=card.offsetLeft-rail.firstElementChild.offsetLeft
  pos()
 }
 return true
}
window.addEventListener('hashchange',()=>{stop();if(!openFragment())show(own||CATS[0].id)})
const nav=performance.getEntriesByType('navigation')[0]?.type;let k='';try{k=sessionStorage.getItem('box')||''}catch{}
if(!own&&nav==='reload'&&CATS.some(c=>c.id===location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search);// 重新整理也重新隨機；指到單一工具的連結保留
if(openFragment()){}else if(own)show(own);else if(nav!=='reload'&&k)show(k);
else{// 隨機，但不和上次打開時相同
 try{sessionStorage.removeItem('box')}catch{}let l='';try{l=localStorage.getItem('box-last')||''}catch{}const c=CATS.filter(x=>x.id!==l),x=c[Math.random()*c.length|0].id;try{localStorage.setItem('box-last',x)}catch{}show(x);if(!still&&!navigator.connection?.saveData)start()}
if(own)pb.hidden=true;else{pb.onclick=()=>auto?stop():(scrollTo({top:0,behavior:still?'auto':'smooth'}),start());requestAnimationFrame(beat);
 rail.addEventListener('pointerdown',stop);rail.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))stop()},{passive:true});rail.addEventListener('focusin',stop);$('q').addEventListener('focus',stop);$('pv').addEventListener('click',stop);$('nx').addEventListener('click',stop);if(matchMedia('(hover:hover)').matches){rail.onpointerenter=()=>hov=true;rail.onpointerleave=()=>hov=false}
 $('dio').addEventListener('pointerdown',()=>hov=true);for(const e of['pointerup','pointercancel'])addEventListener(e,()=>{if(!rail.matches(':hover'))hov=false})}
// 首頁小聲播放石頭哥寫的歌：音檔本身已調小（iPhone 不能用程式調音量）。瀏覽器不准一打開就出聲，所以第一次點畫面時才開始；一打開先試播，被擋就等第一次點；按過關閉，這次瀏覽就不再響
if(!own){const SG=[['fly','枕著光飛翔',1],['lamp','萬家燈火不及妳',1],['sunset','牽妳看每一場日落'],['cape','海角邊的微笑'],['water','半杯溫水']],b=$('sg'),g=$('sn'),au=new Audio();au.preload='none';let i=Math.random()*SG.length|0,off=false;try{const k='box-last-song';if(localStorage.getItem(k)===SG[i][0])i=(i+1)%SG.length;localStorage.setItem(k,SG[i][0])}catch{}try{off=sessionStorage.getItem('box-song')==='off'}catch{}
 const set=()=>{au.src=`${root}../works/cinema/${SG[i][0]}-soft.m4a`;g.textContent=SG[i][1];SG[i][2]?g.removeAttribute('href'):g.href=`${root}../works/cinema/#${SG[i][0]}`},ui=()=>{const y=!au.paused;b.textContent=y?'♪ 關閉':'♪ 聽我寫的歌';b.setAttribute('aria-label',y?'關閉歌曲':'小聲播放石頭哥寫的歌');b.classList.toggle('on',y);g.hidden=!y};
 const keep=x=>{off=x;try{sessionStorage.setItem('box-song',x?'off':'on')}catch{}},play=()=>au.play().catch(()=>{});set();ui();au.onplay=au.onpause=ui;au.onended=()=>{i=(i+1+(Math.random()*(SG.length-1)|0))%SG.length;set();play()};
 b.onclick=()=>{if(au.paused){keep(false);play()}else{keep(true);au.pause()}};
 const first=e=>{if(off||!au.paused){if(!au.paused)rm();return}if(e.target.closest?.('#sg,a,[data-lock],dialog,input'))return;play().then(()=>{if(!au.paused)rm()})},rm=()=>{for(const t of['click','keydown'])removeEventListener(t,first,true)};
 if(!navigator.connection?.saveData){for(const t of['click','keydown'])addEventListener(t,first,true);if(!off)play()}
 let was=false;document.addEventListener('visibilitychange',()=>{if(document.hidden){was=!au.paused;au.pause()}else if(was&&!off)play()});addEventListener('pagehide',()=>au.pause())}
