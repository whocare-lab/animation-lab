// 飛行島・長地圖：鹿野高台 → 澎湖灣 → 飛行島 → 墾丁海岸 → 蘭嶼，一整片連續的夏天海面。
// 每完成一座島，它就離開海面升空；小學生坐著紙飛機沿航線往右飛。
import {V,lerp,clamp,smooth,ramp,rng,blob} from '../paper.js';
import {cloud} from '../print.js';
import {bg,flat,flurry} from '../props.js';
import {FW,FD,W5,up,sample,near,reach,front,look,dye,plates,press,banding,strip,staging,slide,walking,regions,stops} from '../mapkit.js';
import base,{VIEW,INK,PLACE,GHOST,house,palm} from './sky.js';
import T from './sky-type.js';

const ROAD=[[3.9,4.2],[6.2,4.6],[8.8,3.9],[11.4,3.45],[14.0,4.0],[16.8,4.35],[19.4,3.75],[21.9,3.5],[24.4,4.0],[27.2,4.45],[29.9,3.9],[32.2,3.6],[35.2,4.15],[38.0,4.45],[40.6,3.85],[42.3,3.7]];
const LD=sample(ROAD);
/** 五座大島：中心 X、中心 z、半寬、半深、顏色 */
const ISLE=[[4.3,-1.05,3.75,2.15,'moss',11],[13.2,-1.05,3.75,2.15,'moss',23],[22.0,-1.15,3.95,2.25,'moss',53],[30.8,-1.05,3.75,2.15,'sand',37],[39.7,-1.05,3.7,2.15,'moss',41]];
/** 島與島之間的小島 */
const ISLET=[[8.75,1.35],[17.6,1.45],[26.4,1.4],[35.2,1.35]];
const far=X=>1.35+.95*Math.abs(Math.sin(X*.33+.6))*(.6+.4*Math.sin(X*.71+.5))+.16*Math.sin(X*1.9);
const mid=X=>.85+.7*Math.abs(Math.sin(X*.41+2.2))*(.55+.45*Math.sin(X*.9+1.4));
const low=X=>.42+.36*Math.abs(Math.sin(X*.56+.4))*(.6+.4*Math.sin(X*1.2));

