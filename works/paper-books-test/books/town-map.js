// 山城燈火・長地圖：溫泉街 → 石階坂 → 天燈閣 → 合掌村 → 露天湯，一整張冬夜的長卷。
// 雪山、溫泉河、雪地鐵道與小路都用「從最左邊算起的距離 X」畫成連續曲線。小學生走到哪，路燈就亮到哪。
import {lerp,clamp,smooth,ramp,rng,blob} from '../paper.js';
import {cloud} from '../print.js';
import {bg,flat,flurry} from '../props.js';
import {FW,FD,W5,up,sample,near,reach,front,look,dye,plates,press,banding,strip,staging,slide,walking,regions,stops} from '../mapkit.js';
import base,{VIEW,INK,PLACE,GHOST,win,roof,snowline} from './town.js';
import T from './town-type.js';

const RIVER=[[43.6,-5.8],[42.2,-4.3],[39.6,-2.7],[37.2,-1.3],[34.6,.5],[31.6,1.35],[28.2,.7],[24.6,1.35],[21.2,1.75],[17.8,1.2],[14.4,1.75],[11.0,1.35],[8.2,2.1],[5.2,2.55],[2.3,3.7],[-1.4,4.6]];
const ROAD=[[3.9,4.45],[6.2,4.55],[8.8,4.05],[11.4,3.65],[14.0,4.15],[16.8,4.35],[19.4,3.8],[21.9,3.45],[24.4,3.8],[27.2,4.35],[29.9,3.95],[32.2,3.65],[35.2,4.2],[38.0,4.45],[40.6,3.9],[42.3,3.8]];
const RAIL=[[-1,-3.1],[4,-3.6],[9,-3.3],[14,-3.7],[19,-3.6],[24,-2.9],[27.4,-1.1],[30.6,-.65],[33.8,-1.2],[37,-2.9],[41,-3.7],[45,-3.6]];
const LR=sample(RIVER),LD=sample(ROAD);

/** 尖峰的雪山輪廓：由固定的峰谷表內插，左右相接 */
const ridge=(seed,h0,h1,step)=>{const r=rng(seed),P=[];for(let x=-1,hi=0;x<W5+2;x+=r.in(...step),hi^=1)P.push([x,hi?r.in(lerp(h0,h1,.55),h1):r.in(h0,lerp(h0,h1,.35))]);return P};
const PEAK=ridge(5,1.7,4.1,[.95,1.6]),HILL=ridge(9,.9,2.3,[.8,1.4]);
const at=P=>x=>{for(let i=1;i<P.length;i++)if(x<=P[i][0])return lerp(P[i-1][1],P[i][1],(x-P[i-1][0])/(P[i][0]-P[i-1][0]));return P[P.length-1][1]};
const low=X=>.62+.2*Math.sin(X*.8+.3)+.09*Math.sin(X*2.6);

