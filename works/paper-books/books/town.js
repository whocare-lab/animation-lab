// 山城燈火：冬天的夜晚，雪中的溫泉街、石階、合掌村、露天湯與山頂的天燈閣，一層一層亮起來。
import {lerp,clamp,smooth,ramp,rng,blob} from '../paper.js';
import {cloud} from '../print.js';
import {bg,flat,mirror,makers,basics,hand,walker,hopper,flurry,strew} from '../props.js';
import T from './town-type.js';

// lamp 是會發光的墨色：點亮前印成深藍，點亮後自己發光
const INK={cream:'#edeae0',snow:'#eef3f8',pink:'#d79a8a',rose:'#b0443a',wood:'#6e3b34',brown:'#96694a',moss:'#5f8078',pine:'#2a5450',indigo:'#23355f',gold:'#d3943a',lamp:'#ffd06c',mist:'#8ea9cc'};
const PLACE=[['溫泉街','ONSEN STREET'],['石階坂','STONE STEPS'],['合掌村','GASSHO VILLAGE'],['露天湯','OPEN-AIR BATH'],['天燈閣','LANTERN TOWER']];
const GHOST={paper:'#f1f4f8',line:'#50689a'};

/** 會亮的窗：燈色紙門加木格 */
const win=(p,x,y,w,h,n=2,m=2)=>{const o=bg(p,x,y,x+w,y+h);p.fill(o,'lamp',{reg:0});for(let i=1;i<n;i++)p.line(p.poly([[x+w*i/n,y],[x+w*i/n,y+h]],false),'wood',.014);for(let i=1;i<m;i++)p.line(p.poly([[x,y+h*i/m],[x+w,y+h*i/m]],false),'wood',.014);p.line(o,'wood',.024)};
/** 屋頂：底下是瓦，上面積雪，雪緣像餅乾邊一樣起伏 */
function roof(p,y,w,h,top,seed=1){const e=.05,q=new Path2D;q.moveTo(-w,y+e);q.quadraticCurveTo(-w*.7,y+.01,0,y);q.quadraticCurveTo(w*.7,y+.01,w,y+e);q.quadraticCurveTo(w*.72,y+h*.5,top,y+h);q.lineTo(-top,y+h);q.quadraticCurveTo(-w*.72,y+h*.5,-w,y+e);flat(p,q,'indigo');p.clip(q,()=>{for(let i=-12;i<13;i++)p.line(p.poly([[i*w*.085,y-.02],[i*top*.08,y+h]],false),'mist',.009,.5)});
  const r=rng(seed*13+5),s=new Path2D;s.moveTo(-top-.03,y+h+.06);s.quadraticCurveTo(-w*.76,y+h*.56+.05,-w-.02,y+e+.04);const n=9;for(let i=0;i<n;i++){const a=-w+2*w*i/n,b=-w+2*w*(i+1)/n,m=(a+b)/2;s.quadraticCurveTo(m,y+h*(.12+.2*r())-(Math.abs(m)>w*.8?.04:0),b,y+h*.36*(1-Math.abs(b/w)**3)+(i===n-1?e:.05))}s.quadraticCurveTo(w*.76,y+h*.56+.05,top+.03,y+h+.06);s.closePath();flat(p,s,'snow','mist');p.tone(s,'mist',0,y+h,0,y,.7)}
/** 一層木造樓：牆、紙門、欄杆、積雪屋頂 */
function storey(p,w,{n=4,door=false,seed=1,h=.5,over=.2}={}){const b=bg(p,-w/2,0,w/2,h+.02);flat(p,b,'wood');p.tone(b,'indigo',0,h,0,-.1,.45);const g=.07,cw=(w-.16-g*(n-1))/n;for(let i=0;i<n;i++){const x=-w/2+.08+i*(cw+g);if(door&&i===(n>>1)-(n%2?0:0)){flat(p,bg(p,x,0,x+cw,h-.1),'indigo');flat(p,bg(p,x,h-.24,x+cw,h-.08),'rose');p.text(T,'ゆ',x+cw/2,h-.215,.13,'cream');continue}win(p,x,.13,cw,h-.23,3,2)}
  for(let i=0;i<=n*2;i++){const x=-w/2+i*w/(n*2);p.line(p.poly([[x,0],[x,.12]],false),'gold',.016)}p.line(p.poly([[-w/2-.05,.12],[w/2+.05,.12]],false),'gold',.03).line(p.poly([[-w/2-.05,.02],[w/2+.05,.02]],false),'wood',.035);roof(p,h,w/2+over,.34,w/2-.12,seed)}
const snowline=(p,pts,k=.05)=>p.line(p.open(pts,20),'snow',k);

