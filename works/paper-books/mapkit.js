// 長地圖共用工具：跨越全長的曲線、時程、立牌與擺放。各書的 books/*-map.js 都建立在這些之上。
import {V,clamp,lerp,ramp,smooth,rng,curve} from './paper.js';
import {cloud} from './print.js';
import {bg,flat} from './props.js';

/** 一段的寬、半深、全長（與 map.js 相同）。X 從長卷最左邊算起 */
export const FW=8.8, FD=5.7, W5=FW*5;
export const up=a=>a.map(([x,z])=>[x,-z]);
export const sample=(a,n=200)=>curve(a.map(([x,z])=>V(x,0,z)),n);
export const near=(L,X,z)=>{let m=99;for(const p of L)m=Math.min(m,Math.hypot(p.x-X,p.z-z));return m};
export const zOf=L=>X=>L.reduce((a,b)=>Math.abs(b.x-X)<Math.abs(a.x-X)?b:a).z;
/** 依題數查表，中間平滑連接 */
export const table=T=>q=>{for(let i=1;i<T.length;i++)if(q<=T[i][0]){const u=clamp((q-T[i-1][0])/(T[i][0]-T[i-1][0]));return lerp(T[i-1][1],T[i][1],u)}return T[T.length-1][1]};

/** 三本書共用的節奏：小學生走到哪裡、顏色染到哪裡、鏡頭看哪裡 */
export const reach=table([[0,3.9],[8,3.9],[10,8.1],[12.5,12.6],[13,12.6],[15,16.5],[17,18.6],[19,21.7],[21,21.7],[27,31],[46,31],[53,40.4],[76,40.4],[84,42.2],[90,42.2]]);
export const front=table([[0,-1],[1,2.2],[4,6.6],[8,8.6],[10,9.6],[13,14.6],[15,18.2],[19,25.6],[20,27.2],[25,31],[29,34.6],[45,36.2],[50,39],[59,43.6],[62,47]]);
export const look=table([[0,4.3],[7,4.3],[10,5.3],[12.5,12.4],[13,12.7],[15,13.7],[19,22],[21,22.2],[27,31.2],[46,31.4],[53,39.6],[90,39.6]]);
/** 五段（由左到右）的時程：開始染色、主角立起、完成 */
export const WHEN=[[.6,4.2,5,9.7],[10.3,12.2,13,14.7],[15.3,19.1,19.6,19.95],[20.6,29.2,30,44.6],[45.6,59.2,60,74.6]];
export const when=k=>{const[a,b,d,e]=WHEN[k];return u=>u<=.5?lerp(a,b,u*2):lerp(d,e,(u-.5)*2)};
export const dye=WHEN.map(([a,b])=>[a,b+.8]);

/** 五段的地名牌（由左到右的段落編號 → 書裡的區域編號） */
export const REGION=[0,1,4,2,3];
export function plates(A,T,rows,colors){rows.forEach(([zh,en],i)=>{const w=Math.max(1.75,zh.length*.52+.75),h=1.08;A('plate'+i,[-w/2-.12,0,w/2+.12,2.35],p=>{for(const x of[-w*.3,w*.3])flat(p,bg(p,x-.04,0,x+.04,1.4),'gold');const y=1.2,o=p.poly([[-w/2-.1,y],[w/2+.1,y],[w/2,y+h/2],[w/2+.1,y+h],[-w/2-.1,y+h],[-w/2,y+h/2]]),c=colors[i];flat(p,o,'cream');for(const Y of[y+.07,y+h-.07])p.line(p.poly([[-w/2,Y],[w/2,Y]],false),c,.04);p.text(T,zh,0,y+.46,.52,'indigo',.08);p.text(T,en,0,y+.17,Math.min(.175,w*1.05/en.length),c,.14)},{th:.05})})}

/** 登錄畫稿的捷徑：彩色與白色線稿一起做。plain 比對到的名稱不做線稿 */
export const press=(S,ghost,plain)=>(n,b,f,o={})=>{S.art(n,b,f,o);if(!plain||!plain.test(n))S.art('g-'+n,b,f,{ghost,fine:o.seam?.42:.55,seam:o.seam})};
/** 連續長帶的其中一段：畫超出左右邊，相接處就不會有白邊 */
export const banding=(A,k)=>(n,h,f,fine=.6)=>A(n+k,[-FW/2,0,FW/2,h],p=>{const x0=k*FW;p.c.save();p.c.translate(-x0-FW/2,0);f(p,x0-.4,x0+FW+.4);p.c.restore()},{th:.06,seam:true,fine});
/** 由高度函式圍出的長條 */
export const strip=(a,b,f,step=.05)=>{const q=[[a,-.3]];for(let x=a;x<=b+.01;x+=step)q.push([x,f(x)]);q.push([b,-.3]);return q};