async function map(p,k,color,rest){const x0=k*FW,x1=x0+FW,all=bg(p,x0-.1,-FD,x1+.1,FD),r=rng(3),here=(x,m)=>x>x0-m&&x<x1+m,line=(a,n=120)=>p.open(up(a),n);
  p.fill(all,color?'#7f97c0':'#dbe3ee',{reg:0});
  if(color){for(let i=0;i<620;i++){const x=r.in(-.6,W5+.6),y=r.in(-FD,FD),a=r.in(.5,1.8),d=r.in(.25,.9),g=r()<.6;if(!here(x,2.6))continue;const b=p.soft(blob(a,d,i,.2).pts(18).map(([a,c])=>[x+a,y+c]));p.c.globalAlpha=.13;p.c.fillStyle=g?p.ink.snow:p.ink.indigo;p.c.fill(b);p.c.globalAlpha=1}await rest();
    // 新雪：貼著屋腳與路邊的亮面
    [[2.4,-1.4,2.8,1.4],[6.6,-1.6,2.5,1.4],[12.6,-1.9,3.4,1.9],[16.6,-1.2,1.8,1.0],[22.0,-1.4,3.4,2.0],[27.6,-2.7,2.6,1.4],[32.0,-2.6,3.2,1.6],[36.4,1.4,2.2,1.0],[40.6,.3,2.8,1.5],[5.8,3.7,1.8,.6],[14.9,2.9,2.0,.6],[24.6,2.9,2.0,.6],[33.0,2.6,2.2,.7]].forEach(([X,z,a,b],i)=>{if(!here(X,a*1.3))return;const m=p.soft(blob(a,b,i+60,.10).pts(48).map(([u,v])=>[X+u,-z+v]));p.c.globalAlpha=.55;p.fill(m,'snow',{reg:0});p.c.globalAlpha=1;p.dots(m,'indigo',[X-a*1.3,-z-b*1.3,X+a*1.3,-z+b*1.3],(x,y)=>.5*clamp(.3+(x-X)/a*.4-(y+z)/b*.4),{al:.4,s:.05})});
    await rest();for(let i=0;i<560;i++){const x=r.in(0,W5),y=r.in(-FD,FD);if(here(x,.2))p.line(p.open([[x-.1,y],[x,y+.035],[x+.1,y]],5),i%3?'snow':'indigo',.016,.5)}}
  for(let x=Math.ceil(x0/2.2)*2.2;x<=x1;x+=2.2)p.line(p.poly([[x,-FD],[x,FD]],false),'indigo',.009,.12);for(let y=-4.4;y<=4.5;y+=2.2)p.line(p.poly([[x0,y],[x1,y]],false),'indigo',.009,.12);
  for(const[X,y,a,b,s]of[[5,4.2,2,1.3,3],[13,1.6,3.0,2.2,5],[22,1.2,3.6,2.2,7],[31.5,3,2.6,1.6,8],[36,-3.9,2.2,1.2,9],[41,1,2.6,1.8,12]])for(let j=2;j<8;j++)p.line(p.soft(blob(a*j*.2,b*j*.2,s,.09).pts(40).map(([u,v])=>[X+u,y+v])),'indigo',.012,.2);
  await rest();
  {const l=line(RIVER);if(color){p.line(l,'snow',1.28);p.line(l,'indigo',1.0);p.line(l,'#3b6d86',.86);p.line(l,'#64a0ac',.44,.7);for(const o of[-.27,-.1,.1,.26]){p.c.setLineDash([.45,.28,.16,.4]);p.line(line(RIVER.map(([x,z])=>[x+o*.4,z+o])),'snow',.024,.7)}p.c.setLineDash([])}else{p.line(l,'#9fb0c8',1.0,.5);p.line(l,'#e6ebf3',.94)}}
  {const l=line(RAIL);if(color){p.line(l,'snow',.42,.9);p.c.setLineDash([.07,.16]);p.line(l,'wood',.34);p.c.setLineDash([]);p.line(l,'indigo',.20);p.line(l,'#7f97c0',.13)}else{p.c.setLineDash([.05,.14]);p.line(l,'indigo',.2,.45);p.c.setLineDash([])}}
  await rest();
  {const l=line(ROAD,160);if(color){p.line(l,'indigo',.78,.4);p.line(l,'snow',.66)}p.c.setLineDash([.18,.18]);p.line(l,'indigo',.024,.5);p.c.setLineDash([])}
  for(const X of[3.9,12.6,21.7,31,40.4]){const z=LD.reduce((a,b)=>Math.abs(b.x-X)<Math.abs(a.x-X)?b:a).z,o=p.circle(X,-z,.62,.52);if(color){p.fill(o,'snow',{reg:0});p.line(o,'rose',.07);p.line(p.circle(X,-z,.48,.40),'rose',.02)}else{p.c.setLineDash([.12,.09]);p.line(o,'indigo',.024,.55);p.c.setLineDash([])}}
  for(const[m,w]of[[.18,.035],[.28,.013]]){for(const s of[-1,1])p.line(p.poly([[k?x0-.1:m,s*(FD-m)],[k<4?x1+.1:W5-m,s*(FD-m)]],false),'gold',w,.95);if(!k)p.line(p.poly([[m,-FD+m],[m,FD-m]],false),'gold',w,.95);if(k===4)p.line(p.poly([[W5-m,-FD+m],[W5-m,FD-m]],false),'gold',w,.95)}}

