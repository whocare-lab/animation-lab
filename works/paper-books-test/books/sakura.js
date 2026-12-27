// 櫻前線：小學生沿著花期在日本旅行。五區＝五種櫻花＋五個地方，春天、白天。
// 每樣東西都是印好再剪下來的厚紙；這個檔案只管畫稿、位置與配色。
import {V,lerp,clamp,smooth,ramp,rng,blob,curve} from '../paper.js';
import {cloud} from '../print.js';
import {Euler,Quaternion} from '../three.min.js';
import T from './sakura-type.js';

const INK={cream:'#f4e8d0',pink:'#eba8ad',rose:'#b5414c',moss:'#83904a',pine:'#2f5646',indigo:'#2c4468',gold:'#dd9c3c'};
const KRAFT='#e2bd84', PLACE=[['染井吉野','TOKYO','東京'],['枝垂櫻','KYOTO','京都'],['山櫻','HAKODATE','函館'],['八重櫻','FURANO','富良野'],['老櫻','MT.FUJI','富士山']];

// ── 櫻花雲：大色塊、留白多，只點幾朵花 ── 寬, 高, 種子, 底色, 花色, 陰影
const CLOUDS={oldBack:[4.9,2.2,3,'rose','pink','indigo'],oldL:[2.9,1.6,5,'pink','cream','rose'],oldR:[2.8,1.55,8,'pink','cream','rose'],oldTop:[2.5,1.35,11,'#f6d3d0','pink','rose'],oldLow:[1.6,.9,14,'#f6d3d0','rose','rose'],oldFar:[1.9,1.05,21,'rose','pink','indigo'],oldFarR:[1.8,1.0,23,'rose','pink','indigo'],oldCrown:[2.0,1.1,25,'pink','cream','rose'],oldLow2:[1.7,.95,27,'pink','cream','rose'],
  yamaBack:[2.5,1.25,61,'#c98b7c','cream','rose'],yamaL:[1.75,1.0,63,'#f9e6df','pink','pink'],yamaR:[1.7,.98,65,'#f9e6df','pink','pink'],yamaTop:[1.4,.85,67,'cream','pink','pink'],
  yaeBack:[2.6,1.3,71,'rose','#f6d3d0','indigo'],yaeL:[1.85,1.1,73,'#d9737f','#f9dcd8','rose'],yaeR:[1.8,1.05,75,'#d9737f','#f9dcd8','rose'],yaeTop:[1.5,.9,77,'pink','cream','rose'],
  someiBack:[2.6,1.35,31,'pink','cream','rose'],someiL:[1.9,1.1,34,'#f9e6df','pink','pink'],someiR:[1.8,1.02,37,'#f9e6df','pink','pink'],someiTop:[1.5,.88,39,'cream','pink','pink'],
  weepBack:[2.6,1.1,43,'rose','pink','indigo'],weepFront:[2.2,.88,47,'pink','cream','rose'],
  miniA:[1.1,.9,51,'#f9e6df','pink','pink'],miniB:[.95,.8,55,'pink','cream','rose'],miniC:[1.05,.85,57,'rose','pink','indigo'],miniD:[1.0,.82,58,'#c98b7c','cream','rose'],miniE:[1.05,.86,59,'#d9737f','#f9dcd8','rose']};
function drawCloud(p,[w,h,seed,base,pat,shade]){const g=cloud(w,h,seed),big=w>1.2,r=rng(seed*7),P=[];let n=0;
  if(p.ghost)p.key(g.path(0),'indigo').fill(g.path(-.02),base);else p.fill(g.path(0),base,{reg:0});
  p.tone(g.path(0),shade,0,h*.62,0,-h*.1,.62);p.dots(g.path(0),shade,g.box,(x,y)=>Math.pow(clamp(1-y/h*1.35),1.2)*.95,{al:.55});
  p.clip(g.path(-.02),()=>{
    for(const[x,y,k]of g.C)if(y>h*.42&&k>.12){const q=new Path2D;q.arc(x,y,k*.74,.5,2.3);p.line(q,p.ghost?'indigo':'cream',.016,.55)}
    while(P.length<(big?w*h*3.1:3)&&n++<900){const x=r.in(-w/2,w/2),y=r.in(.05,h*.95),s=r.in(big?.13:.10,big?.23:.14);if(!g.has(x,y,s*.8)||P.some(a=>Math.hypot(a[0]-x,a[1]-y)<(a[2]+s)*1.25))continue;P.push([x,y,s])}
    if(seed>60&&seed<69&&!p.ghost)for(let i=0;i<w*h*9;i++){const x=r.in(-w/2,w/2),y=r.in(.05,h);if(P.every(a=>Math.hypot(a[0]-x,a[1]-y)>a[2]+.05))leaf(p,x,y,.15,r()*6,i%2?'rose':'gold')}
    if(seed>70)P.forEach(([x,y,s])=>p.blossom(x,y,s*1.16,r()*6,p.ghost?pat:'rose',p.ghost?'indigo':null,null,{n:7,notch:.12}));
    P.forEach(([x,y,s],i)=>p.blossom(x,y,s,r()*6,pat,p.ghost?'indigo':null,pat==='cream'?'rose':pat==='rose'?'cream':base==='rose'?'cream':'rose'));
    for(let i=0;i<w*h*6;i++){const x=r.in(-w/2,w/2),y=r.in(0,h);if(P.every(a=>Math.hypot(a[0]-x,a[1]-y)>a[2]+.06))p.petal(x,y,.075,r()*6,pat)}})}

// ── 樹幹 ──
function drawTrunk(p,L,_,kink){const Q=L.map(l=>p.taper(...l));for(const t of Q){if(p.ghost)p.line(t,'indigo',.03)}for(const t of Q)p.fill(t,'indigo',{reg:0});
  const[m,w0]=L[0],H=m[m.length-1][1];for(const t of Q)p.tone(t,'rose',.1,H*1.4,-.1,-.2,.34);
  p.clip(Q[0],()=>{for(let i=-3;i<=3;i++){const o=i*w0*.15;p.line(p.open(m.map(([x,y],j)=>[x+o*(1+.9*Math.exp(-y/H*7))*(1-.3*y/H)+Math.sin(j*2+i)*.02,y])),'cream',.012,.34)}
    for(const[x,y,s]of kink)for(const k of[1,.5])p.line(p.circle(x,y,s*k*.6,s*k),'cream',.014,.5)})}
const TRUNKS={
  old:{box:[-2,0,2,3.9],limbs:[[[[-.05,0],[-.22,.55],[.12,1.15],[.02,1.75],[.2,2.3]],.62,.34,.85],[[[.02,1.45],[-.45,1.95],[-1.05,2.2],[-1.55,2.75]],.32,.07],[[[-.62,2.05],[-.72,2.55],[-1.0,3.05]],.16,.05],[[[.1,1.7],[.62,2.1],[1.2,2.3],[1.7,2.95]],.30,.06],[[[.85,2.18],[.95,2.7],[1.3,3.2]],.15,.05],[[[.18,2.1],[-.02,2.75],[-.28,3.3],[-.2,3.75]],.24,.06],[[[.2,2.2],[.5,2.8],[.42,3.4],[.75,3.8]],.2,.05]],kink:[[-.06,.95,.17],[.12,1.78,.11]]},
  somei:{box:[-1,0,1,2.3],limbs:[[[[.02,0],[.14,.4],[-.06,.85],[.04,1.25]],.32,.18,.36],[[[-.02,1.0],[-.35,1.35],[-.62,1.5],[-.85,1.9]],.16,.04],[[[.02,1.1],[.3,1.5],[.62,1.65],[.82,2.05]],.15,.04],[[[.03,1.2],[-.08,1.65],[.1,2.2]],.13,.04]],kink:[[.05,.62,.09]]},
  weep:{box:[-1.1,0,1.1,2.3],limbs:[[[[0,0],[-.18,.45],[.1,.95],[-.02,1.45]],.32,.19,.38],[[[.02,1.15],[-.3,1.75],[-.75,1.95],[-1.05,1.7]],.16,.04],[[[.02,1.25],[.32,1.8],[.75,1.98],[1.05,1.72]],.15,.04],[[[0,1.4],[.03,1.8],[-.1,2.2]],.14,.05]],kink:[[-.04,.7,.09]]},
  mini:{box:[-.35,0,.35,.95],limbs:[[[[0,0],[.05,.3],[-.02,.6],[.02,.9]],.12,.06,.14],[[[0,.45],[-.18,.65],[-.26,.85]],.055,.025],[[[.01,.5],[.17,.7],[.24,.9]],.05,.025]],kink:[]}};

const leaf=(p,x,y,l,a,k='moss')=>{const C=Math.cos(a),S=Math.sin(a),q=new Path2D;q.moveTo(x,y);q.quadraticCurveTo(x+C*l*.5-S*l*.24,y+S*l*.5+C*l*.24,x+C*l,y+S*l);q.quadraticCurveTo(x+C*l*.5+S*l*.24,y+S*l*.5-C*l*.24,x,y);p.fill(q,k,{reg:0});p.line(p.poly([[x,y],[x+C*l*.8,y+S*l*.8]],false),'cream',.008,.5)};
const daisy=(p,x,y,s)=>{for(let i=0;i<10;i++){const a=i/10*6.283,q=new Path2D;q.ellipse(x+Math.cos(a)*s*.64,y+Math.sin(a)*s*.64,s*.4,s*.17,a,0,6.284);p.fill(q,'cream',{reg:0}).line(q,'indigo',.006,.3)}p.fill(p.circle(x,y,s*.34),'gold',{reg:0})};
const grassPath=(p,w,h,seed)=>{const r=rng(seed),P=[[-w/2,0]],n=Math.round(w/.09);for(let i=0;i<n;i++){const x=-w/2+(i+.5)/n*w,k=h*r.in(.5,1),b=r.in(-.05,.05);P.push([x-.034,h*.2],[x+b,k],[x+.034,h*.2])}P.push([w/2,0]);return p.poly(P)};
const bg=(p,x0,y0,x1,y1)=>p.poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]]);