async function map(p,k,color,rest){const x0=k*FW,x1=x0+FW,all=bg(p,x0-.1,-FD,x1+.1,FD),r=rng(3),here=(x,m)=>x>x0-m&&x<x1+m,line=(a,n=120)=>p.open(up(a),n);
  p.fill(all,color?'#4fb6c6':'#fbf5e6',{reg:0});
  if(color){p.tone(all,'deep',0,-1,0,FD,.5);for(let i=0;i<620;i++){const x=r.in(-.6,W5+.6),y=r.in(-FD,FD),a=r.in(.6,2.1),d=r.in(.18,.55),g=r()<.55;if(!here(x,2.9))continue;const b=p.soft(blob(a,d,i,.2).pts(18).map(([a,c])=>[x+a,y+c]));p.c.globalAlpha=.12;p.c.fillStyle=g?p.ink.white:p.ink.deep;p.c.fill(b);p.c.globalAlpha=1}await rest();
    // 淺灘：一圈圈亮起來的海水
    for(const[X,z,a,b,,s]of[...ISLE,...ISLET.map(([x,z],i)=>[x,z,1.15,.62,0,i+70])])if(here(X,a*1.6))for(const[m,c,al]of[[1.42,'#7fd6d3',.55],[1.24,'#b5ebe0',.6],[1.1,'#e8f6e4',.6]]){const q=p.soft(blob(a*m,b*m,s,.06).pts(60).map(([u,v])=>[X+u,-z-.15-v]));p.c.globalAlpha=al;p.c.fillStyle=c;p.c.fill(q);p.c.globalAlpha=1}
    await rest();for(let i=0;i<900;i++){const x=r.in(0,W5),y=r.in(-FD,FD),s=r.in(.08,.18);if(here(x,.3))p.line(p.open([[x-s,y],[x-s*.4,y+.045],[x,y],[x+s*.6,y+.045],[x+s,y]],8),i%4?'white':'indigo',.017,.55)}}
  else for(const[X,z,a,b,,s]of ISLET.map(([x,z],i)=>[x,z,1.15,.62,0,i+70]))if(here(X,2))p.line(p.soft(blob(a,b,s,.06).pts(50).map(([u,v])=>[X+u,-z-v])),'indigo',.016,.4);
  for(let x=Math.ceil(x0/2.2)*2.2;x<=x1;x+=2.2)p.line(p.poly([[x,-FD],[x,FD]],false),color?'white':'indigo',.010,color?.22:.12);for(let y=-4.4;y<=4.5;y+=2.2)p.line(p.poly([[x0,y],[x1,y]],false),color?'white':'indigo',.010,color?.22:.12);
  // 洋流：長長的弧線貫穿全長
  await rest();for(let i=0;i<9;i++){const y=-4.9+i*1.15,q=p.poly(Array.from({length:91},(_,j)=>{const x=x0-.1+j*(FW+.2)/90;return[x,y+.38*Math.sin(x*.42+i*1.3)+.12*Math.sin(x*1.1+i)]}),false);p.c.setLineDash(i%2?[1.1,.35]:[2.2,.5]);p.c.lineDashOffset=x0-.1;p.line(q,color?'white':'indigo',.022,color?.4:.16);p.c.setLineDash([]);p.c.lineDashOffset=0}
  await rest();{const l=line(ROAD,160);if(color)p.line(l,'white',.62,.38);p.c.setLineDash([.18,.18]);p.line(l,'indigo',.026,.55);p.c.setLineDash([])}
  for(const X of[3.9,12.6,21.7,31,40.4]){const z=LD.reduce((a,b)=>Math.abs(b.x-X)<Math.abs(a.x-X)?b:a).z,o=p.circle(X,-z,.62,.52);if(color){p.fill(o,'cream',{reg:0});p.line(o,'rose',.07);p.line(p.circle(X,-z,.48,.40),'rose',.02)}else{p.c.setLineDash([.12,.09]);p.line(o,'indigo',.024,.55);p.c.setLineDash([])}}
  // 風向玫瑰
  for(const[X,Y]of[[9.2,-4.2],[25.6,-2.75],[36.6,-2.7]])if(here(X,1)){const c=color?'white':'indigo';for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/2,l=i%2?.36:.6,C=Math.cos(a),S=Math.sin(a);p.fill(p.poly([[X+C*l,Y+S*l],[X-S*.09,Y+C*.09],[X,Y]]),i?c:'rose',{reg:0});p.line(p.poly([[X+C*l,Y+S*l],[X+S*.09,Y-C*.09],[X,Y]]),i?c:'rose',.016)}p.line(p.circle(X,Y,.7),c,.02,.7)}
  for(const[m,w]of[[.18,.035],[.28,.013]]){for(const s of[-1,1])p.line(p.poly([[k?x0-.1:m,s*(FD-m)],[k<4?x1+.1:W5-m,s*(FD-m)]],false),'gold',w,.95);if(!k)p.line(p.poly([[m,-FD+m],[m,FD-m]],false),'gold',w,.95);if(k===4)p.line(p.poly([[W5-m,-FD+m],[W5-m,FD-m]],false),'gold',w,.95)}}

