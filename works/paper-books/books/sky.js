// 飛行島：台灣的夏天。台東的熱氣球、澎湖的海灣與燈塔、墾丁的海岸、蘭嶼的拼板舟，
// 每完成一座島，它就離開海面升空；中央是最大的一座飛行島。
import {lerp,clamp,smooth,ramp,rng,blob} from '../paper.js';
import {cloud} from '../print.js';
import {bg,flat,mirror,makers,basics,hand,walker,hopper,flurry,strew} from '../props.js';
import T from './sky-type.js';

const INK={cream:'#fcf3df',white:'#fffaf0',pink:'#f7bda6',rose:'#e0573d',moss:'#7fb04c',pine:'#2a8577',indigo:'#23558a',gold:'#f3ae38',sea:'#42b1bf',deep:'#2379a8',sand:'#f0d6a0',brown:'#a4693f'};
const PLACE=[['鹿野高台','LUYE HIGHLAND'],['澎湖灣','PENGHU BAY'],['墾丁海岸','KENTING COAST'],['蘭嶼','ORCHID ISLAND'],['飛行島','FLYING ISLAND']];
const GHOST={paper:'#fdf9ee',line:'#35608f'};
const dome=(p,x,y,a,b)=>{const q=new Path2D;q.ellipse(x,y,a,b,0,0,Math.PI);q.closePath();return q};

/** 熱氣球：直條或橫帶的配色 */
const balloon=(cols,band)=>[[-.62,0,.62,1.72],p=>{const o=p.soft([[-.17,.42],[-.56,.92],[-.56,1.38],[-.28,1.68],[.28,1.68],[.56,1.38],[.56,.92],[.17,.42]]);flat(p,o,cols[0]);p.clip(o,()=>{if(band){for(let i=0;i<5;i++){const y=.62+i*.21,b=p.open([[-.62,y],[0,y-.07],[.62,y]],10);p.line(b,cols[1+i%(cols.length-1)],.105)}}else for(const[x0,x1,k]of[[-.40,-.17,1],[-.06,.06,2],[.17,.40,1]]){const q=new Path2D;q.moveTo(x0*.35,.40);q.quadraticCurveTo(x0*1.55,1.1,x0*.35,1.74);q.lineTo(x1*.35,1.74);q.quadraticCurveTo(x1*1.55,1.1,x1*.35,.40);q.closePath();flat(p,q,cols[k%cols.length])}});p.tone(o,'indigo',-.3,1.5,.55,.5,.28);
  for(const x of[-.13,.13])p.line(p.poly([[x,.44],[x*.75,.22]],false),'brown',.014);flat(p,p.poly([[-.12,.22],[.12,.22],[.095,.03],[-.095,.03]]),'brown');p.line(p.poly([[-.115,.17],[.115,.17]],false),'cream',.016)}];
const lighthouse=(o)=>[[-.62,0,.62,2.75],p=>{flat(p,bg(p,-.56,0,.56,.34),'white');for(let i=0;i<5;i++)flat(p,bg(p,-.56+i*.245,.32,-.42+i*.245,.42),'white');flat(p,bg(p,-.1,0,.1,.24),'indigo');const t=p.poly([[-.3,.34],[.3,.34],[.2,1.95],[-.2,1.95]]);flat(p,t,'white');if(o)for(const[a,b]of[[.72,1.02],[1.36,1.66]]){const w=y=>lerp(.3,.2,(y-.34)/1.61);flat(p,p.poly([[-w(a),a],[w(a),a],[w(b),b],[-w(b),b]]),o)}p.tone(t,'indigo',-.1,1,.36,.9,.38);for(const y of[.62,1.18])flat(p,bg(p,-.05,y,.05,y+.12),'indigo');flat(p,bg(p,-.29,1.95,.29,2.05),'indigo');for(let i=0;i<7;i++)p.line(p.poly([[-.27+i*.09,2.05],[-.27+i*.09,2.16]],false),'indigo',.016);p.line(p.poly([[-.28,2.16],[.28,2.16]],false),'indigo',.022);flat(p,bg(p,-.17,2.05,.17,2.36),'gold');for(const x of[-.06,.06])p.line(p.poly([[x,2.05],[x,2.36]],false),'indigo',.016);const d=dome(p,0,2.36,.21,.2);flat(p,d,o||'indigo');flat(p,bg(p,-.016,2.55,.016,2.7),'indigo')}];
/** 紅瓦厝 */
const house=(p,w,wall='cream')=>{const b=bg(p,-w/2,0,w/2,.52);flat(p,b,wall);p.tone(b,'brown',0,.5,0,-.1,.3);flat(p,bg(p,-.1,0,.1,.36),'pine');for(const s of[-1,1])if(w>.8){flat(p,bg(p,s*w*.32-.1,.18,s*w*.32+.1,.38),'indigo');p.line(p.poly([[s*w*.32,.18],[s*w*.32,.38]],false),'cream',.018)}const q=new Path2D;q.moveTo(-w/2-.14,.56);q.quadraticCurveTo(0,.44,w/2+.14,.56);q.lineTo(w/2-.02,.86);q.quadraticCurveTo(0,.80,-w/2+.02,.86);q.closePath();flat(p,q,'rose');p.tone(q,'brown',0,.9,0,.45,.5);p.clip(q,()=>{for(let i=-9;i<10;i++)p.line(p.poly([[i*w*.07,.44],[i*w*.055,.9]],false),'cream',.01,.55)});const r=p.open([[-w/2-.12,.98],[-w/2+.04,.87],[0,.82],[w/2-.04,.87],[w/2+.12,.98]],14);p.line(r,'rose',.06);p.line(r,'cream',.014)};
const palm=(p,h,b)=>{p.line(p.open([[0,0],[b*.3,h*.5],[b,h]],14),'brown',.09);for(let y=.12;y<h;y+=.13){const x=b*Math.pow(y/h,1.6);p.line(p.poly([[x-.045,y],[x+.045,y+.02]],false),'cream',.012,.6)}for(const[a,l]of[[.15,.62],[.75,.55],[1.45,.45],[2.25,.55],[2.95,.62],[-.35,.5],[3.5,.5]]){const C=Math.cos(a),S=Math.sin(a),q=new Path2D,x=b,y=h;q.moveTo(x,y);q.quadraticCurveTo(x+C*l*.6-S*.05,y+S*l*.6+.16,x+C*l,y+S*l-.12);q.quadraticCurveTo(x+C*l*.5,y+S*l*.5-.03,x,y);flat(p,q,S>.6?'moss':'pine');p.line(p.open([[x,y],[x+C*l*.55,y+S*l*.55+.05],[x+C*l,y+S*l-.12]],8),'cream',.01,.5)}for(const[x,y]of[[-.06,-.06],[.06,-.07],[0,-.12]])flat(p,p.circle(b+x,h+y,.055),'gold')};