// ── 景點 ──
const VIEW={
  /** 富士山 */
  fuji:[[-3.7,0,3.7,3.35],p=>{const L=[[-3.7,0],[-2.6,.62],[-1.7,1.45],[-1.0,2.42],[-.55,3.12],[-.3,3.28],[-.1,3.2],[.14,3.3],[.4,3.2],[.6,3.06],[1.1,2.3],[1.85,1.4],[2.75,.6],[3.7,0]],o=p.poly(L);p.fill(o,'indigo',{reg:0});if(p.ghost)p.line(o,'indigo',.03);p.tone(o,'cream',0,3.4,0,-.4,.42);p.dots(o,'cream',[-3.7,0,3.7,2],(x,y)=>.8*clamp(.75-y/1.5),{al:.35,s:.045});
    p.clip(o,()=>{for(let k=0;k<7;k++)p.line(p.open([[-3.8+k*.3,.1+k*.32],[-1.6+k*.1,.55+k*.3],[0,.42+k*.33],[1.6-k*.1,.6+k*.3],[3.8-k*.3,.12+k*.32]],20),'cream',.012,.28);
      const s=p.poly([[-1.6,3.6],[-1.32,1.98],[-1.05,2.22],[-.86,1.86],[-.62,2.2],[-.42,1.62],[-.18,2.12],[.04,1.74],[.26,2.18],[.5,1.55],[.7,2.1],[.92,1.84],[1.12,2.12],[1.36,1.86],[1.6,3.6]]);p.fill(s,'#fbf4e4',{reg:0});if(p.ghost)p.line(s,'indigo');p.tone(s,'indigo',-.6,2.9,1.2,1.9,.30);for(const x of[-.75,-.3,.15,.6])p.line(p.open([[x*.4,3.15],[x*.9,2.6],[x*1.2,2.15]],8),'indigo',.014,.28)})}],
  sun:[[-1.25,-1.25,1.25,1.25],p=>{const o=p.circle(0,0,1.22);p.fill(o,'rose',{reg:0});if(p.ghost)p.line(o,'indigo',.03);p.tone(o,'gold',-.6,-1,.6,1.2,.95);p.dots(o,'cream',[-1.25,-1.25,1.25,1.25],(x,y)=>.6*clamp(.1-y*.7),{al:.5,s:.05});p.line(p.circle(0,0,1.1),'cream',.016,.7)}],
  /** 後緣的遠山 */
  ridge:[[-6.7,0,6.7,1.35],p=>{const f=(o,s,h,b)=>{const q=[[-6.7,0]];for(let i=0;i<=60;i++){const x=-6.7+i/60*13.4;q.push([x,b+h*(.5+.5*Math.sin(x*s+o))*(.7+.3*Math.sin(x*1.9+o*2))])}q.push([6.7,0]);return q};
    const A=f(1,.75,.75,.55),a=p.poly(A);p.fill(a,'pine',{reg:0});if(p.ghost)p.line(a,'indigo');p.tone(a,'indigo',0,.2,0,1.4,.55);p.clip(a,()=>{for(let k=1;k<6;k++)p.line(p.poly(A.slice(1,-1).map(([x,y])=>[x,y-k*.13]),false),'cream',.011,.32)});p.dots(a,'cream',[-6.7,0,6.7,1.4],(x,y)=>.6*clamp(.9-y),{al:.28})}],
  ridgeLow:[[-6.7,0,6.7,.98],p=>{const q=[[-6.7,0]];for(let i=0;i<=60;i++){const x=-6.7+i/60*13.4;q.push([x,.34+.2*Math.sin(x*.9+2)+.07*Math.sin(x*2.3)])}q.push([6.7,0]);const o=p.poly(q);const r=rng(6);for(let i=0;i<30;i++){const x=r.in(-6.5,6.5),y=.3+.2*Math.sin(x*.9+2)+.07*Math.sin(x*2.3),h=r.in(.2,.36);p.fill(p.poly([[x-h*.3,y],[x,y+h],[x+h*.3,y]]),'pine',{reg:0})}p.fill(o,'moss',{reg:0});if(p.ghost)p.line(o,'indigo');p.tone(o,'pine',0,.6,0,-.1,.75);p.clip(o,()=>{for(let i=0;i<150;i++){const x=r.in(-6.6,6.6),y=r.in(0,.6);p.line(p.poly([[x,y],[x+.03,y+.09]],false),'cream',.009,.3)}})}],
  /** 東京鐵塔 */
  tower:[[-.85,0,.85,3.95],p=>{const hw=y=>.055+.70*Math.pow(clamp(1-y/3.25),2.1),seg=(a,b)=>{const q=[];for(let i=0;i<=8;i++){const y=lerp(a,b,i/8);q.push([-hw(y),y])}for(let i=8;i>=0;i--){const y=lerp(a,b,i/8);q.push([hw(y),y])}return p.poly(q)};
      const C=[[0,.62,'rose'],[.62,1.18,'rose'],[1.18,1.62,'cream'],[1.78,2.1,'rose'],[2.1,2.42,'cream'],[2.42,2.62,'rose'],[2.74,3.0,'cream'],[3.0,3.25,'rose']];for(const[a,b,k]of C){const s=seg(a,b);p.fill(s,k,{reg:0});p.line(s,k==='rose'?'cream':'rose',.018,.9);const n=b-a>.5?2:1;for(let i=0;i<n;i++){const y=lerp(a,b,i/n),z=lerp(a,b,(i+1)/n);p.line(p.poly([[-hw(y),y],[hw(z),z]],false),k==='rose'?'cream':'rose',.017,.85).line(p.poly([[hw(y),y],[-hw(z),z]],false),k==='rose'?'cream':'rose',.017,.85).line(p.poly([[-hw(z),z],[hw(z),z]],false),k==='rose'?'cream':'rose',.017,.85)}}
      const arch=new Path2D;arch.ellipse(0,0,.42,.46,0,0,Math.PI);arch.closePath();p.fill(arch,'indigo',{reg:0});p.line(arch,'cream',.025);
      for(const[y,w,h]of[[1.6,.3,.2],[2.6,.15,.14]]){p.fill(bg(p,-w,y,w,y+h),'cream',{reg:0});p.fill(bg(p,-w+.03,y+h*.35,w-.03,y+h*.72),'indigo',{reg:0});p.line(bg(p,-w,y,w,y+h),'rose',.016)}
      p.fill(bg(p,-.045,3.25,.045,3.55),'cream',{reg:0}).fill(bg(p,-.03,3.55,.03,3.9),'rose',{reg:0})}],
  city:[[-1.5,0,1.5,1.3],p=>{const B=[[-1.45,.5,.78,'indigo'],[-.98,.42,1.18,'cream'],[-.6,.5,.62,'gold'],[-.12,.4,.95,'indigo'],[.26,.52,.7,'cream'],[.74,.36,1.22,'rose'],[1.06,.4,.6,'indigo']];for(const[x,w,h,k]of B){const o=bg(p,x,0,x+w,h);p.fill(o,k,{reg:0});p.tone(o,k==='indigo'?'pine':'indigo',0,h*.6,0,-.1,.4);const f=k==='indigo'?'gold':k==='cream'?'indigo':'cream';for(let i=0;i<Math.floor(w/.11);i++)for(let j=0;j<Math.floor((h-.12)/.12);j++)if((i*7+j*3+w*50|0)%5)p.fill(bg(p,x+.045+i*.108,.08+j*.12,x+.10+i*.108,.15+j*.12),f,{reg:0});if(p.ghost)p.line(o,'indigo')}}],
  /** 五重塔 */
  pagoda:[[-.95,0,.95,3.2],p=>{p.fill(bg(p,-.72,0,.72,.12),'cream',{reg:0});let y=.12;for(let i=0;i<5;i++){const w=.52-i*.065,h=.30-i*.018,rw=.92-i*.11;p.fill(bg(p,-w,y,w,y+h),'cream',{reg:0});for(let j=0;j<=4;j++){const x=lerp(-w,w,j/4);p.fill(bg(p,x-.022,y,x+.022,y+h),'rose',{reg:0})}p.fill(bg(p,-w*.2,y,w*.2,y+h*.75),'indigo',{reg:0});p.fill(bg(p,-w-.05,y+h-.05,w+.05,y+h),'rose',{reg:0});if(p.ghost)p.line(bg(p,-w,y,w,y+h),'indigo');
      const r=new Path2D,b=y+h-.02;r.moveTo(-rw,b+.05);r.quadraticCurveTo(-rw*.72,b+.02,0,b);r.quadraticCurveTo(rw*.72,b+.02,rw,b+.05);r.quadraticCurveTo(rw*.62,b+.14,w*.72,b+.25);r.lineTo(-w*.72,b+.25);r.quadraticCurveTo(-rw*.62,b+.14,-rw,b+.05);p.fill(r,'indigo',{reg:0});p.tone(r,'pine',0,b+.3,0,b-.05,.7);p.clip(r,()=>{for(let j=-9;j<10;j++)p.line(p.poly([[j*rw*.11,b-.02],[j*w*.08,b+.25]],false),'cream',.009,.4)});p.line(r,'cream',.012,.5);y=b+.24}
      p.fill(bg(p,-.022,y,.022,y+.52),'gold',{reg:0});for(let i=0;i<4;i++)p.fill(p.circle(0,y+.12+i*.09,.075-i*.012,.022),'gold',{reg:0});p.fill(p.circle(0,y+.52,.035),'gold',{reg:0})}],
  torii:[[-.95,0,.95,1.5],p=>{for(const s of[-1,1]){const o=p.poly([[s*.68,0],[s*.52,0],[s*.47,1.2],[s*.6,1.2]]);p.fill(o,'rose',{reg:0});p.tone(o,'indigo',0,.5,0,-.1,.4);if(p.ghost)p.line(o,'indigo');p.fill(p.poly([[s*.70,0],[s*.50,0],[s*.51,.1],[s*.69,.1]]),'indigo',{reg:0})}p.fill(bg(p,-.74,.86,.74,.98),'rose',{reg:0});p.fill(bg(p,-.07,.98,.07,1.2),'gold',{reg:0});const k=p.open([[-.92,1.36],[-.5,1.26],[0,1.23],[.5,1.26],[.92,1.36]],16);p.line(k,'rose',.13);const t=p.open([[-.94,1.45],[-.5,1.345],[0,1.31],[.5,1.345],[.94,1.45]],16);p.line(t,'indigo',.06)}],
  /** 函館：山、纜車、港邊紅磚倉庫 */
  hakodate:[[-1.9,0,1.9,2.05],p=>{const m=p.soft([[-1.95,-.2],[-1.7,.5],[-1.0,1.25],[-.35,1.75],[.1,1.62],[.7,1.3],[1.4,.62],[1.95,-.2]]);p.fill(m,'indigo',{reg:0});p.line(m,'indigo');p.fill(bg(p,-.55,1.62,-.18,1.86),'cream',{reg:0});p.line(bg(p,-.55,1.62,-.18,1.86),'indigo');p.line(p.open([[-.2,1.75],[.6,1.05],[1.5,.55]],12),'indigo',.02);p.shape(bg(p,.45,.98,.72,1.16),'gold','indigo',.02);
      const r=rng(4);for(let i=0;i<46;i++){const x=r.in(-1.5,1.5),y=r.in(.5,.95)*(1-Math.abs(x)*.25);p.fill(p.circle(x,y,.018),'gold',{reg:0});if(p.ghost)p.line(p.circle(x,y,.02),'indigo',.012)}for(let i=0;i<5;i++){const x=-1.62+i*.66,o=p.poly([[x,0],[x+.56,0],[x+.56,.34],[x+.28,.52],[x,.34]]);p.fill(o,'rose',{reg:0});p.line(o,'indigo');p.shape(bg(p,x+.2,0,x+.36,.2),'gold','indigo',.02);p.line(p.circle(x+.28,.36,.05),'indigo',.016)}}],
  /** 煙火 */
  firework:[[-.8,-.8,.8,.8],p=>{if(!p.ghost){const o=p.circle(0,0,.79);p.fill(o,'#1b2a4d',{reg:0});p.tone(o,'rose',0,.3,0,-.9,.45);const c=['gold','rose','#ffd9a8'].map(k=>p.col(k)),q=new Path2D;for(let k=0;k<3;k++){const n=[12,18,24][k],R0=[.10,.32,.54][k],R1=[.27,.48,.68][k];for(let i=0;i<n;i++){const a=i/n*6.283+k*.13,C=Math.cos(a),S=Math.sin(a);p.line(p.poly([[C*R0,S*R0],[C*R1,S*R1]],false),c[k],.034);p.fill(p.circle(C*(R1+.035),S*(R1+.035),.03),c[(k+1)%3],{reg:0})}}p.fill(p.circle(0,0,.06),'#ffe9c4',{reg:0});return}
    for(let k=0;k<3;k++){const n=[10,16,20][k],R=[.28,.52,.76][k];for(let i=0;i<n;i++){const a=i/n*6.283+k*.2,q=new Path2D;q.moveTo(Math.cos(a)*R*.62,Math.sin(a)*R*.62);q.lineTo(Math.cos(a)*R,Math.sin(a)*R);p.line(q,['gold','rose','cream'][k],.05);p.fill(p.circle(Math.cos(a)*R,Math.sin(a)*R,.032),['gold','rose','cream'][k],{reg:0});if(p.ghost)p.line(p.circle(Math.cos(a)*R,Math.sin(a)*R,.035),'indigo',.014)}}}],
  /** 富良野：一道道花田、農舍、白楊 */
  furano:[[-2,0,2,1.75],p=>{const h=p.soft([[-2.05,-.3],[-1.9,.75],[-1.0,1.2],[0,.98],[1.0,1.32],[1.9,.8],[2.05,-.3]]);p.fill(h,'moss',{reg:0});p.line(h,'indigo');p.clip(h,()=>{for(let i=-7;i<=7;i++){const q=p.poly([[i*.42-.15,-.1],[i*.42+.15,-.1],[i*.13+.045,1.25],[i*.13-.045,1.25]]);p.fill(q,['pink','indigo','rose','gold','cream'][(i+10)%5],{reg:0});p.line(q,'indigo',.018)}});for(const x of[-1.5,-1.28,1.42]){const t=p.circle(x,1.28,.09,.36);p.fill(t,'pine',{reg:0});p.line(t,'indigo')}const b=p.poly([[.62,1.02],[1.12,1.02],[1.12,1.3],[.87,1.52],[.62,1.3]]);p.shape(b,'rose','indigo',.024)}]};