/**
 * 做出一段的工具組。cfg：road 路的取樣點、wet(X,z) 不能放花草的地方、clouds 花雲的尺寸表（有樹的書才需要）。
 * 回傳的 t.s、t.tree… 都以「距這一段中心」為座標。
 */
export const staging=({road,wet=()=>false,clouds={}})=>{const roadZ=zOf(road);return c=>{const{k,put,r,X0,has}=c,at=when(k),clear=[],t={at,clear,roadZ,
    /** 立一片：線稿先站著，時間到了換成彩色並翻起。u 是這一段裡的先後（0 最早、.5 主角、1 完成），floor 是腳下的高度 */
    s(n,x,z,o={}){const{u=.3,g,tab,floor=0,...q}=o,B=q.b??at(u),pv=q.base||[x,q.y||floor,z];if(g!==0&&has('g-'+n))put('g-'+n,{x,y:floor-.005,z:z-.03,...q,lit:undefined,b:-9,...(q.band&&!c.play?{}:{end:[B+.1,B+.5]})});put(n,{x,y:floor-.005,z,w:.7,...q,b:q.band&&!c.play?-9:B,...(q.base?{}:{pivot:pv})});
      if(tab!==0)put('tab'+(tab||'S'),{x,y:floor+.01,z:z+.08*(o.s||1),flat:true,s:Math.min(1.6,o.s||1),...(o.ground?{ground:true}:{}),...(g!==0&&has('g-'+n)?{}:{b:B})});return t},
    /** 一棟多片組成的建物，共用同一條摺線。parts:[名稱,dx,dy,dz,選項]；late 的片不做線稿 */
    build(x,z,parts,sc,{b=at(.5)-.35,w=.8,floor=0,tab='L'}={}){const y=floor-.005,pv=[x,y,z];if(tab)put('tab'+tab,{x,y:floor+.01,z:z+.1,flat:true,s:Math.min(sc,1.7),...(floor?{b}:{})});for(const[n,dx,dy,dz,q={}]of parts){const p={x:x+dx*sc,y:y+dy*sc,z:z+dz*sc,s:sc,tilt:-.04,pivot:pv};if(!q.late&&has('g-'+n))put('g-'+n,{...p,z:p.z-.04,flip:q.flip,b:-9,end:[(q.b??b)+.05,(q.b??b)+.4]});put(n,{...p,b,w,...q})}return t},
    /** 一棵樹：每片前後錯開，共用同一條翻起的摺線 */
    tree(x,z,trunk,parts,sc,{b=at(.5)-.35,w=.8}={}){const pv=[x,0,z],all=[['t-'+trunk,0,-.005,0,{}],...parts];put(trunk==='mini'?'tabS':'tabL',{x,y:.01,z:z+.1,flat:true,s:trunk==='mini'?1:sc});
      for(const[n,dx,dy,dz,q={}]of all){const p={x:x+dx*sc,y:dy*sc,z:z+dz*sc,s:sc,tilt:-.05,pivot:pv};if(!q.late&&has('g-'+n))put('g-'+n,{...p,z:p.z-.04,b:-9,end:[b+.05,b+.4]});put(n,{...p,b,w,...q});const C=clouds[n];if(!C||C[0]<1.4)continue;const g=cloud(C[0],C[1],C[2]),R=rng(C[2]+5+k),B=q.b??b;
        g.C.forEach(([a,b2,e2])=>{if(R()<.66||b2<C[1]*.3)return;const A=Math.atan2(b2-C[1]*.42,a)+R.in(-.3,.3);put('bloom'+(C[3]==='pink'?1:0),{...p,x:x+(dx+a+Math.cos(A)*e2*.78)*sc,y:(dy+b2+Math.sin(A)*e2*.78)*sc,z:p.z+.14,s:R.in(.9,1.3)*Math.sqrt(sc),tilt:R.in(-.5,.15),ry:R.in(-.45,.45),rz:R()*6,b:B+R.in(0,.25),w})})}return t},
    small(x,z,cl,s=1,o={}){clear.push([x,z+.25,.5,.45]);return t.tree(x,z,'mini',[[cl,0,.6,.09]],s,{b:at(o.u??.7),w:.8,...o})},
    /** 主角樹的木牌：前方一定留白 */
    tag(i,x,z){clear.push([x,z+.75,.95,1.0]);return t.s('tag'+i,x,z,{s:1.42,u:.55,g:0})},
    /** 地名牌：立在路的後側，小學生走在牌子前面 */
    plate(x,o={}){const z=roadZ(X0+x)-1.0;clear.push([x,z+.2,1.5,.7]);return t.s('plate'+REGION[k],x,z,{s:1.06,u:.46,tilt:-.03,tab:0,...o}).feet(x,z,o)},
    feet(x,z,o={}){for(const d of[-.5,.5])put('tabS',{x:x+d,y:.01,z:z+.09,flat:true,...o});return t},
    hang(n,x,y,z,o={}){const{u=.6,stick=true,floor=0,...q}=o,b=q.b??at(u),B=[x,floor,z];if(has('g-'+n)&&!q.late)put('g-'+n,{x,y:y+floor,z:z+.02,...q,lit:undefined,b:-9,base:B,end:[b+.1,b+.5]});if(stick)put('stick',{x,y:floor-.02,z,sy:y,tilt:0,base:B,...(q.ground?{ground:true}:{}),...(has('g-'+n)&&!q.late?{}:{b}),s:1});put(n,{x,y:y+floor,z:z+.05,w:.8,...q,b,base:B});return t},
    /** 花草隨機撒：避開水、路、木牌與小學生要走的地方 */
    flora(list,n,keep,late=0,o={}){const P=[];let g=0;keep=[...keep,...clear];while(P.length<n&&g++<n*40){const x=r.in(-FW/2+.3,FW/2-.3),z=r.in(-2.6,5.0),X=X0+x,dz=z-roadZ(X);if(X<.6||X>W5-.6||(dz>-.6&&dz<1.05)||near(road,X,z)<.55||wet(X,z))continue;if(keep.some(([a,b,c,d=c])=>((x-a)/c)**2+((z-b)/d)**2<1)||P.some(p=>Math.hypot(p[0]-x,p[1]-z)<.45))continue;P.push([x,z]);const i=P.length;t.s(r.pick(list),x,z,{b:late&&i%3===0?r.in(76,89):at(r.in(.08,.98)),w:.8,s:r.in(1.0,1.3),flip:r()<.5,g:0,...o})}return t},
    /** 金線：走到哪縫到哪 */
    thread(o={}){let run=0,next=.2;for(let i=1;i<road.length;i++){run+=road[i].distanceTo(road[i-1]);if(run<next)continue;next+=.40;const X=road[i].x;if(X<X0-FW/2||X>=X0+FW/2)continue;const d=V().subVectors(road[i],road[i-1]);put('stitch',{x:X-X0,y:.012,z:road[i].z,flat:true,s:1.5,ry:Math.atan2(-d.z,d.x),b:t.pass(X),w:.25,...o})}return t},
    /** 小學生經過某處的題數；遊玩版改用這一段的進度 */
    pass(X){let q=0;while(q<90&&reach(q)<X)q+=.25;return c.play?at(clamp(.3+.7*(X-X0+FW/2)/FW)):Math.max(.3,q)}};return t}};