const VIEW={
  /** 積雨雲 */
  cumulo:[[-3.3,0,3.3,2.9],p=>{const r=rng(3),L=[[0,1.75,1.0],[-.95,1.35,.85],[1.05,1.3,.9],[-1.9,.85,.72],[2.0,.8,.75],[-2.65,.42,.5],[2.7,.4,.48],[.45,.8,.8],[-.6,.7,.75]],mk=d=>{const q=new Path2D;for(const[x,y,k]of L){q.moveTo(x+k+d,y);q.arc(x,y,k+d,0,6.284)}q.rect(-3.0,0,6,.7);return q},box=bg(p,-3.3,0,3.3,2.9);p.clip(box,()=>{p.key(mk(0),p.ghost?'indigo':'white');p.fill(mk(p.ghost?-.025:0),'white',{reg:0});p.tone(mk(0),'sea',-.5,2.2,.9,-.2,.55);p.dots(mk(0),'deep',[-3.3,0,3.3,2.9],(x,y)=>.6*clamp(.85-y/1.4),{al:.32,s:.045});for(const[x,y,k]of L){const q=new Path2D;q.arc(x,y,k*.86,.6,2.5);p.line(q,p.ghost?'indigo':'white',.03,.8)}})}],
  sun:[[-1.35,-1.35,1.35,1.35],p=>{for(let i=0;i<20;i++){const a=i/20*6.283,C=Math.cos(a),S=Math.sin(a),l=i%2?1.12:1.3;flat(p,p.poly([[C*.92-S*.08,S*.92+C*.08],[C*l,S*l],[C*.92+S*.08,S*.92-C*.08]]),i%2?'rose':'gold')}const o=p.circle(0,0,.86);flat(p,o,'gold');p.tone(o,'rose',-.4,.6,.5,-.8,.6);p.line(p.circle(0,0,.74),'cream',.02,.8)}],
  /** 中央山脈 */
  range:[[-6.7,0,6.7,1.9],p=>{const f=(s,o,h,b)=>{const q=[[-6.7,0]];for(let i=0;i<=80;i++){const x=-6.7+i/80*13.4;q.push([x,b+h*Math.abs(Math.sin(x*s+o))*(.55+.45*Math.sin(x*.9+o))])}q.push([6.7,0]);return q};for(const[k,t,a]of[['sea',f(.62,.6,.95,.75),'indigo'],['pine',f(.8,2.2,.7,.42),'indigo'],['moss',f(1.1,.4,.36,.2),'pine']]){const o=p.poly(t);flat(p,o,k);p.tone(o,a,0,1.5,0,-.1,.55);p.clip(o,()=>{for(let j=1;j<6;j++)p.line(p.poly(t.slice(1,-1).map(([x,y])=>[x,y-j*.13]),false),'cream',.011,.3)})}}],
  rainbow:[[-2.75,0,2.75,2.75],p=>{const C=['rose','gold','moss','sea','indigo'];C.forEach((k,i)=>{const q=new Path2D;q.arc(0,0,2.6-i*.19,0,Math.PI);p.line(q,p.ghost?'indigo':k,.2)});for(const s of[-1,1]){const g=cloud(1.2,.5,s+7);p.c.save();p.c.translate(s*2.12,0);flat(p,g.path(0),'white');p.tone(g.path(0),'sea',0,.45,0,-.1,.4);p.c.restore()}}],
  b0:balloon(['rose','cream','gold']),b1:balloon(['gold','rose','cream','pine'],1),b2:balloon(['indigo','cream','sea']),b3:balloon(['moss','cream','gold','rose'],1),
  light1:lighthouse(null),light2:lighthouse('rose'),
  basalt:[[-1.05,0,1.05,1.15],p=>{const r=rng(4);for(let i=0;i<13;i++){const x=-1.0+i*.155,h=(.55+.5*Math.sin(i*.27+.2))*r.in(.82,1.05),o=p.poly([[x,0],[x+.15,0],[x+.15,h-.03],[x+.075,h+.03],[x,h-.03]]);flat(p,o,i%2?'indigo':'deep');p.tone(o,'cream',x+.1,h,x,0,.25);for(let y=.2;y<h-.1;y+=.23)p.line(p.poly([[x,y+(i%2)*.06],[x+.15,y+(i%2)*.06]],false),'cream',.01,.45)}const g=p.poly([[-1.02,.62],[-.4,1.02],[.1,1.13],[.6,1.02],[1.02,.72],[.6,.93],[.1,1.04],[-.4,.93]]);flat(p,g,'moss')}],
  /** 拼板舟：兩端高高翹起，船身有紅白黑的波紋 */
  tatala:[[-1.45,0,1.45,1.3],p=>{const h=p.poly([[-1.4,1.26],[-1.12,.72],[-.7,.42],[0,.34],[.7,.42],[1.12,.72],[1.4,1.26],[1.16,.52],[.76,.1],[0,0],[-.76,.1],[-1.16,.52]]);flat(p,h,'cream');p.clip(h,()=>{p.line(p.open([[-1.5,1.05],[-1.0,.38],[0,.1],[1.0,.38],[1.5,1.05]],30),'rose',.11);p.line(p.open([[-1.5,1.22],[-1.02,.52],[0,.22],[1.02,.52],[1.5,1.22]],30),'indigo',.03);for(let i=-7;i<8;i++){const x=i*.14,y=.13+.28*Math.pow(Math.abs(x),1.8);p.line(p.poly([[x-.05,y+.03],[x,y+.09],[x+.05,y+.03]],false),'indigo',.022)}});p.line(h,'indigo',.026);for(const s of[-1,1]){flat(p,p.circle(s*.86,.45,.1),'cream');p.line(p.circle(s*.86,.45,.1),'rose',.022);for(let i=0;i<8;i++){const a=i/8*6.283;p.line(p.poly([[s*.86,.45],[s*.86+Math.cos(a)*.09,.45+Math.sin(a)*.09]],false),'indigo',.014)}for(let i=0;i<3;i++)flat(p,p.poly([[s*(1.36+i*.0),1.24-i*.1],[s*(1.42),1.3-i*.1],[s*1.3,1.17-i*.1]]),'indigo')}}],
  peak:[[-1.6,0,1.6,1.75],p=>{const q=[[-1.6,0],[-1.3,.42],[-.95,.62],[-.62,1.15],[-.3,1.62],[-.05,1.7],[.22,1.45],[.5,1.38],[.85,.85],[1.2,.5],[1.6,0]],o=p.poly(q);flat(p,o,'pine');p.tone(o,'indigo',-.6,1.6,.9,0,.5);p.clip(o,()=>{for(let k=1;k<9;k++)p.line(p.poly(q.map(([x,y])=>[x*(1-k*.015),y-k*.17]),false),'cream',.011,.35);const r=rng(6);for(let i=0;i<34;i++){const x=r.in(-1.3,1.3),y=r.in(0,1.1);p.line(p.poly([[x-.04,y+.06],[x,y],[x+.04,y+.07]],false),'moss',.022)}});const g=p.soft([[-1.5,0],[-1.2,.26],[-.6,.36],[0,.28],[.6,.38],[1.2,.24],[1.5,0]]);flat(p,g,'moss');p.tone(g,'pine',0,.35,0,0,.6)}],
  sail:[[-.6,0,.6,1.75],p=>{const o=p.soft([[-.52,0],[-.5,.4],[-.3,.75],[-.34,1.15],[-.12,1.68],[.1,1.7],[.22,1.3],[.42,1.0],[.38,.6],[.54,.3],[.5,0]]);flat(p,o,'brown');p.tone(o,'sand',.3,.4,-.3,1.7,.8);p.tone(o,'indigo',0,.6,.3,-.1,.4);for(const l of[[[-.2,.3],[-.1,.8],[-.16,1.3]],[[.1,.2],[.16,.7],[.04,1.4]],[[.3,.3],[.28,.7]]])p.line(p.open(l,10),'cream',.014,.5);flat(p,p.soft([[-.2,1.52],[0,1.76],[.18,1.5],[0,1.58]]),'moss')}],
  palms:[[-1.05,0,1.15,2.35],p=>{palm(p,1.55,-.38);p.c.save();p.c.translate(.22,0);palm(p,1.95,.22);p.c.restore()}],
  /** 大風車的塔身；葉片是另一張紙 */
  mill:[[-.85,0,.85,2.75],p=>{const t=p.poly([[-.6,0],[.6,0],[.4,2.1],[-.4,2.1]]);flat(p,t,'cream');p.tone(t,'brown',-.2,1,.7,.6,.42);flat(p,p.poly([[-.6,0],[.6,0],[.575,.26],[-.575,.26]]),'sea');for(const[y,w]of[[.85,.52],[1.5,.46]])p.line(p.poly([[-w,y],[w,y]],false),'sea',.045);const d=new Path2D;d.moveTo(-.16,0);d.lineTo(-.16,.42);d.arc(0,.42,.16,Math.PI,0,true);d.lineTo(.16,0);d.closePath();flat(p,d,'indigo');for(const y of[1.02,1.64]){flat(p,p.circle(0,y+.12,.11),'indigo');p.line(p.poly([[-.11,y+.12],[.11,y+.12]],false),'cream',.018)}const c=p.soft([[-.5,2.06],[-.36,2.5],[0,2.72],[.36,2.5],[.5,2.06]]);flat(p,c,'rose');p.tone(c,'brown',0,2.6,.2,2,.4)}],
  rotor:[[-1.3,-1.3,1.3,1.3],p=>{for(let i=0;i<4;i++){const a=i*Math.PI/2+.42,C=Math.cos(a),S=Math.sin(a),P=(u,v)=>[C*u-S*v,S*u+C*v];const q=p.poly([P(.2,.03),P(1.24,.03),P(1.24,.36),P(.3,.27)]);flat(p,q,i%2?'white':'pink');for(let j=1;j<5;j++)p.line(p.poly([P(.25+j*.2,.03),P(.25+j*.2,.33)],false),'brown',.013,.7);p.line(p.poly([P(.26,.17),P(1.24,.2)],false),'brown',.013,.7);p.line(p.poly([P(0,0),P(1.27,0)],false),'brown',.06)}flat(p,p.circle(0,0,.14),'gold');flat(p,p.circle(0,0,.05),'rose')}],
  tree:[[-1.15,0,1.15,1.95],p=>{for(const l of[[[[0,0],[-.05,.4],[.05,.85]],.34,.2,.4],[[[0,.6],[-.35,.9],[-.6,1.2]],.16,.05],[[[.03,.65],[.4,.95],[.62,1.25]],.16,.05]])flat(p,p.taper(...l),'brown');for(const[x,y,w,h,k,s]of[[-.45,.85,1.25,.78,'pine',3],[.42,.92,1.3,.8,'pine',5],[0,1.12,1.5,.8,'moss',8]]){const g=cloud(w,h,s);p.c.save();p.c.translate(x,y);if(p.ghost)p.key(g.path(0),'indigo').fill(g.path(-.022),'cream',{reg:0});else p.fill(g.path(0),k,{reg:0});p.tone(g.path(0),k==='moss'?'pine':'indigo',0,h*.7,0,-.1,.5);p.clip(g.path(-.02),()=>{for(const[a,b,c]of g.C)if(b>h*.4){const q=new Path2D;q.arc(a,b,c*.7,.5,2.4);p.line(q,'cream',.014,.45)}});p.c.restore()}}],
  house:[[-.85,0,.85,1.05],p=>house(p,1.35)],hut:[[-.62,0,.62,1.05],p=>house(p,.86,'pink')]};

