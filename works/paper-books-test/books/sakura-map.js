// 櫻前線・長地圖：東京 → 京都 → 富士山 → 函館 → 富良野，一整張連續的長卷。
// 遠山、河、海、道路與鐵道都用「從最左邊算起的距離 X」畫成連續曲線，再分五段製作，所以看不出接縫。
import {V,lerp,clamp,smooth,ramp,rng,blob,curve} from '../paper.js';
import {flurry} from '../props.js';
import {cloud} from '../print.js';
import base,{CLOUDS,TRUNKS,VIEW,INK,KRAFT,PLACE,drawCloud,drawTrunk,leaf,bg} from './sakura.js';
import T from './sakura-type.js';

const FW=8.8, FD=5.7, W5=FW*5, flat=(p,q,k,l='indigo')=>{p.fill(q,k,{reg:0});if(p.ghost)p.line(q,l);return p};
const SEA='#5b8a9c', DEEP='#2f5a78';

// ── 跨越全長的曲線 ──
const far=X=>2.55+.75*Math.sin(X*.42+1.2)+.5*Math.sin(X*.97+.4)+.22*Math.sin(X*2.3);
const mid=X=>1.55+.42*Math.sin(X*.6+2.1)+.24*Math.sin(X*1.7+.6);
const low=X=>.72+.2*Math.sin(X*.8+.3)+.09*Math.sin(X*2.6);
const RIVER=[[24.6,-5.8],[24.0,-4.2],[23.6,-2.4],[21.9,-.9],[19.6,.55],[17.2,1.35],[14.8,.7],[12.6,.35],[10.4,1.5],[8.4,2.7],[6.0,2.1],[3.7,2.7],[1.4,3.9],[-1.5,4.6]];
const RIVER2=[[43.2,-5.8],[41.6,-3.6],[39.2,-1.7],[37.0,-.5],[34.6,.75],[32.2,.55],[30.2,1.5],[28.0,2.0]];
const ROAD=[[3.9,4.45],[6.2,4.75],[8.8,4.25],[11.4,3.5],[14.0,4.1],[16.8,4.45],[19.4,3.6],[21.9,3.15],[24.2,3.75],[25.4,3.5],[29.7,3.35],[32.2,3.95],[35.2,4.3],[38.0,3.5],[40.6,3.9],[42.3,3.7]];
const RAIL=[[-1,-1.5],[3,-1.7],[6.5,-1.2],[9.5,-1.75],[13,-1.55],[16.5,-2.5],[20,-3.0],[24,-2.9],[27.4,-2.2],[31,-2.6],[35.5,-1.75],[39,-2.4],[45,-2.2]];
/** 津輕海峽：由後往前穿過第三、四折之間 */
const STRAIT=[[25.0,-5.9],[25.5,-3.6],[24.95,-1.2],[25.6,1.0],[25.2,3.2],[25.9,5.9],[29.4,5.9],[29.8,4.0],[29.0,2.5],[29.9,1.2],[29.2,-.6],[28.3,-2.4],[28.9,-4.2],[28.5,-5.9]];
const STOP=[[3.9,4.45],[12.6,3.7],[21.6,3.2],[31.0,3.6],[40.6,3.9]];
const up=a=>a.map(([x,z])=>[x,-z]);
const sample=(a,n=200)=>curve(a.map(([x,z])=>V(x,0,z)),n);
const LR=sample(RIVER),LR2=sample(RIVER2),LD=sample(ROAD),near=(L,X,z)=>{let m=99;for(const p of L)m=Math.min(m,Math.hypot(p.x-X,p.z-z));return m};
const inSea=(X,z)=>{let c=false;for(let i=0,j=STRAIT.length-1;i<STRAIT.length;j=i++){const[a,b]=STRAIT[i],[d,e]=STRAIT[j];if((b>z)!==(e>z)&&X<(d-a)*(z-b)/(e-b)+a)c=!c}return c||Math.hypot((X+.4)/3.2,(z-5.4)/2.2)<1};
/** 依題數查表，中間平滑連接 */
const table=T=>q=>{for(let i=1;i<T.length;i++)if(q<=T[i][0]){const u=clamp((q-T[i-1][0])/(T[i][0]-T[i-1][0]));return lerp(T[i-1][1],T[i][1],u)}return T[T.length-1][1]};
/** 小學生走到哪裡、顏色染到哪裡、鏡頭看哪裡 */
const reach=table([[0,3.9],[8,3.9],[10,8.1],[12.5,12.6],[13,12.6],[15,16.5],[17,18.6],[19,21.7],[21,21.7],[27,31],[46,31],[53,40.4],[76,40.4],[84,42.2],[90,42.2]]);
const front=table([[0,-1],[1,2.2],[4,6.6],[8,8.6],[10,9.6],[13,14.6],[15,18.2],[19,25.6],[20,27.2],[25,31],[29,34.6],[45,36.2],[50,39],[59,43.6],[62,47]]);
const look=table([[0,4.3],[7,4.3],[10,5.3],[12.5,12.4],[13,12.7],[15,13.7],[19,22],[21,22.2],[27,31.2],[46,31.4],[53,39.6],[90,39.6]]);
const roadZ=X=>LD.reduce((a,b)=>Math.abs(b.x-X)<Math.abs(a.x-X)?b:a).z;
/** 一段的地圖印刷。亂數以整張長卷為準，只畫落在這一段的部分 */
async function map(p,k,color,rest){const x0=k*FW,x1=x0+FW,all=bg(p,x0-.1,-FD,x1+.1,FD),r=rng(3),here=(x,m)=>x>x0-m&&x<x1+m,line=(a,n=90)=>p.open(up(a),n);
  p.fill(all,color?KRAFT:'#f5eddc',{reg:0});
  if(color){for(let i=0;i<560;i++){const x=r.in(-.6,W5+.6),y=r.in(-FD,FD),a=r.in(.5,1.8),d=r.in(.25,.9),g=r()<.5;if(!here(x,2.6))continue;const b=p.soft(blob(a,d,i,.2).pts(18).map(([a,c])=>[x+a,y+c]));p.c.globalAlpha=.10;p.c.fillStyle=g?p.ink.gold:p.ink.cream;p.c.fill(b);p.c.globalAlpha=1}
    // 草地：大塊連續的綠，貼著山腳與路邊
    const g=[[2.2,-3.4,2.9,1.5],[6.4,-2.9,2.6,1.6],[7.6,.3,2.0,1.0],[2.9,.3,1.9,.8],[10.6,-3.1,2.7,1.7],[15.0,-2.4,2.8,1.8],[15.6,2.6,1.9,.9],[11.0,5.0,2.4,.7],[20.0,-2.6,2.9,1.6],[22.7,1.4,2.2,1.2],[17.7,3.1,1.5,.8],[21.5,5.0,2.6,.7],[32.2,-2.6,3.0,1.9],[34.4,2.3,1.9,1.0],[31.4,5.0,2.0,.7],[38.4,-3.3,3.6,1.9],[41.8,-.4,2.4,1.7],[37.6,1.7,2.2,1.0],[41.6,5.1,2.4,.7],[36.6,5.1,1.9,.6]];
    g.forEach(([X,z,a,b],i)=>{if(X+a*1.3<x0||X-a*1.3>x1)return;const m=p.soft(blob(a,b,i+60,.10).pts(48).map(([u,v])=>[X+u,-z+v]));p.c.globalAlpha=.82;p.fill(m,i%4===1?'#94a05a':'moss',{reg:0});p.c.globalAlpha=1;p.dots(m,'pine',[X-a*1.3,-z-b*1.3,X+a*1.3,-z+b*1.3],(x,y)=>.55*clamp(.3+(x-X)/a*.4-(y+z)/b*.4),{al:.42,s:.05})});
    await rest();for(let i=0;i<720;i++){const x=r.in(0,W5),y=r.in(-FD,FD);if(here(x,.1))p.line(p.poly([[x-.035,y+.08],[x,y],[x+.035,y+.09]],false),i%3?'moss':'pine',.016,.6)}}
  // 方格、等高線
  for(let x=Math.ceil(x0/2.2)*2.2;x<=x1;x+=2.2)p.line(p.poly([[x,-FD],[x,FD]],false),'indigo',.009,.12);for(let y=-4.4;y<=4.5;y+=2.2)p.line(p.poly([[x0,y],[x1,y]],false),'indigo',.009,.12);
  for(const[X,y,a,b,s]of[[6,4.4,2,1.3,3],[17,-4.4,2.4,1.1,5],[21.5,3.2,3.6,2.0,7],[33,3.4,2.4,1.6,8],[36,-3.9,2.2,1.2,9],[10,-1.9,1.8,1.1,11],[43,2,2.2,1.8,12]])for(let j=2;j<8;j++)p.line(p.soft(blob(a*j*.2,b*j*.2,s,.09).pts(40).map(([u,v])=>[X+u,y+v])),'indigo',.012,.2);
  await rest();
  // 海峽與東京灣
  const seas=[p.soft(STRAIT.map(([x,z])=>[x,-z])),p.circle(-.4,-5.4,3.2,2.2)];for(const s of seas){if(color){p.line(s,'cream',.34);p.fill(s,SEA,{reg:0});p.clip(s,()=>{p.c.globalAlpha=.4;p.fill(p.circle(27.2,0,1.25,6),DEEP,{reg:0});p.fill(p.circle(-.6,-6,2.4,1.5),DEEP,{reg:0});p.c.globalAlpha=1;const w=rng(12);for(let i=0;i<560;i++){const x=w.in(-1,W5),y=w.in(-FD,FD),d=w.in(.1,.2);if(here(x,.4))p.line(p.open([[x-d,y],[x-d*.4,y+.05],[x,y],[x+d*.6,y+.05],[x+d,y]],8),'cream',.02,.6)}})}else{p.fill(s,'#e3e2da',{reg:0});p.line(s,'indigo',.022,.45)}}
  // 河
  for(const[R,w]of[[RIVER,1.0],[RIVER2,.84]]){const l=line(R,120);if(color){p.line(l,'cream',w+.26);p.line(l,'indigo',w+.06);p.line(l,SEA,w-.12);p.line(l,'#86a9b0',w*.45,.65);for(const o of[-.28,-.1,.1,.27]){p.c.setLineDash([.45,.28,.16,.4]);p.line(line(R.map(([x,z])=>[x+o*w*.4,z+o*w])),'cream',.024,.72)}p.c.setLineDash([])}else{p.line(l,'#9aa7b4',w+.05,.5);p.line(l,'#e8e4d8',w)}}
  // 湖：富士山腳下，倒映山影
  if(k===2||k===1){const o=p.soft(blob(2.0,.62,91,.07).pts(50).map(([u,v])=>[19.4+u,-.15+v]));if(color){p.line(o,'cream',.2);p.fill(o,SEA,{reg:0});p.clip(o,()=>{p.fill(p.poly([[18.2,.5],[19.6,-.62],[21.0,.5]]),'indigo',{reg:0});p.fill(p.poly([[19.2,-.3],[19.6,-.62],[20.0,-.3],[19.75,-.36],[19.6,-.26],[19.42,-.36]]),'cream',{reg:0});for(let i=0;i<9;i++)p.line(p.poly([[17.6+i*.42,-.5+(i%4)*.26],[18.0+i*.42,-.5+(i%4)*.26]],false),'cream',.02,.6)})}else{p.fill(o,'#e8e4d8',{reg:0});p.line(o,'indigo',.024,.5)}}
  await rest();
  // 鐵道
  {const l=line(RAIL,160);if(color){p.line(l,'cream',.30);p.line(l,'indigo',.20,.85);p.line(l,'cream',.13);p.c.setLineDash([.05,.14]);p.line(l,'indigo',.24,.85);p.c.setLineDash([])}else{p.c.setLineDash([.05,.14]);p.line(l,'indigo',.2,.45);p.c.setLineDash([])}}
  // 路與驛站
  {const l=line(ROAD,160);if(color){p.line(l,'#b98a52',.74,.55);p.line(l,'cream',.62)}p.c.setLineDash([.18,.18]);p.line(l,'indigo',.024,.5);p.c.setLineDash([])}
  for(const[X,z]of STOP){const o=p.circle(X,-z,.62,.52);if(color){p.fill(o,'cream',{reg:0});p.line(o,'rose',.07);p.line(p.circle(X,-z,.48,.40),'rose',.02)}else{p.c.setLineDash([.12,.09]);p.line(o,'indigo',.024,.55);p.c.setLineDash([])}}
  // 上下燙金邊，左右只畫在兩端
  for(const[m,w]of[[.18,.035],[.28,.013]])for(const s of[-1,1])p.line(p.poly([[k?x0-.1:m,s*(FD-m)],[k<4?x1+.1:W5-m,s*(FD-m)]],false),'gold',w,.95);if(!k)for(const[m,w]of[[.18,.035],[.28,.013]])p.line(p.poly([[m,-FD+m],[m,FD-m]],false),'gold',w,.95);if(k===4)for(const[m,w]of[[.18,.035],[.28,.013]])p.line(p.poly([[W5-m,-FD+m],[W5-m,FD-m]],false),'gold',w,.95);}