function arts(S){
  const A=(n,b,f,o)=>S.art(n,b,f,o),gh={paper:'#faf6ec',line:'#4a6190'},G=(n,b,f)=>S.art('g-'+n,b,f,{ghost:gh,fine:.55});
  for(const[k,c]of Object.entries(CLOUDS)){const b=[-c[0]/2-.03,-.03,c[0]/2+.03,c[1]+.03];A(k,b,p=>drawCloud(p,c));if(!/oldFar|oldCrown|oldLow2/.test(k))G(k,b,p=>drawCloud(p,c))}
  for(const[k,t]of Object.entries(TRUNKS)){A('t-'+k,t.box,p=>drawTrunk(p,t.limbs,0,t.kink),{th:.06});G('t-'+k,t.box,p=>drawTrunk(p,t.limbs,0,t.kink))}
  for(const[k,[b,f]]of Object.entries(VIEW)){A(k,b,f,{th:.06});G(k,b,f)}
  [['pink','rose'],['cream','rose'],['rose','gold']].forEach(([a,h],i)=>A('bloom'+i,[-.19,-.19,.19,.19],p=>{p.blossom(0,0,.185,.31,a,null,h,{notch:.24});p.fill(p.circle(0,0,.035),'gold',{reg:0})},{m:.024,th:.028}));
  G('strip1',[-.13,-1.5,.13,.04],p=>{const q=new Path2D;for(let k=0,y=-.12;y>-1.43;k++){const R=lerp(.11,.06,-y/1.5);q.moveTo(R,y);q.arc(0,y,R,0,6.284);y-=R*1.3}p.key(q,'indigo');const z=new Path2D;for(let y=-.12;y>-1.43;){const R=lerp(.11,.06,-y/1.5);z.moveTo(R-.022,y);z.arc(0,y,R-.022,0,6.284);y-=R*1.3}p.fill(z,'cream',{reg:0})});
  for(let i=0;i<5;i++){const len=[1.75,1.5,1.25,1.0,1.6][i],base=['pink','rose','pink','#f6d3d0','rose'][i];A('strip'+i,[-.13,-len,.13,.04],p=>{const q=new Path2D;q.rect(-.03,-len*.5,.06,len*.5+.03);for(let k=0,y=-.12;y>-len+.07;k++){const R=lerp(.11,.06,-y/len);q.moveTo(R+(k%2?.02:-.02),y);q.arc(k%2?.02:-.02,y,R,0,6.284);y-=R*1.3}p.fill(q,base,{reg:0});p.tone(q,base==='rose'?'indigo':'rose',0,-len*.3,0,-len*1.05,.6);for(let y=-.2,k=0;y>-len+.1;k++){const s=lerp(.08,.045,-y/len);p.blossom(k%2?.02:-.02,y,s,k*1.3,base==='#f6d3d0'?'pink':'cream',null,'rose');y-=s*3.6}},{m:.022,th:.03})}
  A('plate',[-2.3,-1.35,2.3,1.35],p=>{const o=p.soft(blob(2.15,1.22,53,.045).pts(80));p.fill(o,'moss',{reg:0});p.tone(o,'pine',-.6,.5,1.5,-1.3,.6);p.dots(o,'cream',[-2.3,-1.35,2.3,1.35],(x,y)=>.5*clamp(.3-x*.25+y*.3),{al:.4});const q=p.open([[.15,-1.4],[.3,-.9],[-.05,-.45],[0,-.1]],20);p.line(q,'cream',.36);p.c.setLineDash([.1,.09]);p.line(q,'gold',.022);p.c.setLineDash([]);const r=rng(3);for(let i=0;i<60;i++){const a=r()*6.28,d=Math.sqrt(r())*.88,x=Math.cos(a)*d*2.1,y=Math.sin(a)*d*1.18;p.line(p.poly([[x-.03,y+.06],[x,y],[x+.03,y+.07]],false),i%2?'pine':'cream',.013,.6)}},{m:.05,th:.1,flat:true});
  const both=(n,b,f,o)=>{A(n,b,f,o);G(n,b,f)};
  both('meadow',[-6.7,0,6.7,.5],p=>{const q=[[-6.7,0]],r=rng(2);for(let i=0;i<=136;i++)q.push([-6.7+i/136*13.4,.24+.17*Math.abs(Math.sin(i/8*Math.PI+.7))+.04*Math.sin(i*.31)]);q.push([6.7,0]);const o=p.poly(q);p.fill(o,'pine',{reg:0});if(p.ghost)p.line(o,'indigo');p.tone(o,'indigo',0,.3,0,-.1,.5)},{m:.026});
  both('meadowF',[-6.7,0,6.7,.42],p=>{const q=[[-6.7,0]];const n=34;for(let i=0;i<=n*4;i++){const x=-6.7+i/(n*4)*13.4;q.push([x,.16+.13*Math.abs(Math.sin(i/4*Math.PI))+.05*Math.sin(x)])}q.push([6.7,0]);const o=p.poly(q);p.fill(o,'moss',{reg:0});if(p.ghost)p.line(o,'indigo');p.tone(o,'pine',0,.3,0,-.05,.65);const r=rng(5);for(let i=0;i<52;i++)p.blossom(-6.5+i*.255,r.in(.09,.24),r.in(.045,.075),r()*6,r.pick(['pink','cream','pink','rose']),null,'rose')},{m:.026});
  // 函館：路面電車、五稜郭（平放的星形護城河）、蕨、煙火兩色
  A('fwB',VIEW.firework[0],p=>{const k=p.ink;p.ink={...k,gold:k.pink,rose:'#e8c65a'};VIEW.firework[1](p);p.ink=k});
  const star=(R1,R2)=>Array.from({length:10},(_,i)=>{const a=Math.PI/2+i*Math.PI/5,q=i%2?R2:R1;return[Math.cos(a)*q,Math.sin(a)*q]});
  A('fort',[-.95,-.95,.95,.95],p=>{const o=p.poly(star(.92,.56));p.fill(o,'indigo',{reg:0});p.tone(o,'pine',-.5,.6,.6,-.9,.4);const m=p.poly(star(.74,.42));p.fill(m,'moss',{reg:0});p.line(m,'cream',.03);p.dots(m,'pine',[-.8,-.8,.8,.8],(x,y)=>.6*clamp(.4+x*.6-y*.5));for(const[x,y]of star(.54,.28))p.blossom(x,y,.085,x*9,'pink',null,'rose');p.fill(bg(p,-.13,-.1,.13,.1),'cream',{reg:0});p.fill(p.poly([[-.17,.08],[0,.2],[.17,.08]]),'rose',{reg:0})},{th:.06,flat:true});
  A('tram',[-.62,0,.62,.78],p=>{const b=p.soft([[-.6,.12],[-.6,.62],[-.5,.68],[.5,.68],[.6,.62],[.6,.12]]);p.fill(b,'cream',{reg:0});p.fill(bg(p,-.57,.12,.57,.33),'pine',{reg:0});p.fill(bg(p,-.57,.33,.57,.36),'gold',{reg:0});for(let i=0;i<5;i++){const w=bg(p,-.5+i*.205,.4,-.34+i*.205,.59);p.fill(w,'indigo',{reg:0});p.tone(w,'gold',0,.62,0,.38,.8)}for(const x of[-.34,.34]){p.fill(p.circle(x,.09,.085),'indigo',{reg:0});p.fill(p.circle(x,.09,.03),'cream',{reg:0})}p.line(p.poly([[-.1,.68],[.06,.77],[.2,.68]],false),'indigo',.022)},{th:.05});
  for(let v=0;v<2;v++)A('fern'+v,[-.5,0,.5,.55],p=>{for(const d of[-1,-.45,.4,1])for(let i=1;i<9;i++){const u=i/9,x=d*u*.42,y=Math.sin(u*2.1)*.46*(1-Math.abs(d)*.12);for(const e of[1,-1])leaf(p,x,y,.15*(1.15-u),Math.PI/2+e*1.1-d*.7*u,v?'pine':'moss')}},{m:.024,th:.03});
  // 富良野：花田的行列、鬱金香、乳牛、牧草捲
  [['indigo','#8f86b5','cream'],['rose','pink','cream'],['gold','cream','rose'],['pine','#b9a9cf','pink']].forEach(([k,c,d],v)=>A('row'+v,[-1.0,0,1.0,.34],p=>{const q=[[-1,0]];for(let i=0;i<=48;i++)q.push([-1+i/24,.2+.1*Math.abs(Math.sin(i*.78))]);q.push([1,0]);const o=p.poly(q);p.fill(o,k,{reg:0});p.tone(o,'pine',0,.12,0,-.03,.9);const r=rng(v+40);for(let i=0;i<80;i++){const x=-.96+1.92*((i*.618)%1),y=r.in(.09,.25);p.fill(p.circle(x,y,.022,.034),i%6?c:d,{reg:0})}},{m:.026,th:.035}));
  [['rose','pink'],['gold','cream'],['pink','cream']].forEach(([k,c],v)=>A('tulip'+v,[-.36,0,.36,.56],p=>{for(const[x,y]of[[-.24,.36],[0,.44],[.23,.34],[-.11,.25],[.13,.24]]){p.line(p.open([[x*.8,0],[x,y]],6),'pine',.026);leaf(p,x*.8,.02,.24,Math.PI/2+(x>0?-.5:.5),'moss')}for(const[x,y]of[[-.24,.36],[0,.44],[.23,.34],[-.11,.25],[.13,.24]]){const o=new Path2D;o.moveTo(x-.075,y+.1);o.quadraticCurveTo(x-.1,y-.03,x,y-.035);o.quadraticCurveTo(x+.1,y-.03,x+.075,y+.1);o.lineTo(x+.035,y+.05);o.lineTo(x,y+.115);o.lineTo(x-.035,y+.05);o.closePath();p.fill(o,k,{reg:0});p.tone(o,c,x,y-.03,x,y+.12,.6)}},{m:.024,th:.03}));
  A('cow',[-.42,0,.46,.5],p=>{for(const x of[-.28,-.16,.12,.24])p.fill(bg(p,x-.03,0,x+.03,.18),'cream',{reg:0});const b=p.soft([[-.36,.14],[-.38,.36],[-.2,.42],[.2,.41],[.33,.36],[.32,.15],[0,.1]]);p.fill(b,'cream',{reg:0});p.line(b,'indigo',.01,.4);for(const[x,y,a,c]of[[-.2,.32,.12,.075],[.1,.24,.1,.08],[-.02,.38,.06,.035]])p.clip(b,()=>p.fill(p.circle(x,y,a,c),'indigo',{reg:0}));const h=p.circle(.36,.36,.1,.085);p.fill(h,'cream',{reg:0});p.line(h,'indigo',.01,.4);p.fill(p.circle(.40,.325,.055,.04),'pink',{reg:0}).fill(p.circle(.34,.385,.014),'indigo',{reg:0});leaf(p,.29,.43,.1,2.6,'indigo')},{m:.026,th:.04});
  A('hay',[-.24,0,.24,.44],p=>{const o=p.circle(0,.22,.215);p.fill(o,'gold',{reg:0});p.tone(o,'rose',-.1,.4,.1,0,.4);for(const q of[.17,.12,.07,.025])p.line(p.circle(0,.22,q),'cream',.014,.7)},{th:.08});
  A('plank',[-.55,-.2,.55,.2],p=>{for(let i=0;i<7;i++){const o=bg(p,-.53+i*.152,-.18,-.40+i*.152,.18);p.fill(o,'gold',{reg:0});p.tone(o,'rose',0,.2,0,-.2,.45)}p.line(p.poly([[-.54,.13],[.54,.13]],false),'indigo',.02,.6).line(p.poly([[-.54,-.13],[.54,-.13]],false),'indigo',.02,.6)},{m:.02,th:.07,flat:true});
  // 種子與幼苗
  A('seed',[-.13,0,.13,.32],p=>{const o=new Path2D;o.moveTo(0,.32);o.quadraticCurveTo(.16,.14,.07,.03);o.quadraticCurveTo(0,-.02,-.07,.03);o.quadraticCurveTo(-.16,.14,0,.32);p.fill(o,'gold',{reg:0});p.tone(o,'cream',.05,0,-.05,.3,.35)},{m:.026,th:.05});
  A('sprout',[-.34,0,.34,.62],p=>{p.line(p.open([[0,0],[.02,.2],[0,.42]],8),'moss',.045);leaf(p,0,.38,.34,.5,'moss');leaf(p,0,.38,.34,2.64,'moss');leaf(p,0,.4,.22,1.57,'pine')},{m:.026,th:.035});
  both('pineTree',[-.42,0,.42,1.3],p=>{p.fill(p.poly([[-.05,0],[.05,0],[.05,.25],[-.05,.25]]),'indigo',{reg:0});for(const[y,w,h]of[[.14,.4,.5],[.42,.32,.45],[.7,.24,.55]]){const q=new Path2D;q.moveTo(0,y+h);q.quadraticCurveTo(w*.35,y+h*.35,w,y);for(let i=0;i<5;i++){const a=w-2*w*i/5,b=w-2*w*(i+1)/5;q.quadraticCurveTo((a+b)/2,y-.09,b,y)}q.quadraticCurveTo(-w*.35,y+h*.35,0,y+h);p.fill(q,'pine',{reg:0});if(p.ghost)p.line(q,'indigo');p.tone(q,'moss',w,y,-w*.6,y+h,.8);p.line(q,'cream',.012,.45)}});
  A('bun',[-.5,0,.5,.42],p=>{const g=cloud(.95,.4,33);p.fill(g.path(0),'moss',{reg:0});p.tone(g.path(0),'pine',0,.35,0,-.05,.8)},{m:.026});
  // 花草
  [['moss','pine'],['pine','indigo']].forEach(([k,l],i)=>A('grass'+i,[-.5,0,.5,.3],p=>{const g=grassPath(p,1,.3,i+3);p.shape(g,k,l,.016);p.dots(g,l,[-.5,0,.5,.3],(x,y)=>.8*clamp(1-y/.17))},{m:.024,th:.03}));
  for(let i=0;i<2;i++)A('daisy'+i,[-.36,0,.36,.66],p=>{const r=rng(i+9),F=[[-.22,.35,.15],[.05,.53,.16],[.23,.27,.13],[-.03,.2,.1]].slice(0,4-i);for(const[x,y]of F)p.line(p.open([[x*.35,0],[x*.7,y*.5],[x,y]]),'pine',.028);leaf(p,-.02,.04,.26,2.5);leaf(p,.03,.03,.27,.6);leaf(p,0,.02,.2,1.7);for(const[x,y,s]of F)daisy(p,i?-x:x,y,s)},{m:.026,th:.03});
  [['rose','indigo','pink'],['pink','rose','cream'],['cream','rose','pink']].forEach(([k,l,f],i)=>A('phlox'+i,[-.62,0,.62,.36],p=>{const g=cloud(1.2,.34,i+70);p.key(g.path(.018),l).fill(g.path(0),k);p.dots(g.path(0),l,g.box,(x,y)=>.75*clamp(1-y/.24),{s:.042});const r=rng(i+80);for(let j=0;j<22;j++){const x=-.55+1.1*((j*.618)%1),y=r.in(.06,.31);if(g.has(x,y,.02))p.blossom(x,y,.06,r()*6,f,l,'gold')}},{m:.028,th:.035}));
  for(let i=0;i<2;i++)A('forget'+i,[-.38,0,.38,.5],p=>{const r=rng(i+30);for(let j=0;j<5;j++)leaf(p,(j-2)*.05,0,.3,2.6-j*.52,j%2?'moss':'pine');[[-.22,.22],[.2,.2],[-.02,.3],[-.13,.4],[.14,.38],[.02,.15]].forEach(([x,y],j)=>{p.blossom(x,y,.125,r()*6,'cream','indigo','indigo',{notch:.05});p.dots(p.circle(x,y,.112),'indigo',[x-.13,y-.13,x+.13,y+.13],()=>(j+i)%3?.42:.12,{s:.032});p.key(p.circle(x,y,.03),'gold')})},{m:.026,th:.03});
  A('stoneA',[-.34,0,.34,.36],p=>{const o=p.soft([[-.32,0],[-.33,.16],[-.16,.33],[.08,.35],[.3,.2],[.33,0]]);p.shape(o,'cream','indigo',.022);p.dots(o,'indigo',[-.34,0,.34,.36],(x,y)=>.75*clamp(.45+x*1.2-y*1.1));const m=p.soft([[-.27,.2],[-.16,.35],[.1,.37],[.2,.27],[.08,.24],[-.05,.27],[-.14,.2]]);p.shape(m,'moss','pine',.014)},{m:.026});
  A('stoneB',[-.21,0,.21,.2],p=>{const o=p.soft([[-.2,0],[-.2,.12],[-.02,.2],[.17,.13],[.2,0]]);p.shape(o,'cream','indigo',.02);p.dots(o,'indigo',[-.21,0,.21,.2],(x,y)=>.7*clamp(.45+x*1.6-y*1.4))},{m:.024});
  both('bridge',[-.95,0,.95,.74],p=>{const arc=(y0,h)=>x=>y0+h*(1-(x/.95)**2),up=arc(.12,.32),lo=arc(-.06,.3),N=24,xs=Array.from({length:N+1},(_,i)=>-.92+1.84*i/N);const deck=p.poly([...xs.map(x=>[x,Math.max(0,up(x))]),...xs.slice().reverse().map(x=>[x,Math.max(0,lo(x))])]);
      const rail=arc(.36,.34);for(let i=0;i<=8;i++){const x=-.84+1.68*i/8;p.shape(p.poly([[x-.025,up(x)-.03],[x+.025,up(x)-.03],[x+.025,rail(x)+.02],[x-.025,rail(x)+.02]]),'cream','indigo',.014)}
      const rl=d=>p.poly([...xs.map(x=>[x,rail(x)+.03+d]),...xs.slice().reverse().map(x=>[x,rail(x)-.03-d])]);p.shape(rl(0),'gold','indigo',.018);p.shape(deck,'gold','indigo',.022);p.dots(deck,'rose',[-.95,0,.95,.5],(x,y)=>.35*clamp(.6+x*.3-y));for(let i=1;i<12;i++){const x=-.92+1.84*i/12;p.line(p.poly([[x,Math.max(0,lo(x))],[x,up(x)]],false),'indigo',.012)}},{m:.028,th:.06});
  // 石燈籠、長椅
  both('lantern',[-.36,0,.36,1.2],p=>{const b=(a,c,y0,y1,k='cream')=>{const o=p.poly([[-a,y0],[a,y0],[c,y1],[-c,y1]]);p.shape(o,k,'indigo',.022);if(k==='cream')p.dots(o,'indigo',[-.36,y0,.36,y1],x=>.6*clamp(.35+x*1.8))};b(.27,.23,0,.12);b(.09,.075,.12,.48);b(.17,.24,.46,.58);b(.19,.19,.58,.84);b(.10,.10,.63,.80,'gold');p.line(p.poly([[0,.63],[0,.8]],false),'indigo',.016).line(p.poly([[-.1,.715],[.1,.715]],false),'indigo',.016);const roof=p.soft([[-.38,.83],[-.33,.9],[-.13,1.0],[-.07,1.05],[.07,1.05],[.13,1.0],[.33,.9],[.38,.83],[0,.87]]);p.shape(roof,'pine','indigo',.022);p.dots(roof,'indigo',[-.4,.8,.4,1.1],x=>.6*clamp(.4+x));p.shape(p.circle(0,1.1,.06,.075),'cream','indigo',.018)});
  both('bench',[-.55,0,.55,.62],p=>{for(const x of[-.42,.42])p.shape(p.poly([[x-.04,0],[x+.04,0],[x+.035,.58],[x-.035,.58]]),'indigo','indigo',.014);for(const y of[.25,.39,.5]){const h=y<.3?.075:.055,o=p.poly([[-.53,y],[.53,y],[.53,y+h],[-.53,y+h]]);p.shape(o,'gold','indigo',.018);p.dots(o,'rose',[-.53,y,.53,y+h],x=>.3*clamp(.5+x),{s:.04})}},{m:.026});
  // 紙鳥（摺紙）、紙雲、細桿
  const crane=(n,k,d)=>A(n,[-.52,-.22,.52,.42],p=>{const f=(q,c,l=.55)=>{const o=p.poly(q),xs=q.map(a=>a[0]),ys=q.map(a=>a[1]);p.shape(o,c,'indigo',.018);p.dots(o,d,[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],()=>l,{s:.04})};f([[-.14,-.02],[-.5,.2],[-.1,-.14]],k,.35);f([[.1,-.02],[.4,.2],[.16,-.12]],k,.1);f([[.4,.2],[.52,.12],[.37,.13]],'gold',0);f([[-.2,0],[0,-.2],[.2,0],[0,.08]],k,.55);f([[-.14,.0],[-.2,.4],[.05,.03]],k,.65);f([[.02,.03],[-.02,.41],[.17,0]],k,.05)},{m:.026,th:.03});
  crane('crane','cream','pink');crane('craneGold','gold','rose');
  A('stick',[-.012,0,.012,1],p=>p.fill(p.poly([[-.014,0],[.014,0],[.014,1],[-.014,1]]),'gold',{reg:0}),{m:.006,th:.02});
  for(let i=0;i<2;i++)A('sky'+i,[-.8,-.02,.8,.72],p=>{const g=cloud(1.55,.68,90+i*3,{flat:.2});p.key(g.path(.024),'indigo').fill(g.path(0),'cream');p.dots(g.path(0),'indigo',g.box,(x,y)=>.3*clamp(1-y/.3));p.clip(g.path(-.01),()=>{for(const[x,y,k]of g.C)if(y>.24){const s=new Path2D;for(let t=0;t<=30;t++){const a=t/30*9+x*3,R=k*.78*(1-t/36);t?s.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R):s.moveTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}p.line(s,'indigo',.014,.8)}})},{th:.045});
  // 小小紙學生（背影）
  A('kid',[-.32,0,.32,1.12],p=>{const s=(q,k,l='indigo')=>p.shape(p.soft(q),k,l,.02);
    for(const x of[-.085,.085]){p.shape(p.poly([[x-.045,.08],[x+.045,.08],[x+.04,.34],[x-.04,.34]]),'cream','indigo',.016);p.shape(p.poly([[x-.047,.13],[x+.047,.13],[x+.047,.2],[x-.047,.2]]),'rose','indigo',.012);s([[x-.065,0],[x-.065,.09],[x+.065,.09],[x+.065,0]],'indigo')}
    p.shape(p.poly([[-.2,.27],[.2,.27],[.13,.55],[-.13,.55]]),'indigo','indigo',.02);for(const x of[-.1,0,.1])p.line(p.poly([[x*1.4,.29],[x,.5]],false),'cream',.01,.8);
    p.shape(p.taper([[-.13,.68],[-.23,.55],[-.22,.42]],.09,.07),'cream','indigo',.018).shape(p.taper([[.13,.68],[.24,.58],[.27,.47]],.09,.07),'cream','indigo',.018);p.shape(p.poly([[-.15,.42],[.15,.42],[.14,.74],[-.14,.74]]),'cream','indigo',.02);
    const bag=p.soft([[-.15,.38],[-.165,.55],[-.13,.71],[.13,.71],[.165,.55],[.15,.38]]);p.shape(bag,'gold','indigo',.022);p.dots(bag,'rose',[-.17,.36,.17,.72],(x,y)=>.42*clamp(.4+x*2-(y-.5)*1.5),{s:.036});p.shape(p.poly([[-.1,.42],[.1,.42],[.1,.54],[-.1,.54]]),'gold','indigo',.015);p.line(p.poly([[-.15,.6],[.15,.6]],false),'indigo',.015);p.key(p.circle(0,.6,.022),'cream');p.blossom(0,.48,.045,.3,'pink','rose','rose');
    const hair=p.soft([[-.19,.76],[-.235,.92],[-.17,1.07],[0,1.11],[.17,1.07],[.235,.92],[.19,.76],[.1,.735],[0,.75],[-.1,.735]]);p.shape(hair,'indigo','indigo',.02);for(const x of[-.12,-.06,0,.06,.12])p.line(p.open([[x*.5,1.06],[x*1.35,.93],[x*1.3,.79]],8),'cream',.009,.55);p.petal(.13,1.05,.13,.7,'pink','rose')},{m:.034,th:.055});
  // 小零件

  A('stitch',[-.1,-.03,.1,.03],p=>{const o=new Path2D;o.ellipse(0,0,.098,.032,0,0,6.284);p.fill(o,'gold',{reg:0});p.tone(o,'rose',0,.03,0,-.04,.5)},{m:.005,th:.035});
  ['pink','cream','rose'].forEach((k,i)=>A('petal'+i,[-.09,-.07,.09,.07],p=>p.petal(0,0,.17,0,k),{m:.012,th:.018}));
  for(const[n,w]of[['tabS',.24],['tabM',.5],['tabL',1.1]])A(n,[-w/2,-.13,w/2,.02],p=>{const o=p.poly([[-w/2,.02],[w/2,.02],[w/2-.045,-.12],[-w/2+.045,-.12]]);p.fill(o,'cream',{reg:0});p.c.setLineDash([.035,.025]);p.line(p.poly([[-w/2+.01,0],[w/2-.01,0]],false),'indigo',.009,.5);p.c.setLineDash([])},{m:.012,th:.014,flat:true});
  // 橫式木牌：樹名大、地名小；未開拓的蓋章
  PLACE.forEach(([n,en,zh],i)=>{for(const un of[0,1]){const w=Math.max(1.5,n.length*.35+.42),h=.74;A((un?'g-sign':'sign')+i,[-w/2-.1,0,w/2+.1,1.95],p=>{p.fill(bg(p,-.035,0,.035,1.3),un?'cream':'gold',{reg:0});p.line(bg(p,-.035,0,.035,1.3),'indigo',.012,.5);const y=1.18,o=p.poly([[-w/2-.08,y],[w/2+.08,y],[w/2,y+h/2],[w/2+.08,y+h],[-w/2-.08,y+h],[-w/2,y+h/2]]),k=un?'indigo':i===1||i===3?'pine':i===2?'indigo':'rose';p.fill(o,un?'cream':'cream',{reg:0});
      for(const Y of[y+.055,y+h-.055])un?(p.c.setLineDash([.07,.05]),p.line(p.poly([[-w/2,Y],[w/2,Y]],false),k,.015,.6),p.c.setLineDash([])):p.line(p.poly([[-w/2,Y],[w/2,Y]],false),k,.032);
      p.text(T,n,0,y+.335,.33,un?'#7c8ba0':'indigo');p.text(T,en,0,y+.12,.135,un?'#7c8ba0':k,.12)},{th:.04})}});
  A('stamp',[-.62,-.25,.62,.25],p=>{p.line(bg(p,-.56,-.19,.56,.19),'rose',.035);p.line(bg(p,-.51,-.14,.51,.14),'rose',.012);p.text(T,'未開拓',0,-.09,.24,'rose',.16)},{m:.004,th:.004});
}