/** 一座島：上面是草地與沙灘，下面吊著一片岩石 */
const ISLE=[[-4.0,1.75,2.05,1.15,'moss',11],[3.95,1.75,2.05,1.15,'moss',23],[4.3,-2.55,1.9,1.05,'sand',37],[-4.3,-2.55,1.9,1.05,'moss',41],[0,-.55,2.05,1.25,'moss',53]];
function arts(S){const{A,B,G}=makers(S,GHOST);
  for(const[k,[b,f]]of Object.entries(VIEW))B(k,b,f,{th:.06});
  basics(S,T,PLACE,{thread:'white',faint:'#4b688c'});
  ISLE.forEach(([,,rx,rz,k,seed],i)=>{const bx=s=>[-rx*s,-rz*s,rx*s,rz*s],P=s=>p=>p.soft(blob(rx*s,rz*s,seed,.05).pts(80).map(([x,y])=>[x,-y]));
    B('isle'+i,bx(1.14),p=>{const o=P(1)(p);flat(p,o,'sand');p.tone(o,'brown',-rx*.4,rz*.5,rx*.8,-rz,.45);const g=P(.86)(p);flat(p,g,k);p.tone(g,k==='sand'?'gold':'pine',-rx*.5,rz*.6,rx*.7,-rz,.5);p.dots(g,'cream',bx(1),(x,y)=>.5*clamp(.35-x/rx*.4+y/rz*.4),{al:.4});p.clip(g,()=>{const r=rng(seed);for(let j=0;j<46;j++){const a=r()*6.28,d=Math.sqrt(r())*.82,x=Math.cos(a)*d*rx,y=Math.sin(a)*d*rz;p.line(p.poly([[x-.03,y+.06],[x,y],[x+.03,y+.07]],false),j%3?'pine':'cream',.014,.6)}for(const q of[.66,.46])p.line(P(q)(p),'cream',.012,.35)})},{m:.05,th:.13,flat:true});
    const H=i===4?1.5:1.12;A('under'+i,[-rx,-H,rx,.02],p=>{const r=rng(seed+2),q=[[-rx*.98,.02]];const n=11;for(let j=1;j<n;j++){const x=-rx*.98+j/n*rx*1.96,u=1-Math.abs(x/rx);q.push([x,-H*(.18+.8*Math.pow(u,.8))*(j%2?r.in(.86,1):r.in(.62,.8))])}q.push([rx*.98,.02]);const o=p.poly(q);flat(p,o,'brown');p.tone(o,'indigo',0,0,0,-H,.65);p.clip(o,()=>{p.line(p.open([[-rx,-.06],[0,-.1],[rx,-.06]],10),'moss',.13);for(const y of[.28,.5,.74])p.line(p.open([[-rx,-H*y+.1],[-rx*.3,-H*y-.03],[rx*.35,-H*y+.02],[rx,-H*y+.1]],14),'sand',.02,.55)})},{th:.07})});
  // 花草與小物
  B('hillG',[-1.9,0,1.9,.95],p=>{const o=p.soft([[-1.95,-.2],[-1.6,.5],[-.8,.88],[0,.72],[.8,.92],[1.6,.45],[1.95,-.2]]);flat(p,o,'pine');p.tone(o,'indigo',0,.9,0,-.1,.5);p.clip(o,()=>{for(let k=0;k<5;k++)p.line(p.open([[-1.9,.35-k*.16],[-.8,.7-k*.16],[0,.55-k*.16],[.8,.74-k*.16],[1.9,.3-k*.16]],20),'cream',.012,.35)})});
  A('lily',[-.36,0,.36,.6],p=>{for(const[x,y]of[[-.22,.4],[.02,.5],[.24,.37]]){p.line(p.open([[x*.4,0],[x*.8,y*.6],[x,y]],8),'pine',.024);for(let i=0;i<5;i++){const a=Math.PI/2+(i-2)*.55,q=new Path2D,C=Math.cos(a),S=Math.sin(a);q.moveTo(x,y-.03);q.quadraticCurveTo(x+C*.07-S*.045,y+S*.07+C*.045,x+C*.145,y+S*.13);q.quadraticCurveTo(x+C*.07+S*.045,y+S*.07-C*.045,x,y-.03);flat(p,q,i%2?'gold':'rose')}}for(const s of[-1,1])p.line(p.open([[0,0],[s*.12,.2],[s*.28,.16]],8),'moss',.035)},{m:.026,th:.03});
  A('daisy',[-.34,0,.34,.52],p=>{for(const[x,y,s]of[[-.2,.32,.12],[.05,.4,.13],[.23,.27,.1]]){p.line(p.open([[x*.4,0],[x,y]],6),'pine',.022);for(let i=0;i<9;i++){const a=i/9*6.283,q=new Path2D;q.ellipse(x+Math.cos(a)*s*.62,y+Math.sin(a)*s*.62,s*.42,s*.2,a,0,6.284);p.fill(q,i%2?'rose':'gold',{reg:0})}flat(p,p.circle(x,y,s*.34),'brown')}},{m:.024,th:.03});
  A('bush',[-.5,0,.5,.42],p=>{const g=cloud(.95,.4,33);flat(p,g.path(0),'moss');p.tone(g.path(0),'pine',0,.35,0,-.05,.8)},{m:.026});
  A('grass',[-.5,0,.5,.32],p=>{const r=rng(3),q=[[-.5,0]];for(let i=0;i<11;i++){const x=-.5+(i+.5)/11,k=r.in(.17,.31),b=r.in(-.05,.05);q.push([x-.034,.06],[x+b,k],[x+.034,.06])}q.push([.5,0]);const o=p.poly(q);flat(p,o,'moss');p.tone(o,'pine',0,.25,0,-.03,.8)},{m:.022,th:.03});
  A('tent',[-.5,0,.5,.62],p=>{flat(p,p.poly([[-.46,0],[0,.58],[.46,0]]),'gold');flat(p,p.poly([[-.14,0],[0,.42],[.14,0]]),'indigo');for(const s of[-1,1])flat(p,p.poly([[s*.2,0],[s*.32,0],[0,.58]]),'cream')},{m:.026});
  A('flags',[-.95,0,.95,.75],p=>{for(const x of[-.9,.9])p.line(p.poly([[x,0],[x,.7]],false),'brown',.03);const f=x=>.68-.16*(1-(x/.9)**2);p.line(p.poly(Array.from({length:21},(_,i)=>[-.9+i*.09,f(-.9+i*.09)]),false),'indigo',.012);for(let i=0;i<8;i++){const x=-.77+i*.22;flat(p,p.poly([[x-.07,f(x)],[x+.07,f(x)],[x,f(x)-.16]]),['rose','gold','sea','moss'][i%4])}},{m:.022,th:.03});
  // 海上：雙心石滬、漁船、海龜、飛魚、海豚
  A('hearts',[-1.05,-.62,1.05,.62],p=>{const h=(x,y,s,f)=>{const q=new Path2D;q.moveTo(x,y-s*.75);q.bezierCurveTo(x-s*1.35,y-s*.05,x-s*.75,y+s*.95,x,y+s*.38);q.bezierCurveTo(x+s*.75,y+s*.95,x+s*1.35,y-s*.05,x,y-s*.75);return q};for(const[x,y,s]of[[-.36,.05,.56],[.42,-.06,.44]]){const q=h(x,y,s);flat(p,q,'sea');p.tone(q,'white',x-.3,y-.3,x+.2,y+.4,.5);p.line(q,'indigo',.10);p.c.setLineDash([.05,.035]);p.line(q,'sand',.055);p.c.setLineDash([])}},{m:.02,th:.05,flat:true});
  A('boat',[-.6,0,.6,.72],p=>{flat(p,p.poly([[-.56,.26],[.58,.32],[.4,.02],[-.42,.02]]),'rose');p.line(p.poly([[-.53,.22],[.55,.27]],false),'cream',.035);flat(p,bg(p,-.28,.27,.06,.52),'white');flat(p,bg(p,-.22,.34,-.09,.45),'indigo');flat(p,bg(p,-.04,.34,.03,.45),'indigo');flat(p,bg(p,-.33,.51,.11,.56),'sea');p.line(p.poly([[.2,.3],[.2,.68]],false),'brown',.022);flat(p,p.poly([[.2,.68],[.42,.6],[.2,.53]]),'gold')},{m:.026,th:.04});
  A('turtle',[-.34,-.3,.34,.3],p=>{for(const[x,y,a]of[[.2,.17,.7],[-.2,.17,2.4],[.19,-.17,-.7],[-.19,-.17,-2.4]]){const q=new Path2D;q.ellipse(x,y,.13,.055,a,0,6.284);flat(p,q,'moss')}flat(p,p.circle(.29,0,.06,.05),'moss');const o=p.circle(0,0,.22,.18);flat(p,o,'pine');for(const[x,y]of[[0,0],[.11,.06],[-.11,.06],[.1,-.08],[-.1,-.08]])p.line(p.circle(x,y,.05,.045),'gold',.016)},{m:.022,th:.03,flat:true});
  A('ffish',[-.42,-.24,.42,.3],p=>{const b=p.soft([[-.3,0],[-.05,.09],[.24,.05],[.38,0],[.24,-.06],[-.05,-.08]]);flat(p,p.poly([[-.24,.0],[-.42,.16],[-.36,0],[-.42,-.13]]),'deep');flat(p,p.poly([[.12,.03],[-.12,.3],[-.2,.14],[-.02,.03]]),'white');for(const k of[.33,.66])p.line(p.poly([[.12,.03],[-.12-.08*k,.3-.16*k]],false),'deep',.014);flat(p,b,'deep');p.tone(b,'white',0,0,0,-.09,.8);flat(p,p.circle(.27,.012,.018),'cream')},{m:.024,th:.03});
  A('dolphin',[-.55,0,.55,.5],p=>{const o=p.soft([[-.5,.05],[-.32,.32],[0,.46],[.3,.36],[.52,.12],[.36,.18],[.16,.24],[-.1,.2],[-.3,.02]]);flat(p,p.poly([[-.02,.42],[-.12,.5],[.1,.43]]),'deep');flat(p,o,'indigo');p.tone(o,'white',.1,.32,0,.12,.45);flat(p,p.circle(.34,.27,.015),'indigo');p.line(p.open([[-.52,.02],[-.2,.07],[.1,.01],[.5,.06]],12),'white',.045)},{m:.024,th:.035});
  A('goat',[-.36,0,.38,.52],p=>{for(const x of[-.2,-.1,.1,.2])flat(p,bg(p,x-.025,0,x+.025,.17),'brown');flat(p,p.soft([[-.3,.14],[-.31,.33],[-.1,.38],[.2,.35],[.26,.18],[0,.1]]),'cream');flat(p,p.soft([[.16,.3],[.2,.45],[.31,.43],[.35,.32],[.27,.27]]),'cream');for(const s of[0,.06])p.line(p.open([[.21+s,.43],[.17+s,.5],[.1+s,.5]],6),'brown',.022);flat(p,p.circle(.28,.37,.014),'indigo');p.line(p.poly([[.31,.28],[.3,.21]],false),'cream',.025)},{m:.024,th:.035});
  A('parasol',[-.46,0,.46,.86],p=>{p.line(p.poly([[.05,0],[0,.62]],false),'brown',.028);const o=dome(p,0,.5,.44,.32);flat(p,o,'rose');p.clip(o,()=>{for(const x of[-.24,.24])flat(p,p.poly([[x-.09,.48],[x+.09,.48],[0,.84]]),'cream')});flat(p,p.circle(0,.83,.025),'gold')},{m:.026,th:.04});
  A('board',[-.12,0,.12,.72],p=>{const o=p.soft([[-.08,0],[-.1,.3],[-.06,.62],[0,.72],[.06,.62],[.1,.3],[.08,0]]);flat(p,o,'gold');p.line(p.poly([[0,.02],[0,.68]],false),'rose',.024);p.line(p.poly([[-.09,.3],[.09,.3]],false),'sea',.05)},{m:.024,th:.03});
  A('coral',[-.3,0,.3,.46],p=>{for(const[l,k]of[[[[0,0],[-.05,.2],[-.2,.36]],'rose'],[[[0,.05],[.04,.25],[-.02,.44]],'rose'],[[[0,.05],[.14,.2],[.23,.34]],'pink'],[[[-.06,.16],[-.2,.2],[-.26,.28]],'pink']])p.line(p.open(l,8),k,.06)},{m:.024,th:.03});
  A('kite',[-.3,-.62,.3,.34],p=>{flat(p,p.poly([[0,.32],[.26,.02],[0,-.32],[-.26,.02]]),'rose');flat(p,p.poly([[0,.32],[.26,.02],[0,.02]]),'gold');flat(p,p.poly([[0,-.32],[-.26,.02],[0,.02]]),'sea');p.line(p.open([[0,-.32],[.08,-.42],[-.05,-.5],[.04,-.6]],10),'indigo',.02);for(const[x,y]of[[.06,-.42],[-.03,-.52]])flat(p,p.poly([[x-.05,y+.03],[x+.05,y-.03],[x+.05,y+.03],[x-.05,y-.03]]),'gold')},{m:.022,th:.028});
  B('puff0',[-.85,-.02,.85,.7],p=>{const g=cloud(1.62,.64,93,{flat:.2});if(p.ghost)p.key(g.path(0),'indigo').fill(g.path(-.024),'white',{reg:0});else p.fill(g.path(0),'white',{reg:0});p.tone(g.path(0),'sea',0,.5,0,-.1,.5);p.clip(g.path(-.01),()=>{for(const[x,y,k]of g.C)if(y>.22){const q=new Path2D;for(let t=0;t<=30;t++){const a=t/30*9+x*3,R=k*.78*(1-t/36);t?q.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R):q.moveTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}p.line(q,'sea',.016,.8)}})},{th:.045});
  A('gull',[-.4,-.12,.4,.24],p=>{for(const s of[-1,1]){const q=new Path2D;q.moveTo(0,-.02);q.quadraticCurveTo(s*.16,.24,s*.38,.12);q.quadraticCurveTo(s*.2,.12,0,-.1);flat(p,q,'white');p.line(p.poly([[s*.3,.14],[s*.38,.12]],false),'indigo',.03)}flat(p,p.circle(0,-.03,.07,.06),'white');flat(p,p.poly([[-.02,-.08],[.02,-.08],[0,-.12]]),'gold')},{m:.022,th:.028});
  const plane=p=>{flat(p,p.poly([[.46,.16],[-.42,.22],[-.16,.04]]),'white');flat(p,p.poly([[.46,.16],[-.16,.04],[-.24,-.16]]),'cream');flat(p,p.poly([[.46,.16],[-.16,.04],[-.06,-.08]]),'sea');p.line(p.poly([[.46,.16],[-.16,.04]],false),'indigo',.012)};
  A('plane',[-.44,-.2,.48,.26],plane,{m:.022,th:.02});A('planeS',[-.23,-.11,.25,.14],p=>{p.c.scale(.5,.5);plane(p)},{m:.014,th:.018});
  // 前緣的海浪
  for(let i=0;i<2;i++)B('wave'+i,[-6.7,0,6.7,.6],p=>{const n=i?20:15,w=13.4/n,q=new Path2D;q.moveTo(-6.7,0);q.lineTo(-6.7,.22);for(let j=0;j<n;j++){const x=-6.7+j*w,h=i?.32:.5;q.bezierCurveTo(x+w*.30,.20,x+w*.42,h,x+w*.72,h);q.bezierCurveTo(x+w*.92,h,x+w*.86,h*.52,x+w*.70,h*.62);q.quadraticCurveTo(x+w*.80,.20,x+w,.22)}q.lineTo(6.7,0);q.closePath();flat(p,q,i?'sea':'deep');p.tone(q,i?'deep':'indigo',0,.45,0,-.05,.6);p.clip(q,()=>{for(const y of[.06,.13])p.line(p.poly(Array.from({length:90},(_,j)=>[-6.7+j*.151,y+.022*Math.sin(j*.9+i)]),false),'white',.013,.6)})},{m:.026});
  A('shell',[-.12,-.09,.12,.1],p=>{const o=p.soft([[-.1,.02],[-.06,.09],[.06,.09],[.1,.02],[.03,-.08],[-.03,-.08]]);flat(p,o,'pink');for(const x of[-.05,0,.05])p.line(p.poly([[x*.3,-.07],[x,.07]],false),'rose',.01)},{m:.013,th:.02});
  A('foam',[-.13,-.05,.13,.05],p=>{const q=new Path2D;q.ellipse(0,0,.12,.035,0,0,6.284);p.fill(q,'white',{reg:0})},{m:.006,th:.01});
  A('star',[-.13,-.13,.13,.13],p=>{const q=[];for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,s=i%2?.05:.12;q.push([Math.cos(a)*s,Math.sin(a)*s])}flat(p,p.soft(q),'gold')},{m:.013,th:.02});
  // 坐在紙飛機上的小學生
  A('kid',[-.72,0,.72,1.1],p=>{for(const s of[-1,1]){flat(p,p.poly([[0,.34],[s*.70,.42],[s*.12,.1]]),s<0?'white':'cream');flat(p,p.poly([[0,.34],[s*.16,.10],[0,.0]]),'sea')}p.line(p.poly([[0,.34],[0,0]],false),'indigo',.014);const c=p.poly([[-.16,.3],[.16,.3],[.14,.66],[-.14,.66]]);flat(p,c,'white');for(const s of[-1,1])flat(p,p.taper([[s*.13,.62],[s*.27,.52],[s*.33,.40]],.09,.07),'white');flat(p,p.poly([[-.17,.28],[.17,.28],[.16,.38],[-.16,.38]]),'indigo');
    const b=p.soft([[-.14,.36],[-.155,.52],[-.12,.66],[.12,.66],[.155,.52],[.14,.36]]);flat(p,b,'gold');p.line(bg(p,-.09,.40,.09,.5),'brown',.012);p.line(p.poly([[-.14,.56],[.14,.56]],false),'brown',.014);flat(p,p.soft([[-.19,.72],[-.21,.84],[-.1,.94],[.1,.94],[.21,.84],[.19,.72],[0,.69]]),'indigo');const h=p.soft([[-.34,.83],[-.2,.88],[-.17,1.02],[0,1.07],[.17,1.02],[.2,.88],[.34,.83],[0,.80]]);flat(p,h,'sand');p.tone(h,'brown',0,1,0,.8,.4);p.line(p.open([[-.19,.89],[0,.87],[.19,.89]],8),'rose',.045)},{m:.034,th:.05})}