// ── 新畫稿 ──
/** 花田：三層滾動的彩色丘陵，由函館那一側慢慢升起 */
const FIELDS=[['fieldC',2.6,x=>1.95+.42*Math.sin(x*.75+.4),['pine','moss','#8f86b5','pink','moss','gold']],['fieldB',2.0,x=>1.3+.32*Math.sin(x*.95+2.2),['#6d6aa0','cream','rose','gold','pine','pink','#8f86b5']],['fieldA',1.4,x=>.8+.24*Math.sin(x*1.15+.8),['rose','#8f86b5','cream','pink','gold','moss','#6d6aa0','rose']]];
const fields=(band,left)=>{for(const[n,h,f0,cs]of FIELDS){const f=x=>f0(x)*smooth(ramp(x,34.2,38.6))-.06;band(n,h,(p,a,b)=>{const q=[[a,-.3]];for(let x=a;x<=b+.01;x+=.1)q.push([x,f(x)]);q.push([b,-.3]);const o=p.poly(q);flat(p,o,cs[0]);if(!p.ghost||!left)p.clip(o,()=>{const vx=40.2,N=26;for(let i=-N;i<N;i++){const u=i/N,w=.5/N,s=p.poly([[vx+(u-w)*17,-.3],[vx+(u+w)*17,-.3],[vx+(u+w)*7.5,h],[vx+(u-w)*7.5,h]]);p.fill(s,cs[((i%cs.length)+cs.length)%cs.length],{reg:0});if(p.ghost)p.line(s,'indigo',.012);for(let j=0;j<9;j++){const y=j/9*h,X1=vx+u*lerp(17,7.5,j/9);p.fill(p.circle(X1,y,.05,.03),'cream',{reg:0})}}});p.tone(o,'pine',0,h*.5,0,-.2,.5);p.tone(o,'cream',0,h*.5,0,h,.25)},.7)}};
const GHOST={paper:'#faf6ec',line:'#4a6190'};
function arts(S){base.arts(S);const P1=(n,b,f,o)=>S.art(n,b,f,o),A=(n,b,f,o={})=>{P1(n,b,f,o);if(!/^(yaka|boatS|tag|train|ferry)/.test(n))S.art('g-'+n,b,f,{ghost:GHOST,fine:o.seam?.42:.55,seam:o.seam})},H=FW/2;for(let k=0;k<5;k++)bands(k);
 function bands(k){const x0=k*FW;
  /** 連續長帶的其中一段：畫超出左右邊，相接處就不會有白邊 */
  const band=(n,h,f,fine=.6)=>A(n+k,[-H,0,H,h],p=>{p.c.save();p.c.translate(-x0-H,0);f(p,x0-.4,x0+FW+.4);p.c.restore()},{th:.06,seam:true,fine});
  const hill=(p,f,a,b,col,tone,lines,al=.55)=>{const q=[[a,-.3]];for(let x=a;x<=b+.01;x+=.1)q.push([x,f(x)]);q.push([b,-.3]);const o=p.poly(q);flat(p,o,col);p.tone(o,tone,0,.3,0,3.2,al);p.clip(o,()=>{for(let j=1;j<lines;j++)p.line(p.poly(q.slice(1,-1).map(([x,y])=>[x,y-j*.19]),false),'cream',.014,.28)});return o};
  band('far',4.2,(p,a,b)=>{hill(p,far,a,b,'#5f7a92','cream',10,.35);const o=p.poly([[a,-1],[b,-1],[b,4.2],[a,4.2]]);p.dots(o,'cream',[a,0,b,1.6],(x,y)=>.7*clamp(1-y/1.5),{al:.3,s:.05})});
  band('mid',2.6,(p,a,b)=>{const r=rng(k+20);for(let x=Math.ceil(a/.34)*.34;x<b;x+=.34){const h=.34+.2*Math.abs(Math.sin(x*7.3)),y=mid(x)-.06;flat(p,p.poly([[x-h*.32,y],[x,y+h],[x+h*.32,y]]),'pine')}hill(p,mid,a,b,'pine','indigo',7,.5)});
  band('low',1.7,(p,a,b)=>{for(let x=Math.ceil(a/.52)*.52;x<b;x+=.52){const s=Math.sin(x*5.1);if(s<-.35)continue;const h=.42+.22*s,y=low(x)-.05;flat(p,p.poly([[x-h*.3,y],[x,y+h],[x+h*.3,y]]),'pine')}const o=hill(p,low,a,b,'moss','pine',4,.7);p.clip(o,()=>{for(let i=0;i<140;i++){const x=lerp(a,b,(i*.618)%1),y=(i*.37)%1*.8;p.line(p.poly([[x,y],[x+.04,y+.11]],false),'cream',.012,.3)}})});
  const edge=(a,b,f)=>{const q=[[a,-.3]];for(let x=a;x<=b+.01;x+=.05)q.push([x,f(x)]);q.push([b,-.3]);return q};
  band('frontA',.8,(p,a,b)=>{const o=p.poly(edge(a,b,x=>.28+.28*Math.abs(Math.sin(x*1.9+.7))+.07*Math.sin(x*.7)));flat(p,o,'pine');p.tone(o,'indigo',0,.6,0,-.1,.5)},.75);
  band('frontB',.5,(p,a,b)=>{const o=p.poly(edge(a,b,x=>.16+.15*Math.abs(Math.sin(x*3.1))+.03*Math.sin(x)));flat(p,o,'moss');p.tone(o,'pine',0,.36,0,-.05,.6);const K=['pink','cream','pink','rose'];for(let i=Math.ceil(a/.27);i*.27<b;i++)p.blossom(i*.27,.07+.08*Math.abs(Math.sin(i*2.1)),.05+.03*Math.abs(Math.sin(i*1.3)),i,K[(i%4+4)%4],null,'rose')},.85);
  if(k===4)fields(band);if(k===3)fields(band,true)}
  // 繪卷的霞：橫向的雲帶
  for(const[n,L]of[['mistA',[[0,0,3.4],[.7,.26,2.5],[-.9,.5,1.7]]],['mistB',[[0,0,2.7],[-.6,.25,1.9]]]])A(n,[-2.1,-.02,2.1,.86],p=>{const o=new Path2D;for(const[x,y,w]of L){o.moveTo(x-w/2+.15,y+.02);o.arc(x+w/2,y+.17,.15,-Math.PI/2,Math.PI/2);o.arc(x-w/2,y+.17,.15,Math.PI/2,Math.PI*1.5);o.closePath()}p.fill(o,'#fbf3e0',{reg:0});p.tone(o,'gold',0,.8,0,0,.35);for(const[x,y,w]of L)p.line(p.poly([[x-w/2+.05,y+.10],[x+w/2-.3,y+.10]],false),'gold',.018,.7)},{th:.04});
  // 天際線（較長、兩層）
  A('skyline',[-4.2,0,4.2,2.6],p=>{const r=rng(41);for(const[n,hh,ks]of[[15,[1.2,2.5],['#7f93a3','#93a4ab','#6d8496']],[17,[.55,1.5],['indigo','cream','gold','rose','indigo','cream']]]){const w=8.2/n;for(let i=0;i<n;i++){const x=-4.1+i*w,h=r.in(...hh),c=r.pick(ks),o=bg(p,x,0,x+w*r.in(.84,1),h);flat(p,o,c);p.tone(o,'indigo',0,h,0,-.1,.35);if(r()<.35)flat(p,bg(p,x+w*.35,h-.02,x+w*.5,h+.16),c);const f=c==='indigo'?'gold':c==='cream'?'indigo':'cream';if(n===17)for(let a=0;a<3;a++)for(let b=0;b<Math.floor((h-.12)/.15);b++)if(r()<.72)p.fill(bg(p,x+.06+a*.13,.08+b*.15,x+.13+a*.13,.17+b*.15),f,{reg:0});else;else for(let b=0;b<Math.floor(h/.16);b++)p.line(p.poly([[x+.04,b*.16+.08],[x+w*.8,b*.16+.08]],false),'cream',.012,.35)}}},{th:.06});
  // 吊橋
  A('span',[-3.1,0,3.1,2.35],p=>{const t=[-1.75,1.75],cab=x=>{const a=Math.abs(x);return a<1.75?.82+1.32*(a/1.75)**2:lerp(2.14,.66,(a-1.75)/1.3)};for(const x of t){for(const d of[-.12,.12])flat(p,bg(p,x+d-.045,0,x+d+.045,2.2),'cream');for(const y of[.9,1.5,2.05])flat(p,bg(p,x-.15,y,x+.15,y+.07),'cream')}const xs=Array.from({length:62},(_,i)=>-3.05+i*.1);p.line(p.poly(xs.map(x=>[x,cab(x)]),false),'cream',.05);for(let x=-2.9;x<3;x+=.17)p.line(p.poly([[x,.62],[x,cab(x)]],false),'cream',.016,.95);flat(p,bg(p,-3.05,.5,3.05,.66),'rose');p.line(p.poly([[-3.05,.58],[3.05,.58]],false),'cream',.022);for(let i=0;i<7;i++){const x=-2.6+i*.82;flat(p,bg(p,x,.66,x+.2,.76),['gold','cream','indigo'][i%3])}},{th:.05});
  // 大燈籠山門
  A('gate',[-1.5,0,1.5,2.25],p=>{for(const x of[-1.05,-.45,.45,1.05])flat(p,bg(p,x-.09,0,x+.09,1.35),'rose');flat(p,bg(p,-1.2,1.1,1.2,1.3),'rose');const l=p.soft([[-.3,.42],[-.36,.72],[-.3,1.05],[.3,1.05],[.36,.72],[.3,.42]]);flat(p,l,'#c9433f');for(const y of[.55,.68,.81,.94])p.line(p.open([[-.35,y],[0,y-.03],[.35,y]],8),'indigo',.012,.6);flat(p,bg(p,-.22,1.03,.22,1.11),'indigo');flat(p,bg(p,-.22,.37,.22,.44),'indigo');p.blossom(0,.73,.17,.3,'gold',null,'rose');const roof=(y,w,h,t)=>{const q=new Path2D;q.moveTo(-w,y+.1);q.quadraticCurveTo(-w*.6,y,0,y);q.quadraticCurveTo(w*.6,y,w,y+.1);q.quadraticCurveTo(w*.7,y+h*.5,t,y+h);q.lineTo(-t,y+h);q.quadraticCurveTo(-w*.7,y+h*.5,-w,y+.1);flat(p,q,'indigo');p.tone(q,'pine',0,y+h,0,y,.7);p.clip(q,()=>{for(let i=-14;i<15;i++)p.line(p.poly([[i*w*.07,y-.02],[i*t*.07,y+h]],false),'cream',.01,.4)})};roof(1.3,1.45,.34,1.0);flat(p,bg(p,-.85,1.62,.85,1.76),'cream');for(let i=0;i<9;i++)flat(p,bg(p,-.8+i*.19,1.62,-.74+i*.19,1.76),'rose');roof(1.74,1.2,.42,.66)},{th:.07});
  A('yaka',[-.95,0,.95,.72],p=>{flat(p,p.poly([[-.92,.22],[.92,.26],[.66,0],[-.7,0]]),'indigo');flat(p,bg(p,-.6,.22,.58,.46),'cream');for(let i=0;i<6;i++)flat(p,bg(p,-.55+i*.19,.26,-.42+i*.19,.42),'gold');const q=p.poly([[-.72,.45],[.7,.45],[.56,.6],[-.58,.6]]);flat(p,q,'rose');for(let i=0;i<7;i++)flat(p,p.circle(-.6+i*.2,.41,.035,.045),'rose')},{m:.028,th:.045});
  // 舞台造的大殿
  A('hall',[-2.4,0,2.4,3.05],p=>{for(let i=0;i<9;i++){const x=-1.9+i*.475;flat(p,bg(p,x-.045,0,x+.045,1.15),'#7d5a48')}for(const y of[.32,.7])flat(p,bg(p,-2.0,y,2.0,y+.07),'#7d5a48');flat(p,bg(p,-2.25,1.12,2.25,1.26),'#8f6a52');for(let i=0;i<19;i++)p.line(p.poly([[-2.2+i*.245,1.26],[-2.2+i*.245,1.45]],false),'rose',.03);p.line(p.poly([[-2.25,1.45],[2.25,1.45]],false),'rose',.045);flat(p,bg(p,-1.6,1.26,1.6,1.95),'cream');for(let i=0;i<9;i++)flat(p,bg(p,-1.58+i*.385,1.26,-1.51+i*.385,1.95),'rose');for(let i=0;i<4;i++)flat(p,bg(p,-1.42+i*.77,1.3,-1.18+i*.77,1.8),'gold');
    const q=new Path2D;q.moveTo(-2.35,1.98);q.quadraticCurveTo(-1.5,1.86,0,1.86);q.quadraticCurveTo(1.5,1.86,2.35,1.98);q.quadraticCurveTo(1.7,2.3,1.35,2.92);q.quadraticCurveTo(0,2.80,-1.35,2.92);q.quadraticCurveTo(-1.7,2.3,-2.35,1.98);flat(p,q,'#6b4a3e');p.tone(q,'indigo',0,2.9,0,1.8,.6);p.clip(q,()=>{for(let i=-16;i<17;i++)p.line(p.poly([[i*.15,1.85],[i*.088,2.95]],false),'cream',.012,.35)});p.line(p.open([[-1.42,2.99],[0,2.84],[1.42,2.99]],12),'gold',.05)},{th:.07});
  A('machiya',[-2.1,0,2.1,1.15],p=>{const c=['#8f6a52','cream','#7d5a48','#a98262'];for(let i=0;i<4;i++){const x=-2.05+i*1.03;flat(p,bg(p,x,0,x+.99,.72),c[i]);for(let j=0;j<7;j++)p.line(p.poly([[x+.1+j*.07,.06],[x+.1+j*.07,.36]],false),i===1?'#7d5a48':'cream',.02,.8);flat(p,bg(p,x+.64,0,x+.86,.4),['indigo','rose','pine','indigo'][i]);flat(p,bg(p,x+.12,.48,x+.8,.62),'gold');for(let j=1;j<6;j++)p.line(p.poly([[x+.12+j*.113,.48],[x+.12+j*.113,.62]],false),'#7d5a48',.018);const q=p.poly([[x-.06,.7],[x+1.05,.7],[x+.95,1.0],[x+.04,1.0]]);flat(p,q,'indigo');p.tone(q,'pine',0,1,0,.65,.6);p.clip(q,()=>{for(let j=0;j<13;j++)p.line(p.poly([[x+j*.085,.68],[x+.05+j*.075,1.02]],false),'cream',.01,.4)});flat(p,p.circle(x+.55,.42,.05,.07),'rose')}},{th:.06});
  A('grove',[-1.3,0,1.3,2.6],p=>{const r=rng(12);for(let i=0;i<15;i++){const x=-1.15+i*.165,h=r.in(1.7,2.45),b=r.in(-.12,.12),c=i%3?'moss':'#9aa65c';p.line(p.open([[x,0],[x+b*.4,h*.5],[x+b,h]],10),c,.07);for(let y=.25;y<h;y+=.28)p.line(p.poly([[x+b*y/h*.7-.035,y],[x+b*y/h*.7+.035,y]],false),'pine',.016);for(let j=0;j<7;j++){const y=h-j*.13;leaf(p,x+b,y,.26,j%2?.3+j*.08:2.8-j*.08,j%3?'pine':'moss')}}},{m:.028,th:.05});
  // 列車、纜車、渡輪、倉庫
  A('train',[-2.7,0,2.7,.72],p=>{const b=p.soft([[-2.66,.10],[-2.6,.24],[-2.1,.52],[-1.7,.60],[2.55,.60],[2.64,.5],[2.64,.12],[2.5,.07],[-2.5,.07]]);flat(p,b,'cream');p.clip(b,()=>{flat(p,bg(p,-2.7,.20,2.7,.29),'indigo');flat(p,bg(p,-2.7,.14,2.7,.17),'rose')});flat(p,p.poly([[-2.28,.40],[-2.02,.51],[-1.84,.51],[-1.84,.40]]),'indigo');for(let i=0;i<18;i++)flat(p,bg(p,-1.62+i*.235,.38,-1.48+i*.235,.49),'indigo');for(const x of[-.35,1.15])p.line(p.poly([[x,.08],[x,.60]],false),'indigo',.016,.6);p.tone(b,'indigo',0,.35,0,0,.3)},{m:.03,th:.06});
  A('ropeway',[-2.6,0,2.6,2.7],p=>{p.line(p.open([[-2.5,2.6],[-.8,1.62],[1.0,.95],[2.5,.62]],20),'indigo',.034);for(const[x,y]of[[-1.55,2.04],[.35,1.2]]){p.line(p.poly([[x,y],[x,y-.16]],false),'indigo',.022);const c=p.soft([[x-.26,y-.2],[x-.26,y-.48],[x-.18,y-.54],[x+.18,y-.54],[x+.26,y-.48],[x+.26,y-.2],[x+.2,y-.16],[x-.2,y-.16]]);flat(p,c,'gold');flat(p,bg(p,x-.2,y-.36,x+.2,y-.22),'indigo')}flat(p,bg(p,2.34,0,2.56,.62),'cream');flat(p,bg(p,2.25,.58,2.6,.68),'rose')},{m:.026,th:.035});
  A('ferry',[-1.35,0,1.35,1.25],p=>{flat(p,p.poly([[-1.3,.42],[1.25,.42],[1.0,0],[-1.05,0]]),'indigo');p.line(p.poly([[-1.22,.31],[1.2,.31]],false),'rose',.06);flat(p,bg(p,-1.0,.42,.95,.64),'cream');flat(p,bg(p,-.75,.64,.65,.83),'cream');for(let i=0;i<9;i++)flat(p,p.circle(-.86+i*.2,.53,.045),'indigo');for(let i=0;i<6;i++)flat(p,bg(p,-.66+i*.21,.69,-.54+i*.21,.78),'gold');flat(p,p.poly([[.0,.83],[.34,.83],[.30,1.16],[.04,1.16]]),'rose');flat(p,bg(p,.03,1.06,.31,1.17),'indigo');p.line(p.poly([[-.55,.83],[-.55,1.15]],false),'indigo',.025);flat(p,p.poly([[-.55,1.15],[-.27,1.07],[-.55,.99]]),'gold');p.line(p.open([[-1.3,.03],[-.6,.09],[.1,.02],[.7,.09],[1.25,.03]],16),'cream',.06)},{m:.03,th:.05});
  A('ware',[-2.6,0,2.6,1.35],p=>{for(let i=0;i<5;i++){const x=-2.55+i*1.03,o=p.poly([[x,0],[x+.98,0],[x+.98,.78],[x+.49,1.24],[x,.78]]);flat(p,o,i%2?'#a34a43':'rose');p.tone(o,'indigo',0,.9,0,-.1,.4);p.clip(o,()=>{for(let y=.08;y<1.2;y+=.1)p.line(p.poly([[x,y],[x+1,y]],false),'cream',.008,.35)});p.line(p.poly([[x-.03,.76],[x+.49,1.27],[x+1.01,.76]],false),'indigo',.07);flat(p,bg(p,x+.33,0,x+.65,.42),'indigo');for(const d of[.12,.72])flat(p,bg(p,x+d,.18,x+d+.14,.42),'gold');flat(p,p.circle(x+.49,.82,.10),'gold');p.line(p.circle(x+.49,.82,.10),'indigo',.018)}},{th:.06});
  A('boatS',[-.55,0,.55,.85],p=>{flat(p,p.poly([[-.5,.22],[.52,.26],[.34,0],[-.36,0]]),'rose');flat(p,p.poly([[.02,.28],[.02,.82],[-.38,.3]]),'cream');flat(p,p.poly([[.08,.3],[.08,.72],[.36,.32]]),'gold');p.line(p.poly([[.05,.2],[.05,.84]],false),'indigo',.024)},{m:.026,th:.04});
    A('barn',[-.95,0,.95,1.5],p=>{flat(p,p.poly([[-.6,0],[.6,0],[.6,.72],[.32,1.12],[-.32,1.12],[-.6,.72]]),'rose');p.line(p.poly([[-.68,.70],[-.36,1.16],[.36,1.16],[.68,.70]],false),'indigo',.1);flat(p,bg(p,-.24,0,.24,.5),'cream');p.line(p.poly([[-.24,0],[.24,.5]],false),'rose',.035).line(p.poly([[.24,0],[-.24,.5]],false),'rose',.035);flat(p,bg(p,-.11,.7,.11,.9),'cream');flat(p,bg(p,.66,0,.92,.95),'cream');flat(p,p.poly([[.62,.95],[.79,1.25],[.96,.95]]),'indigo')},{th:.06});
    A('poplars',[-.75,0,.75,2.05],p=>{for(const[x,h]of[[-.5,1.5],[-.16,1.95],[.2,1.7],[.54,1.35]]){p.line(p.poly([[x,0],[x,.4]],false),'#7d5a48',.05);const o=p.circle(x,h*.55,.17,h*.44);flat(p,o,'pine');p.tone(o,'moss',x-.1,h,x+.12,.2,.8);p.line(o,'cream',.01,.3)}},{m:.03,th:.05})
  A('tower2',[-1.05,0,1.05,4.6],p=>{const hw=y=>.06+.86*Math.pow(clamp(1-y/3.8),2.25),seg=(a,b)=>{const q=[];for(let i=0;i<=8;i++){const y=lerp(a,b,i/8);q.push([-hw(y),y])}for(let i=8;i>=0;i--){const y=lerp(a,b,i/8);q.push([hw(y),y])}return p.poly(q)};
      for(const[a,b,c,n]of[[0,.7,'rose',2],[.7,1.3,'rose',2],[1.3,1.72,'cream',2],[1.95,2.3,'rose',1],[2.3,2.66,'cream',1],[2.66,2.95,'rose',1],[3.12,3.42,'cream',1],[3.42,3.8,'rose',1]]){const s=seg(a,b),l=c==='rose'?'cream':'rose';flat(p,s,c);p.line(s,l,.02,.9);for(let i=0;i<n;i++){const y=lerp(a,b,i/n),z=lerp(a,b,(i+1)/n),m=(y+z)/2;p.line(p.poly([[-hw(y),y],[0,m],[hw(y),y]],false),l,.02,.85).line(p.poly([[-hw(z),z],[0,m],[hw(z),z]],false),l,.02,.85).line(p.poly([[-hw(z),z],[hw(z),z]],false),l,.02,.85)}}
      const arch=new Path2D;arch.ellipse(0,0,.52,.52,0,0,Math.PI);arch.closePath();flat(p,arch,'indigo');p.line(arch,'cream',.03);for(const[y,w,h]of[[1.7,.38,.27],[2.94,.18,.19]]){flat(p,bg(p,-w,y,w,y+h),'cream');flat(p,bg(p,-w+.04,y+h*.32,w-.04,y+h*.74),'indigo');p.line(bg(p,-w,y,w,y+h),'rose',.02)}flat(p,bg(p,-.05,3.8,.05,4.15),'cream');flat(p,bg(p,-.035,4.15,.035,4.55),'rose')},{th:.07});
  // 樹牌：直式小木牌
  PLACE.map(a=>a[0]).forEach((n,i)=>{const s=.27,h=n.length*s+.2,w=s+.2;A('tag'+i,[-w/2-.14,0,w/2+.14,h+.62],p=>{flat(p,bg(p,-.035,0,.035,.4),'gold');const o=bg(p,-w/2,.3,w/2,.3+h);flat(p,o,'cream');p.line(bg(p,-w/2+.045,.345,w/2-.045,.255+h),['rose','pine','indigo','pine','rose'][i],.018);[...n].forEach((c,j)=>p.text(T,c,0,.3+h-.1-s*(j+1)+s*.12,s*.92,'indigo'));},{m:.03,th:.05})});
  // 木牌：地名
  PLACE.forEach(([tree,en,zh],i)=>{const w=Math.max(1.75,zh.length*.52+.75),h=1.08;A('plate'+i,[-w/2-.12,0,w/2+.12,2.35],p=>{for(const x of[-w*.3,w*.3])flat(p,bg(p,x-.04,0,x+.04,1.4),'gold');const y=1.2,o=p.poly([[-w/2-.1,y],[w/2+.1,y],[w/2,y+h/2],[w/2+.1,y+h],[-w/2-.1,y+h],[-w/2,y+h/2]]),c=['rose','pine','indigo','pine','rose'][i];flat(p,o,'cream');for(const Y of[y+.07,y+h-.07])p.line(p.poly([[-w/2,Y],[w/2,Y]],false),c,.04);p.text(T,zh,0,y+.46,.52,'indigo',.08);p.text(T,en,0,y+.17,.175,c,.14)},{th:.05})});
}