/** 沿著路滑進來的車船：from 是起點離終點多遠 */
export const slide=(c,n,x,z,s,from,[a,b],o={})=>{const X=c.X0+x;c.put(n,{x:-c.X0,y:0,z:0,s,b:a,w:.5,...o,walk:q=>[X+from*(1-smooth(ramp(q,a,b))),0,0,z]})};
/** 小學生：永遠走在路上；遊玩版直接走向剛點的地方 */
export const walking=(road,o={})=>({put,play,upright})=>{const roadZ=zOf(road),at=q=>{if(play){const k=play.kid;return lerp(k.a[0],k.b[0],k.u)}return reach(q)},go=dz=>q=>{const X=at(q);return[X,0,X*1.1,roadZ(X)+dz]};
  put('kid',{x:0,y:0,z:0,s:upright?1.62:1.55,b:.6,w:.5,tilt:-.05,walk:go(.12),...o});if(!o.lift)put('tabS',{x:0,y:0,z:0,lift:.012,flat:true,b:.6,s:1.2,walk:q=>{const p=go(.25)(q);p[2]=0;return p}})};
/** 遊玩版的站點與段落編號 */
export const regions=[0,1,2,3,4].map(i=>({i})), stops=[[3.9,0],[12.6,0],[31,0],[40.4,0],[21.7,0]];