const VIEW={
  /** 遠方雪山 */
  alps:[[-6.7,0,6.7,3.0],p=>{const r=rng(5);for(const[k,H,b,a]of[['mist',2.85,.75,.75],['indigo',2.1,.55,.5]]){const q=[[-6.7,0],[-6.7,b*.8]];let x=-6.7,up=true;while(x<6.4){x+=r.in(.55,1.05);q.push([Math.min(x,6.7),up?b+(H-b)*r.in(.55,1)*(1-.35*Math.abs(x/6.7)):b+(H-b)*r.in(.12,.32)]);up=!up}q.push([6.7,b*.8],[6.7,0]);const o=p.poly(q);flat(p,o,k);p.tone(o,k==='mist'?'indigo':'pine',0,H,0,0,a);
      p.clip(o,()=>{for(let i=2;i<q.length-2;i++){const[a1,y]=q[i];if(y<b+(H-b)*.45)continue;const l=q[i-1],n=q[i+1],s=p.poly([[a1,y+.05],[a1+(n[0]-a1)*.5,y+(n[1]-y)*.5],[a1+(n[0]-a1)*.3,y+(n[1]-y)*.42],[a1+(n[0]-a1)*.16,y+(n[1]-y)*.62],[a1,y-(H-b)*.2],[a1+(l[0]-a1)*.2,y+(l[1]-y)*.6],[a1+(l[0]-a1)*.32,y+(l[1]-y)*.4],[a1+(l[0]-a1)*.5,y+(l[1]-y)*.52]]);flat(p,s,'snow','mist');p.tone(s,'mist',a1-.1,y,a1+.5,y-.5,.8)}for(let j=1;j<6;j++)p.line(p.open([[-6.7,j*.16],[-3,j*.16+.14],[0,j*.16],[3,j*.16+.16],[6.7,j*.16]],24),'snow',.01,.22)})}}],
  /** 雪林 */
  woods:[[-6.7,0,6.7,1.35],p=>{const r=rng(8),L=[];for(let i=0;i<42;i++)L.push([-6.5+i*.318+r.in(-.06,.06),r.in(.65,1.25)]);for(const[x,h]of L.sort((a,b)=>b[1]-a[1])){for(const[y,w,k]of[[.12,.24,.5],[.38,.18,.4],[.62,.12,.38]]){const o=p.poly([[x-w,y*h],[x,(y+k)*h],[x+w,y*h]]);flat(p,o,'pine');flat(p,p.poly([[x-w*.62,(y+k*.4)*h],[x,(y+k)*h+.02],[x+w*.62,(y+k*.4)*h],[x+w*.2,(y+k*.5)*h],[x-w*.1,(y+k*.34)*h],[x-w*.3,(y+k*.5)*h]]),'snow','mist')}}const s=p.poly([[-6.7,0],...Array.from({length:61},(_,i)=>[-6.7+i*.2233,.2+.07*Math.sin(i*.5)]),[6.7,0]]);flat(p,s,'snow','mist');p.tone(s,'mist',0,.25,0,0,.8)}],
  moon:[[-1.1,-1.1,1.1,1.1],p=>{const o=p.circle(0,0,1.06);flat(p,o,'lamp');p.dots(o,'gold',[-1.1,-1.1,1.1,1.1],(x,y)=>.55*clamp(-.1+x*.4-y*.4),{al:.4,s:.05});for(const[x,y,s]of[[-.3,.3,.2],[.32,-.1,.27],[-.2,-.42,.14],[.4,.5,.1]])p.line(p.circle(x,y,s),'gold',.014,.35);p.line(p.circle(0,0,.96),'cream',.014,.7)}],
  ryo1:[[-1.38,0,1.38,.98],p=>storey(p,2.35,{n:5,door:true,seed:1,h:.58})],ryo2:[[-1.25,0,1.25,.9],p=>storey(p,2.05,{n:5,seed:2})],ryo3:[[-1.05,0,1.05,.9],p=>storey(p,1.62,{n:4,seed:3})],
  house:[[-.72,0,.72,1.12],p=>{const b=bg(p,-.52,0,.52,.62);flat(p,b,'brown');p.tone(b,'wood',0,.5,0,-.1,.7);win(p,-.42,.18,.34,.32);flat(p,bg(p,.08,0,.34,.46),'wood');win(p,.12,.22,.18,.18,2,1);roof(p,.6,.68,.42,.3,4)}],
  tea:[[-.95,0,.95,1.5],p=>{storey(p,1.45,{n:3,door:true,seed:6,h:.52,over:.18});p.c.save();p.c.translate(0,.78);storey(p,.92,{n:2,seed:7,h:.36,over:.16});p.c.restore()}],
  /** 石階：越往上越窄，兩側有雪與燈 */
  steps:[[-.98,0,.98,1.95],p=>{const n=13;flat(p,p.poly([[-.95,0],[.95,0],[.44,1.9],[-.44,1.9]]),'mist');for(let i=0;i<n;i++){const y=i*.145,w=lerp(.72,.32,i/n),o=bg(p,-w,y,w,y+.145);p.fill(o,i%2?'#a9b6c9':'#93a3bb',{reg:0});p.line(p.poly([[-w,y+.145],[w,y+.145]],false),'snow',.04);p.line(p.poly([[-w,y],[w,y]],false),'indigo',.014,.6)}for(const s of[-1,1])snowline(p,[[s*.83,0],[s*.6,.95],[s*.38,1.9]],.13)}],
  /** 合掌造：陡峭的茅草屋頂，山牆上三層窗 */
  gassho:[[-1.2,0,1.2,2.25],p=>{const g=p.poly([[-.82,.5],[0,1.95],[.82,.5]]),t=p.poly([[-1.12,.36],[0,2.2],[1.12,.36],[.86,.40],[0,1.86],[-.86,.40]]);flat(p,bg(p,-.8,0,.8,.55),'wood');flat(p,g,'brown');p.tone(g,'wood',0,1.9,0,.5,.55);for(let i=0;i<4;i++)win(p,-.70+i*.365,.13,.27,.27,2,2);win(p,-.44,.62,.36,.26);win(p,.08,.62,.36,.26);win(p,-.17,1.06,.34,.24);win(p,-.09,1.42,.18,.15,2,1);
      flat(p,t,'gold');p.tone(t,'wood',-.6,1.8,.9,.3,.75);p.clip(t,()=>{for(let i=0;i<26;i++){const u=i/26;p.line(p.poly([[-1.15+u*1.15,.34+u*1.86],[-1.02+u*1.02,.30+u*1.78]],false),'wood',.012,.5);p.line(p.poly([[1.15-u*1.15,.34+u*1.86],[1.02-u*1.02,.30+u*1.78]],false),'wood',.012,.5)}});
      for(const s of[-1,1]){const q=p.poly([[s*1.17,.40],[0,2.25],[0,2.06],[s*.30,1.64],[s*.42,1.52],[s*.58,1.2],[s*.72,1.02],[s*.86,.74],[s*1.02,.52]]);flat(p,q,'snow','mist');p.tone(q,'mist',0,2,s,.5,.6)}}],
  mill:[[-.62,0,.62,1.2],p=>{p.line(p.circle(0,.56,.5),'wood',.07).line(p.circle(0,.56,.36),'wood',.03);for(let i=0;i<10;i++){const a=i/10*6.283;p.line(p.poly([[0,.56],[Math.cos(a)*.52,.56+Math.sin(a)*.52]],false),'brown',.035);flat(p,p.circle(Math.cos(a)*.5,.56+Math.sin(a)*.5,.055),'gold')}flat(p,p.circle(0,.56,.09),'rose');snowline(p,[[-.4,.92],[0,1.1],[.4,.92]],.08)}],
  hut:[[-.8,0,.8,1.05],p=>{const b=bg(p,-.6,0,.6,.56);flat(p,b,'wood');for(let i=1;i<10;i++)p.line(p.poly([[-.6+i*.12,0],[-.6+i*.12,.56]],false),'brown',.012,.6);const n=bg(p,-.34,.16,.34,.5);flat(p,n,'indigo');for(const x of[-.115,.115])p.line(p.poly([[x,.16],[x,.42]],false),'wood',.02);p.text(T,'ゆ',0,.2,.27,'cream');win(p,-.56,.2,.16,.22,2,2);win(p,.40,.2,.16,.22,2,2);roof(p,.55,.76,.4,.34,9)}],
  /** 天燈閣：五層，由下往上收 */
  ...Object.fromEntries([0,1,2,3,4].map(i=>{const w=2.25-i*.33;return['tw'+(i+1),[[-w/2-.32,0,w/2+.32,.92],p=>{const h=.46,b=bg(p,-w/2,0,w/2,h);flat(p,b,i%2?'rose':'wood');p.tone(b,'indigo',0,h,0,-.1,.4);const n=5-(i>>1),g=.08,cw=(w-.2-g*(n-1))/n;for(let j=0;j<n;j++)win(p,-w/2+.1+j*(cw+g),.12,cw,h-.18,2,2);for(let j=0;j<=n*2;j++)p.line(p.poly([[-w/2+j*w/(n*2),0],[-w/2+j*w/(n*2),.1]],false),'gold',.015);p.line(p.poly([[-w/2-.06,.1],[w/2+.06,.1]],false),'gold',.03);roof(p,h-.02,w/2+.28,.36,w/2-.14,20+i);for(const s of[-1,1])flat(p,p.circle(s*(w/2+.2),h-.12,.05,.07),'lamp')}]]})),
  beacon:[[-.5,0,.5,1.15],p=>{flat(p,bg(p,-.3,0,.3,.08),'gold');const g=p.soft([[-.24,.08],[-.34,.36],[-.2,.62],[.2,.62],[.34,.36],[.24,.08]]);flat(p,g,'lamp');for(const x of[-.16,0,.16])p.line(p.open([[x*.8,.08],[x*1.35,.36],[x*.8,.62]],8),'wood',.018);roof(p,.6,.46,.24,.1,31);flat(p,bg(p,-.02,.82,.02,1.08),'gold');flat(p,p.circle(0,1.08,.045),'gold')}],
  wall:[[-1.6,0,1.6,.82],p=>{const o=p.poly([[-1.56,0],[1.56,0],[1.28,.78],[-1.28,.78]]);flat(p,o,'mist');p.tone(o,'indigo',0,.8,0,-.1,.6);p.clip(o,()=>{const r=rng(3);for(let j=0;j<5;j++)for(let i=-8;i<9;i++){const x=i*.24+(j%2)*.12,y=j*.165;p.line(p.soft([[x-.1,y+.02],[x-.09,y+.14],[x+.09,y+.15],[x+.11,y+.02]]),'indigo',.014,.55)}});flat(p,p.poly([[-.24,0],[.24,0],[.2,.5],[0,.62],[-.2,.5]]),'wood');win(p,-.15,.08,.3,.36,2,3);snowline(p,[[-1.3,.79],[-.4,.83],[.5,.79],[1.3,.81]],.08)}],
  bridge:[[-.98,0,.98,.72],p=>{const N=24,X=Array.from({length:N+1},(_,i)=>-.95+1.9*i/N),up=x=>.10+.30*(1-(x/.95)**2),lo=x=>-.06+.28*(1-(x/.95)**2),d=p.poly([...X.map(x=>[x,Math.max(0,up(x))]),...X.slice().reverse().map(x=>[x,Math.max(0,lo(x))])]);for(let i=0;i<=8;i++){const x=-.86+1.72*i/8;flat(p,bg(p,x-.03,up(x)-.02,x+.03,up(x)+.26),'rose');flat(p,p.circle(x,up(x)+.28,.035),'gold')}for(const k of[.12,.22])p.line(p.poly(X.map(x=>[x,up(x)+k]),false),'rose',.04);flat(p,d,'rose');p.tone(d,'wood',0,.4,0,0,.6);p.line(p.poly(X.map(x=>[x,Math.max(0,up(x))+.02]),false),'snow',.05)}]};

