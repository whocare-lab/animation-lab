// 長地圖引擎：一整張平順、連續的紙雕長卷，鏡頭沿著路往右走。
// 長卷分成五段製作（看不出接縫），只畫看得到的那幾段；陰影也只算鏡頭附近。
import {WebGLRenderer,Scene,PerspectiveCamera,Mesh,PlaneGeometry,MeshLambertMaterial,DirectionalLight,HemisphereLight,CanvasTexture,Color,
  NoToneMapping,LinearSRGBColorSpace,SRGBColorSpace,PCFShadowMap} from './three.min.js';
import {V,clamp,lerp,smooth,ramp,rng,Cut,fibreTexture,paperMaterial,part} from './paper.js';
import {Press,Sheet} from './print.js';
import {makeLens} from './lens.js';
import {FW,FD} from './mapkit.js';

/** 段數與全長。座標 X 從長卷最左邊算起 */
const FOLDS=5, LONG=FW*FOLDS;
/** 由左到右五段，各自對應原本五區的成長時程（題數規則不變） */
export const ORDER=[0,1,4,2,3];
const SEAT=ORDER.reduce((a,r,k)=>(a[r]=k,a),[]);
const RISES=[4,12,19,29,59];

function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}
let swiped=false; // 滑過一次之後就不再提示

