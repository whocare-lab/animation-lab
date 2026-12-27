// 印刷機：把平面畫稿印在厚紙上，自動留白色切邊，剪下來立在書上。所有書共用。
import {InstancedMesh,BufferGeometry,BufferAttribute,InstancedBufferAttribute,MeshLambertMaterial,MeshDepthMaterial,CanvasTexture,Matrix4,Quaternion,Vector3,Euler,PlaneGeometry,ShaderMaterial,AdditiveBlending,Color,SRGBColorSpace,DoubleSide,FrontSide} from './three.min.js';
import {V,clamp,lerp,back,ramp,rng,curve} from './paper.js';

/** 一支筆，單位與書頁相同、y 軸向上。ghost 模式畫成未開拓區的淡色線稿 */
export class Press{
  constructor(ctx,ink,{ghost=null,seed=1}={}){this.c=ctx;this.ink=ink;this.ghost=ghost;this.r=rng(seed);this.lw=ghost?.03:.026}
  col(k){return this.ink[k]||k}
  /** 平塗色塊；套色故意偏一點點 */
  fill(p,k,{reg=1}={}){const c=this.c;c.save();if(!this.ghost)c.translate(.011*reg,-.008*reg);c.fillStyle=this.ghost?this.ghost.paper:this.col(k);c.fill(p);c.restore();return this}
  /** 墨線版（不偏移） */
  key(p,k){const c=this.c;c.fillStyle=this.ghost?this.ghost.line:this.col(k);c.fill(p);return this}
  line(p,k,w=this.lw,a=1){const c=this.c;c.save();c.lineJoin=c.lineCap='round';c.globalAlpha=a;c.lineWidth=this.ghost?Math.min(w,.03):w;c.strokeStyle=this.ghost?this.ghost.line:this.col(k);c.stroke(p);c.restore();return this}
  /** 有色塊也有墨線的形狀 */
  shape(p,k,l='indigo',w=this.lw){this.fill(p,k,{reg:.5});return this.line(p,l,this.ghost?w:Math.min(w*.5,.011),this.ghost?1:.5)}
  /** 噴砂漸層：由 (x0,y0) 的透明漸濃到 (x1,y1) */
  tone(p,k,x0,y0,x1,y1,a=.5){if(this.ghost){k=this.ghost.line;a*=.34}const c=this.c,g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,this.col(k)+'00');g.addColorStop(1,this.col(k)+Math.round(a*255).toString(16).padStart(2,'0'));c.save();c.fillStyle=g;c.fill(p);c.restore();return this}
  clip(p,fn){this.c.save();this.c.clip(p);fn();this.c.restore();return this}
  /** 網點：f(x,y) 給 0～1 的濃度，點的大小隨濃度變化 */
  dots(p,k,[x0,y0,x1,y1],f,{s=.036,a=.35,al=.5}={}){if(this.ghost){k=this.ghost.line;al*=.42;s*=1.25}const c=this.c,C=Math.cos(a),S=Math.sin(a),R=Math.hypot(x1-x0,y1-y0)/2+s,mx=(x0+x1)/2,my=(y0+y1)/2;c.save();c.clip(p);c.globalAlpha=al;c.fillStyle=this.col(k);c.beginPath();
    for(let i=-Math.ceil(R/s);i<=R/s;i++)for(let j=-Math.ceil(R/s);j<=R/s;j++){const u=i*s+(j&1)*s/2,v=j*s*.87,x=mx+u*C-v*S,y=my+u*S+v*C;if(x<x0||x>x1||y<y0||y>y1)continue;const q=clamp(f(x,y))*s*.62;if(q<.0035)continue;c.moveTo(x+q,y);c.arc(x,y,q,0,6.284)}
    c.fill();c.restore();return this}
  poly(pts,close=true){const p=new Path2D;pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));if(close)p.closePath();return p}
  /** 平滑封閉輪廓 */
  soft(pts){const p=new Path2D,n=pts.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];const s=m(pts[n-1],pts[0]);p.moveTo(...s);pts.forEach((a,i)=>p.quadraticCurveTo(...a,...m(a,pts[(i+1)%n])));p.closePath();return p}
  open(pts,n=16){const p=new Path2D;curve(pts.map(a=>V(a[0],a[1],0)),n).forEach((v,i)=>i?p.lineTo(v.x,v.y):p.moveTo(v.x,v.y));return p}
  circle(x,y,rx,ry=rx){const p=new Path2D;p.ellipse(x,y,rx,ry,0,0,6.284);return p}
  /** 由粗到細的枝條 */
  taper(pts,w0,w1,flare=0){const q=curve(pts.map(a=>V(a[0],a[1],0)),22),L=[],R=[];q.forEach((v,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,u=i/(q.length-1),h=(lerp(w0,w1,u)+flare*Math.exp(-u*8))/2;L.push([v.x-dy/l*h,v.y+dx/l*h]);R.unshift([v.x+dy/l*h,v.y-dx/l*h])});return this.poly([...L,...R])}
  /** 印刷的五瓣櫻花，瓣尖有缺口 */
  blossom(x,y,s,rot,k,l,heart='rose',{n=5,notch=.2}={}){const p=new Path2D;for(let i=0;i<n;i++){const b=rot+i/n*6.283,h=Math.PI/n,P=(t,u)=>[x+Math.cos(b+t*h)*u*s,y+Math.sin(b+t*h)*u*s];i?p.lineTo(...P(-.98,.36)):p.moveTo(...P(-.98,.36));p.quadraticCurveTo(...P(-.95,.92),...P(-.3,1));p.lineTo(...P(0,1-notch));p.lineTo(...P(.3,1));p.quadraticCurveTo(...P(.95,.92),...P(.98,.36))}p.closePath();
    this.fill(p,k,{reg:.6});if(l)this.line(p,l,Math.min(this.lw,s*.1));
    if(heart&&s>.06){const q=new Path2D;for(let i=0;i<n;i++){const b=rot+i/n*6.283;q.moveTo(x+Math.cos(b)*s*.16,y+Math.sin(b)*s*.16);q.lineTo(x+Math.cos(b)*s*.5,y+Math.sin(b)*s*.5)}this.line(q,heart,s*.055);if(!this.ghost)this.key(this.circle(x,y,s*.15),heart)}return this}
  petal(x,y,s,rot,k,l){const P=(u,v)=>[x+(u*Math.cos(rot)-v*Math.sin(rot))*s,y+(u*Math.sin(rot)+v*Math.cos(rot))*s],p=new Path2D;p.moveTo(...P(-.5,0));p.quadraticCurveTo(...P(0,-.52),...P(.45,-.2));p.lineTo(...P(.34,0));p.lineTo(...P(.45,.2));p.quadraticCurveTo(...P(0,.52),...P(-.5,0));p.closePath();this.fill(p,k,{reg:.5});if(l)this.line(p,l,Math.min(this.lw,s*.09));return this}
  /** 內嵌字形排一行，以 x 為中心 */
  text(T,str,x,y,s,k,gap=.06){const L=[...str].map(c=>T[c]||[34,'']),w=L.reduce((a,g)=>a+g[0]/100*s,0)+gap*s*(L.length-1);let u=x-w/2;for(const[g,d]of L){this.glyph(d,u,y,s,k);u+=g/100*s+gap*s}return this}
  glyph(d,x,y,s,k){const c=this.c;c.save();c.translate(x,y);c.scale(s/100,s/100);c.fillStyle=this.ghost?this.ghost.line:this.col(k);c.fill(new Path2D(d));c.restore();return this}
}
/** 雲朵狀輪廓：一串大小不一的圓弧，d 可整圈外擴或內縮 */
export function cloud(w,h,seed,{flat=.55}={}){const r=rng(seed),C=[],n=Math.max(4,Math.round(w/h*3.4));
  for(let i=0;i<n;i++){const t=i/(n-1),a=Math.PI*(1-t),k=h*r.in(.21,.30);C.push([Math.cos(a)*(w/2-k),h*.40+Math.sin(a)*(h*.6-k),k])}
  const m=Math.max(3,Math.round(w/h*2));for(let i=0;i<m;i++){const t=(i+.5)/m*2-1,k=h*r.in(.17,.24);C.push([t*(w/2-k*1.4),k+h*.1*flat*r(),k])}
  const inner=[0,h*.46,w*.40,h*.32];
  return{C,box:[-w/2,0,w/2,h],path(d=0){const p=new Path2D;for(const[x,y,k]of C){if(k+d<=0)continue;p.moveTo(x+k+d,y);p.arc(x,y,k+d,0,6.284)}p.moveTo(inner[0]+inner[2],inner[1]);p.ellipse(...inner,0,0,6.284);return p},
    has:(x,y,e=0)=>C.some(([a,b,k])=>Math.hypot(x-a,y-b)<k-e)||((x/inner[2])**2+((y-inner[1])/inner[3])**2<1)}}