/** 島的地面與懸在下面的岩石 */
function land(A,n,rx,rz,col,seed,H){const bx=[-rx*1.13,-rz*1.13,rx*1.13,rz*1.13],P=(p,s)=>p.soft(blob(rx*s,rz*s,seed,.05).pts(90).map(([x,y])=>[x,-y]));
  A('isle-'+n,bx,p=>{const o=P(p,1);flat(p,o,'sand');p.tone(o,'brown',-rx*.4,rz*.5,rx*.8,-rz,.42);const g=P(p,.89);flat(p,g,col==='sand'?'#f4dfae':col);p.tone(g,col==='sand'?'gold':'pine',-rx*.5,rz*.6,rx*.7,-rz,col==='sand'?.35:.5);p.dots(g,'cream',bx,(x,y)=>.5*clamp(.35-x/rx*.4+y/rz*.4),{al:.4,s:.05});p.clip(g,()=>{const r=rng(seed);for(let j=0;j<rx*36;j++){const a=r()*6.28,d=Math.sqrt(r())*.86,x=Math.cos(a)*d*rx,y=Math.sin(a)*d*rz;p.line(p.poly([[x-.035,y+.08],[x,y],[x+.035,y+.09]],false),j%3?(col==='sand'?'brown':'pine'):'cream',.015,.55)}for(const q of[.72,.52])p.line(P(p,q),'cream',.014,.35)})},{m:.055,th:.15,flat:true});
  A('root-'+n,[-rx,-H,rx,.02],p=>{const r=rng(seed+2),q=[[-rx*.98,.02]],N=Math.max(7,Math.round(rx*4));for(let j=1;j<N;j++){const x=-rx*.98+j/N*rx*1.96,u=1-Math.abs(x/rx);q.push([x,-H*(.16+.82*Math.pow(u,.8))*(j%2?r.in(.86,1):r.in(.6,.8))])}q.push([rx*.98,.02]);const o=p.poly(q);flat(p,o,'brown');p.tone(o,'indigo',0,0,0,-H,.65);p.clip(o,()=>{p.line(p.open([[-rx,-.08],[0,-.13],[rx,-.08]],10),'moss',.17);for(const y of[.28,.46,.64,.82])p.line(p.open([[-rx,-H*y+.13],[-rx*.3,-H*y-.04],[rx*.35,-H*y+.03],[rx,-H*y+.13]],16),'sand',.024,.5);for(let j=0;j<rx*7;j++){const x=r.in(-rx,rx),y=-r.in(.2,.9)*H;p.line(p.poly([[x,y],[x+.09,y-.12],[x+.02,y-.24]],false),'indigo',.016,.4)}})},{th:.08})}

