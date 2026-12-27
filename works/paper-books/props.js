// 共用道具：木牌、黏貼處、針腳、線稿替身、立牌與走路。各書的畫稿都建立在這些之上。
import {Euler,Quaternion} from './three.min.js';
import {V,clamp,lerp,ramp,rng,curve} from './paper.js';

/** 矩形 */
export const bg=(p,x0,y0,x1,y1)=>p.poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]]);
/** 平塗一塊；線稿模式改成描邊 */
export const flat=(p,q,k,l='indigo')=>{p.fill(q,k,{reg:0});if(p.ghost)p.line(q,l);return p};
/** 由左右鏡射的半邊輪廓做成對稱形狀 */
export const mirror=(p,h)=>p.poly([...h,...h.slice().reverse().map(([x,y])=>[-x,y])]);

/** 登錄畫稿的捷徑：A 只有彩色，B 同時做一份白色線稿（名稱前加 g-） */
export const makers=(S,ghost)=>{const A=(n,b,f,o)=>S.art(n,b,f,o),G=(n,b,f)=>S.art('g-'+n,b,f,{ghost,fine:.55});return{A,G,B:(n,b,f,o)=>{A(n,b,f,o);G(n,b,f)}}};

/** 每本書都有的小零件 */
export function basics(S,T,places,{sign=['rose','pine','indigo','pine','rose'],thread='gold',paper='cream',faint='#7c8ba0'}={}){
  const A=(n,b,f,o)=>S.art(n,b,f,o);
  A('stitch',[-.1,-.03,.1,.03],p=>{const o=new Path2D;o.ellipse(0,0,.098,.032,0,0,6.284);p.fill(o,thread,{reg:0});p.tone(o,'rose',0,.03,0,-.04,.4)},{m:.005,th:.035});
  A('stick',[-.012,0,.012,1],p=>p.fill(bg(p,-.014,0,.014,1),'gold',{reg:0}),{m:.006,th:.02});
  for(const[n,w]of[['tabS',.24],['tabM',.5],['tabL',1.1]])A(n,[-w/2,-.13,w/2,.02],p=>{p.fill(p.poly([[-w/2,.02],[w/2,.02],[w/2-.045,-.12],[-w/2+.045,-.12]]),paper,{reg:0});p.c.setLineDash([.035,.025]);p.line(p.poly([[-w/2+.01,0],[w/2-.01,0]],false),'indigo',.009,.5);p.c.setLineDash([])},{m:.012,th:.014,flat:true});
  places.forEach(([zh,en],i)=>{for(const un of[0,1]){const w=Math.max(1.55,zh.length*.35+.5),h=.74;A((un?'g-sign':'sign')+i,[-w/2-.1,0,w/2+.1,1.95],p=>{const post=bg(p,-.035,0,.035,1.3);p.fill(post,un?'cream':'gold',{reg:0});p.line(post,'indigo',.012,.5);const y=1.18,o=p.poly([[-w/2-.08,y],[w/2+.08,y],[w/2,y+h/2],[w/2+.08,y+h],[-w/2-.08,y+h],[-w/2,y+h/2]]),k=un?'indigo':sign[i];p.fill(o,'cream',{reg:0});
      for(const Y of[y+.055,y+h-.055]){const l=p.poly([[-w/2,Y],[w/2,Y]],false);if(un)p.c.setLineDash([.07,.05]);p.line(l,k,un?.015:.032,un?.6:1);p.c.setLineDash([])}
      p.text(T,zh,0,y+.335,.33,un?faint:'indigo');p.text(T,en,0,y+.12,.125,un?faint:k,.1)},{th:.04})}});
  A('stamp',[-.62,-.25,.62,.25],p=>{p.line(bg(p,-.56,-.19,.56,.19),'rose',.035);p.line(bg(p,-.51,-.14,.51,.14),'rose',.012);p.text(T,'未開拓',0,-.09,.24,'rose',.16)},{m:.004,th:.004})}