const D=(z0,z1,h)=>({z0,z1,h});
const R=[{x:-4.0,z:2.3,rx:3.0,rz:2.75,sheet:[4.4,3.4,0],drape:D(3.15,.7,2.3)},{x:3.9,z:2.3,rx:3.0,rz:2.75,sheet:[4.4,3.4,0],drape:D(3.6,1.2,2.3)},{x:4.35,z:-2.7,rx:3.0,rz:2.9,sheet:[4.1,3.2,0],drape:D(-1.4,-3.9,2.05)},{x:-4.35,z:-2.7,rx:3.0,rz:2.9,sheet:[4.1,3.2,0],drape:D(-1.4,-3.9,2.05)},{x:0,z:-.3,rx:3.0,rz:3.7,sheet:[4.1,3.4,0],drape:D(1.2,-1.8,2.6)}].map(z=>({...z,tape:INK.gold}));
/** 升空高度：樹立起時離開海面一點，滿開時飛到最高 */
const UP=[[4,5,10,1.0],[12,13,15,.95],[29,30,45,.9],[59,60,75,.9],[19,20,90,1.5]];
const lift=(i,q)=>{const[a,b,c,h]=UP[i];return h*(.52*smooth(ramp(q,a+.35,b))+.48*smooth(ramp(q,b,c)))};