function arts(S){base.arts(S);const A=press(S,GHOST,/^(ferry|root|whale)/);
  ISLE.forEach(([,,rx,rz,c,s],i)=>land(A,i,rx,rz,c,s,i===2?1.95:1.6));land(A,'s',1.12,.62,'moss',70,.72);
  for(let k=0;k<5;k++){const band=banding(A,k),hill=(p,f,a,b,c,t,n)=>{const o=p.poly(strip(a,b,f,.1));flat(p,o,c);p.tone(o,t,0,2,0,-.1,.55);p.clip(o,()=>{for(let j=1;j<n;j++)p.line(p.poly(Array.from({length:97},(_,i)=>{const x=a+(b-a)*i/96;return[x,f(x)-j*.16]}),false),'cream',.013,.3)})};
    band('far',2.7,(p,a,b)=>hill(p,far,a,b,'#6fbccb','indigo',9));band('mid',1.8,(p,a,b)=>hill(p,mid,a,b,'pine','indigo',7));band('low',1.0,(p,a,b)=>hill(p,low,a,b,'moss','pine',4));
    const wave=(p,a,b,w,h,c,t)=>{const q=new Path2D,j0=Math.floor(a/w)-1,j1=Math.ceil(b/w)+1;q.moveTo(j0*w,-.3);q.lineTo(j0*w,.24);for(let j=j0;j<j1;j++){const x=j*w;q.bezierCurveTo(x+w*.30,.22,x+w*.42,h,x+w*.72,h);q.bezierCurveTo(x+w*.92,h,x+w*.86,h*.52,x+w*.70,h*.62);q.quadraticCurveTo(x+w*.80,.22,x+w,.24)}q.lineTo(j1*w,-.3);q.closePath();flat(p,q,c);p.tone(q,t,0,.45,0,-.05,.6);p.clip(q,()=>{for(const y of[.07,.15])p.line(p.poly(Array.from({length:97},(_,i)=>{const x=a+(b-a)*i/96;return[x,y+.024*Math.sin(x*6)]}),false),'white',.014,.6)})};
    band('frontA',.75,(p,a,b)=>wave(p,a,b,1.1,.58,'deep','indigo'),.8);band('frontB',.5,(p,a,b)=>wave(p,a,b,.8,.38,'sea','deep'),.9)}
  A('bunting',[-2.2,0,2.2,.95],p=>{const f=x=>.86-.5*(1-(x/2.15)**2);p.line(p.poly(Array.from({length:44},(_,i)=>[-2.15+i*.1,f(-2.15+i*.1)]),false),'brown',.024);for(let i=0;i<13;i++){const x=-1.98+i*.33;flat(p,p.poly([[x-.12,f(x)],[x+.12,f(x)],[x,f(x)-.26]]),['rose','gold','sea','moss','white'][i%5])}},{m:.022,th:.03});
  A('ferry',[-1.5,0,1.5,1.3],p=>{flat(p,p.poly([[-1.45,.46],[1.35,.46],[1.08,0],[-1.15,0]]),'white');p.line(p.poly([[-1.34,.33],[1.3,.33]],false),'sea',.09);flat(p,bg(p,-1.05,.46,1.0,.70),'white');flat(p,bg(p,-.8,.70,.7,.90),'cream');for(let i=0;i<9;i++)flat(p,p.circle(-.9+i*.21,.58,.05),'indigo');for(let i=0;i<7;i++)flat(p,bg(p,-.7+i*.19,.75,-.58+i*.19,.85),'indigo');flat(p,p.poly([[.05,.90],[.4,.90],[.36,1.22],[.1,1.22]]),'rose');flat(p,bg(p,.09,1.12,.37,1.23),'indigo');p.line(p.poly([[-.6,.9],[-.6,1.22]],false),'brown',.025);flat(p,p.poly([[-.6,1.22],[-.3,1.13],[-.6,1.05]]),'gold');p.line(p.open([[-1.45,.03],[-.6,.09],[.1,.02],[.7,.09],[1.35,.03]],16),'white',.07)},{m:.03,th:.05});
  A('whale',[-1.3,0,1.3,1.5],p=>{const b=p.soft([[-1.2,.06],[-1.25,.42],[-1.0,.80],[-.4,.98],[.3,.82],[.75,.42],[.95,.5],[1.0,.86],[1.22,1.0],[1.18,.66],[1.24,.36],[1.02,.12],[.6,.04]]);flat(p,b,'deep');p.tone(b,'indigo',0,1,0,.1,.5);p.clip(b,()=>{const q=p.soft([[-1.3,-.1],[-1.25,.34],[-.7,.36],[0,.16],[.4,-.1]]);p.fill(q,'white',{reg:0});for(let i=0;i<5;i++)p.line(p.open([[-1.2,.26-i*.05],[-.7,.27-i*.06],[-.1,.08-i*.05]],10),'deep',.014,.6)});flat(p,p.circle(-.86,.5,.045),'white');p.fill(p.circle(-.86,.5,.022),'indigo',{reg:0});for(const s of[-1,1])p.line(p.open([[-.45,1.0],[-.45+s*.08,1.24],[-.45+s*.28,1.36],[-.45+s*.38,1.2]],10),'sea',.05);p.line(p.open([[-1.3,.03],[-.5,.09],[.2,.02],[1.2,.07]],16),'white',.06)},{m:.03,th:.05});
  plates(A,T,PLACE,['rose','pine','rose','indigo','rose']);
  for(const n of['b0','b1','b2','b3','light1','light2','mill','rotor','palms','sail','peak','tatala','house','hut','tree','basalt','sun','rainbow','hillG'])for(const g of['','g-'])if(S.arts[g+n])S.arts[g+n].fine=g?.8:1.55}