/** 場務：把紙片立到書上。floor(x,z) 是該處的地面高度 */
export function hand(k,floor){const{put}=k,Y=floor||(x=>k.page(x)),big=n=>k.upright&&/sign/.test(n)?1.36:1;
  const t={Y,
    stand(n,x,z,o={}){const y=(o.y??Y(x,z))-.005;put(n,{x,y,z,w:.8,...o,s:(o.s||1)*big(n)});if(o.tab)put('tab'+o.tab,{x:x+(o.tabX||0),y:Y(x,z)+.007,z:z+.075,flat:true,b:o.b,w:.5});return t},
    /** 線稿先立著，彩色長出來時換掉 */
    pair(n,x,z,o={}){put('g-'+n,{x,y:(o.y??Y(x,z))-.005,z:z-.03,...o,lit:undefined,b:-9,s:(o.s||1)*big(n),end:[o.b,o.b+.35]});return t.stand(n,x,z,o)},
    /** 一棟多片組成的建物，共用同一條翻起的摺線。parts:[名稱,dx,dy,dz,選項] */
    build(x,z,parts,[a,b],sc=1,tab='L'){const y=Y(x,z)-.005,pivot=[x,y,z];for(const[n,dx,dy,dz,o={}]of parts){const c={x:x+dx*sc,y:y+dy*sc,z:z+dz,s:sc,tilt:-.04};if(!o.late)put('g-'+n,{...c,z:c.z-.03,pivot:[x,y,z-.03],b:-9,end:[a+.05,a+.35],flip:o.flip});put(n,{...c,pivot,b:a,w:b-a,...o})}
      put('tab'+tab,{x,y:y+.012,z:z+.08,flat:true,b});return t},
    stamp(x,y,z,i,rz=.05){const e=[.6,10.6,20.8,45.8,15.6][i];put('stamp',{x,y,z,tilt:-.1,rz,end:[e-.6,e]});return t}};return t}

/** 沿路前進：PATHS 每段有 pts 與 sew（題數範圍）。回傳 q → [x, y, 走過的距離, z] */
export const walker=(PATHS,page)=>{const S=PATHS.map(t=>{const p=curve(t.pts.map(a=>V(a[0],0,a[1])),60),L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+p[i].distanceTo(p[i-1]));return{p,L,sew:t.sew}});
  return q=>{let at=S[0].p[0],d=0;for(const s of S){const u=ramp(q,...s.sew);if(u<=0)break;const w=u*s.L[60];let i=0;while(i<59&&s.L[i+1]<w)i++;at=s.p[i].clone().lerp(s.p[i+1],clamp((w-s.L[i])/(s.L[i+1]-s.L[i])));d+=w}
    return[at.x+.12,page(at.x+.12),d,at.z+.22]}};
/** 遊玩版的走法：直接跳到剛點的那一區 */
export const hopper=(play,page)=>()=>{const k=play.kid,x=lerp(k.a[0],k.b[0],k.u),z=lerp(k.a[1],k.b[1],k.u);return[x+.12,page(x+.12),k.u*Math.hypot(k.b[0]-k.a[0],k.b[1]-k.a[1]),z+.22]};

/** 第 5、20、90 題掠過畫面的紙片。rise 為真時由下往上升（天燈、氣球） */
export function flurry(put,r,names,{n=180,rise=false,size=[1,1.7],lit}={}){const eu=new Euler,Q=new Quaternion,P=V(),K=V();for(let i=0;i<n;i++){const y=r.in(.5,5.5),z=r.in(-3,4.8),x0=r.in(-7,7),d=r.in(0,.4),a=r()*6.28,k=r.in(2,5),s=r.in(...size);
  put(names[i%names.length],{x:0,y:0,z:0,ground:true,lit,fly:(u,m,few)=>{if(few&&i>n*.3)return 0;const t=(u-.42-d*.62)/.33;if(t<=0||t>=1)return 0;const g=Math.sin(Math.PI*t)*s;
    if(rise)m.compose(P.set((few?-4+x0*.3:x0)+Math.sin(t*4+a)*.4,.4+t*8,z*.7),Q.setFromEuler(eu.set(-.3,0,Math.sin(t*5+a)*.18)),K.set(g,g,g));
    else m.compose(P.set(lerp(-8.5,few?2:9,t),y+Math.sin(t*5+a)*.7-t*.9,z+Math.cos(t*4+a)*.7),Q.setFromEuler(eu.set(a+t*k*3,t*k*4,a)),K.set(g,g,g));return g}})}}
/** 撒在書頁與桌上的小紙片，動畫時由上方落下 */
export function strew(put,r,page,names,{n=90,from=6,to=89,table=18,size=[.7,1.1],skip=()=>false}={}){
  for(let i=0;i<n;i++){const x=r.in(-6.3,6.3),z=r.in(-4.3,4.35);if(skip(x,z))continue;put(names[i%names.length],{x,y:page(x)+.006,z,flat:true,ground:true,ry:r()*6,s:r.in(...size),b:lerp(from,to,r()),w:.5,fall:r.in(.1,1)})}
  for(let i=0;i<table;i++)put(names[i%names.length],{x:(i%2?1:-1)*r.in(7.5,9),y:-.85,z:r.in(-5,5.4),flat:true,ground:true,ry:r()*6,s:r.in(.9,1.2),b:lerp(8,19.5,r()),w:.3})}