function arts(S){const{A,B}=makers(S,GHOST);
  for(const[k,[b,f]]of Object.entries(VIEW))B(k,b,f,{th:.06});
  basics(S,T,PLACE,{thread:'gold'});
  // 街燈、燈籠、天燈、雪屋
  B('lamp',[-.2,0,.2,1.2],p=>{flat(p,bg(p,-.028,0,.028,.8),'indigo');flat(p,bg(p,-.1,0,.1,.07),'indigo');const g=p.poly([[-.1,.8],[.1,.8],[.14,1.02],[-.14,1.02]]);flat(p,g,'lamp');p.line(p.poly([[0,.8],[0,1.02]],false),'indigo',.016);flat(p,p.poly([[-.18,1.02],[.18,1.02],[0,1.14]]),'indigo');snowline(p,[[-.17,1.04],[0,1.16],[.17,1.04]],.045)},{m:.026,th:.04});
  A('chochin',[-.17,0,.17,.5],p=>{const o=p.soft([[-.09,.04],[-.17,.14],[-.17,.34],[-.09,.44],[.09,.44],[.17,.34],[.17,.14],[.09,.04]]);flat(p,o,'lamp');for(const y of[.12,.2,.28,.36])p.line(p.open([[-.17,y],[0,y-.02],[.17,y]],6),'rose',.012);flat(p,bg(p,-.08,.43,.08,.49),'indigo');flat(p,bg(p,-.08,0,.08,.05),'indigo')},{m:.024,th:.04});
  A('sky',[-.25,-.32,.25,.34],p=>{const o=p.soft([[-.16,-.24],[-.24,.1],[-.14,.32],[.14,.32],[.24,.1],[.16,-.24]]);flat(p,o,'lamp');for(const x of[-.09,.09])p.line(p.open([[x,-.24],[x*1.5,.08],[x,.31]],8),'gold',.012,.7);flat(p,p.circle(0,-.26,.15,.035),'rose')},{m:.024,th:.03});
  A('kama',[-.55,0,.55,.62],p=>{const o=new Path2D;o.ellipse(0,0,.52,.58,0,0,Math.PI);o.closePath();flat(p,o,'snow');p.tone(o,'mist',-.3,.5,.4,0,.8);const d=new Path2D;d.ellipse(0,0,.22,.32,0,0,Math.PI);d.closePath();p.fill(d,'indigo',{reg:0});flat(p,p.circle(0,.08,.09,.1),'lamp')},{th:.05});
  // 雪松、雪堆、雪人、竹、岩、猴子、蒸氣
  B('pineS',[-.46,0,.46,1.4],p=>{flat(p,bg(p,-.05,0,.05,.24),'wood');for(const[y,w,h]of[[.14,.42,.52],[.44,.34,.48],[.74,.25,.58]]){const q=new Path2D;q.moveTo(0,y+h);q.quadraticCurveTo(w*.35,y+h*.35,w,y);for(let i=0;i<5;i++){const a=w-2*w*i/5,b=w-2*w*(i+1)/5;q.quadraticCurveTo((a+b)/2,y-.09,b,y)}q.quadraticCurveTo(-w*.35,y+h*.35,0,y+h);flat(p,q,'pine');const s=new Path2D;s.moveTo(0,y+h+.02);s.quadraticCurveTo(w*.35,y+h*.42,w*.9,y+.07);s.quadraticCurveTo(w*.5,y+.05,w*.36,y+h*.26);s.quadraticCurveTo(w*.12,y+h*.1,-w*.05,y+h*.3);s.quadraticCurveTo(-w*.4,y+.04,-w*.9,y+.07);s.quadraticCurveTo(-w*.35,y+h*.42,0,y+h+.02);flat(p,s,'snow','mist');p.tone(s,'mist',-w*.4,y+h,w*.6,y,.7)}});
  for(let i=0;i<2;i++)B('bank'+i,[-6.7,0,6.7,.55],p=>{const r=rng(i+2),q=[[-6.7,0]];for(let j=0;j<=110;j++){const x=-6.7+j/110*13.4;q.push([x,(i?.13:.26)+(i?.09:.13)*Math.abs(Math.sin(j/(i?5:8)*Math.PI+i))+.03*Math.sin(j*.21)])}q.push([6.7,0]);const o=p.poly(q);flat(p,o,i?'snow':'mist','indigo');p.tone(o,'indigo',0,.4,0,-.1,i?.38:.6);if(i)for(let j=0;j<40;j++)p.line(p.circle(-6.5+j*.33,r.in(.05,.14),.012),'mist',.012)},{m:.026});
  A('pile0',[-.55,0,.55,.32],p=>{const g=cloud(1.05,.3,12);flat(p,g.path(0),'snow');p.tone(g.path(0),'mist',0,.26,0,-.05,.9)},{m:.024,th:.035});A('pile1',[-.32,0,.32,.2],p=>{const g=cloud(.6,.19,15);flat(p,g.path(0),'snow');p.tone(g.path(0),'mist',0,.16,0,-.04,.9)},{m:.022,th:.03});
  A('man',[-.26,0,.26,.72],p=>{for(const[y,s]of[[.2,.21],[.48,.15]]){const o=p.circle(0,y,s);flat(p,o,'snow');p.tone(o,'mist',-.1,y+s,.12,y-s,.7)}flat(p,p.poly([[-.12,.58],[.12,.58],[.08,.72],[-.08,.72]]),'rose');p.line(p.open([[-.14,.38],[0,.35],[.14,.39]],6),'rose',.05);flat(p,p.circle(-.05,.5,.016),'indigo');flat(p,p.circle(.05,.5,.016),'indigo');flat(p,p.poly([[0,.475],[.1,.46],[0,.455]]),'gold');for(const s of[-1,1])p.line(p.poly([[s*.18,.26],[s*.25,.4]],false),'wood',.018)},{m:.026,th:.04});
  A('bamboo',[-.36,0,.36,1.35],p=>{const r=rng(5);for(const[x,h,b]of[[-.2,1.15,-.08],[0,1.3,.03],[.2,1.0,.1]]){p.line(p.open([[x,0],[x+b*.4,h*.5],[x+b,h]],10),'moss',.055);for(let y=.2;y<h;y+=.22)p.line(p.poly([[x+b*y/h*.6-.03,y],[x+b*y/h*.6+.03,y]],false),'pine',.014);for(let i=0;i<6;i++){const y=h-.08-i*.09,s=i%2?1:-1,q=new Path2D;q.moveTo(x+b,y);q.quadraticCurveTo(x+b+s*.1,y+.06,x+b+s*.2,y-.05);q.quadraticCurveTo(x+b+s*.08,y-.02,x+b,y);flat(p,q,i%3?'pine':'moss')}}snowline(p,[[-.34,1.12],[-.2,1.2],[-.06,1.12]],.05);snowline(p,[[-.12,1.27],[.03,1.35],[.16,1.26]],.05)},{m:.026,th:.04});
  A('rock',[-.4,0,.4,.42],p=>{const o=p.soft([[-.38,0],[-.38,.2],[-.16,.38],[.14,.36],[.36,.2],[.38,0]]);flat(p,o,'indigo');p.tone(o,'mist',.2,0,-.3,.4,.6);const s=p.soft([[-.34,.24],[-.16,.42],[.16,.4],[.32,.24],[.16,.29],[0,.25],[-.15,.3]]);flat(p,s,'snow')},{m:.026});
  A('bath',[-1.25,-.72,1.25,.72],p=>{const q=blob(1.05,.56,31,.06).pts(40),w=p.soft(q);p.fill(w,'#3f7f8f',{reg:0});p.tone(w,'snow',-.6,.5,.7,-.5,.35);for(const k of[.8,.55,.3])p.line(p.soft(blob(1.05*k,.56*k,31,.06).pts(40)),'snow',.014,.6);q.forEach(([x,y],i)=>{if(i%2)return;const s=.10+.04*Math.sin(i*2.3),o=p.circle(x*1.06,y*1.1,s*1.15,s*.85);flat(p,o,'#5a6a86');p.tone(o,'indigo',x,y+s,x,y-s,.6);const e=p.circle(x*1.06-.01,y*1.1+s*.25,s*.8,s*.5);p.fill(e,'snow',{reg:0})})},{m:.03,th:.07,flat:true});
  A('monkey',[-.24,0,.24,.48],p=>{const b=p.soft([[-.22,0],[-.2,.18],[-.12,.26],[.12,.26],[.2,.18],[.22,0]]);flat(p,b,'brown');for(const s of[-1,1])flat(p,p.circle(s*.14,.33,.045),'pink');const h=p.circle(0,.32,.145,.14);flat(p,h,'brown');const f=p.soft([[-.09,.36],[-.1,.27],[0,.2],[.1,.27],[.09,.36],[0,.33]]);flat(p,f,'pink');flat(p,p.circle(-.04,.305,.013),'indigo');flat(p,p.circle(.04,.305,.013),'indigo');p.line(p.open([[-.03,.25],[0,.24],[.03,.25]],5),'wood',.012);const s=p.soft([[-.11,.41],[0,.5],[.11,.41],[0,.44]]);flat(p,s,'snow')},{m:.024,th:.035});
  A('steam',[-.32,0,.32,1.15],p=>{for(const[x,h,k]of[[-.16,.9,.09],[.06,1.1,.12],[.2,.75,.08]]){const q=p.open([[x,0],[x-.1,h*.3],[x+.07,h*.62],[x-.04,h]],20);p.line(q,'snow',k);p.line(q,'mist',k*.3,.5)}},{m:.02,th:.025});
  A('umbrella',[-.42,0,.42,.72],p=>{p.line(p.poly([[0,0],[0,.6]],false),'wood',.03);const o=new Path2D;o.ellipse(0,.42,.4,.26,0,0,Math.PI);o.closePath();flat(p,o,'rose');for(let i=1;i<6;i++)p.line(p.poly([[0,.68],[-.4+i*.133,.42]],false),'cream',.012,.7);snowline(p,[[-.28,.6],[0,.7],[.28,.6]],.04)},{m:.026,th:.04});
  B('cloud0',[-.85,-.02,.85,.7],p=>{const g=cloud(1.62,.64,93,{flat:.2});p.fill(g.path(0),'mist',{reg:0});if(p.ghost)p.key(g.path(0),'indigo').fill(g.path(-.024),'snow',{reg:0});p.tone(g.path(0),'snow',0,.1,0,.7,.6);p.clip(g.path(-.01),()=>{for(const[x,y,k]of g.C)if(y>.22){const q=new Path2D;for(let t=0;t<=30;t++){const a=t/30*9+x*3,R=k*.78*(1-t/36);t?q.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R):q.moveTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}p.line(q,'snow',.016,.8)}})},{th:.045});
  A('star',[-.16,-.16,.16,.16],p=>{const q=[];for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,s=i%2?.065:.15;q.push([Math.cos(a)*s,Math.sin(a)*s])}p.fill(p.poly(q),'lamp',{reg:0})},{m:.016,th:.025});
  // 雪花
  for(let i=0;i<3;i++)A('flake'+i,[-.1,-.1,.1,.1],p=>{for(let j=0;j<6;j++){const a=j/6*6.283,C=Math.cos(a),D=Math.sin(a),s=.09;p.line(p.poly([[0,0],[C*s,D*s]],false),'snow',.02);for(const e of i?[.55]:[.45,.75])for(const d of[-1,1])p.line(p.poly([[C*s*e,D*s*e],[C*s*e+Math.cos(a+d*.9)*.03,D*s*e+Math.sin(a+d*.9)*.03]],false),'snow',.014)}if(i===2)p.fill(p.circle(0,0,.05),'snow',{reg:0})},{m:.008,th:.018});
  // 冬裝的小學生：毛線帽、圍巾、手提燈籠
  A('kid',[-.36,0,.42,1.18],p=>{const s=(q,k)=>flat(p,p.soft(q),k);for(const x of[-.085,.085]){flat(p,bg(p,x-.045,.1,x+.045,.32),'indigo');s([[x-.07,0],[x-.065,.12],[x+.065,.12],[x+.07,0]],'brown')}const c=p.poly([[-.23,.24],[.23,.24],[.15,.74],[-.15,.74]]);flat(p,c,'rose');p.tone(c,'wood',0,.7,0,.2,.5);flat(p,p.taper([[-.13,.68],[-.25,.54],[-.23,.40]],.11,.09),'rose');flat(p,p.taper([[.13,.68],[.26,.58],[.31,.47]],.11,.09),'rose');for(const x of[-.23,.31])flat(p,p.circle(x,x<0?.38:.45,.05),'cream');p.line(p.poly([[-.21,.29],[.21,.29]],false),'cream',.035);
    const b=p.soft([[-.14,.36],[-.155,.54],[-.12,.68],[.12,.68],[.155,.54],[.14,.36]]);flat(p,b,'gold');flat(p,bg(p,-.09,.41,.09,.52),'gold');p.line(p.poly([[-.14,.57],[.14,.57]],false),'wood',.014);p.line(bg(p,-.09,.41,.09,.52),'wood',.012);const f=p.soft([[-.17,.70],[-.17,.80],[.17,.80],[.17,.70],[.08,.67],[-.08,.67]]);flat(p,f,'cream');flat(p,bg(p,.04,.5,.13,.74),'cream');for(const y of[.55,.6])p.line(p.poly([[.04,y],[.13,y]],false),'rose',.014);
    s([[-.2,.79],[-.22,.92],[-.12,1.0],[.12,1.0],[.22,.92],[.2,.79]],'indigo');const h=p.soft([[-.21,.88],[-.18,1.04],[0,1.12],[.18,1.04],[.21,.88],[0,.90]]);flat(p,h,'cream');for(const x of[-.12,-.06,0,.06,.12])p.line(p.poly([[x,.91],[x*.7,1.08]],false),'mist',.012,.7);flat(p,p.circle(0,1.14,.06),'rose');p.line(p.poly([[.31,.46],[.33,.36]],false),'wood',.014);const l=p.soft([[.27,.18],[.25,.26],[.28,.35],[.38,.35],[.41,.26],[.39,.18]]);flat(p,l,'lamp');p.line(p.poly([[.27,.18],[.39,.18]],false),'indigo',.02)},{m:.034,th:.055})}