const D=(z0,z1,h)=>({z0,z1,h});
const R=[{x:-4.0,z:2.3,rx:3.0,rz:2.75,sheet:[4.4,3.4,0],drape:D(2.45,.3,2.3),tape:INK.gold},{x:3.9,z:2.3,rx:3.0,rz:2.75,sheet:[4.4,3.4,0],drape:D(3.6,1.2,2.3),tape:INK.gold},
 {x:4.35,z:-2.7,rx:3.0,rz:2.9,sheet:[4.1,3.2,0],drape:D(-1.55,-3.9,2.05),tape:INK.gold},{x:-4.35,z:-2.7,rx:3.0,rz:2.9,sheet:[4.1,3.2,0],drape:D(-1.55,-3.9,2.05),tape:INK.gold},{x:0,z:-.3,rx:3.0,rz:3.7,sheet:[3.8,3.4,0],drape:D(1.4,-1.6,2.4),tape:INK.gold}];

function tools(k){const{put}=k,PL=(x,z)=>k.i===4&&(x/2.05)**2+((z+.15)/1.15)**2<1?.15:k.page(x);
  const t={pair(n,x,z,o={}){put('g-'+n,{x,y:(o.y??PL(x,z))-.005,z:z-.03,...o,b:-9,s:(o.s||1)*(k.upright&&/sign/.test(n)?1.36:1),end:[o.b,o.b+.35]});return t.stand(n,x,z,o)},
    stand(n,x,z,o={}){const y=(o.y??PL(x,z))-.005;put(n,{x,y,z,w:.7,...o,s:(o.s||1)*(k.upright&&/sign/.test(n)?1.36:1)});if(o.tab)put('tab'+o.tab,{x,y:y+.012,z:z+.075,flat:true,b:o.b,w:.5});return t},
    /** 一棵樹：每片前後錯開，共用同一條翻起的摺線 */
    tree(x,z,trunk,parts,at,sc=1,g=''){const y=PL(x,z)-.005,pop=g?{pivot:[x,y,z-.04],b:-9,end:[at[0]+.05,at[0]+.35]}:{pivot:[x,y,z],b:at[0],w:at[1]-at[0]};put(g+'t-'+trunk,{x,y,z,s:sc,tilt:-.05,...pop});put(trunk==='mini'?'tabS':trunk==='old'?'tabL':'tabM',{x,y:y+.012,z:z+.08,flat:true,b:g?-9:at[1]-.5});if(!g)t.tree(x,z,trunk,parts.filter(p=>!p[4]&&!/strip/.test(p[0])),at,sc,'g-');
      for(const[n,dx,dy,dz,o={}]of parts){put(g+n,{x:x+dx*sc,y:y+dy*sc,z:z+dz,s:sc,tilt:-.05,...pop,...o});const c=CLOUDS[n];if(g||!c||c[0]<1.4)continue;const q=cloud(c[0],c[1],c[2]),r=rng(c[2]+5);q.C.forEach(([a,b,e])=>{if(r()<.72||b<c[1]*.3)return;const A=Math.atan2(b-c[1]*.42,a)+r.in(-.3,.3);put('bloom'+(c[3]==='pink'?1:0),{x:x+(dx+a+Math.cos(A)*e*.78)*sc,y:y+(dy+b+Math.sin(A)*e*.78)*sc,z:z+dz+.13,s:r.in(.85,1.2)*Math.sqrt(sc),tilt:r.in(-.5,.15),ry:r.in(-.45,.45),rz:r()*6,...pop,...o})})}return t}};return t}