const ON=.17,place=staging({road:LD,wet:(X,z)=>ISLE.some(([a,b,c,d])=>((X-a)/(c*1.06))**2+((z-b)/(d*1.1))**2<1)||ISLET.some(([a,b])=>Math.hypot((X-a)/1.5,(z-b)/.95)<1)});
const SEA=['boat','dolphin','ffish'],LOW=['foam','star','shell','foam','foam'];
function stage(c){const{k,put,r,X0}=c,t=place(c),{at}=t,[cx,cz,rx,rz]=ISLE[k],x0=cx-X0;
  for(const[n,z,u]of[['far',-5.45,.40],['mid',-5.15,.28],['low',-4.8,.16]])t.s(n+k,0,z,{y:-.02,u,tilt:0,tab:0,band:true,ground:true});for(const[n,z,u]of[['frontA',5.2,.06],['frontB',5.42,.1]])t.s(n+k,0,z,{y:0,u,tilt:0,tab:0,band:true,ground:true});
  t.thread({ground:true});
  // 大島：地面平放，岩石三層吊在前緣下方
  const b0=at(.08);put('g-isle-'+k,{x:x0,y:.02,z:cz,flat:true,b:-9,end:[b0,b0+.5]});put('isle-'+k,{x:x0,y:.025,z:cz,flat:true,b:b0,w:1.1});
  for(const[d,s,y,f]of[[.50,.88,1,0],[.76,.70,.86,1],[.94,.42,.6,0]])put('root-'+k,{x:x0+(f?.15:-.08),y:.05,z:cz+rz*d,tilt:.1,flip:f,s,sy:y/s,b:at(.5)-.1,w:.8});
  /** 島上、海上、半空中 */
  t.on=(n,x,z,o={})=>t.s(n,x,z,{floor:ON,...o});t.sea=(n,x,z,o={})=>{const{u,...q}=o;put(n,{x,y:o.flat?.012:-.005,z,w:.9,ground:true,...q,b:q.b??at(u??.6)});return t};t.air=(n,x,y,z,o={})=>t.hang(n,x,y,z,{floor:ON,...o});
  t.bed=(L,n,keep=[])=>{const P=[];let g=0;while(P.length<n&&g++<n*50){const a=r()*6.28,d=Math.sqrt(r())*.84,x=x0+Math.cos(a)*d*rx,z=cz+Math.sin(a)*d*rz;if([...keep].some(([a,b,c,e=c])=>((x-a)/c)**2+((z-b)/e)**2<1)||P.some(p=>Math.hypot(p[0]-x,p[1]-z)<.5))continue;P.push([x,z]);t.on(r.pick(L),x,z,{s:r.in(1.05,1.4),flip:r()<.5,g:0,b:P.length%4===0?r.in(76,89):at(r.in(.1,.97)),w:.8})}return t};
  // 海面上零星的浪花、貝殼與海星
  for(let i=0;i<44;i++){const x=r.in(-FW/2+.2,FW/2-.2),z=r.in(1.4,5.0),X=X0+x;if(Math.abs(z-t.roadZ(X))<.6||ISLE.some(([a,b,c,d])=>((X-a)/c)**2+((z-b)/d)**2<1.05))continue;put(LOW[i%5],{x,y:.012,z,flat:true,ground:true,ry:r()*6,s:r.in(1.1,1.8),b:i%3?at(r.in(.1,1)):r.in(76,89),w:.5,fall:r.in(.1,1)})}
  for(let i=0;i<10;i++)put(LOW[i%5],{x:r.in(-FW/2,FW/2),y:-.225,z:i%4?r.in(7.2,12):r.in(-9.5,-7),flat:true,ground:true,ry:r()*6,s:r.in(1.4,2.2),b:at(r.in(.1,1)),fall:r.in(.1,1)});
  return t}
/** 段落右邊的小島 */
const islet=(c,t,u,top)=>{const[X,z]=ISLET[c.k],x=X-c.X0,b=t.at(u);c.put('isle-s',{x,y:.03,z,flat:true,b,w:.8});c.put('root-s',{x,y:.05,z:z+.34,tilt:.1,b,w:.8});c.put('root-s',{x:x+.05,y:.05,z:z+.56,tilt:.1,flip:1,s:.66,b,w:.8});for(const[n,dx,dz,s,f]of top)t.on(n,x+dx,z+dz,{s,flip:f,b:b+.3,g:0,tab:0})};
const FLOWER=['lily','lily','daisy','daisy','grass','bush','grass'];