/** 一扇扇亮著的窗，排成一列 */
const row=(p,x0,x1,y,h,n)=>{const w=(x1-x0)/n;for(let i=0;i<n;i++)win(p,x0+i*w+w*.12,y,w*.76,h,2,2)};
function arts(S){base.arts(S);const A=press(S,GHOST,/^train/);
  for(let k=0;k<5;k++){const band=banding(A,k),peaks=(p,P,a,b,col,tone,cap,al)=>{const f=at(P),q=[[a,-.3],[a,f(a)]];for(const[x,y]of P)if(x>a&&x<b)q.push([x,y]);q.push([b,f(b)],[b,-.3]);const o=p.poly(q);flat(p,o,col);p.tone(o,tone,0,4,0,0,al);p.clip(o,()=>{P.forEach(([x,y],i)=>{const l=P[i-1],n=P[i+1];if(!l||!n||y<l[1]||x<a-2||x>b+2||y<cap)return;const s=p.poly([[x,y+.06],[x+(n[0]-x)*.52,y+(n[1]-y)*.52],[x+(n[0]-x)*.32,y+(n[1]-y)*.42],[x+(n[0]-x)*.17,y+(n[1]-y)*.66],[x,y-(y-l[1])*.30],[x+(l[0]-x)*.2,y+(l[1]-y)*.62],[x+(l[0]-x)*.33,y+(l[1]-y)*.4],[x+(l[0]-x)*.52,y+(l[1]-y)*.54]]);flat(p,s,'snow','mist');p.tone(s,'mist',x-.2,y,x+.7,y-.8,.8)});for(let j=1;j<9;j++)p.line(p.poly(Array.from({length:97},(_,i)=>{const x=a+(b-a)*i/96;return[x,j*.2+.12*Math.sin(x*.9+j)]}),false),'snow',.012,.2)})};
    band('far',4.4,(p,a,b)=>peaks(p,PEAK,a,b,'mist','indigo',2.4,.75));band('mid',2.6,(p,a,b)=>peaks(p,HILL,a,b,'indigo','pine',1.5,.5));
    band('low',1.9,(p,a,b)=>{for(let i=Math.ceil(a/.36);i*.36<b;i++){const x=i*.36,h=.62+.38*Math.abs(Math.sin(i*2.7)),y=low(x)-.1;for(const[u,w,j]of[[.05,.24,.5],[.34,.18,.42],[.6,.12,.4]]){flat(p,p.poly([[x-w*h,y+u*h],[x,y+(u+j)*h],[x+w*h,y+u*h]]),'pine');flat(p,p.poly([[x-w*h*.6,y+(u+j*.42)*h],[x,y+(u+j)*h+.02],[x+w*h*.6,y+(u+j*.42)*h],[x+w*h*.15,y+(u+j*.52)*h],[x-w*h*.2,y+(u+j*.36)*h]]),'snow','mist')}}const o=p.poly(strip(a,b,low));flat(p,o,'snow','mist');p.tone(o,'mist',0,.9,0,0,.9)});
    band('frontA',.8,(p,a,b)=>{const o=p.poly(strip(a,b,x=>.30+.24*Math.abs(Math.sin(x*1.7+.7))+.06*Math.sin(x*.7)));flat(p,o,'mist');p.tone(o,'indigo',0,.55,0,-.1,.6)},.75);
    band('frontB',.5,(p,a,b)=>{const o=p.poly(strip(a,b,x=>.17+.13*Math.abs(Math.sin(x*2.7))+.03*Math.sin(x)));flat(p,o,'snow','mist');p.tone(o,'indigo',0,.34,0,-.05,.35);for(let i=Math.ceil(a/.33);i*.33<b;i++)p.line(p.circle(i*.33,.06+.07*Math.abs(Math.sin(i*2.1)),.013),'mist',.012)},.85)}
  // 一長排的商店街
  A('shops',[-2.5,0,2.5,1.5],p=>{const c=['wood','brown','wood','#7a4a3a'];for(let i=0;i<4;i++){const x=-2.35+i*1.19;p.c.save();p.c.translate(x+.55,0);const b=bg(p,-.52,0,.52,.72+(i%2)*.14);flat(p,b,c[i]);p.tone(b,'indigo',0,.7,0,-.1,.4);win(p,-.42,.10,.38,.42,2,2);flat(p,bg(p,.06,0,.40,.5),'indigo');flat(p,bg(p,.06,.36,.40,.52),['rose','pine','rose','moss'][i]);roof(p,.68+(i%2)*.14,.66,.36,.38,i+3);flat(p,p.circle(-.5,.52,.055,.08),'lamp');p.c.restore()}},{th:.06});
  // 石階坂的山坡：一層層的石垣，讓屋子有地方站
  A('slope',[-4.1,0,4.1,4.5],p=>{const L=[[4.0,3.5,0,1.45],[3.3,2.75,1.4,2.75],[2.45,1.8,2.7,3.95]];for(const[w0,w1,y0,y1]of L){const o=p.poly([[-w0,y0],[w0,y0],[w1+.12,y1],[-w1-.12,y1]]);flat(p,o,'#6d80a6');p.tone(o,'indigo',0,y1,0,y0-.2,.75);p.clip(o,()=>{for(let y=y0+.1,j=0;y<y1;y+=.24,j++)for(let x=-w0+(j%2)*.2;x<w0;x+=.42)p.line(p.soft([[x,y],[x+.02,y+.19],[x+.36,y+.2],[x+.38,y+.01]]),'mist',.012,.35)});const s=p.open([[-w1-.2,y1],[-w1*.4,y1+.07],[w1*.3,y1+.02],[w1+.2,y1+.05]],14);p.line(s,'snow',.17);p.line(s,'mist',.02,.5)}},{th:.07});
  // 雪地列車
  A('train',[-2.9,0,2.9,.95],p=>{for(const[x,w,c]of[[-1.95,1.75,'rose'],[-.05,1.8,'rose'],[1.85,1.75,'rose']]){const b=p.soft([[x-w/2,.12],[x-w/2,.70],[x-w/2+.08,.76],[x+w/2-.08,.76],[x+w/2,.70],[x+w/2,.12]]);flat(p,b,c);p.clip(b,()=>flat(p,bg(p,x-w/2,.12,x+w/2,.28),'cream'));for(let i=0;i<6;i++)win(p,x-w/2+.12+i*(w-.24)/6,.37,(w-.24)/6-.05,.24,1,1);p.line(p.open([[x-w/2+.02,.78],[x,.82],[x+w/2-.02,.78]],8),'snow',.10);for(const d of[-.5,.5])flat(p,p.circle(x+d,.10,.09),'indigo')}flat(p,p.circle(-2.80,.3,.05),'lamp')},{m:.03,th:.06});
  // 城門、鳥居、燈籠串、冰瀑、火見櫓
  A('gate',[-1.6,0,1.6,2.5],p=>{for(const x of[-1.05,1.05]){flat(p,bg(p,x-.14,0,x+.14,1.5),'wood');flat(p,bg(p,x-.18,0,x+.18,.14),'indigo')}flat(p,bg(p,-1.25,1.22,1.25,1.42),'wood');for(const x of[-.5,.5]){p.line(p.poly([[x,1.22],[x,1.1]],false),'indigo',.02);const l=p.soft([[x-.16,.62],[x-.22,.84],[x-.16,1.08],[x+.16,1.08],[x+.22,.84],[x+.16,.62]]);flat(p,l,'lamp');for(const y of[.74,.86,.98])p.line(p.open([[x-.21,y],[x,y-.03],[x+.21,y]],6),'rose',.014)}roof(p,1.42,1.5,.52,.95,21);flat(p,bg(p,-.42,1.02,.42,1.22),'cream');p.text(T,'溫泉街',0,1.055,.13,'rose',.2)},{th:.07});
  A('torii',[-1.0,0,1.0,1.6],p=>{for(const s of[-1,1])flat(p,p.poly([[s*.68,0],[s*.52,0],[s*.47,1.2],[s*.6,1.2]]),'rose');flat(p,bg(p,-.74,.86,.74,.98),'rose');const k=p.open([[-.92,1.38],[-.5,1.28],[0,1.25],[.5,1.28],[.92,1.38]],16);if(p.ghost)p.line(k,'indigo',.15);p.line(k,p.ghost?'cream':'rose',.13);p.line(p.open([[-.96,1.48],[-.5,1.37],[0,1.34],[.5,1.37],[.96,1.48]],16),p.ghost?'indigo':'snow',.09);snowline(p,[[-.7,1.0],[0,1.02],[.7,1.0]],.05)},{th:.06});
  A('strand',[-2.3,0,2.3,1.75],p=>{for(const x of[-2.2,2.2]){flat(p,bg(p,x-.035,0,x+.035,1.7),'indigo');flat(p,p.circle(x,1.68,.06),'snow')}const f=x=>1.55-.42*(1-(x/2.2)**2);p.line(p.poly(Array.from({length:45},(_,i)=>[-2.2+i*.1,f(-2.2+i*.1)]),false),'wood',.022);for(let i=0;i<9;i++){const x=-1.8+i*.45,y=f(x)-.06,o=p.soft([[x-.07,y-.25],[x-.12,y-.13],[x-.07,y],[x+.07,y],[x+.12,y-.13],[x+.07,y-.25]]);flat(p,o,'lamp');p.line(p.open([[x-.11,y-.13],[x,y-.15],[x+.11,y-.13]],5),'rose',.011)}},{m:.026,th:.04});
  A('falls',[-1.7,0,1.7,3.4],p=>{const o=p.soft([[-1.65,0],[-1.6,1.4],[-1.2,2.7],[-.5,3.3],[.5,3.35],[1.2,2.8],[1.55,1.5],[1.65,0]]);flat(p,o,'#5a6f9a');p.tone(o,'indigo',0,3.2,0,0,.6);const w=p.soft([[-.62,0],[-.5,1.2],[-.55,2.3],[-.3,3.0],[.32,3.05],[.5,2.2],[.42,1.1],[.7,0]]);flat(p,w,'#bfe0ea');p.tone(w,'snow',0,.2,0,3,.8);p.clip(w,()=>{for(let i=-5;i<6;i++)p.line(p.open([[i*.12,3.1],[i*.10+.03,2],[i*.13-.02,1],[i*.14,0]],12),i%2?'snow':'mist',.03,.85)});for(const[x,y,w2]of[[-1.15,2.65,.7],[1.1,2.7,.7],[-1.35,1.5,.6],[1.3,1.55,.6],[0,3.28,1.2]])snowline(p,[[x-w2/2,y-.03],[x,y+.05],[x+w2/2,y-.03]],.13)},{th:.07});
  A('watch',[-.55,0,.55,2.9],p=>{for(const s of[-1,1])flat(p,p.poly([[s*.44,0],[s*.36,0],[s*.24,2.0],[s*.31,2.0]]),'wood');for(const y of[.5,1.0,1.5])p.line(p.poly([[-.36,y],[.36,y]],false),'wood',.05);for(const y of[0,.5,1.0,1.5])p.line(p.poly([[-.36,y],[.3,y+.5]],false),'wood',.026);const b=bg(p,-.36,2.0,.36,2.34);flat(p,b,'wood');win(p,-.28,2.05,.56,.24,3,1);roof(p,2.34,.52,.36,.10,33)},{th:.05});
  plates(A,T,PLACE,['rose','pine','rose','pine','rose']);
  // 會放很大的畫稿，印得更細
  for(const n of['tw1','tw2','tw3','tw4','tw5','beacon','wall','ryo1','ryo2','ryo3','gassho','steps','tea','hut','house','moon','bath'])for(const g of['','g-'])if(S.arts[g+n])S.arts[g+n].fine=g?.75:1.5}