// ── 擺放 ──
/** 五段（由左到右）的時程：開始染色、主樹立起、滿開。與答題版的成長規則一致 */
const WHEN=[[.6,4.2,5,9.7],[10.3,12.2,13,14.7],[15.3,19.1,19.6,19.95],[20.6,29.2,30,44.6],[45.6,59.2,60,74.6]];
/** 每一段的共用工具。u 是這一段裡的先後：0 最早、.5 主樹立起、1 滿開 */
function stage(c){const{k,put,r,X0,has}=c,[a,b,d,e]=WHEN[k],at=u=>u<=.5?lerp(a,b,u*2):lerp(d,e,(u-.5)*2),clear=[],t={at,clear,
    /** 立一片：線稿先站著，時間到了換成彩色並翻起。x 是距這一段中心的距離 */
    s(n,x,z,o={}){const{u=.3,g,tab,...q}=o,B=q.b??at(u),pv=q.base||[x,q.y||0,z];if(g!==0&&has('g-'+n))put('g-'+n,{x,y:-.005,z:z-.03,...q,b:-9,end:[B+.1,B+.5]});put(n,{x,y:-.005,z,w:.7,...q,b:B,...(q.base?{}:{pivot:pv})});
      if(tab!==0)put('tab'+(tab||'S'),{x,y:.01,z:z+.08*(o.s||1),flat:true,s:Math.min(1.6,o.s||1),...(g!==0&&has('g-'+n)?{}:{b:B})});return t},
    /** 一棵樹：每片前後錯開，共用同一條翻起的摺線 */
    tree(x,z,trunk,parts,sc,{b=at(.5)-.35,w=.8}={}){const pv=[x,0,z],all=[['t-'+trunk,0,-.005,0,{}],...parts];put(trunk==='mini'?'tabS':'tabL',{x,y:.01,z:z+.1,flat:true,s:trunk==='mini'?1:sc});
      for(const[n,dx,dy,dz,q={}]of all){const p={x:x+dx*sc,y:dy*sc,z:z+dz*sc,s:sc,tilt:-.05,pivot:pv};if(!q.late&&has('g-'+n))put('g-'+n,{...p,z:p.z-.04,b:-9,end:[b+.05,b+.4]});put(n,{...p,b,w,...q});const C=CLOUDS[n];if(!C||C[0]<1.4)continue;const g=cloud(C[0],C[1],C[2]),R=rng(C[2]+5+k),B=q.b??b;
        g.C.forEach(([a,b2,e2])=>{if(R()<.66||b2<C[1]*.3)return;const A=Math.atan2(b2-C[1]*.42,a)+R.in(-.3,.3);put('bloom'+(C[3]==='pink'?1:0),{...p,x:x+(dx+a+Math.cos(A)*e2*.78)*sc,y:(dy+b2+Math.sin(A)*e2*.78)*sc,z:p.z+.14,s:R.in(.9,1.3)*Math.sqrt(sc),tilt:R.in(-.5,.15),ry:R.in(-.45,.45),rz:R()*6,b:B+R.in(0,.25),w})})}return t},
    small(x,z,cl,s=1,o={}){clear.push([x,z+.25,.5,.45]);return t.tree(x,z,'mini',[[cl,0,.6,.09]],s,{b:at(o.u??.7),w:.8,...o})},
    /** 主角樹的木牌：前方一定留白 */
    tag(i,x,z){clear.push([x,z+.75,.95,1.0]);return t.s('tag'+i,x,z,{s:1.42,u:.55,g:0})},
    /** 地名牌：立在路的後側，小學生走在牌子前面 */
    plate(x){const z=roadZ(X0+x)-1.0;clear.push([x,z+.2,1.5,.7]);return t.s('plate'+[0,1,4,2,3][k],x,z,{s:1.06,u:.46,tilt:-.03,tab:0}).feet(x,z)},
    feet(x,z){for(const d of[-.5,.5])put('tabS',{x:x+d,y:.01,z:z+.09,flat:true});return t},
    hang(n,x,y,z,o={}){const{u=.6,stick=true,...q}=o,b=q.b??at(u),B=[x,0,z];if(has('g-'+n)&&!q.late)put('g-'+n,{x,y,z:z+.02,...q,b:-9,base:B,end:[b+.1,b+.5]});put('stick',{x,y:-.02,z,sy:y,tilt:0,base:B,...(has('g-'+n)?{}:{b}),s:1});put(n,{x,y,z:z+.05,w:.8,...q,b,base:B});return t},
    /** 花草隨機撒：避開水、路、鐵道、木牌與小學生要走的地方 */
    flora(list,n,keep,late=0){const P=[];let g=0;keep=[...keep,...clear];while(P.length<n&&g++<n*40){const x=r.in(-FW/2+.3,FW/2-.3),z=r.in(-2.6,5.0),X=X0+x,dz=z-roadZ(X);if(X<.6||X>W5-.6||(dz>-.6&&dz<1.05)||near(LD,X,z)<.55||near(LR,X,z)<.85||near(LR2,X,z)<.75||inSea(X,z)||Math.hypot((X-19.4)/2.3,(z-.15)/.9)<1)continue;if(keep.some(([a,b,c,d=c])=>((x-a)/c)**2+((z-b)/d)**2<1)||P.some(p=>Math.hypot(p[0]-x,p[1]-z)<.45))continue;P.push([x,z]);const i=P.length;t.s(r.pick(list),x,z,{b:late&&i%3===0?r.in(76,89):at(r.in(.08,.98)),w:.8,s:r.in(1.0,1.3),flip:r()<.5,g:0})}return t}};
  // 長帶：後方三層山、前方兩層花草
  for(const[n,z,u]of[['far',-5.45,.40],['mid',-5.15,.28],['low',-4.8,.16]])t.s(n+k,0,z,{y:-.02,u,tilt:0,tab:0});for(const[n,z,u]of[['frontA',5.22,.06],['frontB',5.42,.1]])t.s(n+k,0,z,{y:0,u,tilt:0,tab:0});
  // 金線：走到哪縫到哪
  {let run=0,next=.2;for(let i=1;i<LD.length;i++){run+=LD[i].distanceTo(LD[i-1]);if(run<next)continue;next+=.40;const X=LD[i].x;if(X<X0-FW/2||X>=X0+FW/2)continue;let q=0;while(q<90&&reach(q)<X)q+=.25;const d=V().subVectors(LD[i],LD[i-1]);put('stitch',{x:X-X0,y:.012,z:LD[i].z,flat:true,s:1.5,ry:Math.atan2(-d.z,d.x),b:c.play?at(clamp(.3+.7*(X-X0+FW/2)/FW)):Math.max(.3,q),w:.25})}}
  // 桌面與紙上的花瓣
  for(let i=0;i<14;i++)put('petal'+i%3,{x:r.in(-FW/2,FW/2),y:-.225,z:i%4?r.in(7.2,12.5):r.in(-9.5,-7),flat:true,ry:r()*6,s:r.in(1.2,2.1),b:at(r.in(.3,1)),fall:r.in(.1,1)});
  for(let i=0;i<30;i++){const late=i>17;put('petal'+[0,0,1,2][i%4],{x:r.in(-FW/2+.2,FW/2-.2),y:.014,z:r.in(-2.5,5.0),flat:true,ry:r()*6,s:r.in(.9,1.5),b:late?r.in(76,89.5):at(r.in(.5,1)),fall:r.in(.1,1)})}
  for(const L of[LR,LR2])for(const p of L){if(Math.abs(p.x-X0)>FW/2||p.x<.4||r()<.45)continue;put('petal'+(r()*3|0),{x:p.x-X0+r.in(-.3,.3),y:.016,z:p.z+r.in(-.3,.3),flat:true,ry:r()*6,s:r.in(.9,1.5),b:at(r.in(.5,1)),fall:r.in(.1,1)})}
  return t}