const mini=(t,x,z,c,at,s=1,g='')=>t.tree(x,z,'mini',[[c,0,.6,.09]],at,s,g);

R[0].build=k=>{const t=tools(k),s=k.s;
  t.pair('city',-4.55,.72,{b:2.6,tab:'L'}).pair('tower',-5.55,1.02,{b:3,w:1.6,tab:'M',s:.98});
  t.tree(-3.75,1.7,'somei',[['someiBack',0,1.42,-.2],['someiL',-.68,1.28,-.09],['someiR',.72,1.42,.12],['someiTop',0,2.05,.24,{b:6,w:1.6}]],s.rise,1.08);
  mini(t,-2.2,1.55,'miniB',[6,7],1.05);mini(t,-4.85,2.3,'miniA',[8,9],.95);
  t.pair('bench',-3.0,2.45,{b:7,tab:'M',ry:-.12});
  for(const[a,x,z,b,f]of[['phlox0',-5.2,3.35,2],['phlox1',-4.45,3.55,3,1],['daisy0',-3.4,3.2,4],['daisy1',-2.35,2.95,6],['daisy0',-5.75,2.7,7],['stoneA',-5.95,3.35,5],['bun',-4.55,1.95,4],['bun',-2.75,1.75,5],['grass0',-3.9,2.5,3],['grass0',-4.4,3.0,5]])t.stand(a,x,z,{b,flip:f,tab:'S'});
  k.put('stamp',{x:-3.0,y:.9,z:2.52,tilt:-.1,rz:.06,end:[0,.6]});
  t.pair('sign0',-5.45,3.75,{b:4.25,tab:'S'})};