function setup(i,k){const[x0,z0,rx,rz]=ISLE[i],b0=k.s.open[1]+.3,top=.165,Y=(x,z)=>((x-x0)/rx)**2+((z-z0)/rz)**2<.98?top:k.page(x),t=hand(k,Y);
  k.put('g-isle'+i,{x:x0,y:.03,z:z0,flat:true,b:-9,end:[b0,b0+.6]});k.put('isle'+i,{x:x0,y:.035,z:z0,flat:true,b:b0,w:1.2});
  for(const[d,s,y,f]of[[.50,.86,1,0],[.76,.66,.86,1],[.93,.40,.6,0]])k.put('under'+i,{x:x0+(f?.1:-.05),y:.06,z:z0+rz*d,tilt:.1,flip:f,s,sy:y/s,b:k.s.rise[0]+.2,w:.8});
  // 放在海面上的東西不跟著升空
  t.sea=(n,x,z,o={})=>{k.put(n,{x,y:k.page(x)+(o.flat?.008:-.005),z,w:.9,ground:true,...o});return t};
  /** 掛在半空：繩子或細桿連到島上 */
  t.hang=(n,x,y,z,o={})=>{const Yy=(k.upright?y*1.12:y),base=[x,Y(x,z),z],g=o.ghost;if(g)k.put('g-'+n,{x,y:base[1]+Yy,z:z-.03,...o,b:-9,base,end:[o.b,o.b+.35]});k.put('stick',{x,y:base[1],z:z-.02,sy:Yy+.05,tilt:0,...o,s:1,base});k.put(n,{x,y:base[1]+Yy,z,w:.9,...o,base});return t};return t}