const place=staging({road:LD,wet:(X,z)=>near(LR,X,z)<.95});
/** 亮起來的窗在屋前留下的光 */
const shine=(c,x,y,z,s,b,k=.5)=>c.glow({x,y:y+.35,z:z+.15,s,b,k,base:[x,0,z]});
/** 一盞路燈：燈頭的光與灑在雪地上的光 */
const lamp=(c,t,x,z,b,s=1.15)=>{t.clear.push([x,z,.4]);t.s('lamp',x,z,{b:Math.max(.2,b-.5),s,lit:b,tab:'S'});c.glow({x,y:.92*s,z:z+.05,s:1.25*s,b,k:.8,base:[x,0,z]});c.glow({x,y:.03,z:z+.15,s:2.9*s,b,flat:true,k:.4})};
const kama=(c,t,x,z,o)=>{const b=o.b??t.at(o.u),s=o.s||1.2;t.clear.push([x,z+.2,.7,.5]);t.s('kama',x,z,{...o,b,s,lit:b+.5});c.glow({x,y:.12,z:z+.2,s:1.3*s,b:b+.5,k:.75,base:[x,0,z]})};
const FLORA=['pile0','pile1','pile0','pile1','pineS','rock','bamboo','man'];
function stage(c){const{k,put,r,X0}=c,t=place(c),{at}=t;
  for(const[n,z,u]of[['far',-5.45,.40],['mid',-5.15,.28],['low',-4.8,.16]])t.s(n+k,0,z,{y:-.02,u,tilt:0,tab:0,band:true});for(const[n,z,u]of[['frontA',5.22,.06],['frontB',5.42,.1]])t.s(n+k,0,z,{y:0,u,tilt:0,tab:0,band:true});
  t.thread();
  // 路燈：小學生經過就亮
  for(let X=5.4;X<43;X+=2.55)if(X>=X0-FW/2&&X<X0+FW/2){const x=X-X0;lamp(c,t,x,t.roadZ(X)-.62,t.pass(X-.4)+.15)}
  for(let i=0;i<14;i++)put('flake'+i%3,{x:r.in(-FW/2,FW/2),y:-.225,z:i%4?r.in(7.2,12.5):r.in(-9.5,-7),flat:true,ry:r()*6,s:r.in(1.3,2.2),b:at(r.in(.1,1)),fall:r.in(.1,1)});
  for(let i=0;i<46;i++){const late=i>26;put('flake'+i%3,{x:r.in(-FW/2+.2,FW/2-.2),y:.014,z:r.in(-2.5,5.0),flat:true,ry:r()*6,s:r.in(1.0,1.7),b:late?r.in(76,89.5):at(r.in(.2,1)),fall:r.in(.1,1)})}
  return t}