R[1].build=k=>{const t=tools(k),s=k.s;t.pair('pagoda',5.55,.95,{b:12,tab:'L',s:1.0}).stand('pineTree',4.7,.85,{b:11.8,tab:'S',s:.9}).stand('pineTree',6.25,1.5,{b:12.5,tab:'S',s:.75});
  const P=[['weepBack',0,1.62,-.2],['weepFront',-.05,1.82,.16]];for(let i=0;i<11;i++){const u=i/10*2-1;P.push(['strip'+[1,2,4,3,0][i%5],u*1.14,1.98-.24*u*u,i%2?-.1:-.28])}for(let i=0;i<7;i++){const u=i/6*2-1;if(Math.abs(u)<.2)continue;P.push(['strip'+[2,3,2,0,3][i%5],u*.98,2.04-.16*u*u,.26+(i%2)*.09,{b:s.rise[0]+(i%3)*.7,w:1}])}
  for(let i=0;i<9;i++){const u=i/8*2-1;k.put('g-strip1',{x:3.6+u*1.12,y:k.page(3.6)+2.0-.2*u*u,z:1.85+(i%2?.12:-.15),s:1.02*(.75+.25*((i*.618)%1)),pivot:[3.6,k.page(3.6),1.81],end:[s.rise[0]+.05,s.rise[0]+.35]})}
  t.tree(3.6,1.85,'weep',P,s.rise,1.02);mini(t,5.0,2.5,'miniC',[14,15],.95);
  t.pair('bridge',3.75,3.48,{b:13,s:1.12}).pair('bridge',3.75,3.86,{b:13,s:1.12});
  for(const[a,x,z,b,f]of[['forget0',2.35,2.4,12.5],['forget1',4.75,2.35,13],['forget0',5.75,3.0,13.4,1],['stoneA',5.1,3.0,12.5],['stoneB',2.6,3.3,12.6],['stoneB',4.95,3.95,12.6],['bun',2.95,1.6,12.8],['grass0',4.6,1.75,12.8],['grass0',2.75,2.55,13]])t.stand(a,x,z,{b,flip:f,tab:'S'});
  k.put('stamp',{x:2.75,y:.42,z:2.85,tilt:-.1,rz:-.05,end:[10,10.6]});
  t.pair('sign1',5.5,3.8,{b:12.25,tab:'S'})};
R[2].build=k=>{const t=tools(k),s=k.s,x0=4.35;k.put('stamp',{x:3.6,y:.74,z:-1.38,tilt:-.1,rz:.06,end:[20,20.8]});
  t.pair('hakodate',4.55,-3.2,{b:24,w:1.6,tab:'L',s:1.12});k.put('fort',{x:4.6,y:k.page(4.5)+.005,z:-1.45,flat:true,b:22,w:1.6,s:.8});
  const fw=(n,x,y,g,b,z=-3.35)=>{const base=[x,k.page(x),z];if(g)k.put('stick',{x,y:base[1],z,sy:y,tilt:0,base});else k.put('stick',{x,y:base[1],z,sy:y,tilt:0,base,b,w:1});if(g)k.put('g-firework',{x,y,z:z+.03,s:g,base,end:[b,b+.35]});k.put(n,{x,y,z:z+.06,s:(g||.95)*1.02,base,b,w:1})};
  fw('firework',3.35,2.5,.95,32);fw('fwB',5.05,2.75,1.1,38);fw('fwB',4.15,3.45,0,43);fw('firework',5.95,2.05,0,52);fw('firework',2.6,3.3,0,82);
  t.tree(3.35,-2.0,'somei',[['yamaBack',0,1.42,-.2],['yamaL',-.6,1.28,-.09],['yamaR',.66,1.4,.1],['yamaTop',0,2.0,.2,{b:35,w:4}]],s.rise,.84);mini(t,5.85,-2.05,'miniD',[36,38],1.0);
  t.stand('tram',4.3,-2.3,{b:27,w:1,tab:'M',s:1.0});
  for(const[a,x,z,b,f]of[['fern0',2.55,-1.75,25],['fern1',3.55,-1.55,31],['fern0',5.9,-1.6,33,1],['fern1',2.75,-2.6,40],['stoneA',3.75,-1.55,26],['stoneB',5.95,-1.25,34],['grass0',3.3,-1.75,28],['bun',5.6,-2.5,41],['forget0',2.45,-1.25,54],['daisy0',4.2,-1.2,63]])t.stand(a,x,z,{b,w:1,flip:f,s:.82,tab:'S'});
  t.pair('sign2',5.7,-1.05,{b:29.2,tab:'S'})};
R[3].build=k=>{const t=tools(k),s=k.s;k.put('stamp',{x:-3.6,y:.74,z:-1.38,tilt:-.1,rz:.06,end:[45,45.8]});
  t.pair('furano',-4.55,-3.2,{b:50,w:1.8,tab:'L',s:1.14});
  t.tree(-3.3,-2.0,'somei',[['yaeBack',0,1.42,-.2],['yaeL',-.62,1.28,-.09],['yaeR',.68,1.4,.1],['yaeTop',0,2.02,.2,{b:65,w:4}]],s.rise,.86);mini(t,-5.75,-2.15,'miniE',[66,68],1.05);
  for(const[v,x,z,b]of[[0,-4.75,-2.45,51],[1,-4.6,-2.2,54],[2,-4.8,-1.95,57],[3,-4.65,-1.7,62]])t.stand('row'+v,x,z,{b,w:1.6});
  for(const[a,x,z,b,f]of[['tulip0',-5.0,-1.38,61],['tulip1',-4.55,-1.35,64],['tulip2',-4.1,-1.42,67],['tulip0',-3.65,-1.4,70,1],['cow',-3.55,-1.72,63],['hay',-5.75,-1.62,56],['hay',-6.05,-1.85,69],['grass0',-2.35,-1.7,60],['bun',-2.5,-2.45,58],['daisy1',-2.35,-1.3,72]])t.stand(a,x,z,{b,w:1,flip:f,s:.86,tab:'S'});
  t.pair('sign3',-5.45,-1.05,{b:59.2,tab:'S'})};