const small=(t,L)=>{for(const[a,x,z,b,f,s]of L)t.stand(a,x,z,{b,w:1,flip:f,tab:'S',s:s||.9})};

// 第 1 區：台東鹿野高台
R[0].build=k=>{const t=setup(0,k);t.pair('hillG',-4.0,.98,{b:2.6,tab:'L',s:1.0});
  t.build(-4.1,1.55,[['b0',0,.18,0]],k.s.rise,1.62,'M');
  t.hang('b1',-5.45,1.15,1.35,{b:6.2,s:1.05,ghost:1}).hang('b2',-2.75,1.45,1.3,{b:7.4,s:1.08,ghost:1}).hang('b3',-4.75,2.55,1.05,{b:8.6,s:.8}).hang('b2',-3.2,2.85,.95,{b:9.4,s:.62});
  small(t,[['tent',-5.05,2.15,3.4],['flags',-3.4,2.05,6.6,0,.85],['lily',-5.5,1.95,4],['lily',-2.75,2.0,5.4,1],['lily',-4.5,2.45,6.4],['lily',-3.6,2.55,8,1],['bush',-5.6,1.5,3],['bush',-2.55,1.6,3.6,1],['grass',-4.0,2.6,4.4],['grass',-5.0,2.45,7.6,1],['daisy',-3.05,2.4,8.8]]);
  t.sea('dolphin',-5.2,3.75,{b:7,s:.95}).sea('boat',-2.35,3.3,{b:5.6,s:.75}).sea('foam',-4.4,3.5,{flat:true,b:3}).sea('foam',-3.1,3.85,{flat:true,b:4}).sea('star',-5.9,3.3,{flat:true,b:4.5,s:1.4});
  t.stamp(-3.0,.9,2.95,0);t.pair('sign0',-5.3,2.62,{b:4.25,tab:'S'})};
// 第 2 區：澎湖灣
R[1].build=k=>{const t=setup(1,k);t.pair('basalt',5.0,1.05,{b:11.8,tab:'L',s:1.05});
  t.build(3.85,1.35,[['light1',0,0,0]],k.s.rise,1.06,'M');
  t.pair('house',2.85,1.65,{b:12.6,tab:'M',s:.95}).pair('hut',4.95,1.8,{b:13.6,tab:'M',s:.88});
  small(t,[['daisy',3.4,2.3,12.4],['daisy',4.4,2.35,13],['daisy',5.35,2.2,13.8,1],['daisy',2.45,2.1,14.2],['grass',3.9,2.55,12.8],['bush',5.6,1.6,12.2],['bush',2.3,1.45,12.5,1],['daisy',3.0,2.5,14.6,1],['board',4.55,1.95,14.4]]);
  t.hang('gull',3.0,2.6,1.2,{b:13.4,s:.95}).hang('gull',4.75,2.95,1.1,{b:14.3,s:.8,flip:1}).hang('kite',5.6,2.3,1.5,{b:14.8,s:.9});
  t.sea('hearts',3.55,3.62,{flat:true,b:11.6,w:1.4,s:1.02}).sea('boat',5.35,3.45,{b:12.7,s:.9}).sea('turtle',2.2,3.95,{flat:true,b:13.2,ry:.5}).sea('turtle',4.9,4.05,{flat:true,b:14.2,ry:2.6,s:.8}).sea('shell',2.05,3.4,{flat:true,b:13}).sea('foam',4.6,3.2,{flat:true,b:12});
  t.stamp(2.9,.5,3.7,1,-.05);t.pair('sign1',5.35,2.68,{b:12.25,tab:'S'})};
// 第 3 區：墾丁海岸
R[2].build=k=>{const t=setup(2,k);t.pair('sail',5.65,-2.75,{b:24,w:1.2,tab:'M',s:1.0});
  t.build(3.55,-2.75,[['palms',0,0,0]],k.s.rise,1.02,'M');t.pair('light2',4.7,-3.05,{b:33,w:1.4,tab:'M',s:.9});
  small(t,[['parasol',4.15,-2.0,31],['parasol',5.2,-1.95,36,1,.85],['board',4.6,-2.15,34],['board',4.75,-2.1,35,1],['coral',3.0,-2.1,26],['coral',5.75,-2.15,28,1],['bush',2.85,-2.65,23],['bush',5.0,-2.75,25,1],['hut',2.75,-3.0,39,0,.85],['daisy',3.5,-1.95,38],['lily',5.7,-2.4,42]]);
  t.hang('kite',2.7,2.4,-3.0,{b:40,s:1}).hang('gull',5.9,2.2,-3.0,{b:37,s:.9}).hang('kite',5.3,2.9,-3.2,{b:44,s:.85,flip:1});
  t.sea('ffish',2.35,-1.3,{b:29,s:.9,y:.25}).sea('dolphin',5.75,-1.05,{b:32,s:.8}).sea('star',3.3,-1.15,{flat:true,b:27,s:1.5}).sea('shell',4.3,-1.2,{flat:true,b:30,s:1.4}).sea('turtle',2.55,-.75,{flat:true,b:41,ry:1.2});
  t.stamp(3.6,.74,-1.24,2);t.pair('sign2',5.65,-1.68,{b:29.2,tab:'S'})};
// 第 4 區：蘭嶼
R[3].build=k=>{const t=setup(3,k);t.pair('peak',-4.55,-3.2,{b:50,w:1.8,tab:'L',s:1.12});
  t.build(-4.0,-2.3,[['tatala',0,0,0]],k.s.rise,1.02,'L');t.pair('hut',-2.85,-2.85,{b:63,w:1.2,tab:'M',s:.85}).pair('hut',-5.75,-2.75,{b:67,w:1.2,tab:'M',s:.8});
  small(t,[['goat',-5.35,-2.15,61],['goat',-2.85,-2.2,66,1,.85],['bush',-5.6,-2.4,52],['bush',-3.0,-2.55,54,1],['lily',-4.75,-1.85,58],['lily',-3.35,-1.9,64,1],['grass',-4.1,-1.8,56],['daisy',-5.2,-1.85,70],['coral',-2.65,-2.35,72]]);
  t.hang('ffish',-5.4,1.75,-2.6,{b:62,s:1.05}).hang('ffish',-3.0,2.2,-2.9,{b:65,s:1.1,flip:1}).hang('ffish',-4.3,2.65,-3.0,{b:69,s:1}).hang('ffish',-5.9,2.5,-3.1,{b:73,s:.9});
  t.sea('boat',-2.35,-1.15,{b:57,s:.75}).sea('ffish',-5.85,-1.0,{b:60,s:.85,y:.25}).sea('foam',-4.7,-1.1,{flat:true,b:51}).sea('star',-3.2,-1.15,{flat:true,b:55,s:1.4}).sea('dolphin',-3.95,-.85,{b:71,s:.75});
  t.stamp(-3.6,.74,-1.24,3);t.pair('sign3',-5.65,-1.68,{b:59.2,tab:'S'})};