/** 天燈：由細桿撐在半空 */
const sky=(c,t,x,y,z,b,s=1.3)=>{t.hang('sky',x,y,z,{s,b,lit:b+.4});c.glow({x,y,z:z+.1,s:2.1*s,b:b+.4,k:.75,base:[x,0,z]})};
const star=(c,t,x,y,b,s=1.4)=>{t.hang('star',x,y,-5.6,{s,b,lit:b+.2});c.glow({x,y,z:-5.5,s:.9*s,b:b+.2,k:.55,base:[x,0,-5.6]})};

const sections=[
 c=>{const t=stage(c); // 溫泉街
  t.plate(1.95);
  t.s('gate',-3.0,-2.9,{s:1.35,tab:'L',u:.34,lit:t.at(.4)});shine(c,-3.0,.8,-2.85,2.6,t.at(.42),.45);
  t.build(-.9,-1.35,[['ryo1',0,0,0,{lit:4.4}],['ryo2',0,.74,-.08,{lit:6.4}],['ryo3',0,1.44,-.16,{lit:8.4}]],1.62);[[0,5.0,4.5,.5],[1.2,4.3,6.5,.42],[2.35,3.5,8.5,.42]].forEach(([y,s,b,k])=>shine(c,-.9,y,-1.3,s,b,k));
  t.build(2.75,-2.5,[['ryo2',0,0,0,{lit:7.2}],['ryo3',0,.72,-.08,{lit:7.8}]],1.25,{b:6.2});shine(c,2.75,0,-2.4,3.6,7.3,.45);shine(c,2.75,.95,-2.5,2.8,7.9,.4);
  t.s('shops',2.35,-.45,{s:1.02,tab:'L',u:.66,lit:t.at(.74)});for(const x of[1.2,2.9])shine(c,x,.1,-.35,2.2,t.at(.76),.45);
  t.s('house',-3.7,-.75,{s:1.3,tab:'M',u:.62,lit:t.at(.7)});shine(c,-3.7,.1,-.7,2.1,t.at(.72));
  t.s('bridge',1.2,1.75,{s:1.5,tab:0,u:.52}).s('bridge',1.25,2.25,{s:1.5,tab:0,u:.52});
  t.s('steam',-1.2,2.0,{s:1.3,u:.7,g:0}).s('steam',2.9,1.35,{s:1.15,u:.85,g:0,flip:1}).s('umbrella',-2.2,.75,{s:1.3,u:.8,g:0}).s('umbrella',.35,.45,{s:1.2,u:.9,g:0}).s('man',-3.2,2.0,{s:1.4,u:.84,g:0});
  t.s('strand',-1.7,1.0,{s:.95,tab:0,u:.8,lit:t.at(.86)});for(const x of[-2.7,-1.7,-.7])shine(c,x,.8,1.05,1.9,t.at(.88),.4);
  kama(c,t,-3.6,3.0,{u:.92,s:1.25});t.s('pineS',-4.0,-2.2,{s:1.5,u:.22}).s('pineS',.95,-3.0,{s:1.6,u:.26}).s('pineS',4.05,-1.3,{s:1.25,u:.4});
  t.flora(FLORA,16,[[-.9,-.9,2.2,.9],[2.5,-.3,2.6,.6],[-3.7,-.6,.9,.5],[-3,-2.8,1.7,.6]],1);
  t.hang('cloud0',-2.6,5.4,-5.3,{s:1.5,u:.1});star(c,t,-3.9,6.4,t.at(.5));star(c,t,.6,6.6,t.at(.8),1.1);star(c,t,3.2,6.0,t.at(.95));sky(c,t,-.4,5.9,-4.6,78,1.35);sky(c,t,3.9,5.3,-4.4,86)},
 c=>{const t=stage(c); // 石階坂
  t.plate(-2.75);
  const b=t.at(.5)-.35;t.s('slope',.1,-2.3,{s:1.0,tab:'L',u:.36});
  t.build(.1,-1.75,[['steps',0,0,0],['tea',0,1.76,-.24,{lit:13.0}]],1.95,{b});shine(c,.1,3.5,-2.0,3.8,13.1,.5);
  [[-2.75,0,-1.5,1.25,13.2],[2.95,0,-1.5,1.25,13.5,1],[-2.45,1.45,-2.2,1.12,13.8,1],[2.55,1.45,-2.2,1.12,14.0],[-1.9,2.78,-2.35,.95,14.2],[2.05,2.78,-2.35,.95,14.4,1]].forEach(([x,y,z,s,l,f],i)=>{t.s('house',x,z,{y,s,flip:f,tab:i<2?'M':0,b:12.6+i*.12,lit:l});shine(c,x,y+.1,z+.05,1.9*s,l+.05,.5)});
  t.s('gate',.1,-.35,{s:.86,tab:0,u:.6,lit:13.4});shine(c,.1,.5,-.3,1.8,13.5,.4);
  t.s('torii',3.6,.1,{s:1.15,tab:'M',u:.7}).s('watch',-4.0,-1.2,{s:1.25,tab:'M',u:.74,lit:14.2});shine(c,-4.0,2.5,-1.2,1.7,14.3,.5);
  t.s('umbrella',-1.5,.35,{s:1.3,u:.76,g:0}).s('umbrella',1.7,.45,{s:1.25,u:.82,g:0}).s('man',3.6,2.75,{s:1.5,u:.9,g:0}).s('bridge',-.3,1.55,{s:1.4,tab:0,u:.62}).s('bridge',-.25,2.0,{s:1.4,tab:0,u:.62});
  kama(c,t,1.75,2.75,{u:.88,s:1.3});t.s('pineS',4.1,-2.6,{s:1.6,u:.24}).s('pineS',-3.7,-2.9,{s:1.5,u:.28}).s('pineS',-2.3,.45,{s:1.0,u:.66});
  t.flora(FLORA,14,[[.1,-1.2,4.0,1.0],[.1,-.2,1.6,.6],[3.6,.2,1.1,.6]],1);
  t.hang('cloud0',2.7,6.0,-5.3,{s:1.4,u:.1,flip:1});star(c,t,-2.7,6.7,t.at(.5));star(c,t,.6,7.0,t.at(.8));star(c,t,4.0,6.6,t.at(.95),1.1);sky(c,t,-3.4,5.6,-4.4,80,1.25);sky(c,t,3.2,6.3,-4.6,87)},
 c=>{const t=stage(c); // 天燈閣
  t.plate(-2.9);
  t.hang('moon',3.1,5.7,-5.62,{s:1.35,tilt:0,u:.5,w:.6,lit:19.4});c.glow({x:3.1,y:5.7,z:-5.5,s:7.0,b:19.45,k:.7,base:[3.1,0,-5.62]});
  const S=1.52,L=[19.35,19.6,34,52,68],Y=[.72,1.4,2.06,2.7,3.32];
  t.build(.15,-1.5,[['wall',0,0,.12,{lit:19.25}],...L.map((b,i)=>['tw'+(i+1),0,Y[i],-.05*i,{lit:b,litW:i>1?1:.3}]),['beacon',0,3.98,-.25,{lit:89.2}]],S,{b:19.05,w:.55});
  L.forEach((b,i)=>c.glow({x:.15,y:(Y[i]+.45)*S,z:-1.3,s:(4.3-i*.45)*S,b,k:.46,base:[.15,0,-1.5]}));c.glow({x:.15,y:4.4*S,z:-1.4,s:7.6,b:89.2,k:.95,base:[.15,0,-1.5]});c.glow({x:.15,y:.03,z:.4,s:7.5,b:19.5,flat:true,k:.4});
  t.build(-3.1,-1.9,[['tea',0,0,0,{lit:19.5}]],1.35,{b:18.4});shine(c,-3.1,.2,-1.85,2.9,19.5,.45);t.build(3.4,-1.9,[['tea',0,0,0,{lit:19.7,flip:1}]],1.35,{b:18.6});shine(c,3.4,.2,-1.85,2.9,19.7,.45);
  t.s('strand',-2.3,.35,{s:1.05,tab:0,u:.5,lit:19.5}).s('strand',2.6,.35,{s:1.05,tab:0,u:.55,lit:19.7});for(const x of[-3.5,-2.3,-1.1,1.4,2.6,3.8])shine(c,x,.9,.4,1.9,19.6,.36);
  t.s('torii',.15,.75,{s:1.25,tab:0,u:.4});kama(c,t,2.6,2.7,{b:19.6,s:1.3});t.s('pineS',-1.95,-2.6,{s:1.5,u:.2}).s('pineS',2.25,-2.7,{s:1.7,u:.22}).s('pineS',4.15,-.6,{s:1.15,u:.35}).s('pineS',-4.0,-.6,{s:1.3,u:.32}).s('man',-1.6,2.55,{s:1.4,b:42,g:0});
  t.flora(FLORA,14,[[.15,-.6,2.8,1.2],[.15,.9,1.4,.7],[-3.1,-1.6,1.3,.6],[3.4,-1.6,1.3,.6]],1);
  star(c,t,-3.7,6.8,t.at(.4));star(c,t,-1.5,7.3,t.at(.7));star(c,t,1.4,7.4,t.at(.8),1.1);t.hang('cloud0',-3.0,5.2,-5.3,{s:1.4,u:.15});
  sky(c,t,-2.4,5.6,-3.6,48,1.4);sky(c,t,-3.9,4.7,-3.2,64);sky(c,t,2.0,6.7,-4.3,76,1.35);sky(c,t,4.1,4.4,-3.4,84);sky(c,t,-.9,7.2,-4.4,88.4,1.2)},
 c=>{const t=stage(c); // 合掌村
  t.plate(3.0);
  for(const[x,z,s,b,l,f]of[[1.2,-2.35,1.6,29.2,29.5],[-1.75,-2.75,1.35,32,34,1],[3.75,-2.9,1.3,36,38],[-3.75,-3.1,1.05,40,42]]){t.s('gassho',x,z,{s,flip:f,tab:'L',b,w:.9,lit:l,litW:1.2});shine(c,x,.2,z+.05,2.6*s,l+.1,.55);shine(c,x,1.1*s,z+.05,1.9*s,l+.3,.4)}
  slide(c,'train',-.4,-.55,1.28,9,[22,28],{lit:22});for(const x of[-2.6,-.4,1.8])c.glow({x,y:.7,z:-.4,s:2.8,b:28.2,k:.42,base:[x,0,-.55]});
  t.s('mill',-2.9,.75,{s:1.35,tab:'M',u:.42}).s('hut',3.55,.55,{s:1.05,tab:'M',b:38,lit:39.5});shine(c,3.55,.1,.6,1.9,39.6);
  t.s('strand',.9,.45,{s:.9,tab:0,b:41,lit:42});for(const x of[-.1,.9,1.9])shine(c,x,.75,.5,1.7,42.1,.36);
  kama(c,t,-2.4,2.5,{b:33,s:1.3});kama(c,t,-3.7,2.45,{b:37,s:1.0});kama(c,t,1.4,2.55,{b:43,s:1.1});t.s('man',-1.25,2.55,{s:1.4,b:35,g:0}).s('bridge',2.0,1.15,{s:1.2,tab:0,u:.4});
  t.s('pineS',-.3,-3.4,{s:1.7,u:.2}).s('pineS',2.6,-3.6,{s:1.8,u:.24}).s('pineS',-2.75,-3.6,{s:1.6,u:.28}).s('pineS',4.2,-1.4,{s:1.2,u:.5}).s('pineS',-4.1,-.2,{s:1.1,u:.55});
  t.flora(FLORA,16,[[1.2,-2.2,1.9,.7],[-1.75,-2.6,1.6,.6],[3.7,-2.7,1.6,.6],[-.4,-.5,4.4,.6],[-2.9,.8,.9,.6],[3.5,.7,.9,.6]],1);
  t.hang('cloud0',.4,5.6,-5.3,{s:1.5,u:.1});star(c,t,-3.2,6.6,t.at(.3));star(c,t,2.6,6.8,t.at(.6));star(c,t,-.6,7.1,t.at(.9),1.1);sky(c,t,-1.4,5.2,-4.3,44,1.3);sky(c,t,3.9,5.8,-4.4,55,1.35);sky(c,t,1.4,6.4,-4.6,71)},
 c=>{const t=stage(c); // 露天湯
  t.plate(-1.75);
  t.s('falls',2.45,-3.6,{s:1.28,tab:'L',u:.36});t.build(-.6,-2.35,[['hut',0,0,0,{lit:59.4}]],1.75);shine(c,-.6,.4,-2.25,4.0,59.5,.55);
  c.put('bath',{x:1.0,y:.012,z:.35,flat:true,s:1.72,b:52,w:3});c.glow({x:1.0,y:.05,z:.35,s:4.6,b:60,flat:true,k:.22});
  t.s('house',-3.55,-1.7,{s:1.35,tab:'M',b:62,lit:64});shine(c,-3.55,.1,-1.65,2.2,64.1);t.s('watch',4.0,-1.3,{s:1.1,tab:'M',b:66,lit:67.5});shine(c,4.0,2.2,-1.3,1.6,67.6,.5);
  for(const[x,z,s,b,f]of[[.35,.35,1.35,58],[1.25,.15,1.35,62,1],[1.95,.6,1.2,66],[.9,.85,1.05,70,1],[-1.2,1.35,1.2,73]])t.s('monkey',x,z,{s,b,flip:f,g:0,tab:0});
  for(const[x,z,s,b,f]of[[-.2,-.35,1.4,55],[1.7,-.45,1.55,60,1],[2.6,.15,1.2,65],[.7,-.65,1.2,71]])t.s('steam',x,z,{s,b,flip:f,g:0,tab:0});
  for(const[x,z,s,b,f]of[[-1.35,.35,1.5,50],[3.25,.55,1.4,53,1],[3.0,-.75,1.25,56],[-.9,-.75,1.1,57,1]])t.s('rock',x,z,{s,b,flip:f,g:0});
  t.s('bamboo',-2.05,-2.6,{s:1.6,b:51,g:0}).s('bamboo',4.05,-2.6,{s:1.5,b:54,g:0}).s('bamboo',-2.7,-.5,{s:1.1,b:58,g:0}).s('strand',-2.2,.7,{s:.85,tab:0,b:67,lit:68});for(const x of[-3.1,-2.2,-1.3])shine(c,x,.7,.75,1.6,68.1,.36);
  t.s('pineS',-4.0,-2.9,{s:1.7,u:.2}).s('pineS',.95,-3.4,{s:1.5,u:.24}).s('pineS',4.2,.9,{s:1.15,u:.6}).s('pineS',-4.0,.4,{s:1.2,u:.5});kama(c,t,3.3,2.35,{b:69,s:1.25});t.s('man',2.0,2.45,{s:1.45,b:72,g:0});
  t.flora(FLORA,15,[[1.0,.3,2.5,1.5],[-.6,-2,1.7,.8],[-3.5,-1.5,1,.6],[2.45,-3.4,2,.6],[-2.2,.8,1.8,.4]],1);
  t.hang('cloud0',-2.4,5.7,-5.3,{s:1.5,u:.1});star(c,t,-3.8,6.7,t.at(.3));star(c,t,.4,7.0,t.at(.6));star(c,t,3.4,6.6,t.at(.9),1.1);sky(c,t,-1.0,5.6,-4.4,61,1.35);sky(c,t,2.0,6.2,-4.7,74);sky(c,t,-3.3,5.0,-4.0,82,1.25);sky(c,t,4.0,5.0,-4.2,89,1.3)}];

const {name,seed,places,lines,words,mood,ink}=base;
export default {name,seed,places,lines,ink,arts,map,sections,walker:walking(LD,{lit:.8}),look,front,lean:[.42,.16],dye,regions,stops,
  words:{...words,begin:'開始旅程',cover:'山城還在睡。按「開始旅程」，從溫泉街出發。',first:'點地圖上的一個地方，看看哪扇窗會亮。左右滑可以沿路走。'},
  mood:{...mood,lamp:{color:'#d2dcff',power:3.0,from:[-13,17,12]},skyPower:1.1,grade:[1.06,.98,.55]},
  wind({put,r}){flurry(put,r,['flake0','sky','flake1','flake2','sky'],{n:170,rise:true,size:[1.1,1.9],lit:-9})}
};