/** 打開長地圖。介面與 garden.js 的 build 相同；play 不是空值時為遊玩版，五段各自長大 */
export async function build(el,book,{from=0,to=90,still=false,onDone,onFrame,onLost,play=null,alive=()=>true}){
  let mark=performance.now(),bail=()=>{};
  // 準備工作切成小段，手指滑動不會卡住
  const rest=async force=>{if(!alive()){bail();throw new Error('closed')}if(!force&&performance.now()-mark<10)return;await new Promise(r=>{const c=new MessageChannel;c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});if(!alive()){bail();throw new Error('closed')}mark=performance.now()};
  const freed=t=>{t.onUpdate=()=>{t.image.width=t.image.height=1;t.onUpdate=null};return t};
  const renderer=new WebGLRenderer({antialias:false,powerPreference:'high-performance'});renderer.toneMapping=NoToneMapping;renderer.outputColorSpace=LinearSRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFShadowMap;renderer.shadowMap.autoUpdate=false;
  const cv=renderer.domElement;bail=()=>{renderer.dispose();renderer.forceContextLoss();cv.remove()};
  Object.assign(cv.style,{position:'absolute',inset:'0',width:'100%',height:'100%',display:'block',touchAction:'pan-y',cursor:'grab',opacity:'0',transition:'opacity .3s',outlineOffset:'-4px'});cv.setAttribute('role','img');cv.tabIndex=0;
  const phone=Math.min(innerWidth,innerHeight)<600,mood=book.mood,scene=new Scene,cam=new PerspectiveCamera(24,1,4,400),fibre=fibreTexture(),lens=makeLens(renderer,mood),tex=[];
  scene.background=new Color(mood.fog);let w=0,h=0,dpr=1,upright=el.clientWidth<el.clientHeight*1.1;

  // 一盞從左前上方照來的暖光；影子範圍跟著鏡頭走
  const L=mood.lamp,sun=new DirectionalLight(L.color,L.power),SUN=V(...L.from).multiplyScalar(1.7),dirL=SUN.clone().negate().normalize(),rtL=V().crossVectors(dirL,V(0,1,0)).normalize(),upL=V().crossVectors(rtL,dirL);
  const SM=phone?2048:3072;sun.castShadow=true;sun.shadow.mapSize.set(SM,SM);sun.shadow.bias=-.0009;sun.shadow.normalBias=.03;sun.shadow.radius=1.5;sun.shadow.intensity=.84;scene.add(sun,sun.target,new HemisphereLight(mood.sky,mood.bounce,mood.skyPower));
  const mats={paper:paperMaterial(fibre,{through:0,rough:1}),cloth:paperMaterial(fibre,{edge:[-2,-1],grain:2.4,strength:.8,through:0,rough:1})};

  // 桌面
  {const T=new Color(mood.table),m=new Mesh(new PlaneGeometry(900,900),new MeshLambertMaterial({color:T.clone().multiplyScalar(1-(mood.lift||.5)),emissive:T.clone().multiplyScalar(mood.lift||.5)}));m.material.onBeforeCompile=s=>{s.uniforms.uF={value:fibre};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vT;').replace('#include <begin_vertex>','#include <begin_vertex>\nvT=position.xy;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vT;uniform sampler2D uF;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.74+.34*texture2D(uF,vT*.6).r;')};m.rotation.x=-Math.PI/2;m.position.set(LONG/2,-.24,0);m.receiveShadow=true;scene.add(m)}
  // 裱布、紙邊與兩端的卷軸
  {const c=new Cut(),cl=new Color(mood.cover),k=[cl.r,cl.g,cl.b],dk=k.map(v=>v*.7),gd=new Color(mood.gold),g=[gd.r,gd.g,gd.b],up=V(0,1,0),slab=(a,b,d,y0,y1,top,side)=>{c.quad(V(a,y1,d),V(b,y1,d),V(b,y1,-d),V(a,y1,-d),top,1,up);for(const s of[-1,1])c.quad(V(a,y0,s*d),V(b,y0,s*d),V(b,y1,s*d),V(a,y1,s*d),side,1,V(0,0,s))};
    slab(-.1,LONG+.1,FD+.42,-.235,-.12,k,dk);slab(-.1,LONG+.1,FD+.30,-.12,-.112,g,g);slab(-.1,LONG+.1,FD+.25,-.112,-.10,k,dk);slab(0,LONG,FD,-.10,-.004,[.98,.94,.85],[1,.96,.88]);
    const rod=(x,r,z0,z1,col)=>{const n=20;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(t,z)=>V(x+Math.cos(t)*r,-.235+r+Math.sin(t)*r,z);c.quad(p(a,z0),p(b,z0),p(b,z1),p(a,z1),col,1,V(Math.cos((a+b)/2),Math.sin((a+b)/2),0));c.tri(V(x,-.235+r,z1),p(a,z1),p(b,z1),col,1,1,1,V(0,0,1))}};
    for(const x of[-.42,LONG+.42]){rod(x,.46,-FD-.42,FD+.42,k);for(const z of[-FD-.1,FD-.3])rod(x,.472,z,z+.4,g);for(const s of[-1,1])rod(x,.27,s>0?FD+.42:-FD-1.0,s>0?FD+1.0:-FD-.42,g)}
    scene.add(part(c.geo(),mats.cloth))}
  await rest();

  // 畫稿：全部共用一張圖集，再依段分開擺放
  const sheet=new Sheet(book.ink,phone?(upright?100:104):124,upright?book.lean[0]:book.lean[1],to);book.arts(sheet);await rest(1);
  const lamps=[0,1,2,3,4].map(()=>[]),bins=[0,1,2,3,4,'kid','wind','長帶・上色','長帶・線稿'].map(()=>[]),putter=(bin,r,X0)=>(n,o)=>{const keep=sheet.items;sheet.items=bins[o.band&&!play?(n.startsWith('g-')?8:7):bin];sheet.put(n,{r,...o,x:X0+o.x,pivot:o.pivot&&[X0+o.pivot[0],o.pivot[1],o.pivot[2]],base:o.base&&[X0+o.base[0],o.base[1],o.base[2]]});sheet.items=keep};
  for(let k=0;k<FOLDS;k++){const X0=k*FW+FW/2;book.sections[k]({k,X0,put:putter(k,ORDER[k],X0),glow:o=>lamps[k].push({r:ORDER[k],...o,x:X0+o.x,base:o.base&&[X0+o.base[0],o.base[1],o.base[2]]}),has:n=>!!sheet.arts[n],r:rng(book.seed*10+k),upright,play});await rest()}
  book.walker({put:putter(5,5,0),play,upright});book.wind({put:putter(6,5,0),r:rng(book.seed+4)});
  sheet.items=bins.flat();const atlas=freed(await sheet.print(4096,rest));renderer.initTexture(atlas);await rest(1);
  const edgeX={value:-9},seg=bins.map((items,i)=>{const s=Object.create(sheet);s.items=items;s.lights=[];if(!items.length){s.update=()=>{};return s}scene.add(s.mesh(fibre,mood.night||0,i>6?{x:edgeX,side:i===7?1:-1}:null));for(const o of lamps[i]||[])s.glow(o);if(s.lights.length)scene.add(s.halos(mood.glow));return s});

  // 紙面：白色線稿與上色後的地圖各一張，由染色範圍決定露出哪一張
  const PS=phone?92:124,boards=[],stain={value:[0,0,0,0,0]};
  const board=async k=>{const W=Math.round(FW*PS),H=Math.round(FD*2*PS),both=[];for(const color of[false,true]){const[c,x]=canvas(W,H);x.setTransform(PS,0,0,-PS,-k*FW*PS,FD*PS);await book.map(new Press(x,book.ink,{seed:9}),k,color,rest);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;both.push(freed(t));tex.push(t);renderer.initTexture(t);await rest(1)}
    const g=new PlaneGeometry(FW,FD*2);g.rotateX(-Math.PI/2);g.translate(k*FW+FW/2,0,0);const m=new MeshLambertMaterial({color:0xffffff});
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uF:{value:fibre},uP:{value:both[0]},uC:{value:both[1]},uD:stain});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vG,vPU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position.xz;vPU=uv;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vG,vPU;uniform sampler2D uF,uP,uC;uniform float uD[5];').replace('#include <color_fragment>',`float f=texture2D(uF,vG*1.4).r,n=(texture2D(uF,vG*.08).r+texture2D(uF,vG*.19).r-1.8)*7.+(f-.85)*2.4+sin(vG.y*.9+1.)*.35;float m=0.;
      for(int i=0;i<5;i++){float a=uD[i],x=vG.x-float(i)*${FW.toFixed(2)};if(a>0.)m=max(m,smoothstep(-1.1,.1,x+n*.5+${'0.'}+(i==0?9.:0.))*(1.-smoothstep(-.7,.5,x+n-a*${(FW+1.6).toFixed(2)}+.5)));}
      diffuseColor.rgb=mix(texture2D(uP,vPU).rgb,texture2D(uC,vPU).rgb,m)*mix(1.,f*1.11,.5);`)};
    const q=new Mesh(g,m);q.receiveShadow=true;scene.add(q);boards[k]=q};

  // ── 鏡頭 ──
  const ZF=FD+.2,top=()=>upright?8.3:7.9,far=()=>upright?6.6:7.4;
  let fitS,fitO;
  /** 把一組點剛好放進畫面：回傳鏡頭距離與上下位移 */
  const fit=(pts,el,fx,fy)=>{const dir=V(0,Math.sin(el),Math.cos(el)),up=V(0,Math.cos(el),-Math.sin(el)),ty=Math.tan(cam.fov*Math.PI/360),tx=ty*w/h;let lo=8,hi=600,c=0;const span=d=>{c=0;let a,b,x;for(let i=0;i<10;i++){a=-9;b=9;x=0;for(const p of pts){const z=d-p.dot(dir);if(z<1)return[9,9];const y=(p.dot(up)-c)/z/ty;a=Math.max(a,y);b=Math.min(b,y);x=Math.max(x,Math.abs(p.x)/z/tx)}c+=(a+b)/2*ty*d*.9}return[x,Math.max(a,-b)]};for(let i=0;i<34;i++){const m=(lo+hi)/2,[x,y]=span(m);x<fx&&y<fy?hi=m:lo=m}span(hi);return{d:hi,el,c,half:hi*tx}};
  const frame=()=>{upright=w<h*1.1;const T=top(),q=upright?4.5:3.5,H=LONG/2+.9;fitS=fit([V(-q,0,ZF),V(q,0,ZF),V(-q*.8,T,-5.3),V(q*.8,T,-5.3),V(0,0,-FD)],upright?.90:.78,1,.985);fitO=fit([V(-H,-.2,FD+1),V(H,-.2,FD+1),V(-H,0,-FD-1),V(H,0,-FD-1),V(-H+4,far()+.9,-5.3),V(H-4,far()+.9,-5.3)],upright?.80:.72,.97,.93)};
  const edge=()=>Math.min(LONG/2,fitS.half-.9),hold=x=>clamp(x,edge(),LONG-edge());
  const view={x:0,o:0,z:1,gx:0,go:0,v:0,free:false};let D=40,CX=0;
  function place(){const o=smooth(view.o),el=lerp(fitS.el,fitO.el,o),a=fitS.d,b=fitO.d,s=b/a>1.02?1:0;D=Math.exp(lerp(Math.log(a),Math.log(b),o));const k=s?clamp((D-a)/(b-a)):o;D*=lerp(.78,1,view.z);CX=lerp(view.x,LONG/2,k);const c=lerp(fitS.c,fitO.c,k)-(1-view.z)*.3,dir=V(0,Math.sin(el),Math.cos(el)),up=V(0,Math.cos(el),-Math.sin(el));
    cam.position.set(CX,0,0).addScaledVector(up,c).addScaledVector(dir,D);cam.up.copy(up);cam.lookAt(cam.position.clone().sub(dir));cam.near=Math.max(2,D*.35);cam.far=D*2+70;cam.updateProjectionMatrix();cam.updateMatrixWorld();lens.focus.set(D,D*.95);lens.fogD.set(D*2.4,D*4)}
  /** 目前畫面看得到的左右範圍（含後排較高的紙片） */
  const reachOf=()=>D*Math.tan(cam.fov*Math.PI/360)*w/h*1.28+2.6;
  let winX=1e9,winH=0;
  function shade(force){const hw=reachOf()+2.4,a=Math.max(-3,CX-hw),b=Math.min(LONG+3,CX+hw),c=(a+b)/2,half=(b-a)/2;
    if(!force&&Math.abs(c-winX)<1.4&&Math.abs(half-winH)<.6)return;winX=c;winH=half;const Sx=.70*half+5.6,Sy=.49*half+8.2,s=Math.max(Sx,Sy),t=2*s/SM,p=V(c,0,0),A=Math.round(p.dot(rtL)/t)*t,B=Math.round(p.dot(upL)/t)*t,O=rtL.clone().multiplyScalar(A).addScaledVector(upL,B).addScaledVector(dirL,p.dot(dirL));
    sun.target.position.copy(O);sun.target.updateMatrixWorld();sun.position.copy(O).add(SUN);Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:1,far:95});sun.shadow.camera.updateProjectionMatrix();anchor.copy(sun.position);dirty=true}
  const anchor=V();let dirty=true;
  function cull(){const hw=reachOf();for(let k=0;k<FOLDS;k++){const on=(k+1)*FW>CX-hw&&k*FW<CX+hw;seg[k].m.visible=on;if(seg[k].hm)seg[k].hm.visible=on;if(boards[k])boards[k].visible=on}seg[6].m.position.x=CX}

  // ── 成長 ──
  const N=20,pose=play?{Q:play.start.slice(),open:play.open||0}:{Q:Array(6).fill(still?to:from)};let last=null;
  function grow(Q,left=0,u=1){const all=left>0||!last||Q.some((v,i)=>v!==last[i]);if(!all)return;last=left>0?null:Q.slice();if(book.lift){const L=Q.slice(0,5).map((q,i)=>book.lift(i,q));for(const s of seg)s.lift=L}
    for(let k=0;k<FOLDS;k++){if(left>0&&t>.05&&!seg[k].m.visible)continue;seg[k].update(Q,left,u)}seg[5].update(Q,left,u);seg[6].few=!play&&to<20;seg[6].update(Q,left,u);if(!play){edgeX.value=book.front(Q[5])+.3;if(left<=0||t<=.05){seg[7].update(Q);seg[8].update(Q)}}
    for(let k=0;k<FOLDS;k++)stain.value[k]=play?smooth(ramp(Q[ORDER[k]],...book.dye[k])):clamp((book.front(Q[5])-k*FW)/FW*(FW/(FW+1.6))+.02,0,1.05);dirty=true}

  // 時間軸：答題版一段成長；跨過 90 題時先從東京滑到富良野，再拉遠看全景
  const BIG=[5,20,90],cross=play?0:BIG.filter(b=>from<b&&to>=b).pop(),TOUR={back:1.7,pan:7.2,out:2.6},weight=i=>i===19?9:i===89?6:i===4?6:RISES.includes(i)?3.2:1;
  const cum=[0];for(let i=from;i<to;i++)cum.push(cum[cum.length-1]+weight(i));
  const qAt=u=>{if(from===to||u>=1)return to;const x=(u<.5?2*u*u:1-2*(1-u)*(1-u))*cum[cum.length-1];let i=0;while(cum[i+1]<x)i++;return from+i+(x-cum[i])/(cum[i+1]-cum[i])};
  const camAt=q=>hold(book.look(q));
  let act=null,t=0,END=0,air=false;
  const ease=u=>smooth(clamp(u)),tour=(s,x0,o0)=>{const e=edge(),a=e,b=LONG-e;if(s<TOUR.back){const u=ease(s/TOUR.back);return[lerp(x0,a,u),lerp(o0,0,u)]}s-=TOUR.back;if(s<TOUR.pan){const u=s/TOUR.pan,k=.16,f=u<k?u*u/(2*k):u>1-k?1-k-(1-u)*(1-u)/(2*k):u-k/2;return[lerp(a,b,f/(1-k)),0]}return[b,ease((s-TOUR.pan)/TOUR.out)]};
  if(!play&&!still&&from!==to){const T=cross===90?TOUR.back+TOUR.pan+TOUR.out:cross===20?5.4:cross===5?3.8:3;act={kind:'quiz',T,x0:0,G:cross===90?6.2:T};END=T+(cross===90?.4:1.3)}
  function step(){const u=clamp(t/act.T);if(act.kind==='quiz'){const q=qAt(clamp(t/act.G));grow(Array(6).fill(q),END-t,cross?clamp(cross===90?t/(act.T*.94):t/(act.T+.8)):1);if(!view.free){if(cross===90)[view.x,view.o]=tour(t,act.x0,0);else{view.x=camAt(q);view.z=cross?1-ease(u/.34)*(1-ease((u-.58)/.42)):1}view.gx=view.x;view.go=view.o}}
    else{const e=ease(u);view.z=1;pose.Q=act.a.map((v,i)=>lerp(v,act.b[i],e));pose.open=lerp(act.oa,act.ob,e);if(play.kid)play.kid.u=e;grow(pose.Q,END-t,act.burst?clamp(t/(act.T*.94)):1);if(!view.free){if(act.burst)[view.x,view.o]=tour(t,act.x0,act.o0);else{view.o=lerp(act.o0,act.o1,e);view.x=lerp(act.x0,act.x1,e)}view.gx=view.x;view.go=view.o}}}

  // ── 畫面 ──
  let dead=false,raf=0,prev=0,shown=true,samples=0,scale=1,slow=0,frames=0,ready=false;
  const targets=s=>{renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);lens.size(Math.round(w*dpr*s),Math.round(h*dpr*s));cam.aspect=w/h};
  function size(){const r=el.getBoundingClientRect(),a=Math.max(2,Math.round(r.width)),b=Math.max(2,Math.round(r.height)),p=Math.min(devicePixelRatio||1,2);if(a===w&&b===h&&p===dpr)return false;w=a;h=b;dpr=p;targets(scale);frame();view.x=hold(view.x);view.gx=hold(view.gx);winX=1e9;return true}
  const reveal=()=>{if(cv.style.opacity!=='1')cv.style.opacity='1'};
  function draw(i,tile){place();cull();shade(i===0);if(i<0){sun.position.copy(anchor);if(dirty){renderer.shadowMap.needsUpdate=true;dirty=false}}else{const R=i?Math.sqrt((i+.5)/N)*.95:0,A=i*2.39996;sun.position.copy(anchor).add(V(Math.cos(A)*R,Math.sin(A)*R*.6,Math.sin(A)*R));renderer.shadowMap.needsUpdate=true;dirty=true}
    lens.shoot(scene,cam,i,tile);reveal()}
  const wake=()=>{if(!raf&&!dead&&ready)raf=requestAnimationFrame(tick)},redraw=()=>{samples=0;dirty=true;delete cv.dataset.ready;wake()};
  function tick(now){raf=0;if(dead||!shown)return;const real=prev?now-prev:16,dt=Math.min(.05,real/1000);prev=now;let moving=false;
    if(t<END){t=Math.min(END,t+dt);step();moving=true;if(real<1000)onFrame?.(real);if(t>=END)grow(act.kind==='quiz'?Array(6).fill(to):pose.Q)}
    if(view.free){if(!grab&&Math.abs(view.v)>.02){view.gx=hold(view.gx+view.v*dt);view.v*=Math.exp(-dt*3.2)}else if(!grab)view.v=0;const dx=view.gx-view.x,dq=view.go-view.o;view.z=Math.min(1,view.z+dt*.8);if(Math.abs(dx)>.002||Math.abs(dq)>.001||view.v){view.x+=dx*(1-Math.exp(-dt*(grab?26:9)));view.o+=clamp(dq,-dt*1.3,dt*1.3);moving=true;if(t>=END&&real<1000)onFrame?.(real)}else{view.x=view.gx;view.o=view.go}}
    if(moving){if(frames++>8&&real<200){slow=lerp(slow,real,.08);if(slow>23&&scale===1){scale=.72;targets(scale)}}samples=0;tell(false);draw(-1);wake();return}
    if(scale!==1){scale=1;targets(1);samples=0}
    if(samples<N){if(!samples)delete cv.dataset.ready;draw(samples++);wake();if(samples===N){prev=0;slow=0;frames=0;cv.dataset.ready=play?1:to;tell(true);if(onDone){const f=onDone;onDone=null;f(to)}}}else prev=0}

  // ── 提示 ──
  const tip=document.createElement('div');tip.style.cssText='position:absolute;left:50%;bottom:14px;transform:translateX(-50%);width:max-content;max-width:calc(100% - 24px);padding:7px 18px;border-radius:18px;white-space:pre-line;background:#0b1b2cd9;color:#f4e8d0;font:700 15px/1.5 "Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;text-align:center;pointer-events:none;opacity:0;transition:opacity .4s;z-index:2';
  function tell(on){let s='';if(on&&!(play&&!pose.open))s=view.o>.9?(w<h?'把手機轉橫，看更大\n點一下地圖，可以走進去':'點一下地圖，走進去看'):swiped?'':'左右滑，沿著路走';if(s)tip.textContent=s;tip.style.opacity=s?'1':'0'}

  // ── 手指：左右沿路走，上下交給頁面捲動 ──
  let grab=null;const ground=e=>{const b=cv.getBoundingClientRect(),p=V((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2,.5);cam.clearViewOffset();place();p.unproject(cam).sub(cam.position);return cam.position.clone().addScaledVector(p,(.7-cam.position.y)/p.y).x};
  const perPx=()=>2*D*Math.tan(cam.fov*Math.PI/360)/h;
  const enter=x=>{view.free=true;view.v=0;view.x=hold(lerp(view.x,x,view.o>.5?1:0));view.gx=hold(x);view.go=0};
  const down=e=>{if(e.button)return;grab={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,lt:e.timeStamp,on:false};view.v=0},
    move=e=>{if(!grab||e.pointerId!==grab.id)return;const dx=e.clientX-grab.lx;if(!grab.on){if(Math.abs(e.clientX-grab.x)<7)return;grab.on=true;swiped=true;cv.style.cursor='grabbing';try{cv.setPointerCapture(grab.id)}catch{}if(view.o>.3&&!(play&&!pose.open))enter(ground(e));else{view.free=!(play&&!pose.open);view.gx=view.x;view.go=0}if(!view.free)return}
      if(!view.free)return;const d=-dx*perPx()*1.06,ms=Math.max(6,e.timeStamp-grab.lt);view.gx=hold(view.gx+d);view.v=lerp(view.v,d/ms*1000,.45);grab.lx=e.clientX;grab.lt=e.timeStamp;wake()},
    up=e=>{if(!grab||e.pointerId!==grab.id)return;const g=grab;grab=null;cv.style.cursor='grab';if(g.on){if(e.timeStamp-g.lt>90)view.v=0;view.v=clamp(view.v,-26,26);wake();return}
      if(e.type!=='pointerup'||Math.hypot(e.clientX-g.x,e.clientY-g.y)>9)return;const x=ground(e);if(play){if(!pose.open)return play.tap(-1);if(view.o>.5&&t>=END){enter(x);wake();return}play.tap(x<-.6||x>LONG+.6?-2:ORDER[clamp(Math.floor(x/FW),0,FOLDS-1)])}else if(view.o>.5){enter(x);wake()}},
    key=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d||(play&&!pose.open))return;e.preventDefault();if(view.o>.5)enter(LONG/2);else{view.free=true;view.v=0;view.gx=hold(view.gx+d*FW*.6)}swiped=true;wake()},
    wheel=e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)||(play&&!pose.open))return;e.preventDefault();if(view.o>.5)enter(ground(e));view.free=true;swiped=true;view.gx=hold(view.gx+e.deltaX*perPx());wake()};
  const lost=e=>{e.preventDefault();cancelAnimationFrame(raf);raf=0;if(!dead)onLost?.()};
  let ro,io;const api={
    /** 遊玩版：開始一段動作 */
    act(o){if(!ready)return;const k=o.near?SEAT[o.near.i]:null,open=o.open??pose.open;view.free=false;view.v=0;act={kind:'play',a:pose.Q.slice(),b:o.Q||pose.Q,oa:pose.open,ob:open,T:o.burst?TOUR.back+TOUR.pan+TOUR.out:o.T??2.2,burst:o.burst,x0:view.x,o0:view.o,o1:open?0:1,x1:k===null?(open&&!pose.open?hold(FW/2):view.x):hold(k*FW+FW/2)};t=0;frames=0;END=act.T+(o.tail??1.2);
      if(o.instant){t=END;pose.Q=act.b.slice();pose.open=open;if(play.kid)play.kid.u=1;view.x=view.gx=act.x1;view.o=view.go=o.burst?1:act.o1;grow(pose.Q);redraw();return}delete cv.dataset.ready;prev=0;wake()},
    /** 以指定尺寸重新算圖。wide 為整張長卷的橫式全景；寬圖分格計算，手機記憶體才夠 */
    picture(a,b,wide){const keep={...view},[c,x]=canvas(a,b),n=Math.ceil(a/1080),W=Math.ceil(a/n);w=a;h=b;dpr=1;frame();view.x=hold(view.x);view.o=wide?1:0;if(!wide&&keep.o>.5)view.x=hold(LONG/2);if(!wide){fitS.d*=1.16;fitS.c+=1.55}else{fitO.d*=1.04;fitO.c+=.9}
      renderer.setPixelRatio(1);renderer.setSize(W,b,false);lens.size(W,b);cam.aspect=a/b;lens.vignette(n>1?0:mood.grade[2]);winX=1e9;dirty=true;for(let k=0;k<n;k++){for(let i=0;i<N;i++)draw(i,{W:a,x:k*W});x.drawImage(cv,k*W,0)}
      lens.vignette(mood.grade[2]);Object.assign(view,keep);w=0;size();redraw();return c},
    destroy(){dead=true;cancelAnimationFrame(raf);ro?.disconnect();io?.disconnect();tip.remove();for(const[n,f]of EV)cv.removeEventListener(n,f);scene.traverse(o=>{o.geometry?.dispose();for(const m of[o.material].flat())m?.dispose?.()});seg.forEach(s=>{s.m?.customDepthMaterial.dispose();s.m?.dispose();s.hm?.dispose()});for(const x of[fibre,atlas,sun.shadow,lens,...tex,...Object.values(mats)])x.dispose?.();renderer.dispose();renderer.forceContextLoss();cv.remove()}};
  const EV=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['keydown',key],['wheel',wheel],['webglcontextlost',lost]];

  // ── 起始畫面 ──
  el.appendChild(cv);el.appendChild(tip);bail=()=>api.destroy();size();
  if(play){view.o=view.go=pose.open?0:1;view.x=view.gx=hold(pose.open?LONG/2:FW/2)}else{const q=still?to:from;view.x=view.gx=camAt(q);view.o=view.go=q>=90?1:0}if(act)act.x0=view.x;
  place();cull();
  // 先準備看得到的段落
  const near=[0,1,2,3,4].sort((a,b)=>Math.abs((a+.5)*FW-CX)-Math.abs((b+.5)*FW-CX)),first=view.o>.5?5:near.filter(k=>(k+1)*FW>CX-reachOf()&&k*FW<CX+reachOf()).length;for(const k of near.slice(0,first))await board(k);
  if(act){step();t=0}else grow(pose.Q);
  place();cull();shade(true);seg.forEach(s=>{if(s.m)s.m.visible=true;if(s.hm)s.hm.visible=true});await rest(1);await renderer.compileAsync(scene,cam);for(const m of lens.mats){lens.qm.material=m;await renderer.compileAsync(lens.qs,lens.qc);await rest()}
  size();if(!still)draw(-1);await rest(1);
  for(const[n,f]of EV)cv.addEventListener(n,f,n==='wheel'?{passive:false}:undefined);
  ro=new ResizeObserver(()=>{if(size())redraw()});ro.observe(el);io=new IntersectionObserver(e=>{shown=e[e.length-1].isIntersecting;if(shown){prev=0;wake()}});io.observe(el);
  // 其餘段落在背後補齊；動畫要走到還沒畫好的地方時，先等一下再開始
  const later=near.slice(first),need=act&&act.kind==='quiz'?later.filter(k=>cross===90||((k+1)*FW>Math.min(camAt(from),camAt(to))-reachOf()&&k*FW<Math.max(camAt(from),camAt(to))+reachOf())):[];
  for(const k of need)await board(k);
  ready=true;wake();(async()=>{for(const k of later)if(!need.includes(k)){await board(k);if(t>=END&&!dead){const hw=reachOf();if((k+1)*FW>CX-hw&&k*FW<CX+hw)redraw()}}})().catch(()=>{});
  api.stats=()=>({t,END,q:last&&last[5],x:view.x,o:view.o,seg:seg.slice(0,5).map(s=>s.m.visible?1:0).join(''),n:bins.map(b=>b.length),atlas:[sheet.W,sheet.H,Math.round(sheet.S)],calls:renderer.info.render.calls,tri:renderer.info.render.triangles});cv.api=api;
  return api}