// 中央：飛行島
R[4].build=k=>{const t=setup(4,k),z=-.95;
  k.put('rainbow',{x:0,y:.16,z:-1.55,b:88.9,w:1,pivot:[0,.16,-1.55]});
  t.build(-.35,z,[['mill',0,0,0],['rotor',0,2.2,.16]],k.s.rise,1.12,'L');
  t.pair('house',1.05,-.55,{b:18,tab:'M',s:1.0}).pair('tree',1.45,-1.15,{b:26,w:3,tab:'M',s:.98}).pair('hut',-1.5,-.55,{b:35,w:2,tab:'M',s:.92}).pair('tree',-1.6,-1.2,{b:50,w:4,tab:'M',s:.8,flip:1});
  small(t,[['bush',-1.0,-.2,16.8],['bush',1.65,-.1,17.2,1],['lily',.35,.1,17.6],['daisy',-.55,.2,18.2],['daisy',.9,.15,24],['lily',-1.35,.05,33,1],['flags',.3,-.25,41,0,.9],['grass',-.05,.35,17],['grass',1.25,.3,19,1],['goat',.55,.4,56],['parasol',-.85,.35,65,0,.8]]);
  t.hang('b0',1.95,2.35,-1.3,{b:48,w:3,s:.72}).hang('b3',-2.05,2.55,-1.35,{b:62,w:3,s:.7}).hang('b1',1.0,3.05,-1.4,{b:71,w:3,s:.62}).hang('kite',-1.25,3.3,-1.2,{b:78,w:2,s:.95}).hang('gull',.45,3.6,-1.3,{b:83,w:2,s:.9});
  t.stamp(-.1,.75,1.3,4,.04);
  // 後段：海面熱鬧起來，把五座島連成一片
  [['boat',-1.5,2.35,76,0,.8],['dolphin',.9,2.9,77.5,0,.85],['boat',1.2,3.75,79,1,.7],['ffish',-.6,3.35,80.5,0,.85],['dolphin',-2.3,.45,82,1,.8],['boat',5.9,.15,83,1,.75],['ffish',2.55,.65,84,1,.85],['boat',-5.9,.1,85,0,.75],['dolphin',-4.0,-.15,86.5,0,.75],['ffish',4.0,-.05,87.5,0,.8],['ffish',-1.25,4.0,88.4,1,.8]].forEach(([n,x,zz,b,f,s])=>t.sea(n,x,zz,{b,flip:f,s,...(n==='ffish'?{y:.25}:{})}));
  t.sea('turtle',-.2,4.05,{flat:true,b:78.5,ry:.9}).sea('turtle',2.35,1.35,{flat:true,b:81,ry:2.2,s:.85}).sea('hearts',-1.35,3.0,{flat:true,b:84.5,s:.55,ry:.2});
  t.pair('sign4',1.72,.28,{b:18.9,tab:'S'})};

const STOPS=[[-2.35,3.0],[2.0,3.05],[.3,1.55],[4.05,-1.0],[-4.05,-1.0]];
const PATHS=[{pts:[[-2.9,3.2],[-1.8,3.75],[-.5,3.35],[.55,3.5],[1.2,3.4]],sew:[8,10],r:0},{pts:[[1.2,3.4],[1.55,3.3],[1.85,3.05]],sew:[11,12.5],r:1},{pts:[[1.85,2.8],[1.5,2.2],[.95,2.3],[.45,1.8]],sew:[13,15],r:1},
  {pts:[[.75,1.7],[1.6,1.6],[2.35,.8],[2.3,-.1],[2.9,-.7],[3.7,-.9]],sew:[21,27],r:2},{pts:[[3.7,-1.05],[2.6,-1.35],[1.2,-1.95],[-1.2,-1.95],[-2.6,-1.25],[-3.7,-1.0]],sew:[46,53],r:3},{pts:[[-3.7,-.8],[-2.75,-.2],[-2.35,.9],[-1.3,1.75],[-.25,1.85]],sew:[76,84],r:3}];
const up=a=>a.map(([x,z])=>[x,-z]);
async function map(p,W,D,color,rest){const all=bg(p,-W,-D,W,D),r=rng(8);
  if(color){p.fill(all,'#55bcc8',{reg:0});p.tone(all,'deep',0,-2,0,D,.55);for(let i=0;i<150;i++){const x=r.in(-W,W),y=r.in(-D,D),q=p.soft(blob(r.in(.4,1.5),r.in(.2,.6),i,.2).pts(18).map(([a,b])=>[x+a,y+b]));p.c.globalAlpha=.12;p.c.fillStyle=r()<.55?p.ink.white:p.ink.deep;p.c.fill(q);p.c.globalAlpha=1}await rest();
    for(const[x,z,rx,rz,,s]of ISLE){for(const[k,c,a]of[[1.42,'#8fdcd6',.55],[1.22,'#c5efe2',.6]]){const q=p.soft(blob(rx*k,rz*k,s,.06).pts(50).map(([u,v])=>[x+u,-z-.12-v]));p.c.globalAlpha=a;p.c.fillStyle=c;p.c.fill(q);p.c.globalAlpha=1}}
    for(let i=0;i<190;i++){const x=r.in(-6.4,6.4),y=r.in(-4.7,4.7),s=r.in(.07,.15);p.line(p.open([[x-s,y],[x-s*.4,y+.035],[x,y],[x+s*.6,y+.035],[x+s,y]],8),i%4?'white':'indigo',.014,.55)}}
  await rest();for(let x=-6;x<=6;x+=1.5)p.line(p.poly([[x,-D],[x,D]],false),'indigo',.008,.12);for(let y=-4.5;y<=4.5;y+=1.5)p.line(p.poly([[-W,y],[W,y]],false),'indigo',.008,.12);
  for(const[x,y,a,b,s]of[[-1.2,4.2,1.5,1.0,3],[6.2,-.2,1.2,1.2,5],[.6,-4.5,1.6,.8,7],[-6.3,.6,1.4,.9,8],[.2,.3,3.0,2.0,12]])for(let k=2;k<7;k++)p.line(p.soft(blob(a*k*.22,b*k*.22,s,.09).pts(40).map(([u,v])=>[x+u,y+v])),color?'white':'indigo',.012,color?.3:.2);
  await rest();for(const{pts:t}of PATHS){const q=p.open(up(t),40);if(color)p.line(q,'white',.24,.35);p.c.setLineDash([.13,.13]);p.line(q,'indigo',.018,.5);p.c.setLineDash([])}
  for(const[x,z]of STOPS){const o=p.circle(x,-z,.40,.36);if(color){p.fill(o,'cream',{reg:0});p.line(o,'rose',.045);p.line(p.circle(x,-z,.31,.275),'rose',.014)}else{p.c.setLineDash([.09,.07]);p.line(o,'indigo',.018,.5);p.c.setLineDash([])}}
  // 風向玫瑰
  const X=.35,Y=-4.05,k=color?'white':'indigo';for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/2,l=i%2?.28:.46,C=Math.cos(a),S=Math.sin(a);p.fill(p.poly([[X+C*l,Y+S*l],[X-S*.07,Y+C*.07],[X,Y]]),i?k:'rose',{reg:0});p.line(p.poly([[X+C*l,Y+S*l],[X+S*.07,Y-C*.07],[X,Y]]),i?k:'rose',.014)}p.line(p.circle(X,Y,.55),k,.018,.7);
  for(const[m,w]of[[.2,.03],[.28,.011]])p.line(bg(p,-W+m,-D+m,W-m,D-m),'gold',w,.95)}