const D=(z0,z1,h)=>({z0,z1,h});
const R=[{x:-4.0,z:2.3,rx:3.0,rz:2.75,sheet:[4.4,3.4,0],drape:D(2.45,.3,2.3),seed:11},{x:3.9,z:2.3,rx:3.0,rz:2.75,sheet:[4.4,3.4,0],drape:D(3.6,1.2,2.3),seed:23},{x:4.35,z:-2.7,rx:3.0,rz:2.9,sheet:[4.1,3.2,0],drape:D(-1.55,-3.9,2.05),seed:37},{x:-4.35,z:-2.7,rx:3.0,rz:2.9,sheet:[4.1,3.2,0],drape:D(-1.55,-3.9,2.05),seed:41},{x:0,z:-.3,rx:3.0,rz:3.7,sheet:[3.8,3.4,0],drape:D(1.4,-1.6,2.4),seed:53}].map(z=>({...z,tape:INK.gold}));

/** 一盞街燈：立牌加上兩層光 */
const lampAt=(k,t,x,z,b,s=1)=>{t.stand('lamp',x,z,{b:b-.6,tab:'S',s,lit:b});const y=t.Y(x,z);k.glow({x,y:y+.92*s,z:z+.05,s:1.0*s,b,k:.85,base:[x,y,z]});k.glow({x,y:y+.03,z:z+.12,s:2.3*s,b,flat:true,k:.42})};
const windows=(k,x,y,z,w,b,g=.55)=>k.glow({x,y:y+.35,z:z+.12,s:w,b,k:g,base:[x,0,z]});
const small=(k,t,L)=>{for(const[a,x,z,b,f,s]of L)t.stand(a,x,z,{b,w:1,flip:f,tab:'S',s:s||.9,lit:a==='kama'?b+.6:undefined}),a==='kama'&&k.glow({x,y:t.Y(x,z)+.1,z:z+.14,s:1.1,b:b+.6,k:.8,base:[x,t.Y(x,z),z]})};

