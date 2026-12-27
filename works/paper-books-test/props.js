// 共用道具：木牌、黏貼處、針腳、線稿替身、掠過畫面的紙片。各書的畫稿都建立在這些之上。
import {Euler,Quaternion} from './three.min.js';
import {V,clamp,lerp,rng} from './paper.js';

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

/** 第 5、20、90 題掠過畫面的紙片。rise 為真時由下往上升（天燈、氣球） */
export function flurry(put,r,names,{n=180,rise=false,size=[1,1.7],lit}={}){const eu=new Euler,Q=new Quaternion,P=V(),K=V();for(let i=0;i<n;i++){const y=r.in(.5,5.5),z=r.in(-3,4.8),x0=r.in(-7,7),d=r.in(0,.4),a=r()*6.28,k=r.in(2,5),s=r.in(...size);
  put(names[i%names.length],{x:0,y:0,z:0,ground:true,lit,fly:(u,m,few)=>{if(few&&i>n*.3)return 0;const t=(u-.42-d*.62)/.33;if(t<=0||t>=1)return 0;const g=Math.sin(Math.PI*t)*s;
    if(rise)m.compose(P.set((few?-4+x0*.3:x0)+Math.sin(t*4+a)*.4,.4+t*8,z*.7),Q.setFromEuler(eu.set(-.3,0,Math.sin(t*5+a)*.18)),K.set(g,g,g));
    else m.compose(P.set(lerp(-8.5,few?2:9,t),y+Math.sin(t*5+a)*.7-t*.9,z+Math.cos(t*4+a)*.7),Q.setFromEuler(eu.set(a+t*k*3,t*k*4,a)),K.set(g,g,g));return g}})}}