R[4].build=k=>{const t=tools(k),s=k.s;k.put('plate',{x:0,y:.045,z:-.15,flat:true,b:15.3,w:2.4});
  t.tree(0,-.35,'old',[['oldBack',.05,2.5,-.42],['oldL',-1.36,2.1,-.2],['oldR',1.42,2.25,-.1],['oldTop',.12,3.38,.2],['oldLow',.8,1.88,.36,{b:19.2,w:.8}],['oldFar',-2.25,2.95,-.5,{b:49,w:6}],['oldLow2',-1.05,1.72,.3,{b:69,w:5}],['oldFarR',2.3,3.05,-.52,{b:79,w:6}],['oldCrown',.35,4.35,-.12,{b:89,w:1}]],s.rise,.86);
  t.pair('torii',-1.32,.34,{b:17.5,tab:'M',s:.95}).pair('lantern',1.02,.3,{b:18,tab:'M',s:.95});
  for(const[a,x,z,b,f]of[['bun',-1.5,-.55,17],['bun',1.45,-.5,17.2],['phlox1',.95,.72,16.8],['phlox0',-1.55,.95,17,1],['daisy1',-.62,1.2,17.5],['grass0',-.6,.1,17.8],['grass0',.65,.05,17.8],['stoneB',-.45,.45,17.6]])t.stand(a,x,z,{b,flip:f,s:.9,tab:'S'});
  k.put('stamp',{x:-.1,y:.75,z:1.5,tilt:-.1,rz:.04,end:[15,15.6]});
  const r=k.r;[['daisy0',-1.9,-1.2,76],['tulip2',-1.75,1.55,77],['forget1',1.95,-.75,78],['phlox1',-1.3,2.15,79],['daisy1',1.55,2.35,80],['tulip0',-.75,2.65,81],['phlox0',.9,2.95,82],['bun',-2.05,3.8,83],['daisy0',.75,3.85,84],['tulip1',1.35,3.65,85],['phlox0',.2,4.2,86],['forget0',-2.75,4.1,87],['tulip2',5.95,.35,78],['daisy0',-5.9,.35,80],['phlox1',-5.2,-.15,83],['fern0',5.4,-.35,84],['bun',-2.6,-.4,85],['daisy1',-2.55,.35,86],['grass0',-3.6,-.3,79],['grass0',3.4,-.35,81]].forEach(([a,x,z,b])=>t.stand(a,x,z,{b,w:1,s:.9,tab:'S'}));
  t.pair('sign4',1.78,1.12,{b:19,y:k.page(1.8),tab:'S'})};

/** 花筏：從富士山腳流到書前緣的河 */
const RIVER=[[2.35,-4.9],[2.15,-3.2],[2.55,-1.4],[4.2,-.1],[6.1,.35],[6.35,1.9],[5.3,2.85],[3.8,3.62],[2.3,4.05],[1.5,5.1]];
const STOPS=[[-3.6,2.85],[2.35,2.75],[.3,1.55],[4.05,-1.0],[-4.05,-1.0]];
/** 櫻前線的路線；sew 是金線縫過去的題數，小學生永遠走在線的最前端 */
const PATHS=[{pts:[[-3.25,2.95],[-1.9,3.45],[-.4,3.2],[.55,3.3],[1.2,3.3]],sew:[8,10],r:0},{pts:[[1.2,3.3],[1.65,3.2],[2.0,2.9]],sew:[11,12.5],r:1},{pts:[[2.05,2.55],[1.5,2.0],[.95,2.15],[.55,1.75]],sew:[13,15],r:1},
  {pts:[[.75,1.7],[1.5,1.6],[2.2,.8],[2.15,-.1],[2.9,-.85],[3.7,-.95]],sew:[21,27],r:2},{pts:[[3.7,-1.15],[2.6,-1.35],[1.2,-1.75],[-1.2,-1.75],[-2.6,-1.25],[-3.7,-1.05]],sew:[46,53],r:3},{pts:[[-3.7,-.85],[-2.75,-.2],[-2.15,.9],[-1.2,1.75],[-.25,1.85]],sew:[76,84],r:3}];
/** 目前走到哪裡：[x, y, 走過的距離, z] */
const walker=page=>{const S=PATHS.map(t=>{const p=curve(t.pts.map(a=>V(a[0],0,a[1])),60),L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+p[i].distanceTo(p[i-1]));return{p,L,sew:t.sew}});
  return q=>{let at=S[0].p[0],d=0;for(const s of S){const u=ramp(q,...s.sew);if(u<=0)break;const w=u*s.L[60];let i=0;while(i<59&&s.L[i+1]<w)i++;at=s.p[i].clone().lerp(s.p[i+1],clamp((w-s.L[i])/(s.L[i+1]-s.L[i])));d+=w}
    return[at.x+.12,page(at.x+.12),d,at.z+.22]}};
const up=a=>a.map(([x,z])=>[x,-z]);
async function map(p,W,D,color,rest){const all=p.poly([[-W,-D],[W,-D],[W,D],[-W,D]]);const r=rng(8);
  if(color){p.fill(all,KRAFT,{reg:0});for(let i=0;i<150;i++){const x=r.in(-W,W),y=r.in(-D,D),q=p.soft(blob(r.in(.4,1.5),r.in(.25,.8),i,.2).pts(18).map(([a,b])=>[x+a,y+b]));p.c.globalAlpha=.10;p.c.fillStyle=r()<.5?p.ink.gold:p.ink.cream;p.c.fill(q);p.c.globalAlpha=1}
    for(const[x,z,a,b,s]of[[-4.1,1.75,2.1,.95,3],[-4.7,3.45,1.3,.42,4],[3.7,1.95,1.7,.75,5],[5.7,1.1,1.0,.5,6],[0,-.1,2.6,1.6,7],[2.9,-1.9,1.2,.5,9],[-2.1,1.7,.7,.35,10]]){const q=p.soft(blob(a,b,s,.09).pts(40).map(([u,v])=>[x+u,-z+v]));p.c.globalAlpha=.78;p.fill(q,'moss',{reg:0});p.c.globalAlpha=1;p.dots(q,'pine',[x-a*1.3,-z-b*1.3,x+a*1.3,-z+b*1.3],(X,Y)=>.55*clamp(.35+(X-x)/a*.4-(Y+z)/b*.4),{al:.45})}
    for(let i=0;i<150;i++){const x=r.in(-6.3,6.3),y=r.in(-4.6,1.2);p.line(p.poly([[x-.03,y+.07],[x,y],[x+.03,y+.08]],false),i%3?'moss':'pine',.014,.65)}}
  await rest();const ink=color?'rose':'indigo';
  // 方格與等高線
  for(let x=-6;x<=6;x+=1.5)p.line(p.poly([[x,-D],[x,D]],false),'indigo',.008,.13);for(let y=-4.5;y<=4.5;y+=1.5)p.line(p.poly([[-W,y],[W,y]],false),'indigo',.008,.13);
  for(const[x,y,a,b,s]of[[-1.2,4.2,1.5,1.0,3],[-6.2,-.2,1.2,1.2,5],[-.6,-4.5,1.6,.8,7],[6.3,-4.6,1.4,.9,8],[.2,.3,3.0,2.0,12]])for(let k=2;k<7;k++)p.line(p.soft(blob(a*k*.22,b*k*.22,s,.09).pts(40).map(([u,v])=>[x+u,y+v])),'indigo',.011,.2);
  // 花筏的河
  const riv=p.open(up(RIVER),60);if(color){p.line(riv,'cream',.80);p.line(riv,'indigo',.68);p.line(riv,'#5b7d92',.56);p.line(riv,'#86a5ae',.30,.7);const q=rng(4);for(const o of[-.2,-.08,.06,.19]){p.c.setLineDash([.34,.2,.12,.3]);p.line(p.open(up(RIVER.map(([x,z])=>[x+o,z+o*.8])),60),'cream',.018,.75)}p.c.setLineDash([])}else{p.line(riv,'#9fb0ba',.70,.55);p.line(riv,'#f1e9d8',.66)}
  await rest();
  // 小徑與驛站
  for(const{pts:t}of PATHS){const q=p.open(up(t),40);if(color)p.line(q,'cream',.26,.75);p.c.setLineDash([.13,.13]);p.line(q,'indigo',.018,.5);p.c.setLineDash([])}
  for(const[x,z]of STOPS){const o=p.circle(x,-z,.40,.36);if(color){p.fill(o,'cream',{reg:0});p.line(o,'rose',.045);p.line(p.circle(x,-z,.31,.275),'rose',.014)}else{p.c.setLineDash([.09,.07]);p.line(o,'indigo',.018,.5);p.c.setLineDash([])}}
  // 羅盤花
  p.blossom(-.85,-4.0,.42,.94,color?'pink':'#f0e6d6',color?'rose':'indigo',color?'rose':'indigo');p.line(p.circle(-.85,-4.0,.55),ink,.018,.7);
  // 燙金框
  for(const[m,w]of[[.2,.03],[.28,.011]])p.line(p.poly([[-W+m,-D+m],[W-m,-D+m],[W-m,D-m],[-W+m,D-m]]),'gold',w,.95)}