// 第 1 區：溫泉街。三層旅館一層一層亮
R[0].build=k=>{const t=hand(k),s=k.s;
  t.build(-4.1,1.35,[['ryo1',0,0,0,{lit:4.3}],['ryo2',0,.74,-.08,{lit:6.2}],['ryo3',0,1.44,-.16,{lit:8.4}]],s.rise,1.02);
  windows(k,-4.1,.1,1.4,3.6,4.4,.5);windows(k,-4.1,.85,1.35,3.0,6.3,.42);windows(k,-4.1,1.6,1.3,2.4,8.5,.42);
  t.pair('house',-5.95,1.9,{b:6.4,tab:'M',lit:7.2,s:.98}).pair('house',-2.2,1.55,{b:7.4,tab:'M',lit:8.2,flip:1,s:.92});windows(k,-5.95,.1,1.95,1.6,7.3);windows(k,-2.2,.1,1.6,1.5,8.3);
  for(const[x,z,b]of[[-4.95,2.4,4.6],[-3.1,2.35,5.6],[-5.7,3.1,7.6],[-2.3,2.75,9]])lampAt(k,t,x,z,b);
  t.pair('bridge',-3.95,3.35,{b:3.2,tab:'M',s:1.02});
  small(k,t,[['pineS',-5.35,.95,2.4,0,1],['pineS',-2.75,.95,3.2,0,.85],['steam',-3.5,2.65,5.4],['steam',-4.6,2.75,8.8,1],['pile0',-5.2,3.75,2],['pile1',-2.9,3.75,3],['man',-5.0,3.35,7],['umbrella',-2.95,3.05,8.6],['pile1',-3.55,1.95,2.6],['pile0',-5.75,2.45,3.6]]);
  t.stamp(-3.0,.9,2.52,0);t.pair('sign0',-5.45,3.95,{b:4.25,tab:'S'})};