const M=.034; // 白色切邊寬度
/** 收集所有畫稿，排成一張大圖；之後同一張稿可以剪很多份 */
export class Sheet{
  constructor(ink,density,lean=0,to=90){this.to=to;this.lean=lean;this.open=1;this.ink=ink;this.S=density;this.arts={};this.items=[];this.lights=[];this.lift=null}
  /** 登錄一張畫稿。box=[左,下,右,上]；th 紙厚 */
  art(name,box,draw,{m=M,th=.05,ghost=null,flat=false,fine=1,seam=false}={}){this.arts[name]={name,id:this.arts[name]?.id??Object.keys(this.arts).length,box:[box[0]-m-.02,box[1]-m-.02,box[2]+m+.02,box[3]+m+.02],draw,m,th,ghost,flat,fine,seam};return this}
  /** 剪一份放到書上。flat 平放；pivot+pop 為從平躺翻起的機關；b/w 為長出來的題數 */
  put(name,o){if(!this.arts[name])throw new Error('沒有畫稿 '+name);if(o.b>this.to)return this; // 還沒長出來的紙片不印。只看 to，圖集排列才會固定，同樣題數畫面才會一樣
    const q=new Quaternion;
    if(o.flat)q.setFromEuler(new Euler(-Math.PI/2+(o.tilt||0),0,o.ry||0));else q.setFromEuler(new Euler(o.tilt??-.07,o.ry||0,o.rz||0,'YXZ'));
    const rest=new Matrix4().compose(V(o.x,o.y||0,o.z),q,V(o.s||1,(o.s||1)*(o.sy||1),1));
    // 立起的紙片以底部摺線為軸微微後傾，迎向讀者
    if(!o.flat){const[x,y,z]=o.pivot||o.base||[o.x,o.y||0,o.z],h=new Matrix4;rest.premultiply(h.makeTranslation(-x,-y,-z)).premultiply(new Matrix4().makeRotationX(-this.lean)).premultiply(h.makeTranslation(x,y,z))}
    this.items.push({...o,name,rest});return this}
  /** 一盞燈的光暈：flat 是灑在地上的光，否則是燈周圍的光。b 是點亮的題數 */
  glow(o){if(o.b>this.to)return this;const p=V(o.x,o.y||0,o.z);if(!o.flat){const[x,y,z]=o.base||[o.x,o.y||0,o.z],L=this.lean,dy=p.y-y,dz=p.z-z;p.set(p.x,y+dy*Math.cos(L)+dz*Math.sin(L),z-dy*Math.sin(L)+dz*Math.cos(L))}this.lights.push({...o,p});return this}
  async print(maxSize,rest){const used=new Set(this.items.map(i=>i.name)),L=Object.values(this.arts).filter(a=>used.has(a.name)),S0=this.S;let S=S0,W=maxSize,H;
    for(;;S*=.94){let x=0,y=0,row=0;for(const a of L){a.w=Math.ceil((a.box[2]-a.box[0])*S*a.fine);a.h=Math.ceil((a.box[3]-a.box[1])*S*a.fine)}
      let ok=true;for(const a of[...L].sort((p,q)=>q.h-p.h)){if(a.w+4>W){ok=false;break}if(x+a.w+4>W){x=0;y+=row+4;row=0}a.x=x+2;a.y=y+2;x+=a.w+4;row=Math.max(row,a.h)}H=y+row+4;if(ok&&H<=maxSize)break}
    this.S=S;const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},[at,ax]=mk(W,H);
    const mw=Math.max(...L.map(a=>a.w)),mh=Math.max(...L.map(a=>a.h)),[ca,xa]=mk(mw,mh),[cb,xb]=mk(mw,mh);
    for(const a of L){await rest();const S=this.S*a.fine;xa.setTransform(1,0,0,1,0,0);xa.clearRect(0,0,mw,mh);xb.globalCompositeOperation='source-over';xb.clearRect(0,0,mw,mh);
      xa.setTransform(S,0,0,-S,-a.box[0]*S,a.box[3]*S);a.draw(new Press(xa,this.ink,{seed:a.id*31+7,ghost:a.ghost}));this.spray(xa,a,S);
      const n=Math.max(8,Math.ceil(6.283*a.m*S/2.1));for(let k=0;k<n;k++){const t=k/n*6.283;xb.drawImage(ca,0,0,a.w,a.h,Math.cos(t)*a.m*S,Math.sin(t)*a.m*S,a.w,a.h)}
      xb.drawImage(ca,0,0,a.w,a.h,0,0,a.w,a.h);xb.globalCompositeOperation='source-in';xb.fillStyle='#fffaf0';xb.fillRect(0,0,a.w,a.h);xb.globalCompositeOperation='source-over';xb.drawImage(ca,0,0,a.w,a.h,0,0,a.w,a.h);
      ax.drawImage(cb,0,0,a.w,a.h,a.x,a.y,a.w,a.h)}
    ca.width=cb.width=1;const t=new CanvasTexture(at);t.colorSpace=SRGBColorSpace;t.anisotropy=8;this.tex=t;this.W=W;this.H=H;return t}
  /** 每片紙最後噴一層：左上透亮、右下沉，帶細砂顆粒 */
  spray(x,a,S){if(!this.grain){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=rng(12);for(let i=0;i<9000;i++){g.fillStyle=r()<.55?`rgba(38,26,40,${r.in(.05,.26)})`:`rgba(255,246,225,${r.in(.05,.26)})`;const q=r.in(.5,1.5);g.fillRect(r()*256,r()*256,q,q)}this.grain=c}
    x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';if(!a.ghost){const g=x.createLinearGradient(0,0,a.seam?0:a.w*.35,a.h); // seam：會左右相接的長帶，明暗只隨高度變化
      g.addColorStop(0,'rgba(255,240,205,.20)');g.addColorStop(.45,'rgba(255,240,205,0)');g.addColorStop(1,a.flat?'rgba(40,24,44,.08)':'rgba(40,24,44,.30)');x.fillStyle=g;x.fillRect(0,0,a.w,a.h)}
    x.globalAlpha=a.ghost?.35:.8;x.fillStyle=x.createPattern(this.grain,'repeat');x.fillRect(0,0,a.w,a.h);x.restore()}
  /** 全部紙片合成一次繪製：每片由數層疊出厚度，最前面是印刷面，其餘是白色紙芯 */
  /** cut（選用）：{x:{value}, side} 只露出 x 左邊（side=1，已上色）或右邊（side=-1，線稿）的部分，邊緣像染色一樣不整齊 */
  mesh(fibre,night=0,cut=null){const N=7,g=new BufferGeometry,p=[],ix=[];for(let k=0;k<N;k++){const o=k*4;for(const[u,v]of[[0,0],[1,0],[1,1],[0,1]])p.push(u,v,k/(N-1));ix.push(o,o+1,o+2,o,o+2,o+3)}
    g.setAttribute('position',new BufferAttribute(new Float32Array(p),3));g.setAttribute('normal',new BufferAttribute(new Float32Array(p.map((_,i)=>i%3===2?1:0)),3));g.setIndex(ix);
    const n=this.items.length,B=new Float32Array(n*4),U=new Float32Array(n*4),T=new Float32Array(n),I=new Float32Array(n),G=new Float32Array(n);this.lit=G;
    this.items.forEach((it,i)=>{const a=this.arts[it.name],b=a.box,u=[a.x/this.W,1-(a.y+a.h)/this.H,(a.x+a.w)/this.W,1-a.y/this.H];
      it.flip?(B.set([-b[2],b[1],-b[0],b[3]],i*4),U.set([u[2],u[1],u[0],u[3]],i*4)):(B.set(b,i*4),U.set(u,i*4));T[i]=it.th||a.th;I[i]=a.id});
    g.setAttribute('iB',new InstancedBufferAttribute(B,4));g.setAttribute('iU',new InstancedBufferAttribute(U,4));g.setAttribute('iG',this.litA=new InstancedBufferAttribute(G,1));g.setAttribute('iD',new InstancedBufferAttribute(I,1));g.setAttribute('iT',new InstancedBufferAttribute(T,1));
    const head='#include <common>\nattribute vec4 iB,iU;attribute float iT,iD,iG;varying float vG;varying vec2 vC;varying float vK;varying vec2 vL;varying float vP;',body='vG=iG;vP=step(iT,.0185)*step(.0175,iT);vec3 transformed=vec3(mix(iB.xy,iB.zw,position.xy),iT*position.z);vC=mix(iU.xy,iU.zw,position.xy);vK=position.z;vL=transformed.xy+iD*vec2(.37,.71);';
    const patch=(m,frag)=>{m.onBeforeCompile=s=>{s.uniforms.uM={value:this.tex};s.uniforms.uF={value:fibre};if(cut){s.uniforms.uCut=cut.x;s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvX=(instanceMatrix*vec4(transformed,1.)).xy;').replace('#include <common>','#include <common>\nvarying vec2 vX;')}s.vertexShader=s.vertexShader.replace('#include <common>',head).replace('#include <begin_vertex>',body);if(!frag)s.vertexShader=s.vertexShader;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uM,uF;varying vec2 vC;varying float vK;varying vec2 vL;varying float vP;varying float vG;');if(cut&&frag)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uCut;varying vec2 vX;');frag?.(s)};m.customProgramCacheKey=()=>['紙片',night,cut?.side,!!frag].join();return m};
    const mat=patch(new MeshLambertMaterial({side:FrontSide,alphaToCoverage:true}),s=>{
      s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=position.z>.99?vec3(0.,0.,1.):normalize(vec3(-.25,.85,.5));');
      s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`${cut?`float wob=vX.x+.42*sin(vX.y*2.3+1.)+.2*sin(vX.y*5.9)+(texture2D(uF,vX*.35).r-.85)*1.6;if((wob-uCut)*${cut.side.toFixed(1)}>0.)discard;`:''}vec4 t=texture2D(uM,vC);float ed=clamp((t.a-.5)/max(fwidth(t.a),1e-4)+.5,0.,1.);if(ed<=0.)discard;diffuseColor.a=ed;t.a=max(t.a,.02);float fb=texture2D(uF,vL*1.7).r*1.11;
        vec3 ink=t.rgb/t.a;float lamp=${night?'vK>.99?smoothstep(.26,.36,ink.r)*smoothstep(.50,.56,ink.g/max(ink.r,.01))*(1.-smoothstep(.27,.36,ink.b/max(ink.r,.01))):0.':'0.'};
        diffuseColor.rgb=vK>.99?ink*mix(1.,fb,.42):vec3(.93,.88,.78);if(lamp>0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.07,.16),lamp*(1.-vG));`).replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=diffuseColor.rgb*vP*.42+vec3(1.,.62,.20)*lamp*vG*${night.toFixed(2)}; // 花瓣很薄，逆光也透亮；夜景的窗與燈籠自己會亮`)});
    const dep=patch(new MeshDepthMaterial({side:DoubleSide}),s=>{s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','if(texture2D(uM,vC).a<.5)discard;')});
    const m=new InstancedMesh(g,mat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.customDepthMaterial=dep;mat.shadowSide=DoubleSide;this.m=m;this.last=new Float32Array(n).fill(-1);return m}
  /** Q[0～4] 各區進度、Q[5] 整本書進度；left 是動畫剩下的秒數，u 是動畫進度 0～1。
      it.end 為線稿退場的題數、it.fall 為飄落的紙片、it.walk 為沿路移動、it.fly 為只在動畫中出現的花吹雪 */
  update(Q,left=0,u=1){const A=this.m.instanceMatrix.array,t=new Matrix4,h=new Matrix4;this.items.forEach((it,i)=>{const q=Q[it.r??5];if(it.lit!==undefined){const v=clamp((q-it.lit)/(it.litW||.8));if(v!==this.lit[i]){this.lit[i]=v;this.litA.needsUpdate=true}}let g=back((q-(it.b??-9))/(it.w||.6));if(it.end)g*=1-clamp((q-it.end[0])/(it.end[1]-it.end[0]));if(this.open<1)g*=this.open;
      if(it.fly){const s=it.fly(u,h,this.few);if(!s&&this.last[i]===0)return;this.last[i]=s;s?t.copy(h):t.makeScale(0,0,0);t.toArray(A,i*16);return}
      const up=this.lift&&!it.ground?this.lift[it.r]||0:0;const live=(it.fall&&left>0)||it.walk||up!==it.up;it.up=up;if(!live&&g===this.last[i])return;this.last[i]=live?-2:g;
      if(g<=0)t.makeScale(0,0,0);else if(it.pivot){const[x,y,z]=it.pivot;t.makeTranslation(x,y,z).multiply(h.makeRotationX(-(1-g)*1.5)).multiply(h.makeTranslation(-x,-y,-z)).multiply(it.rest)}
      else t.copy(it.rest).multiply(h.makeScale(g,g,1));
      if(it.walk&&g>0){const p=it.walk(q),k=Math.min(1,left*3);t.premultiply(h.makeTranslation(p[0]-it.x,p[1]+k*.10*Math.abs(Math.sin(p[2]*9))-(it.y||0)+(it.lift||0),p[3]-it.z))}
      if(up&&g>0)t.premultiply(h.makeTranslation(0,up,0));
      if(it.fall&&left>0&&g>0){const e=Math.max(0,left-it.fall*.9),d=e*e/(e+.5);t.multiply(h.makeRotationX(e*2.2)).multiply(h.makeRotationY(e*1.7));t.elements[12]-=d*(1+it.fall);t.elements[13]+=d*1.1;t.elements[14]-=d*.3-Math.sin(e*3+it.fall*9)*.12*Math.min(1,e)}
      t.toArray(A,i*16)});this.m.instanceMatrix.needsUpdate=true;
    if(this.hm){const H=this.hm.instanceMatrix.array;this.lights.forEach((o,i)=>{const v=clamp((Q[o.r??5]-o.b)/(o.w||.8))*(this.open<1?0:1);t.makeScale(o.s*(.4+.6*v),o.s*(o.flat?.62:1)*(.4+.6*v),1);if(!v)t.makeScale(0,0,0);else t.premultiply(h.makeRotationX(o.flat?-Math.PI/2:-.7));t.setPosition(o.p.x,o.p.y+(this.lift?.[o.r]||0),o.p.z);t.toArray(H,i*16);this.hc[i]=v*(o.k||1)});this.hm.instanceMatrix.needsUpdate=true;this.hm.geometry.attributes.iK.needsUpdate=true}}
  /** 光暈：加亮混合的柔和圓點，一次畫完 */
  halos(color){const n=this.lights.length,g=new PlaneGeometry(1,1);this.hc=new Float32Array(n);g.setAttribute('iK',new InstancedBufferAttribute(this.hc,1));const c=new Color(color);
    const m=new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:{c:{value:c}},vertexShader:'attribute float iK;varying float k;varying vec2 u;void main(){k=iK;u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying float k;varying vec2 u;void main(){float d=max(0.,1.-length(u));gl_FragColor=vec4(c*k*(d*d*.75+pow(d,6.)*.6),1.);}'});
    const x=new InstancedMesh(g,m,n);x.frustumCulled=false;x.renderOrder=30;this.hm=x;return x}
  dispose(){this.tex.dispose();this.m.customDepthMaterial.dispose()}
}