const sections=[
 c=>{const t=stage(c); // 鹿野高台
  t.plate(1.95,{ground:true});c.put('planeS',{x:-.4,y:.14,z:3.7,s:3.0,ground:true,end:[2.4,3.4]});
  t.on('hillG',-.2,-2.6,{s:1.75,tab:'L',u:.3});
  t.build(-.75,-1.35,[['b0',0,.18,0]],2.45,{floor:ON,tab:0});
  t.air('b1',-3.0,1.35,-1.6,{s:1.55,u:.66}).air('b2',2.0,1.5,-1.5,{s:1.65,u:.72}).air('b3',-2.1,3.7,-2.3,{s:1.15,u:.8}).air('b2',.95,4.2,-2.5,{s:.95,u:.88}).air('b0',3.2,3.6,-2.6,{s:.9,u:.95});
  t.on('tent',-2.6,.1,{s:1.55,u:.4}).on('tent',-1.75,.45,{s:1.2,u:.6,flip:1}).on('flags',1.6,.05,{s:1.3,u:.7,tab:0});
  t.bed(FLOWER,20,[[-.75,-1.1,1,.7],[-2.3,.3,1.1,.5],[1.6,.1,1.2,.3]]);
  t.sea('dolphin',-2.7,2.7,{s:1.5,u:.7}).sea('boat',.35,2.55,{s:1.25,u:.62}).sea('dolphin',1.4,3.0,{s:1.1,b:80,flip:1}).sea('ffish',-3.6,3.4,{s:1.2,y:.3,b:83});
  islet(c,t,.9,[['palms',-.2,-.05,.72],['parasol',.55,.15,.9]]);t.hang('puff0',-3.2,5.6,-5.4,{s:1.5,u:.1,ground:true}).hang('gull',.4,6.1,-5.3,{s:1.4,u:.8,ground:true}).hang('plane',3.8,6.2,-5.3,{s:1.5,b:82,ground:true})},
 c=>{const t=stage(c); // 澎湖灣
  t.plate(-2.75,{ground:true});
  t.on('basalt',2.3,-1.9,{s:1.6,tab:'L',u:.34}).build(.35,-1.45,[['light1',0,0,0]],1.62,{floor:ON});
  t.on('house',-1.75,-1.1,{s:1.55,tab:'L',u:.62}).on('hut',-3.0,-.75,{s:1.25,tab:'M',u:.7}).on('house',2.45,-.35,{s:1.25,tab:'M',u:.78,flip:1});
  t.air('gull',-1.6,3.9,-2.0,{s:1.35,u:.8}).air('gull',2.0,4.5,-2.0,{s:1.15,u:.88,flip:1}).air('kite',3.1,3.0,-1.2,{s:1.35,u:.94}).air('gull',-3.3,3.0,-1.6,{s:1.0,b:81});
  t.bed(['daisy','daisy','daisy','grass','bush','lily'],20,[[.35,-1.2,.9,.6],[-1.75,-.8,1.3,.6],[2.4,-.1,1.1,.5],[-3,-.5,.8,.5]]);
  t.sea('hearts',.55,2.35,{flat:true,s:1.55,u:.56,w:1.2}).sea('boat',-3.4,2.45,{s:1.3,u:.66}).sea('boat',2.7,2.75,{s:1.1,u:.82,flip:1}).sea('turtle',-1.3,2.3,{flat:true,s:1.7,u:.74,ry:.5}).sea('turtle',2.05,1.95,{flat:true,s:1.3,b:79,ry:2.2}).sea('dolphin',-2.2,2.85,{s:1.2,b:84});
  islet(c,t,.96,[['light2',-.1,-.05,.62],['bush',.55,.15,.8]]);t.air('bunting',-4.4,1.55,-.9,{s:1.0,u:.9,stick:false});
  t.hang('puff0',2.9,5.9,-5.4,{s:1.5,u:.1,flip:1,ground:true}).hang('plane',-.8,6.5,-5.3,{s:1.5,u:.7,ground:true})},
 c=>{const t=stage(c),mx=-.55,mz=-1.6; // 飛行島
  t.plate(-2.95,{ground:true});
  t.s('cumulo',-1.6,-5.62,{y:-.02,s:1.75,tilt:0,tab:0,u:.4,ground:true}).hang('sun',3.15,5.6,-5.62,{s:1.3,tilt:0,u:.5,w:.6,ground:true}).s('cumulo',3.1,-5.6,{y:-.02,s:1.05,tilt:0,tab:0,u:.44,flip:1,ground:true,g:0});
  t.on('rainbow',mx+.15,-2.75,{s:1.38,tab:0,b:88.8,w:1.1,g:0});
  t.build(mx,mz,[['mill',0,0,0],['rotor',0,2.2,.16]],1.72,{floor:ON,b:19.05,w:.55});
  t.on('house',1.75,-1.0,{s:1.5,tab:'L',u:.42}).on('tree',2.95,-1.85,{s:1.55,tab:'L',b:26,w:2}).on('hut',-2.65,-.9,{s:1.35,tab:'M',b:35,w:2}).on('tree',-3.0,-2.1,{s:1.4,tab:'L',b:50,w:3,flip:1});
  t.on('flags',.75,.15,{s:1.4,tab:0,b:41,g:0}).on('goat',1.35,.45,{s:1.5,b:56,g:0}).on('parasol',-1.6,.4,{s:1.4,b:65,g:0});
  t.bed(FLOWER,22,[[mx,mz+.3,1.1,.8],[1.75,-.7,1.3,.6],[-2.65,-.6,1,.5]]);
  t.air('b0',3.3,2.9,-2.4,{s:1.15,b:48,w:2}).air('b3',-3.6,3.4,-2.5,{s:1.1,b:62,w:2}).air('b1',1.5,4.4,-2.7,{s:1.0,b:71,w:2}).air('kite',-1.9,4.8,-2.3,{s:1.35,b:78}).air('gull',.7,5.4,-2.4,{s:1.3,b:83});
  t.sea('boat',-.9,2.65,{s:1.25,u:.6}).sea('whale',2.75,2.65,{s:1.15,b:74,w:1.5}).sea('turtle',1.0,3.0,{flat:true,s:1.5,b:77,ry:1.1}).sea('ffish',-3.9,3.2,{s:1.2,y:.3,b:80}).sea('ffish',.6,2.8,{s:1.1,y:.35,b:86,flip:1});
  islet(c,t,.9,[['tree',-.15,-.05,.62],['tent',.55,.2,.75]]);t.air('bunting',-4.4,1.6,-.9,{s:1.0,b:44,stick:false});
  t.hang('puff0',-3.9,5.3,-5.4,{s:1.4,u:.15,ground:true}).hang('plane',-2.3,6.7,-5.3,{s:1.6,u:.8,ground:true}).hang('gull',4.2,6.9,-5.3,{s:1.3,b:85,ground:true})},
 c=>{const t=stage(c); // 墾丁海岸
  t.plate(3.0,{ground:true});
  t.on('sail',2.75,-1.75,{s:1.6,tab:'L',b:24,w:1.2}).build(-1.25,-1.35,[['palms',0,0,0]],1.72,{floor:ON}).on('light2',.95,-2.1,{s:1.42,tab:'L',b:33,w:1.3}).on('palms',-3.05,-1.8,{s:1.1,tab:'M',b:37,flip:1}).on('hut',-2.35,-2.2,{s:1.15,tab:'M',b:39});
  for(const[n,x,z,s,b,f]of[['parasol',.45,-.05,1.75,31],['parasol',2.2,.1,1.5,36,1],['board',1.35,-.2,1.5,34],['board',1.6,-.12,1.4,35,1],['coral',-2.55,-.1,1.6,26],['coral',3.05,-.45,1.4,28,1],['tent',-.55,.35,1.35,40]])t.on(n,x,z,{s,b,flip:f,g:0});
  t.air('kite',-2.4,3.8,-2.3,{s:1.5,b:40}).air('kite',2.0,4.5,-2.5,{s:1.25,b:44,flip:1}).air('gull',.0,4.6,-2.4,{s:1.35,b:37}).air('gull',3.5,3.5,-2.0,{s:1.1,b:42}).air('b2',-3.5,4.3,-2.9,{s:.9,b:58});
  t.bed(['coral','bush','grass','daisy','bush'],13,[[-1.25,-1,1,.8],[1.4,0,1.9,.7],[2.7,-1.4,1.2,.8],[.95,-1.8,.8,.5]]);
  slide(c,'ferry',-2.6,2.55,1.35,-9,[21,28],{ground:true});t.sea('dolphin',.6,2.6,{s:1.5,b:32}).sea('ffish',1.35,2.75,{s:1.3,y:.35,b:29}).sea('turtle',2.2,2.2,{flat:true,s:1.6,b:41,ry:1.2}).sea('star',-.6,2.4,{flat:true,s:2.4,b:27}).sea('dolphin',-.4,2.85,{s:1.1,b:78,flip:1});
  islet(c,t,.9,[['palms',.1,-.05,.68,1],['parasol',-.5,.15,.85]]);t.air('bunting',-4.4,1.6,-.9,{s:1.0,b:44.2,stick:false});
  t.hang('puff0',.9,6.0,-5.4,{s:1.5,u:.1,ground:true}).hang('b1',3.9,5.5,-5.2,{s:1.0,b:58,ground:true}).hang('plane',-1.7,6.6,-5.3,{s:1.5,b:43,ground:true})},
 c=>{const t=stage(c); // 蘭嶼
  t.plate(-1.75,{ground:true});
  t.on('peak',1.35,-2.45,{s:1.85,tab:'L',b:50,w:1.8}).on('peak',-2.1,-2.7,{s:1.2,tab:'L',b:53,w:1.8,flip:1});t.build(-.35,-.85,[['tatala',0,0,0]],1.62,{floor:ON});
  t.on('hut',2.7,-.75,{s:1.35,tab:'M',b:63,w:1.2}).on('hut',-2.95,-1.0,{s:1.25,tab:'M',b:67,w:1.2,flip:1}).on('tatala',2.15,.35,{s:.72,tab:'M',b:71});
  for(const[x,z,s,b,f]of[[-2.0,.25,1.6,61],[-2.75,.1,1.25,66,1],[1.15,.55,1.35,70]])t.on('goat',x,z,{s,b,flip:f,g:0});
  for(const[x,y,z,s,b,f]of[[-2.6,2.7,-1.8,1.6,62],[1.5,3.9,-1.9,1.7,65,1],[-.6,3.5,-2.0,1.5,69],[3.0,2.9,-1.6,1.35,73,1],[-1.6,4.6,-2.3,1.2,82]])t.air('ffish',x,y,z,{s,b,flip:f});
  t.bed(FLOWER,18,[[-.35,-.6,2.2,.6],[2.7,-.4,1,.5],[-2.9,-.7,1,.5],[2.1,.5,1.2,.4],[-2.3,.3,1,.4]]);
  t.sea('boat',2.9,2.6,{s:1.2,b:68}).sea('boat',-3.5,2.5,{s:1.2,b:57}).sea('dolphin',.4,2.55,{s:1.4,b:71}).sea('ffish',-.45,2.8,{s:1.2,y:.3,b:60}).sea('turtle',-2.6,3.0,{flat:true,s:1.4,b:76,ry:2.6});
  t.air('bunting',-4.4,1.6,-.9,{s:1.0,b:74.3,stick:false});
  t.hang('puff0',-2.9,5.7,-5.4,{s:1.5,u:.1,ground:true}).hang('puff0',3.0,6.2,-5.4,{s:1.2,u:.3,flip:1,ground:true}).hang('gull',.3,6.5,-5.3,{s:1.3,u:.8,ground:true}).hang('plane',-.9,6.0,-5.3,{s:1.4,b:81,ground:true}).hang('b3',4.1,5.0,-5.0,{s:1.0,b:88,ground:true})}];

/** 升空高度：主角立起時離開海面一點，完成時飛到最高。順序是書裡的區域編號 */
const UP=[[4,5,10,1.05],[12,13,15,1.0],[29,30,45,1.0],[59,60,75,1.0],[19,20,90,1.45]];
const lift=(i,q)=>{const[a,b,c,h]=UP[i];return h*(.55*smooth(ramp(q,a+.35,b))+.45*smooth(ramp(q,b,c)))};
const {name,seed,places,lines,words,mood,ink}=base;
export default {name,seed,places,lines,ink,arts,map,sections,lift,walker:walking(LD,{lift:.34,ground:true}),look,front,lean:[.42,.16],dye,regions,stops,
  words:{...words,begin:'開始旅程',cover:'海面還很安靜。按「開始旅程」，從鹿野高台起飛。',first:'點地圖上的一座島，看它升空。左右滑可以沿著航線飛。'},
  mood:{...mood,lamp:{color:'#fff3da',power:4.3,from:[-13,17,12]},skyPower:1.9,grade:[1.0,1.02,.24]},
  wind({put,r}){flurry(put,r,['planeS','plane','star','planeS'],{n:130,rise:true,size:[1.1,1.9]})}
};