export default {
  name:'飛行島',seed:47,seedAt:[-3.6,3.1],ready:90,regions:R,ink:INK,arts,paths:PATHS,lift,
  // 夏天的正中午：天藍桌面、明亮陽光
  mood:{lift:.74,fog:'#a9d9ec',table:'#8ccbe4',paper:'#fbf5e6',cover:'#d9523a',gold:INK.gold,glow:'#ffd873',veil:[1,1.02,1.05],lamp:{color:'#fff3da',power:4.6,from:[-9,15,10],aim:[.2,.5,-.4],angle:.68},sky:'#dcedff',bounce:'#a9d3cf',skyPower:1.9,softness:.9,grade:[1.0,1.02,.28],ui:{bg:'#a9d9ec',ink:'#173f66',chip:'#fffaf0',full:'#ffe3a1',line:'#23558a44',hot:'#e0573d',dot:'#d9702a'}},
  bounds:(q,u)=>{const e=(u?4.2:.42)+(u?1.2:1.0)*smooth(ramp(q,60,88));return[[-.8,4.0+e,-1.2],[.8,4.0+e,-1.2],[4.2,3.7+e,-4.8],[-5.5,2.8+e,-4.7],[6.2,2.9+e,-4.7]]},
  page:(p,W,D,rest)=>map(p,W,D,false,rest),ground:(p,W,D,rest)=>map(p,W,D,true,rest),
  places:['鹿野','澎湖','墾丁','蘭嶼','飛行島'],stops:[[-2.9,3.2],[1.85,3.0],[3.6,-.95],[-3.6,-.95],[.3,1.7]],
  words:{lock:'最大的島還在海底。先讓四座島都升空，',full:'已經飛到最高了',open:'中央的飛行島解鎖了！'},
  lines:[['高台的草長起來了，風正好。','第一顆熱氣球醒了，整座島跟著離開海面。','鹿野高台升空。五顏六色的球，把天空裝滿了。'],['灣裡的石滬，圍住一小片安靜的海。','燈塔站直了身子，替船看著回家的路。','澎湖灣升空。兩顆心，在海面上靠得很近。'],['沙灘先暖了，椰子樹還在伸懶腰。','椰子樹長高了，影子剛好夠一個人躲太陽。','墾丁海岸升空。連風箏都追不上它。'],['山腳下，有人正在替船身上色。','拼板舟翹起船頭，等著下一道浪。','蘭嶼升空。飛魚跟在旁邊，以為那是天空的船。'],['四座島都飛起來了，中間的海開始冒泡。','最大的島浮出來，風車轉了第一圈。','全部升空。這一整片天空，是你一點一點托起來的。']],
  cover(p,w,h){const all=bg(p,0,0,w,h);p.fill(all,'#d9523a',{reg:0});p.tone(all,'gold',0,h,w,0,.35);for(const[m,l]of[[.42,.055],[.54,.018]])p.line(bg(p,m,m,w-m,h-m),'cream',l);const cx=w/2,cy=h*.63,put=(n,x,y,s)=>{p.c.save();p.c.translate(x,y);p.c.scale(s,s);VIEW[n][1](p);p.c.restore()};
    p.fill(p.circle(cx,cy,1.8),'sea',{reg:0});p.tone(p.circle(cx,cy,1.8),'cream',0,cy+1.6,0,cy-1.8,.6);p.clip(p.circle(cx,cy,1.8),()=>put('cumulo',cx+.3,cy-1.9,.55));p.line(p.circle(cx,cy,1.8),'cream',.045);
    const u=p.poly([[cx-1.25,cy-.72],[cx-.8,cy-1.2],[cx-.45,cy-1.35],[cx-.1,cy-1.8],[cx+.3,cy-1.4],[cx+.75,cy-1.15],[cx+1.25,cy-.72]]);p.fill(u,'brown',{reg:0});p.tone(u,'indigo',0,cy-.7,0,cy-1.8,.5);const g=p.circle(cx,cy-.7,1.3,.26);p.fill(g,'moss',{reg:0});p.line(g,'sand',.05);put('tree',cx+.72,cy-.72,.55);put('mill',cx-.12,cy-.72,.72);put('rotor',cx-.12,cy+.86,.72);put('hut',cx-.85,cy-.74,.55);put('b0',cx+1.25,cy+.45,.62);put('b1',cx-1.45,cy+.75,.48);
    p.text(T,'飛行島',w/2,h*.225,1.28,'cream',.12);p.line(p.poly([[w*.3,h*.185],[w*.7,h*.185]],false),'cream',.03)},
  scenery({r,put,page,upright,play}){const big=upright?1.32:1,at=(n,x,y,z,o={})=>{if(upright)y*=1.28;const base=[x,page(x),z];put('stick',{x,y:page(x)-.02,z,sy:y,tilt:0,...o,s:1,base});put(n,{x,y,z:z+.04,...o,base})},
      duo=(n,z,b,x=0,o={})=>{put('g-'+n,{x,y:0,z,tilt:0,...o,end:[b+.6,b+.9]});put(n,{x,y:0,z:z+.03,tilt:0,...o,b,w:.8,pivot:[x,0,z]})};
    duo('sun',-4.95,19.2,3.3,{y:3.0*big,s:.95,base:[3.3,0,-4.95],r:4,ground:true});duo('cumulo',-4.85,19.1,-1.1,{s:1.05,sy:big,r:4,ground:true});duo('range',-4.62,9);duo('wave0',4.6,4.1);duo('wave1',4.8,4.3);
    // 一架小紙飛機就是「種子」
    put('planeS',{x:-3.6,y:page(-3.6)+.12,z:3.05,s:1.9,r:0,ground:true,end:[2.4,3.4]});if(play)[[2.9,3.2,1,11],[4.0,-1.2,2,21],[-3.75,-1.2,3,46],[-.15,1.35,4,15.5]].forEach(([x,z,i,b])=>{const e=[4.2,12.05,29.05,59.05,19.05][i];put('plane',{x,y:page(x)+.18,z,s:1.15,r:i,ground:true,b,w:.8,end:[e,e+.5]})});
    at('puff0',-5.2,2.75,-4.95,{s:1.1});at('puff0',5.7,2.2,-4.9,{flip:1,s:1.0});at('puff0',1.9,3.75,-4.98,{s:.75,b:16});
    for(const[n,x,y,b,s,f]of[['gull',-3.9,3.55,7,1],['plane',-6.0,3.45,10,1.05],['gull',.9,3.75,14,.95,1],['plane',5.0,3.75,17,1.0,1],['gull',6.2,3.2,28,.9],['b2',-3.0,3.1,36,.55],['plane',-1.6,3.9,43,.95],['b1',4.9,2.7,58,.6],['gull',-5.4,3.9,66,.85,1],['b3',-4.6,3.2,74,.6],['plane',2.2,4.3,81,1,1],['kite',6.3,3.8,86,1],['b0',-.4,3.75,89.1,.62]])at(n,x,y,-4.9,{b,s,flip:f});
    const walk=play?hopper(play,page):walker(PATHS,page);put('kid',{x:0,y:0,z:0,b:.6,w:.5,lift:.3,ground:true,tilt:-.06,s:upright?1.4:1.22,walk});
    strew(put,r,page,['foam','shell','foam','star','foam'],{n:120,from:3,to:89,size:[.8,1.2],skip:(x,z)=>ISLE.some(([a,b,c,d])=>((x-a)/c)**2+((z-b)/d)**2<1.25)});
    flurry(put,r,['planeS','plane','star','planeS'],{n:130,rise:true,size:[.9,1.5]})}
};