/** 樹苗：這一段剛開始時冒出來，主樹立起後就換掉 */
const sprout=(c,x,z)=>{const[a,b]=WHEN[c.k];if(!c.k)c.put('seed',{x,y:0,z,s:2.4,end:[1.4,2.4]});if(!c.k||c.play){c.put('sprout',{x,y:0,z:z-.01,s:2.6,b:c.k?a:.8,w:1.4,end:[b,b+.4]});c.put('tabM',{x,y:.012,z:z+.12,flat:true,end:[b,b+.4]})}};
/** 沿著路滑進來的車船：from 是起點離終點多遠 */
const slide=(c,n,x,z,s,from,[a,b],o={})=>{const X=c.X0+x;c.put(n,{x:-c.X0,y:0,z:0,s,b:a,w:.5,...o,walk:q=>[X+from*(1-smooth(ramp(q,a,b))),0,0,z]})};
const FLORA=['daisy0','daisy1','phlox0','phlox1','phlox2','bun','bun','grass0','grass1','tulip0','tulip1','tulip2','forget0','forget1','stoneB','stoneA'];

const sections=[
 c=>{const t=stage(c); // 東京
  t.plate(1.95);t.tag(0,.75,.35);sprout(c,-.75,1.0);
  t.s('skyline',-.1,-4.35,{s:1.1,tab:0,u:.25}).s('mistA',-2.6,-4.1,{s:1.1,tab:0,y:1.0,u:.7}).s('mistB',3.3,-4.05,{s:1.1,tab:0,y:1.5,u:.75});
  t.s('tower2',1.55,-3.0,{s:1.42,tab:'L',u:.36}).s('gate',-2.45,-2.35,{s:1.18,tab:'L',u:.62});
  t.tree(-.75,-.35,'somei',[['someiBack',0,1.42,-.2],['someiL',-.68,1.28,-.09],['someiR',.72,1.42,.12],['someiTop',0,2.05,.24,{b:t.at(.72),w:.8,late:1}]],1.55);
  t.tree(3.4,-.95,'somei',[['someiBack',0,1.42,-.2],['someiL',-.68,1.28,-.09],['someiR',.72,1.42,.12]],1.02,{b:t.at(.8)});
  t.s('span',-1.9,3.0,{s:.74,tab:0,u:.7});
  t.small(-3.65,-.75,'miniA',1.7,{u:.66}).small(-2.7,.5,'miniB',1.05,{u:.86}).small(2.25,.95,'miniB',1.45,{u:.92}).small(3.95,-2.65,'miniA',1.15,{u:.96}).small(-3.7,-3.15,'miniB',.9,{u:.78});
  t.s('yaka',.7,2.1,{s:1.12,tab:0,u:.76}).s('boatS',-3.3,4.35,{s:.9,tab:0,u:.6}).s('bench',-1.75,1.0,{s:1.3,ry:-.1,tab:'M',u:.8}).s('lantern',-3.35,-1.45,{s:1.05,u:.84});
  t.flora(FLORA,28,[[-.75,-.2,1.1,.7],[3.35,-.8,.8,.55],[1.5,-2.8,1.4,.6],[-2.45,-2.2,1.7,.6],[-1.9,3.0,2.2,.8]],1);
  t.hang('sky0',-3.0,5.3,-5.3,{s:1.5,u:.1}).hang('crane',.0,5.6,-5.2,{s:1.5,u:.9}).hang('craneGold',3.6,6.1,-5.2,{s:1.3,b:86})},
 c=>{const t=stage(c); // 京都
  t.plate(-2.75);t.tag(1,-1.55,.05);sprout(c,.75,.3);
  t.s('hall',-2.35,-3.6,{s:1.3,tab:'L',u:.34}).s('mistA',-.6,-3.15,{s:1.05,tab:0,y:.3,u:.7}).s('pagoda',2.55,-3.2,{s:1.62,tab:'L',u:.42}).s('mistB',3.5,-2.9,{s:1.0,tab:0,y:.7,u:.75});
  t.s('grove',.35,-4.1,{s:1.35,tab:'L',u:.24}).s('grove',4.0,-4.2,{s:1.15,tab:'M',u:.28}).s('machiya',-2.6,-1.1,{s:1.14,tab:'L',u:.6});
  const P=[['weepBack',0,1.62,-.2],['weepFront',-.05,1.82,.16]];for(let i=0;i<13;i++){const u=i/12*2-1;P.push(['strip'+[1,2,4,3,0][i%5],u*1.16,1.98-.24*u*u,i%2?-.1:-.28])}for(let i=0;i<8;i++){const u=i/7*2-1;if(Math.abs(u)<.2)continue;P.push(['strip'+[2,3,2,0,3][i%5],u*1.0,2.04-.16*u*u,.26+(i%2)*.09,{b:t.at(.6+i*.03),late:1}])}
  t.tree(.75,-1.0,'weep',P,1.55);t.tree(3.55,2.2,'weep',P.slice(0,11),.86,{b:t.at(.85)});
  for(let i=0;i<6;i++)t.s('torii',3.6-i*.13,1.0-i*.62,{s:.98-i*.07,tab:i?0:'M',u:.62+i*.05,g:i%2?0:1});
  t.s('bridge',-1.5,1.35,{s:1.45,tab:0,u:.55}).s('bridge',-1.45,1.8,{s:1.45,tab:0,u:.55});
  t.small(-3.9,-2.3,'miniC',1.55,{u:.7}).small(1.95,-1.95,'miniB',.95,{u:.78}).small(2.3,.75,'miniC',1.25,{u:.84}).small(-3.85,.55,'miniB',.95,{u:.92}).small(-.2,2.35,'miniB',1.35,{u:.96});
  t.s('lantern',1.9,1.9,{s:1.1,u:.8}).s('lantern',-3.3,.15,{s:.95,u:.86});
  t.flora(FLORA,28,[[.75,-.8,1.2,.8],[3.5,2.3,.8,.6],[2.5,-3.0,1.4,.6],[3.3,-.3,.9,1.8],[-1.5,1.5,1.7,.8],[-2.5,-.9,2.5,.5]],1);
  t.hang('sky1',-1.2,6.0,-5.3,{s:1.4,u:.1}).hang('crane',3.0,6.6,-5.2,{s:1.4,u:.9,flip:true}).hang('craneGold',.9,6.2,-5.2,{s:1.2,b:82})},
 c=>{const t=stage(c); // 富士山
  t.plate(-3.0);t.tag(4,.1,.45);sprout(c,1.6,.8);
  t.s('fuji',-.9,-5.3,{y:.05,s:1.9,tilt:0,tab:0,u:.44,w:.6});t.hang('sun',3.2,5.2,-5.62,{s:1.2,tilt:0,u:.5,w:.6});
  t.s('mistA',-3.0,-5.0,{s:1.5,tab:0,y:1.6,u:.6}).s('mistA',2.9,-5.0,{s:1.45,tab:0,y:1.9,flip:true,u:.7}).s('mistB',.4,-4.7,{s:1.4,tab:0,y:1.0,u:.65});
  slide(c,'train',-1.05,-2.98,1.32,-9,[17.6,19.6]);
  t.tree(1.6,-.45,'old',[['oldBack',.05,2.5,-.42],['oldL',-1.36,2.1,-.2],['oldR',1.42,2.25,-.1],['oldTop',.12,3.38,.2],['oldLow',.8,1.88,.36,{b:19.5,w:.45}],['oldFar',-2.25,2.95,-.5,{b:49,w:5,late:1}],['oldLow2',-1.05,1.72,.3,{b:69,w:4,late:1}],['oldFarR',2.3,3.05,-.52,{b:79,w:5,late:1}],['oldCrown',.35,4.35,-.12,{b:88.7,w:1.1,late:1}]],1.3,{b:19.05,w:.55});
  t.s('torii',-2.0,.25,{s:1.45,tab:0,u:.3}).s('lantern',-.95,1.45,{s:1.15,u:.45}).s('lantern',1.45,1.55,{s:1.1,u:.55});
  t.small(-3.85,-1.55,'miniB',1.65,{u:.35}).small(-3.75,1.6,'miniA',1.05,{u:.6}).small(2.6,1.95,'miniA',1.3,{u:.75}).small(-1.75,2.2,'miniC',.85,{b:52}).small(-3.95,-2.75,'miniC',1.0,{b:62});
  for(const[x,z]of[[-1.7,-1.9],[-.9,-2.05],[2.7,-2.25],[-2.5,-1.85]])t.s('bun',x,z,{s:1.35,u:.2});
  t.s('boatS',-1.35,-.35,{s:.95,tab:0,u:.4}).s('boatS',-3.15,-.25,{s:.8,tab:0,flip:true,b:40});
  t.flora(FLORA,30,[[1.6,-.2,1.5,.9],[-2.35,.6,1.4,.5]],1);
  t.hang('sky0',-3.7,5.0,-5.2,{s:1.3,u:.1}).hang('crane',-2.6,6.6,-5.1,{s:1.5,u:.8}).hang('craneGold',1.9,6.9,-5.1,{s:1.45,u:.95}).hang('crane',4.1,6.6,-5.1,{s:1.2,b:80,flip:true})},
 c=>{const t=stage(c); // 函館
  t.plate(3.0);t.tag(2,1.75,.85);sprout(c,3.05,1.0);
  t.s('hakodate',1.55,-4.55,{y:-.02,s:2.05,tilt:0,tab:0,u:.26}).s('mistB',3.6,-4.3,{s:1.0,tab:0,y:2.4,u:.7}).s('mistB',-.6,-4.3,{s:1.15,tab:0,y:.9,u:.6});
  t.s('ropeway',2.0,-3.75,{s:1.1,tab:0,u:.4}).s('ware',1.45,-1.75,{s:1.16,tab:'L',u:.34});
  for(const[n,x,y,s,b]of[['firework',-3.1,4.6,1.55,32],['fwB',-.9,5.9,1.85,38],['firework',1.35,5.1,1.35,35],['fwB',3.35,6.0,1.6,43.5],['firework',-2.05,6.75,1.1,52],['fwB',2.3,7.1,1.15,82]])t.hang(n,x,y,-5.35,{s,b,late:b>50});
  t.tree(3.05,-.1,'somei',[['yamaBack',0,1.42,-.2],['yamaL',-.6,1.28,-.09],['yamaR',.66,1.4,.1],['yamaTop',0,2.0,.2,{b:36,w:4,late:1}]],1.38);t.tree(-.05,-.55,'somei',[['yamaBack',0,1.42,-.2],['yamaL',-.6,1.28,-.09],['yamaR',.66,1.4,.1]],.9,{b:40});
  c.put('fort',{x:.75,y:.012,z:2.05,flat:true,s:1.3,b:26,w:2});t.s('tram',-.75,1.0,{s:1.25,tab:'M',u:.44});slide(c,'ferry',-3.0,2.2,1.15,5,[21,28]);t.s('boatS',-2.6,-.9,{s:1.05,tab:0,u:.3}).s('boatS',-3.35,-2.9,{s:.85,tab:0,flip:true,u:.7}).s('boatS',-3.2,4.75,{s:.9,tab:0,u:.8});
  t.small(4.05,-1.6,'miniD',1.45,{b:33}).small(-.6,-2.55,'miniD',1.1,{b:37}).small(2.55,1.75,'miniA',.9,{b:41}).small(-.55,2.35,'miniA',1.15,{b:43});
  t.s('lantern',.7,-.4,{s:1.05,u:.6});t.flora([...FLORA,'fern0','fern1','fern0','stoneA'],27,[[3.05,.1,1.1,.7],[0,-.4,.7,.5],[.75,2.05,1.35,1.1],[1.5,-1.6,3.0,.6],[-.75,1.1,.9,.45]],1)},
 c=>{const t=stage(c); // 富良野
  t.plate(-1.75);t.tag(3,-3.25,.35);sprout(c,-1.55,.9);
  t.s('fieldC4',0,-4.35,{tab:0,y:-.01,tilt:0,u:.2}).s('fieldB4',0,-3.55,{tab:0,y:-.01,tilt:0,u:.3}).s('fieldA4',0,-2.75,{tab:0,y:0,tilt:0,u:.4});for(const[n,z,u]of[['fieldC3',-4.35,.2],['fieldB3',-3.55,.3],['fieldA3',-2.75,.4]])t.s(n,-FW,z,{tab:0,y:-.01,tilt:0,u});
  t.s('barn',1.5,-4.45,{s:1.3,tab:0,y:1.5,u:.45}).s('poplars',3.4,-4.45,{s:1.15,tab:0,y:1.2,u:.36}).s('poplars',-2.6,-4.45,{s:1.0,tab:0,y:.9,u:.4}).s('mistA',-1.0,-5.0,{s:1.2,tab:0,y:1.7,u:.7}).s('mistB',3.1,-5.0,{s:1.1,tab:0,y:2.1,u:.75});
  t.tree(-1.55,-.35,'somei',[['yaeBack',0,1.42,-.2],['yaeL',-.62,1.28,-.09],['yaeR',.68,1.4,.1],['yaeTop',0,2.02,.2,{b:65,w:4,late:1}]],1.55);t.tree(3.2,.35,'somei',[['yaeBack',0,1.42,-.2],['yaeL',-.62,1.28,-.09],['yaeR',.68,1.4,.1]],1.0,{b:68});
  for(let i=0;i<5;i++)for(const x of[.65+i*.08,2.7+i*.05])t.s('row'+(i*3+(x>2?1:0))%4,x,-1.75+i*.42,{s:1.08,tab:0,u:.36+i*.09,g:0});
  t.small(-3.85,-1.05,'miniE',1.5,{b:62}).small(-3.7,1.75,'miniE',.95,{b:66}).small(1.15,1.6,'miniE',1.2,{b:70}).small(3.75,1.75,'miniB',.85,{b:73});
  for(const[x,z,s,f,b]of[[-2.2,1.55,1.4,0,61],[-.35,1.75,1.25,1,67],[2.3,2.0,1.35,1,71]])t.s('cow',x,z,{s,flip:f,tab:'M',b});for(const[x,z,b]of[[2.95,1.55,63],[-.95,1.25,69],[.35,1.95,58]])t.s('hay',x,z,{s:1.35,b});
  for(let i=0;i<7;i++)t.s('tulip'+i%3,-.2+i*.62,5.0,{s:.95,tab:0,b:64+i,g:0});
  t.flora(['tulip0','tulip1','tulip2','tulip0','daisy0','daisy1','bun','grass0','phlox1','phlox2','forget0'],28,[[-1.55,-.2,1.2,.7],[3.2,.5,.8,.55],[1.9,-.9,2.2,1.1]],1);
  t.hang('sky1',-3.2,5.2,-5.3,{s:1.4,u:.1}).hang('sky0',2.2,5.6,-5.3,{s:1.5,u:.15}).hang('crane',-.6,6.0,-5.2,{s:1.5,u:.8}).hang('craneGold',3.7,5.2,-5.2,{s:1.3,b:78}).hang('crane',.9,5.1,-5.2,{s:1.1,flip:true,b:88})}];