export default {
  // 遊玩版：地名、小學生的站點、每塊土地三個階段的字幕（原創）
  places:['東京','京都','函館','富良野','富士山'],stops:[[-3.25,2.95],[2.0,2.9],[3.6,-.95],[-3.6,-1.0],[.3,1.7]],
  words:{lock:'老櫻還在睡。先讓四個地方都滿開，',full:'已經滿開了',open:'中央的老櫻解鎖了！'},
  lines:[['東京的土裡，有一株小樹苗探出頭來。','染井吉野站起來了，鐵塔在後面替它量身高。','東京滿開。走在樹下，連影子都是粉色的。'],['小河邊冒出一株樹苗，水聲先聽見了。','枝垂櫻把長長的花枝垂到風裡。','京都滿開。橋上的人都走得特別慢。'],['港邊的樹苗，正等著天黑。','山櫻開了，路面電車叮叮地經過。','函館滿開。煙火一朵接一朵，和花比亮。'],['花田中間，樹苗曬著太陽。','八重櫻一層一層打開，像捨不得一次說完。','富良野滿開。乳牛抬起頭，也看了一會兒。'],['四個地方都開好了，老櫻從夢裡醒來。','老櫻伸了伸枝幹，富士山跟著亮起來。','全部盛開。這本書，是你一點一點種出來的。']],
  /** 封面：座標原點在左下，寬 w、高 h */
  cover(p,w,h){const all=bg(p,0,0,w,h);p.fill(all,'#28503f',{reg:0});p.tone(all,'indigo',0,h,w,0,.35);for(let k=1;k<9;k++)p.line(p.soft(blob(w*.13*k,h*.10*k,4,.08).pts(50).map(([x,y])=>[w*.5+x,h*.60+y])),'gold',.016,.22);
    for(const[m,l]of[[.42,.055],[.54,.018]])p.line(bg(p,m,m,w-m,h-m),'gold',l);for(const x of[.42,w-.42])for(const y of[.42,h-.42])p.blossom(x,y,.27,.3,'gold',null,'#28503f');
    const s=p.circle(w/2,h*.63,1.75);p.fill(s,'gold',{reg:0});p.tone(s,'rose',w/2-1,h*.63+1.4,w/2+.6,h*.63-1.6,.95);
    p.c.save();p.c.translate(w/2,h*.63-1.72);p.clip(p.circle(0,1.72,1.75),()=>{p.c.save();p.c.scale(.62,.62);VIEW.fuji[1](p);p.c.restore()});p.c.restore();
    p.c.save();p.c.translate(w/2-.15,h*.63-2.05);p.c.scale(.62,.62);const at=(x,y,f)=>{p.c.save();p.c.translate(x,y);f();p.c.restore()};at(0,2.35,()=>drawCloud(p,CLOUDS.oldBack));drawTrunk(p,TRUNKS.old.limbs,0,TRUNKS.old.kink);at(-1.3,2.05,()=>drawCloud(p,CLOUDS.oldL));at(1.35,2.2,()=>drawCloud(p,CLOUDS.oldR));at(.1,3.2,()=>drawCloud(p,CLOUDS.oldTop));p.c.restore();
    const r=rng(9);for(let i=0;i<26;i++)p.petal(r.in(.8,w-.8),r.in(.8,h-.8),r.in(.14,.24),r()*6,r.pick(['pink','cream','rose']));
    p.text(T,'櫻前線',w/2,h*.225,1.28,'cream',.12);p.line(p.poly([[w*.3,h*.185],[w*.7,h*.185]],false),'gold',.03)},
  name:'櫻前線',seed:20,seedAt:[-3.6,2.95],ready:90,regions:R,ink:INK,arts,
  // 春天、早晨的暖光。其他書可以換成別的季節與時段
  mood:{fog:'#0e2136',table:'#22384f',paper:'#f3ead8',cover:'#28503f',gold:INK.gold,lamp:{color:'#ffe6c4',power:5.7,from:[-10,14,10],aim:[.2,.5,-.4],angle:.6},sky:'#c9d2e6',bounce:'#a08d80',skyPower:1.55,softness:.95,grade:[1.0,.98,.7]},
  bounds:(q,upright)=>{const u=(upright?4.2:.42)+(upright?0:.35)*smooth(ramp(q,84,90));return[[-.8,4.05+u,-4.75],[.8,4.05+u,-4.75],[4.2,4.05+u,-4.8],[-5.5,2.6+u,-4.7],[6.2,2.9+u,-4.7]]},
  paths:PATHS,page(p,W,D,rest){return map(p,W,D,false,rest)},ground(p,W,D,rest){return map(p,W,D,true,rest)},
  scenery({r,put,page,upright,play}){
    // 遊玩版：每塊土地先冒出一株樹苗
    if(play)[[2.9,2.75,1,11],[4.0,-1.25,2,21],[-3.75,-1.25,3,46],[-.15,1.25,4,15.5]].forEach(([x,z,i,b])=>{const e=[[4,4.5],[12.05,12.5],[29.05,29.6],[59.05,59.6],[19.05,19.6]][i];put('sprout',{x,y:page(x),z,s:2.1,r:i,b,w:1,end:e});put('tabM',{x,y:page(x)+.012,z:z+.09,flat:true,r:i,b,end:e})});const at=(n,x,y,z,o={})=>{if(upright)y*=1.28;const base=[x,page(x),z];put('stick',{x,y:page(x)-.02,z,sy:y,tilt:0,...o,s:1,base});put(n,{x,y,z:z+.04,...o,base})};
    const e=(n,z,x=0,o={})=>put(n,{x,y:.0,z,tilt:0,...o});
    const duo=(n,z,b,x=0,o={})=>{put('g-'+n,{x,y:0,z,tilt:0,...o,end:[b+.6,b+.9]});put(n,{x,y:0,z:z+.03,tilt:0,...o,b,w:.8,pivot:[x,0,z]})},big=upright?1.32:1;
    duo('sun',-4.86,19.2,2.75,{y:2.5*big,s:.92,base:[2.5,0,-4.86],r:4});duo('fuji',-4.76,19.1,-.1,{s:1.2,sy:big,r:4});duo('ridge',-4.62,14,0);duo('ridgeLow',-4.42,9);duo('meadow',4.62,4.1);duo('meadowF',4.8,4.3);
    put('seed',{x:-3.6,y:page(-3.6),z:2.95,s:2.1,r:0,end:[2,3]});put('sprout',{x:-3.6,y:page(-3.6),z:2.93,s:1.5,r:0,b:.4,w:3.4,end:[4.05,4.6]});put('tabS',{x:-3.6,y:page(-3.6)+.012,z:3.03,flat:true,r:0,end:[4.05,4.6]});
    put('plank',{x:2.62,y:page(2.6)+.03,z:-.62,flat:true,r:2,ry:-.75,b:23,s:.95});put('plank',{x:2.45,y:page(2.4)+.03,z:-1.42,flat:true,r:2,ry:.25,b:44,s:.95});
    at('sky0',-4.6,2.0,-4.75,{s:1.25});at('sky1',5.2,2.25,-4.75,{flip:1,s:1.15});at('sky1',-2.5,2.75,-4.8,{s:.72});
    at('crane',-3.55,3.2,-4.7,{b:6,s:1.2});at('craneGold',4.3,3.2,-4.7,{b:12,flip:1,s:1.05});
    for(const[n,x,y,z,b,sc,f]of[['craneGold',-5.6,2.9,-4.72,74,.9],['crane',5.9,3.5,-4.74,86,.95,1],['craneGold',-2.1,3.7,-4.74,88.4,.85],['crane',-5.1,3.65,-4.76,89,.8],['crane',1.75,3.75,-4.76,89.2,.8,1]])at(n,x,y,z,{b,s:sc,flip:f});
    const walk=play?()=>{const k=play.kid,x=lerp(k.a[0],k.b[0],k.u),z=lerp(k.a[1],k.b[1],k.u);return[x+.12,page(x+.12),k.u*Math.hypot(k.b[0]-k.a[0],k.b[1]-k.a[1]),z+.22]}:walker(page);put('kid',{x:0,y:0,z:0,b:.6,w:.5,tilt:-.06,s:upright?1.42:1.25,walk});put('tabS',{x:0,y:0,z:0,lift:.012,flat:true,b:.6,walk:q=>{const p=walk(q);return[p[0],p[1],0,p[3]+.08]}});
    // 順流而下的花瓣
    const n=RIVER.length-1;for(let i=0;i<120;i++){const u=lerp(.33,.99,r()),k=Math.min(n-1,u*n|0),f=u*n-k,a=RIVER[k],b=RIVER[k+1],x=lerp(a[0],b[0],f)+r.in(-.24,.24),z=lerp(a[1],b[1],f)+r.in(-.2,.2);if(Math.abs(x)>6.4||z>4.4)continue;put('petal'+[0,0,0,1,2][i%5],{x,y:page(x)+.006,z,flat:true,ry:r()*6,s:r.in(.75,1.15),b:lerp(12.5,19.5,r()),w:.3,fall:r.in(.1,1)})}
    for(let i=0;i<34;i++){const x=r.in(-6.2,2),z=r.in(.8,4.3);put('petal'+[0,1,2][i%3],{x,y:page(x)+.006,z,flat:true,ry:r()*6,s:r.in(.7,1),b:lerp(6,19.5,r()),w:.3,fall:r.in(.1,1)})}
    for(let i=0;i<170;i++){const x=r.in(-6.2,6.2),z=r.in(-4,4.3);if(Math.abs(x)<2.2&&Math.abs(z)<1.5)continue;put('petal'+[0,1,2][i%3],{x,y:page(x)+.006,z,flat:true,ry:r()*6,s:r.in(.7,1.1),b:i<70?lerp(24,88,r()):lerp(88.2,89.6,r()),w:.6,fall:r.in(.1,1)})}
    // 第 20、90 題的花吹雪：從左上掠過整本書，最後離開畫面
    const eu=new Euler,Q=new Quaternion,P=V(),K=V();for(let i=0;i<180;i++){const y=r.in(.5,5.5),z=r.in(-3,4.8),d=r.in(0,.4),a=r()*6.28,k=r.in(2,5),s=r.in(1.0,1.7);put('petal'+i%3,{x:0,y:0,z:0,fly:(u,m,few)=>{if(few&&i>54)return 0;const t=(u-.42-d*.62)/.33;if(t<=0||t>=1)return 0;const g=Math.sin(Math.PI*t)*s;m.compose(P.set(lerp(-8.5,few?2:9,t),y+Math.sin(t*5+a)*.7-t*.9,z+Math.cos(t*4+a)*.7),Q.setFromEuler(eu.set(a+t*k*3,t*k*4,a)),K.set(g,g,g));return g}})}
    for(let i=0;i<18;i++){const s=i%2?1:-1;put('petal'+i%3,{x:s*r.in(7.5,9),y:-.85,z:r.in(-5,5.4),flat:true,ry:r()*6,s:r.in(.9,1.2),b:lerp(8,19.5,r()),w:.3})}}
};
// 長地圖沿用同一套畫稿
export {CLOUDS,TRUNKS,VIEW,INK,KRAFT,PLACE,drawCloud,drawTrunk,leaf,bg};