// 第 2 區：石階坂。階梯兩旁的屋子往上疊
R[1].build=k=>{const t=hand(k),s=k.s;
  t.build(3.9,1.2,[['steps',0,0,0],['tea',.05,1.72,-.12,{lit:12.5}],['house',-1.28,.0,.12,{lit:12.9}],['house',1.30,.0,.12,{lit:13.4,flip:1}],['house',-1.12,.82,-.06,{lit:13.8,flip:1}],['house',1.16,.86,-.06,{lit:14.3}]],s.rise,.98);
  windows(k,3.95,1.75,1.15,2.2,12.6,.5);for(const[x,y,b]of[[2.65,0,13],[5.18,0,13.5],[2.8,.8,13.9],[5.04,.84,14.4]])windows(k,x,y,1.35,1.5,b,.5);
  for(const[x,z,b]of[[3.0,1.95,12.4],[4.85,1.95,12.8],[2.75,2.75,14],[5.2,2.75,14.6]])lampAt(k,t,x,z,b);
  t.pair('tea',5.75,2.35,{b:13.2,tab:'M',lit:14.2,s:.8});windows(k,5.75,.1,2.4,1.6,14.3);
  small(k,t,[['pineS',2.2,1.2,11.6,0,.95],['pineS',6.15,1.15,12.2,0,1],['umbrella',3.6,2.9,13.6],['umbrella',4.15,3.15,14.2,1],['kama',2.45,3.4,13.4],['pile0',3.45,3.75,12],['pile1',4.8,3.6,12.4],['man',4.75,3.3,14.4],['pile0',5.6,3.1,12.6],['pile1',3.0,2.4,12.2],['bamboo',6.2,2.95,13.8]]);
  t.stamp(2.75,.5,3.7,1,-.05);t.pair('sign1',5.5,4.0,{b:12.25,tab:'S'})};
// 第 3 區：合掌村
R[2].build=k=>{const t=hand(k),s=k.s;
  t.build(3.65,-2.35,[['gassho',0,0,0,{lit:29.4}]],s.rise,1.0);windows(k,3.65,.2,-2.3,2.5,29.5,.6);
  t.pair('gassho',5.35,-2.95,{b:33,w:1.4,tab:'L',lit:35,s:.95,flip:1});windows(k,5.35,.2,-2.9,2.3,35.2,.55);t.pair('gassho',2.25,-3.2,{b:39,w:1.4,tab:'M',lit:41,s:.78});windows(k,2.25,.2,-3.15,2,41.2,.5);
  t.stand('mill',4.75,-1.85,{b:26,tab:'M',s:.9});for(const[x,z,b]of[[4.45,-1.35,30.5],[2.75,-1.6,37],[6.05,-1.75,43]])lampAt(k,t,x,z,b,.9);
  small(k,t,[['pineS',6.25,-2.6,23,0,1.05],['pineS',4.55,-3.5,27,0,1.1],['pineS',3.0,-3.5,36,0,.95],['pile0',3.2,-1.55,24],['pile1',5.35,-1.5,25],['pile0',5.65,-2.15,31],['kama',3.65,-1.3,34],['man',5.2,-1.2,38],['pile1',2.35,-2.1,32],['bamboo',6.3,-1.3,44],['kama',5.7,-1.15,56]]);
  t.stamp(3.6,.74,-1.38,2);t.pair('sign2',5.75,-.95,{b:29.2,tab:'S'})};
// 第 4 區：露天湯
R[3].build=k=>{const t=hand(k),s=k.s;
  t.build(-4.9,-2.85,[['hut',0,0,0,{lit:59.4}],['pineS',-1.15,0,-.08],['pineS',1.1,0,-.1]],s.rise,1.15);windows(k,-4.9,.15,-2.8,2.3,59.5,.6);
  k.put('bath',{x:-3.85,y:k.page(-3.85)+.01,z:-1.95,flat:true,b:51,w:2,s:1.08});
  t.pair('house',-2.45,-2.85,{b:63,w:1.2,tab:'M',lit:65,s:.95});windows(k,-2.45,.1,-2.8,1.6,65.2);
  for(const[x,z,b]of[[-5.25,-1.95,60.5],[-2.6,-1.75,68],[-6.1,-2.0,73]])lampAt(k,t,x,z,b,.9);
  small(k,t,[['monkey',-4.15,-1.98,58],['monkey',-3.65,-2.08,64,1],['monkey',-3.3,-1.82,70,0,.75],['steam',-4.45,-2.1,56],['steam',-3.4,-2.25,62,1],['steam',-3.95,-2.4,72],['rock',-4.85,-1.6,53],['rock',-2.85,-1.55,55,1,.8],['bamboo',-6.2,-2.6,57],['bamboo',-3.35,-3.2,61,0,1.05],['pineS',-1.9,-3.3,49,0,1],['pile0',-5.75,-1.5,50],['pile1',-3.9,-1.3,54],['kama',-5.0,-1.2,67],['pile0',-2.3,-1.4,59]]);
  t.stamp(-3.6,.74,-1.38,3);t.pair('sign3',-5.75,-.95,{b:59.2,tab:'S'})};
// 中央：天燈閣。五層樓分五次點亮，最後是塔頂的大燈
R[4].build=k=>{const t=hand(k),s=k.s,z=-.75;const L=[19.35,19.75,34,52,68],Y=[.72,1.4,2.06,2.7,3.32];
  t.build(0,z,[['wall',0,0,.1,{lit:19.2}],...L.map((b,i)=>['tw'+(i+1),0,Y[i],-.05*i,{lit:b,litW:1}]),['beacon',0,3.98,-.25,{lit:89.2}]],s.rise,.98);
  L.forEach((b,i)=>k.glow({x:0,y:Y[i]+.45,z:z+.2,s:4.2-i*.45,b,k:.5,base:[0,0,z]}));k.glow({x:0,y:4.4,z:z+.1,s:5.2,b:89.2,k:1,base:[0,0,z]});k.glow({x:0,y:.12,z:z+1.1,s:5.5,b:19.6,flat:true,k:.4});
  for(const[x,zz,b]of[[-1.05,.35,17.5],[1.05,.35,17.9],[-1.65,-.25,24],[1.65,-.25,26]])lampAt(k,t,x,zz,b);
  small(k,t,[['pineS',-1.95,-.85,16.6,0,1.05],['pineS',1.95,-.85,17,0,1.1],['pineS',-1.55,-1.2,18,0,.9],['pile0',-.7,.55,16.4],['pile0',.75,.6,16.8],['pile1',-1.45,.7,17.4],['kama',1.5,.85,18.4],['pile1',.35,.95,17.2],['man',-1.6,.95,18.6]]);
  t.stamp(-.1,.75,1.5,4,.04);
  // 後段：天燈一盞一盞升上天，空地也長出雪屋與燈
  small(k,t,[['kama',-1.35,2.25,76],['pile0',-.6,2.75,77],['pineS',-1.75,-.05,78,0,.8],['man',1.15,2.6,79],['kama',.6,3.35,80.5],['pile0',1.3,3.75,81],['pile1',-1.2,3.3,82],['kama',-.35,3.95,84],['pile0',-1.9,3.9,85],['pile1',2.0,2.2,83],['pineS',2.1,.45,82,0,.85],['pile0',5.9,.3,79],['pineS',6.1,-.15,80,0,.9],['pineS',-6.05,.2,81,0,.95],['pile0',-5.4,.1,83],['kama',-4.3,-.2,86],['pile1',3.9,.05,84],['kama',4.6,-.15,87]]);
  for(const[x,zz,b]of[[-2.25,.9,77.5],[2.4,-.35,79.5],[-2.5,-.75,82.5],[.95,1.75,85.5],[-.75,1.85,87.5]])lampAt(k,t,x,zz,b);
  t.pair('sign4',1.9,1.25,{b:18.9,tab:'S'})};