/** 小學生：永遠走在路上；遊玩版直接走向剛點的地方 */
function walker({put,play,upright}){let dist=0,lastX=null;const at=q=>{if(play){const k=play.kid;return lerp(k.a[0],k.b[0],k.u)}return reach(q)},go=dz=>q=>{const X=at(q);return[X,0,X*1.1,roadZ(X)+dz]};
  put('kid',{x:0,y:0,z:0,s:upright?1.62:1.55,b:.6,w:.5,tilt:-.05,walk:go(.12)});put('tabS',{x:0,y:0,z:0,lift:.012,flat:true,b:.6,s:1.2,walk:q=>{const p=go(.25)(q);p[2]=0;return p}})}

const {name,seed,places,lines,words,mood}=base;
export default {name,seed,places,lines,ink:INK,arts,map,sections,walker,look,front,lean:[.42,.16],dye:WHEN.map(([a,b])=>[a,b+.8]),
  words:{...words,begin:'開始旅程',cover:'整張長卷都還是白紙。按「開始旅程」，從東京出發。',first:'點地圖上的一個地方，看看會長出什麼。左右滑可以沿路走。'},
  regions:[0,1,2,3,4].map(i=>({i})),stops:[[3.9,0],[12.6,0],[31,0],[40.4,0],[21.7,0]],
  mood:{...mood,fog:'#14283b',lamp:{color:'#ffe6c4',power:4.6,from:[-13,17,12]},skyPower:1.5,grade:[1.0,1.0,.55]},
  /** 第 5、20、90 題的花吹雪，跟著鏡頭走 */
  wind({put,r}){flurry(put,r,['petal0','petal1','petal2'],{n:170,size:[1.2,2.1]})}
};