const RIVER=[[-5.9,-4.9],[-5.4,-3.9],[-2.1,-2.2],[-2.35,-.9],[-3.3,.1],[-2.0,.9],[-1.65,2.2],[-2.9,3.35],[-4.6,3.6],[-5.6,4.4],[-5.9,5.1]];
const STOPS=[[-2.6,3.35],[2.35,3.05],[.3,1.55],[4.05,-1.0],[-4.05,-1.0]];
const PATHS=[{pts:[[-2.3,3.4],[-1.4,3.6],[-.4,3.35],[.55,3.4],[1.2,3.4]],sew:[8,10],r:0},{pts:[[1.2,3.4],[1.65,3.35],[2.0,3.15]],sew:[11,12.5],r:1},{pts:[[2.05,2.75],[1.5,2.1],[.95,2.2],[.55,1.75]],sew:[13,15],r:1},
  {pts:[[.75,1.7],[1.5,1.7],[2.25,.9],[2.2,-.1],[2.9,-.8],[3.7,-.95]],sew:[21,27],r:2},{pts:[[3.7,-1.15],[2.6,-1.4],[1.2,-1.75],[-1.2,-1.75],[-2.6,-1.25],[-3.7,-1.05]],sew:[46,53],r:3},{pts:[[-3.7,-.85],[-2.75,-.2],[-2.15,.9],[-1.2,1.75],[-.25,1.85]],sew:[76,84],r:3}];
const up=a=>a.map(([x,z])=>[x,-z]);
async function map(p,W,D,color,rest){const all=bg(p,-W,-D,W,D),r=rng(8);
  if(color){p.fill(all,'#8198bf',{reg:0});for(let i=0;i<150;i++){const x=r.in(-W,W),y=r.in(-D,D),q=p.soft(blob(r.in(.4,1.5),r.in(.25,.8),i,.2).pts(18).map(([a,b])=>[x+a,y+b]));p.c.globalAlpha=.13;p.c.fillStyle=r()<.55?p.ink.snow:p.ink.indigo;p.c.fill(q);p.c.globalAlpha=1}await rest();
    for(const[x,z,a,b,s]of[[-4.1,1.6,2.1,.95,3],[3.9,1.7,2.0,.95,5],[0,-.4,2.4,1.5,7],[4.2,-2.3,2.0,1.0,9],[-4.0,-2.3,2.0,1.0,10]]){const q=p.soft(blob(a,b,s,.09).pts(40).map(([u,v])=>[x+u,-z+v]));p.c.globalAlpha=.5;p.fill(q,'snow',{reg:0});p.c.globalAlpha=1;p.dots(q,'indigo',[x-a*1.3,-z-b*1.3,x+a*1.3,-z+b*1.3],(X,Y)=>.5*clamp(.3+(X-x)/a*.4-(Y+z)/b*.4),{al:.4})}
    for(let i=0;i<120;i++){const x=r.in(-6.3,6.3),y=r.in(-4.6,4.4);p.line(p.open([[x-.08,y],[x,y+.03],[x+.08,y]],5),i%3?'snow':'indigo',.014,.5)}}
  await rest();for(let x=-6;x<=6;x+=1.5)p.line(p.poly([[x,-D],[x,D]],false),'indigo',.008,.12);for(let y=-4.5;y<=4.5;y+=1.5)p.line(p.poly([[-W,y],[W,y]],false),'indigo',.008,.12);
  for(const[x,y,a,b,s]of[[1.2,4.2,1.5,1.0,3],[6.2,-.2,1.2,1.2,5],[.6,-4.5,1.6,.8,7],[-6.3,.6,1.4,.9,8],[.2,.3,3.0,2.0,12]])for(let k=2;k<7;k++)p.line(p.soft(blob(a*k*.22,b*k*.22,s,.09).pts(40).map(([u,v])=>[x+u,y+v])),'indigo',.011,.2);
  const riv=p.open(up(RIVER),60);if(color){p.line(riv,'snow',.86);p.line(riv,'indigo',.66);p.line(riv,'#3b6d86',.54);p.line(riv,'#5f94a4',.28,.7);for(const o of[-.17,-.05,.07,.18]){p.c.setLineDash([.34,.2,.12,.3]);p.line(p.open(up(RIVER.map(([x,z])=>[x+o,z+o*.8])),60),'snow',.018,.7)}p.c.setLineDash([])}else{p.line(riv,'#a9b8cc',.70,.55);p.line(riv,'#e4e9f1',.66)}
  await rest();for(const{pts:t}of PATHS){const q=p.open(up(t),40);if(color)p.line(q,'snow',.27,.8);p.c.setLineDash([.13,.13]);p.line(q,'indigo',.018,.5);p.c.setLineDash([])}
  for(const[x,z]of STOPS){const o=p.circle(x,-z,.40,.36);if(color){p.fill(o,'snow',{reg:0});p.line(o,'rose',.045);p.line(p.circle(x,-z,.31,.275),'rose',.014)}else{p.c.setLineDash([.09,.07]);p.line(o,'indigo',.018,.5);p.c.setLineDash([])}}
  // 雪花印章
  const X=1.0,Y=-4.0;for(let j=0;j<6;j++){const a=j/6*6.283+.52,C=Math.cos(a),S=Math.sin(a);p.line(p.poly([[X,Y],[X+C*.4,Y+S*.4]],false),color?'snow':'indigo',.03,.9);for(const e of[.5,.78])for(const d of[-1,1])p.line(p.poly([[X+C*.4*e,Y+S*.4*e],[X+C*.4*e+Math.cos(a+d*.9)*.12,Y+S*.4*e+Math.sin(a+d*.9)*.12]],false),color?'snow':'indigo',.022,.9)}p.line(p.circle(X,Y,.54),color?'snow':'indigo',.018,.7);
  for(const[m,w]of[[.2,.03],[.28,.011]])p.line(bg(p,-W+m,-D+m,W-m,D-m),'gold',w,.95)}

export default {
  name:'山城燈火',seed:31,seedAt:[-3.6,2.95],ready:90,regions:R,ink:INK,arts,paths:PATHS,
  // 冬夜：淡藍月光從左上照下來，畫面的主角是燈
  mood:{fog:'#0a1228',table:'#16223f',paper:'#dbe3ee',cover:'#2a2f5c',gold:INK.gold,glow:'#ffb347',night:1.5,lamp:{color:'#d2dcff',power:3.1,from:[-10,14,10],aim:[.2,.5,-.4],angle:.6},veil:[.42,.52,.78],sky:'#8597c6',bounce:'#4b4f78',skyPower:1.05,softness:.95,grade:[1.06,.96,.7]},
  bounds:(q,u)=>{const e=(u?4.2:.42)+(u?.5:.95)*smooth(ramp(q,60,88));return[[-.8,4.3+e,-1.2],[.8,4.3+e,-1.2],[4.2,3.9+e,-4.8],[-5.5,2.6+e,-4.7],[6.2,2.9+e,-4.7]]},
  page:(p,W,D,rest)=>map(p,W,D,false,rest),ground:(p,W,D,rest)=>map(p,W,D,true,rest),
  places:PLACE.map(a=>a[0]),stops:[[-2.3,3.4],[2.0,3.1],[3.6,-.95],[-3.6,-1.0],[.3,1.7]],
  words:{lock:'天燈閣還沒醒。先讓四個地方都亮起來，',full:'已經全亮了',open:'山頂的天燈閣解鎖了！'},
  lines:[['溫泉街口，第一盞燈被點著了。','旅館開了門，熱氣從河面慢慢升起來。','三層樓全亮了。連雪都捨不得落得太快。'],['石階上，有人掃出一條小路。','茶屋亮燈，階梯一級一級看得見了。','整面山坡都亮著，像一本翻開的樂譜。'],['村口積雪很深，燈還小小的。','茅草屋頂下，火塘燒得正暖。','合掌村全亮了，屋頂像一雙雙合起來的手。'],['池邊的石頭，先被熱氣暖醒。','小猴子閉著眼睛，說水溫剛剛好。','露天湯全亮了，雪落進池裡就不見了。'],['四條路的燈，都往山頂走。','天燈閣醒來，一層一層往上亮。','整座山都亮了。每一盞燈，都是你點的。']],
  cover(p,w,h){const all=bg(p,0,0,w,h);p.fill(all,'#2a2f5c',{reg:0});p.tone(all,'pine',0,h,w,0,.4);const r=rng(4);for(let i=0;i<70;i++)p.fill(p.circle(r.in(.6,w-.6),r.in(.6,h-.6),r.in(.012,.035)),'snow',{reg:0});for(const[m,l]of[[.42,.055],[.54,.018]])p.line(bg(p,m,m,w-m,h-m),'gold',l);
    p.fill(p.circle(w/2,h*.63,1.8),'indigo',{reg:0});p.fill(p.circle(w/2+.7,h*.63+.85,.5),'lamp',{reg:0});const put=(n,x,y,s)=>{p.c.save();p.c.translate(x,y);p.c.scale(s,s);VIEW[n][1](p);p.c.restore()};p.clip(p.circle(w/2,h*.63,1.8),()=>put('alps',w/2-1.2,h*.63-1.8,.62));
    put('wall',w/2,h*.63-1.75,.72);for(let i=0;i<5;i++)put('tw'+(i+1),w/2,h*.63-1.23+i*.475,.72);put('beacon',w/2,h*.63+1.15,.6);p.line(p.circle(w/2,h*.63,1.8),'gold',.045);p.text(T,'山城燈火',w/2,h*.225,1.05,'cream',.12);p.line(p.poly([[w*.3,h*.185],[w*.7,h*.185]],false),'gold',.03)},
  scenery({r,put,glow,page,upright,play}){const big=upright?1.32:1,at=(n,x,y,z,o={})=>{if(upright)y*=1.28;const base=[x,page(x),z];put('stick',{x,y:page(x)-.02,z,sy:y,tilt:0,...o,lit:undefined,s:1,base});put(n,{x,y,z:z+.04,...o,base});return y},
      duo=(n,z,b,x=0,o={})=>{put('g-'+n,{x,y:0,z,tilt:0,...o,lit:undefined,end:[b+.6,b+.9]});put(n,{x,y:0,z:z+.03,tilt:0,...o,b,w:.8,pivot:[x,0,z]})};
    duo('alps',-4.8,19.1,0,{sy:big,r:4});{const y=2.95*big;duo('moon',-4.9,19.2,3.1,{y,lit:19.4,base:[3.1,0,-4.9],r:4});glow({x:3.1,y,z:-4.8,s:5.2,b:19.5,k:.75,base:[3.1,0,-4.9],r:4})}
    duo('woods',-4.45,9);duo('bank0',4.62,4.1);duo('bank1',4.8,4.3);
    put('g-lamp',{x:-3.6,y:page(-3.6),z:2.95,s:1.25,r:0,end:[.3,.8]});put('lamp',{x:-3.6,y:page(-3.6),z:2.95,s:1.25,r:0,b:.4,w:.8,lit:.9,end:[4.2,4.9]});
    if(play)[[2.9,2.95,1,11],[4.0,-1.2,2,21],[-3.75,-1.2,3,46],[-.15,1.25,4,15.5]].forEach(([x,z,i,b])=>{const e=[4.2,12.05,29.05,59.05,19.05][i];put('lamp',{x,y:page(x),z,s:1.25,r:i,b,w:.8,lit:b+.4,end:[e,e+.5]})});
    at('cloud0',-4.8,2.5,-4.95,{s:1.15});at('cloud0',5.6,2.0,-4.9,{flip:1,s:1.0});at('cloud0',-2.3,3.0,-4.95,{s:.7});
    for(const[x,y,b,s]of[[-5.9,3.3,7,1],[-3.6,3.75,10,.8],[-1.1,3.9,14,.9],[1.3,4.0,16,.75],[4.9,3.9,18,.9],[6.1,3.2,20,.7]]){const h=at('star',x,y,-5.0,{b,s:1.3*s,lit:b+.3});glow({x,y:h,z:-4.95,s:.8*s,b:b+.3,k:.6,base:[x,page(x),-5.0]})}
    for(const[x,y,z,b,s]of[[-2.5,2.6,-1.4,32,1],[2.55,2.9,-1.5,40,1.05],[-3.2,3.4,-3.9,48,1],[4.3,3.1,-3.9,55,.95],[-5.6,2.9,-3.6,64,1.05],[1.9,3.9,-3.9,70,.9],[5.9,2.7,-3.5,75,1],[-1.9,4.2,-3.9,80,.95],[3.2,4.1,-4.1,86,1],[-4.4,4.1,-4.2,88,.9],[.95,4.7,-4.2,89.3,.95]]){const h=at('sky',x,y,z,{b,s:1.15*s,lit:b+.5});glow({x,y:h,z:z+.1,s:1.9*s,b:b+.5,k:.8,base:[x,page(x),z]})}
    const walk=play?hopper(play,page):walker(PATHS,page);put('kid',{x:0,y:0,z:0,b:.6,w:.5,lit:.8,tilt:-.06,s:upright?1.42:1.25,walk});put('tabS',{x:0,y:0,z:0,lift:.012,flat:true,b:.6,walk:q=>{const a=walk(q);return[a[0],a[1],0,a[3]+.08]}});
    strew(put,r,page,['flake0','flake1','flake2'],{n:150,from:2,to:89,skip:(x,z)=>Math.abs(x)<2.2&&Math.abs(z)<1.5});
    flurry(put,r,['flake0','sky','flake1','flake2','sky'],{n:170,rise:true,size:[.9,1.5],lit:-9})}
};
