// 紙雕花園・共用引擎：立體書、光線、鏡頭、描圖紙、金線、成長時間軸。
// 每本書的內容在 books/名稱.js，只有正在看的那一本會被下載。
import {WebGLRenderer,WebGLRenderTarget,Scene,PerspectiveCamera,OrthographicCamera,Group,Mesh,PlaneGeometry,MeshStandardMaterial,MeshLambertMaterial,MeshBasicMaterial,ShaderMaterial,
  SpotLight,HemisphereLight,CanvasTexture,DepthTexture,Color,Vector2,Vector3,Vector4,HalfFloatType,UnsignedIntType,LinearFilter,NearestFilter,NoToneMapping,LinearSRGBColorSpace,
  SRGBColorSpace,RepeatWrapping,PCFShadowMap,DoubleSide,AdditiveBlending,CustomBlending,NoBlending,BufferGeometry,BufferAttribute} from './three.min.js';
import {V,clamp,lerp,smooth,ramp,rng,Cut,fibreTexture,paperMaterial,part,curve} from './paper.js';
import {Press,Sheet} from './print.js';

/** 三本書共用的成長規則。索引 0～4 對應第 1～5 區：掀描圖紙 → 染色 → 立起（半開）→ 滿開 */
export const GROWTH=[
  {open:[0,1],  dye:[0,5],  rise:[4,5],  full:10},
  {open:[10,11],dye:[10,13],rise:[12,13],full:15},
  {open:[20,22],dye:[20,29],rise:[29,30],full:45},
  {open:[45,47],dye:[45,59],rise:[59,60],full:75},
  {open:[15,16],dye:[15,19],rise:[19,20],full:90}];
export const STAGES=[0,5,10,15,20,30,45,60,75,90];
const BIG=[5,20,90], BOOKS=['sakura','town','sky'], W=6.6, D=4.9, PAGE_Y=.02;
/** 立起的那一題多分一點時間，其餘平均 */
const weight=i=>i===19?9:i===89?7:i===4?6:GROWTH.some(g=>g.rise[0]===i)?3.2:GROWTH.some(g=>i>=g.open[0]&&i<g.open[1])?2.4:1;

/** 書頁弧度：靠近書溝往下彎 */
export const pageY=x=>{const a=Math.abs(x);return -.3*Math.exp(-a*a*7)+.05*Math.exp(-1.6*(a-1.1)**2)-.012*Math.max(0,a-3)};

function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}

const QUAD_V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const quadMat=(f,u,o={})=>new ShaderMaterial({vertexShader:QUAD_V,fragmentShader:'varying vec2 v;\n'+f,uniforms:u,depthTest:false,depthWrite:false,...o});

/** 打開一本書。play 不是空值時為遊玩版：書先闔著，五塊土地各自長大 */
export async function build(el,book,{from=0,to=90,still=false,onDone,onFrame,onLost,play=null,alive=()=>true}){
  // 準備工作切成小段，每段不超過約 10 毫秒，手指滑動不會卡住
  let mark=performance.now();let bail=()=>{};const rest=async force=>{if(!alive()){bail();throw new Error('closed')}if(!force&&performance.now()-mark<10)return;await new Promise(r=>{const c=new MessageChannel;c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});if(!alive()){bail();throw new Error('closed')}mark=performance.now()};
  const freed=t=>{t.onUpdate=()=>{t.image.width=t.image.height=1;t.onUpdate=null};return t}; // 上傳到顯示卡後就釋放畫布
  let open=play?play.open||0:1; // 書翻開的程度
  const renderer=new WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'});
  renderer.toneMapping=NoToneMapping;renderer.outputColorSpace=LinearSRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;
  const cv=renderer.domElement;bail=()=>{renderer.dispose();renderer.forceContextLoss();cv.remove()}; // 準備到一半就離開時，把資源還回去
  Object.assign(cv.style,{display:'block',width:'100%',height:'100%',touchAction:'pan-y',cursor:'grab'});cv.setAttribute('role','img');
  const phone=Math.min(innerWidth,innerHeight)<600, mood=book.mood;
  const scene=new Scene,cam=new PerspectiveCamera(30,1,4,90),fibre=fibreTexture();scene.background=new Color(mood.fog);
  // 一盞暖燈從左上照下來，四周自然變暗
  const L=mood.lamp,sun=new SpotLight(L.color,L.power,0,L.angle,.95,0),sunAt=V(...L.from);sun.target.position.set(...L.aim);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{near:6,far:40});sun.shadow.bias=-.0012;sun.shadow.normalBias=.02;sun.shadow.radius=1.6;sun.shadow.intensity=.82;scene.add(sun,sun.target);
  scene.add(new HemisphereLight(mood.sky,mood.bounce,mood.skyPower));
  const mats={paper:paperMaterial(fibre,{through:0,rough:1})};await rest();

  // 桌面：深色紙
  {const m=new Mesh(new PlaneGeometry(90,90),new MeshLambertMaterial({color:new Color(mood.table).multiplyScalar(1.02-(mood.lift||.52)),emissive:new Color(mood.table).multiplyScalar(mood.lift||.52)}));m.material.onBeforeCompile=s=>{s.uniforms.uF={value:fibre};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vT;').replace('#include <begin_vertex>','#include <begin_vertex>\nvT=position.xy;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vT;uniform sampler2D uF;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.72+.36*texture2D(uF,vT*.9).r;vec2 sc=floor(vT*1.15),sf=fract(vT*1.15)-.5;float sh=fract(sin(dot(sc,vec2(127.1,311.7)))*43758.5);sf+=vec2(sh-.5,fract(sh*7.)-.5)*.6;float sa=sh*6.28;sf=mat2(cos(sa),-sin(sa),sin(sa),cos(sa))*sf;float sp=1.-smoothstep(.8,1.,length(sf/vec2(.085,.035)));diffuseColor.rgb+=sp*step(.45,sh)*vec3(.035,.05,.07);')};
    m.rotation.x=-Math.PI/2;m.position.y=-.86;m.receiveShadow=true;scene.add(m)}

  // 書：布面封殼、書頁疊。遊玩版拆成左右兩半，左半可以繞書溝翻開
  const SIDES=play?[-1,1]:[0],HINGE=.07,halves=SIDES.map(sd=>{const o=new Group,g=new Group;o.position.y=HINGE;g.position.y=-HINGE;o.add(g);scene.add(o);return{sd,o,g}}),leaf=halves.find(x=>x.sd===-1);
  const clothMat=paperMaterial(fibre,{edge:[-2,-1],grain:2.6,strength:.8,through:0,rough:1});
  for(const{sd,g}of halves){const c=new Cut(),cover=mood.cover;
    const slab=(w,d,k,y,th,col,wall)=>{const o=[],hw=sd?w/2:w;for(const[sx,sz,a0]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]){const r=sd&&sx===-sd?.004:k;for(let i=0;i<=5;i++){const a=(a0+i/5)*Math.PI/2;o.push([sx*(hw-r)+Math.cos(a)*r,sz*(d-r)+Math.sin(a)*r])}}c.slab(o,y,th,col,{wall,ox:sd*hw})};
    const cv=new Color(cover),wall=[cv.r*.8,cv.g*.8,cv.b*.8],gd=new Color(mood.gold);
    slab(W+.46,D+.42,.18,-.85,.11,cover,wall);slab(W+.33,D+.29,.12,-.74,.012,mood.gold,[gd.r,gd.g,gd.b]);slab(W+.30,D+.26,.12,-.735,.012,cover,wall);
    if(play){slab(W+.46,D+.42,.18,-.852,.002,cover,wall)}
    g.add(part(c.geo(),clothMat));
    const s=new Cut(),N=28,L=9;
    for(const side of sd?[sd]:[-1,1])for(let j=0;j<L;j++){const y0=-.72,t=j/L,t2=(j+1)/L,out=lerp(.1,0,t),tone=j%2?[1,.95,.85]:[.84,.76,.64];
      for(const zs of[-1,1])for(let i=0;i<N;i++){const a=side*W*i/N,b=i===N-1?side*(W+out):side*W*(i+1)/N,z=zs*(D+out*.4),A=V(a,lerp(y0,pageY(a),t),z),B=V(b,lerp(y0,pageY(b),t),z),C=V(b,lerp(y0,pageY(b)+PAGE_Y,t2),z),E=V(a,lerp(y0,pageY(a)+PAGE_Y,t2),z);s.quad(A,B,C,E,tone,1,V(0,0,zs))}
      const x=side*(W+out),y=pageY(W)+PAGE_Y;s.quad(V(x,lerp(y0,y,t),D+out*.4),V(x,lerp(y0,y,t),-D-out*.4),V(x,lerp(y0,y,t2),-D-out*.4),V(x,lerp(y0,y,t2),D+out*.4),tone,1,V(side,0,0))}
    g.add(part(s.geo(),mats.paper))}
  // 封面：貼在左半本的背面，闔上時朝上
  if(play){const w=W+.46,d=D+.42,S=phone?110:150,[c,x]=canvas(Math.round(w*S),Math.round(d*2*S));x.setTransform(S,0,0,-S,0,d*2*S);book.cover(new Press(x,book.ink),w,d*2);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;
    const g=new PlaneGeometry(w-.04,d*2-.04);g.rotateX(Math.PI/2);g.translate(-w/2,-.858,0);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,-p.getX(i)/w,(d-p.getZ(i))/(2*d));const m=new Mesh(g,new MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:mood.night?.38:0}));m.receiveShadow=true;leaf.g.add(m)}

  await rest();const SS=phone?170:232,[pc,pctx]=canvas(Math.round(W*2*SS),Math.round(D*2*SS)),[wc,wctx]=canvas(pc.width,pc.height);
  const page={uP:{value:null},uC:{value:null},uF:{value:fibre},uZ:{value:book.regions.map(z=>new Vector4(z.x,z.z,z.rx,z.rz))},uR:{value:[0,0,0,0,0]}};
  {const pageOf=sd=>{const g=new PlaneGeometry(sd?W:W*2,D*2,sd?66:132,2);g.rotateX(-Math.PI/2);if(sd){g.translate(sd*W/2,0,0);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(g.attributes.position.getX(i)+W)/(2*W))}const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,pageY(p.getX(i))+PAGE_Y);g.computeVertexNormals();return g};
    const m=new MeshStandardMaterial({roughness:.95});m.onBeforeCompile=s=>{Object.assign(s.uniforms,page);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vG;varying vec2 vPU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position.xz;vPU=uv;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vG;varying vec2 vPU;uniform sampler2D uP,uC,uF;uniform vec4 uZ[5];uniform float uR[5];')
       .replace('#include <color_fragment>',`float f=texture2D(uF,vG*1.5).r,n=texture2D(uF,vG*.09).r+texture2D(uF,vG*.21).r;
       vec3 pa=texture2D(uP,vPU).rgb,co=texture2D(uC,vPU).rgb;float m=0.,rim=0.;
       for(int i=0;i<5;i++){float d=length((vG-uZ[i].xy)/uZ[i].zw)+(n-1.8)*.55;float k=uR[i];if(k>0.){float a=1.-smoothstep(k-.13,k+.05,d+(f-.8)*.35);m=max(m,a);rim=max(rim,a*smoothstep(k-.16,k,d));}}
       vec3 c=mix(pa,co,m);
       c*=mix(1.,f*1.11,.5);diffuseColor.rgb=c;`)};
    for(const{sd,g}of halves){const q=new Mesh(pageOf(sd),m);q.receiveShadow=true;g.add(q)}}

  // 五區內容：先登錄畫稿，再剪下來擺到書上
  const updates=[],watch=(r,fn)=>updates.push([r??5,fn]),upright=el.clientWidth<el.clientHeight*1.1,press=new Sheet(book.ink,phone?150:190,upright?.6:.16,to);
  book.arts(press);await rest();
  book.regions.forEach((z,i)=>{const s=GROWTH[i];z.build({r:rng(book.seed*100+i),s,i,z,upright,put:(n,o)=>press.put(n,{r:i,...o}),glow:o=>press.glow({r:i,...o}),page:x=>pageY(x)+PAGE_Y})});
  // 金線：走過的路一針一針縫上
  for(const t of book.paths){const p=curve(t.pts.map(a=>V(a[0],0,a[1])),160);let len=0;for(let i=1;i<p.length;i++)len+=p[i].distanceTo(p[i-1]);let next=.12,run=0;
    for(let i=1;i<p.length;i++){run+=p[i].distanceTo(p[i-1]);if(run>=next){next+=.29;const d=V().subVectors(p[i],p[i-1]);press.put('stitch',{ground:true,x:p[i].x,y:pageY(p[i].x)+PAGE_Y+.004,z:p[i].z,flat:true,ry:Math.atan2(-d.z,d.x),b:lerp(t.sew[0],t.sew[1]-.25,run/len),w:.22,r:t.r??5})}}}
  book.scenery({play,r:rng(book.seed+4),upright,put:(n,o)=>press.put(n,{r:5,...o}),glow:o=>press.glow({r:5,...o}),page:x=>pageY(x)+PAGE_Y});
  press.few=to<20;freed(await press.print(phone?3584:4096,rest));scene.add(press.mesh(fibre,mood.night||0));if(press.lights.length)scene.add(press.halos(mood.glow));await rest(1);

  // 書頁印刷：小徑、等高線、未開拓區的淡色線稿
  {const mk=c=>{const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;return freed(t)};
    pctx.fillStyle=mood.paper;pctx.fillRect(0,0,pc.width,pc.height);pctx.setTransform(SS,0,0,-SS,W*SS,D*SS);await book.page(new Press(pctx,book.ink),W,D,rest);await rest(1);
    wctx.setTransform(SS,0,0,-SS,W*SS,D*SS);await book.ground(new Press(wctx,book.ink),W,D,rest);await rest(1);page.uP.value=mk(pc);page.uC.value=mk(wc)}

  await rest();
  // 描圖紙：掀角 → 捲起 → 飛走
  const sheets=book.regions.map((z,i)=>{const nx=22,nz=18,[w,h,dz]=z.sheet,g=new PlaneGeometry(w,h,nx,nz);g.rotateX(-Math.PI/2);
    const m=new ShaderMaterial({transparent:true,depthWrite:false,side:DoubleSide,uniforms:{uA:{value:1},uF:{value:fibre},uS:{value:new Vector2(w,h)},uH:{value:0},uC:{value:new Vector2},uL:{value:sunAt.clone().normalize()},uV:{value:new Vector3(...(mood.veil||[1,1,1]))}},
      vertexShader:'varying vec2 u;varying vec3 n;void main(){u=uv;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float uA,uH;uniform vec2 uS,uC;uniform sampler2D uF;uniform vec3 uL,uV;varying vec2 u;varying vec3 n;
       void main(){vec2 p=(u-.5)*uS;p.y=-p.y;vec2 q=abs(p)-uS*.5+.1;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.1;float hd=length(p-uC)-uH;if(d>0.||(uH>0.&&hd<0.))discard;
       float e=max(smoothstep(-.035,-.012,d),uH>0.?1.-smoothstep(.015,.04,hd):0.);float f=texture2D(uF,p*.8).r;vec3 N=normalize(n);float l=.5+.5*abs(dot(N,uL));
       float bend=1.-abs(N.y);vec3 c=mix(vec3(.70,.76,.84),vec3(.95,.93,.88),l)*(.84+.12*f);
       gl_FragColor=vec4(mix(c,vec3(1.),e)*uV,uA*mix(.10+.08*(1.-f)+.22*smoothstep(.55,1.,abs(N.y)),.8,e));}`});
    const s=new Mesh(g,m);s.renderOrder=5+i;s.position.set(z.x,PAGE_Y+.03+(i===4?.02:0),z.z+dz);const flat=g.attributes.position.array.slice();scene.add(s);
    // 紙膠帶
    const tape=new Cut();for(const sx of[-1,1]){const a=sx*.7,c=Math.cos(a),q=Math.sin(a),o=(u,v)=>V(sx*(w/2-.02)+u*c-v*q,.16+u*q+v*c,z.drape.z0-dz-z.z+.03),t=new Color(z.tape),k=[t.r,t.g,t.b];tape.quad(o(-.09,.26),o(.09,.26),o(.09,-.26),o(-.09,-.26),k)}
    const tp=part(tape.geo(),mats.paper);tp.castShadow=false;s.add(tp);
    const{z0,z1,h:dh}=z.drape;let last=-1;watch(i,q=>{const[a,b]=GROWTH[i].open,L=ramp(q,a,b);s.visible=L<1;if(L+open*9===last||!s.visible)return;last=L+open*9;
      const P=g.attributes.position,y0=pageY(z.x);for(let j=0;j<P.count;j++){const v=flat[j*3+2]/h+.5,A=(1-v)*1.72,x=flat[j*3];P.setXYZ(j,x,(Math.sin(Math.min(A,1.571))*dh+(A>1.571?.02:0))*(1+.03*Math.sin(x*1.7))+L*2,z0-dz-z.z-(1-Math.cos(A))*(z0-z1)*.8+Math.sin(x*2.3+v*3)*.03)}
      P.needsUpdate=true;g.computeVertexNormals();m.uniforms.uA.value=(1-smooth(L))*smooth(ramp(open,.86,1));tp.visible=L<.02&&open>.86})});

  // 發亮的種子：樹立起來之前的光暈
  {const[c,x]=canvas(128,128),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,214,120,1)');g.addColorStop(.3,'rgba(250,180,72,.62)');g.addColorStop(.62,'rgba(246,170,70,.22)');g.addColorStop(1,'rgba(246,170,70,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
    const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;const s=new Mesh(new PlaneGeometry(3.6,3.6),new MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));s.rotation.x=-Math.PI/2;s.position.set(book.seedAt[0],pageY(book.seedAt[0])+.09,book.seedAt[1]);s.renderOrder=20;scene.add(s);
    watch(0,q=>{const k=1-ramp(q,4,4.7);s.visible=k>0&&open>.9;s.material.opacity=.95*k*ramp(open,.9,1)})}

  // ── 後製：柔焦、接觸陰影、光暈、調色 ──
  const qs=new Scene,qc=new OrthographicCamera(-1,1,1,-1,0,1),qm=new Mesh(new PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
  const T={value:null},P2=()=>({tC:{value:null},tD:{value:null},uPx:{value:new Vector2},uNF:{value:new Vector2},uFo:{value:new Vector2},uJ:{value:0},uTan:{value:new Vector2}});
  const LIN='uniform sampler2D tC,tD;uniform vec2 uPx,uNF,uFo,uTan;uniform float uJ;float lin(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}float coc(float z){return clamp((abs(z-uFo.x)-uFo.y*.35)/(uFo.y*1.5),0.,1.);}\n';
  const uB=P2(),uA={...P2(),uSz:{value:new Vector2}},uX={...P2(),tB:{value:null},tA:{value:null},uFog:{value:new Color(mood.fog)},uFd:{value:new Vector2},uK:{value:new Vector3(...mood.grade)}};
  const blurM=quadMat(LIN+`void main(){float z=lin(texture2D(tD,v).r),c=coc(z);vec3 s=min(texture2D(tC,v).rgb,vec3(3.));float w=1.;float a=uJ*6.283;
    for(int i=1;i<=22;i++){float r=sqrt(float(i)/22.);a+=2.39996;vec2 o=vec2(cos(a),sin(a))*r*uPx*9.;float cz=coc(lin(texture2D(tD,v+o).r));float k=smoothstep(.02,.3,cz)+.003;s+=min(texture2D(tC,v+o).rgb,vec3(3.))*k;w+=k;}
    gl_FragColor=vec4(s/w,c);}`,uB);
  const aoM=quadMat(LIN+`uniform vec2 uSz;vec3 pos(vec2 u){u=(floor(u*uSz+.25)+.5)/uSz;float z=lin(texture2D(tD,u).r);return vec3((u*2.-1.)*uTan*z,-z);}
    void main(){vec3 p=pos(v);vec3 a=pos(v+vec2(uPx.x,0.))-p,b=p-pos(v-vec2(uPx.x,0.)),c=pos(v+vec2(0.,uPx.y))-p,d=p-pos(v-vec2(0.,uPx.y));
    vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));float o=0.,h=fract((mod(gl_FragCoord.x,4.)-.5+4.*(mod(gl_FragCoord.y,4.)-.5))*.4375+uJ)*6.283;
    for(int i=0;i<12;i++){float r=(float(i)+.5)/12.;h+=2.39996;vec2 s=vec2(cos(h),sin(h))*r*.55/(uTan*2.*-p.z);vec3 q=pos(v+s)-p;float l=max(length(q),1e-4);o+=max(0.,dot(q/l,n)-.12)*(1.-smoothstep(.2,.75,l));}
    gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.1,0.,1.)),1.);}`,uA);
  const outM=quadMat(LIN+`uniform sampler2D tB,tA;uniform vec3 uFog,uK;uniform vec2 uFd;
    vec3 tone(vec3 c){float s=.8-.04,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float e=1.-s;float np=1.-e*e/(p+e-s);c*=np/p;float g=1.-1./(d*(p-np)+1.);return mix(c,vec3(np),g);}
    void main(){float z=lin(texture2D(tD,v).r);vec4 b=texture2D(tB,v);vec3 c=texture2D(tC,v).rgb;vec2 e=uPx*1.1;
    float ao=(texture2D(tA,v+e).r+texture2D(tA,v-e).r+texture2D(tA,v+vec2(e.x,-e.y)).r+texture2D(tA,v+vec2(-e.x,e.y)).r)*.25;
    c=mix(c,b.rgb,smoothstep(.35,1.,b.a)*.8);ao=mix(ao,1.,smoothstep(uFo.x+5.,uFo.x+9.,z));c*=mix(vec3(.50,.44,.47),vec3(1.),ao);
    
    
    c=mix(c,uFog,smoothstep(uFd.x,uFd.y,z));
    c*=uK.x;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uK.y);
    vec2 q=(v-vec2(.5,.52));c*=1.-uK.z*smoothstep(.12,.62,dot(q,q)*1.5);
    c=tone(max(c,0.));c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`,uX);
  const addM=quadMat('uniform sampler2D t;uniform float a;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,a);}',{t:T,a:{value:1}},{transparent:true,blending:CustomBlending});
  const cpM=quadMat('uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);}',{t:T},{blending:NoBlending});
  const RT=(o={})=>new WebGLRenderTarget(4,4,{type:HalfFloatType,minFilter:LinearFilter,magFilter:LinearFilter,depthBuffer:false,generateMipmaps:false,...o});
  const rtS=RT({depthBuffer:true,samples:4,depthTexture:new DepthTexture(4,4,UnsignedIntType)}),rtB=RT(),rtA=RT(),rtO=RT(),rtC=RT();rtS.depthTexture.minFilter=rtS.depthTexture.magFilter=NearestFilter;
  const pass=(m,rt,clear=true)=>{qm.material=m;renderer.setRenderTarget(rt);renderer.autoClear=clear;renderer.render(qs,qc);renderer.autoClear=true};

  // ── 鏡頭 ──
  let w=0,h=0,dpr=1,q=-1,yaw=0,yawTo=0,dead=false,raf=0,visible=true,samples=0,shadowDirty=true;
  const N=20;
  /** 全景構圖：把整本書和目前最高的紙雕剛好放進畫面，只由題數與畫面比例決定 */
  const fitCache=new Map;
  function fit(qq){const k=Math.round(qq*20);if(fitCache.has(k))return fitCache.get(k);
    const asp=w/h,el=lerp(1.14,.76,smooth(ramp(asp,.75,1.5)))+(upright?.03:.17)*smooth(ramp(qq,20,30)),pts=[[-W-.46,-.8,D+.42],[W+.46,-.8,D+.42],[-W-.46,-.8,-D-.42],[W+.46,-.8,-D-.42],...book.bounds(qq,upright)].map(p=>V(...p));
    const dir=V(0,Math.sin(el),Math.cos(el)),ty=Math.tan(cam.fov*Math.PI/360),tx=ty*asp,up=V(0,Math.cos(el),-Math.sin(el));let lo=10,hi=80,c=0;
    const span=d=>{let a=-9,b=9,xm=0;c=0;for(let it=0;it<6;it++){a=-9;b=9;xm=0;for(const p of pts){const z=d-p.dot(dir),y=(p.dot(up)-c)/z/ty;a=Math.max(a,y);b=Math.min(b,y);xm=Math.max(xm,Math.abs(p.x)/z/tx)}c+=(a+b)/2*ty*d}return[Math.max(a,-b),xm]};
    for(let i=0;i<28;i++){const m=(lo+hi)/2,[a,b]=span(m);a<.88&&b<(upright?.94:.88)?hi=m:lo=m}span(hi);
    const o={d:hi,el,t:up.clone().multiplyScalar(c)};fitCache.set(k,o);return o}
  const crossing=BIG.filter(b=>from<b&&to>=b).pop(),star=book.regions[crossing===5?0:4],T1=still||play||from===to?0:crossing===5?3.6:crossing?5:2.5,TAIL=still||play?0:from===to?2.4:1.5;let END=T1+TAIL;
  const active=GROWTH.map((g,i)=>[i,to>g.dye[0]&&to<=g.full?g.dye[0]:-1]).sort((a,b)=>b[1]-a[1])[0][0];
  // 題數 ↔ 動畫時間
  const cum=[0];for(let i=from;i<to;i++)cum.push(cum[cum.length-1]+weight(i));
  const qAt=u=>{if(from===to||u>=1)return to;const x=(u<.5?2*u*u:1-2*(1-u)*(1-u))*cum[cum.length-1];let i=0;while(cum[i+1]<x)i++;return from+i+(x-cum[i])/(cum[i+1]-cum[i])};
  let airborne=false,t=still||play?END:0,prev=0,slow=0,frames=0,scale=1;
  function place(){if(play){const f=fit(90),c=1-smooth(open),z=act?.near,k=z?Math.sin(Math.PI*smooth(clamp(t/(act.T+.9))))*.5:0,el=lerp(f.el,1.02,c),d=f.d*lerp(1,.80,c)*(1-.16*k),tg=f.t.clone().lerp(V(W/2,-.2,.2),c);if(z)tg.lerp(V(z.x*.8,.9,z.z*.8),k);if(shift)tg.add(V(0,Math.cos(el),-Math.sin(el)).multiplyScalar(shift));aim(tg,el,d,f);return}
    const u=T1?clamp(t/T1):1,e=smooth(crossing?(u-.3)/.7:u),f=fit(to),z=crossing?star:book.regions[active],k=1-e;
    const el=lerp(f.el,crossing?.2:f.el*.92,k),d=lerp(f.d,crossing?f.d*.42:f.d*.8,k),tg=f.t.clone().lerp(crossing?V(z.x,crossing===5?1.5:2,z.z):V(z.x*.45,.6,z.z*.5),k);aim(tg,el,d,f)}
  function aim(tg,el,d,f){cam.position.set(Math.sin(yaw)*Math.cos(el),Math.sin(el),Math.cos(yaw)*Math.cos(el)).multiplyScalar(d).add(tg);cam.lookAt(tg);
    cam.near=Math.max(2,d-14);cam.far=d+75;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    const s=Math.max(.6,d/f.d);focus.set(d-.3,5.6*s);fogD.set(f.d+8,f.d+30)}
  const focus=new Vector2,fogD=new Vector2;
  /** 遊玩版的一段動作：五區進度 a→b、書本翻開程度、鏡頭稍微靠向哪一區 */
  let act=null,shift=0;const pose=play?{Q:play.start.slice(),open}:null;
  function step(){const u=clamp(t/act.T),e=smooth(u);pose.Q=act.a.map((v,i)=>lerp(v,act.b[i],e));pose.open=lerp(act.oa,act.ob,e);if(play.kid)play.kid.u=e}
  /** 五區各有自己的進度；答題版讓五區共用同一個題數，之後的遊玩版可以分開給 */
  function grow(Q,left,u){if(book.lift)press.lift=book.regions.map((z,i)=>book.lift(i,Q[i]));if(leaf)leaf.o.rotation.z=-Math.PI*(1-smooth(open));press.open=smooth(ramp(open,.55,1));for(const[r,f]of updates)f(Q[r]);press.update(Q,left,u);
    GROWTH.forEach((g,i)=>{page.uR.value[i]=smooth(ramp(Q[i],...g.dye))*(1+.6*smooth(ramp(Q[5],75,90)))});shadowDirty=true}
  /** u 是花吹雪的進度，只有跨過 20 或 90 題時才會動 */
  function setQ(v,left=0,u=1){if(v===q&&!left&&u===1&&!airborne)return;q=v;airborne=left>0;grow(Array(6).fill(v),left,u)}
  function size(){const r=el.getBoundingClientRect(),W2=Math.max(2,Math.round(r.width)),H2=Math.max(2,Math.round(r.height)),p=Math.min(devicePixelRatio||1,2);if(W2===w&&H2===h&&p===dpr)return false;
    w=W2;h=H2;dpr=p;fitCache.clear();targets(scale);return true}
  function targets(s){renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);const a=Math.round(w*dpr*s),b=Math.round(h*dpr*s);rtS.setSize(a,b);rtO.setSize(a,b);rtC.setSize(a,b);rtB.setSize(a>>1,b>>1);rtA.setSize(a>>1,b>>1);cam.aspect=w/h}
  const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=i/b|0}return r};
  function draw(i){ // i<0：動態單張；i>=0：靜止後累積第 i 張，得到柔和陰影與細緻邊緣
    place();const a=rtS.width,b=rtS.height,j=i<0?0:i;
    if(i>0)cam.setViewOffset(a,b,halton(j,2)-.5,halton(j,3)-.5,a,b);else cam.clearViewOffset();
    const R=i>0?Math.sqrt((j+.5)/N)*mood.softness:0,A=j*2.39996;sun.position.copy(sunAt).add(V(Math.cos(A)*R,Math.sin(A)*R*.6,Math.sin(A)*R));
    if(shadowDirty||i>0){renderer.shadowMap.needsUpdate=true;shadowDirty=i>0}
    renderer.setRenderTarget(rtS);renderer.render(scene,cam);
    const ty=Math.tan(cam.fov*Math.PI/360);for(const u of[uB,uA,uX]){u.tC.value=rtS.texture;u.tD.value=rtS.depthTexture;u.uPx.value.set(1/a,1/b).multiplyScalar(u===uB?b/900:u===uX?2:1);u.uNF.value.set(cam.near,cam.far);u.uFo.value.copy(focus);u.uJ.value=i<0?0:halton(j,2);u.uTan.value.set(ty*cam.aspect,ty)}
    uX.uFd.value.copy(fogD);uA.uSz.value.set(a,b);uX.tB.value=rtB.texture;uX.tA.value=rtA.texture;
    pass(blurM,rtB);pass(aoM,rtA);
    if(i<0){pass(outM,null);reveal();return}
    pass(outM,rtO);T.value=rtO.texture;addM.uniforms.a.value=1/(i+1);pass(addM,rtC,false);
    if(!still||i===N-1){T.value=rtC.texture;pass(cpM,null);reveal()}}
  const reveal=()=>{if(!cv.style.opacity||cv.style.opacity==='1')return;cv.style.opacity='1'};
  function wake(){if(!raf&&!dead)raf=requestAnimationFrame(tick)}
  function tick(now){raf=0;if(dead||!visible)return;const dt=prev?Math.min(.05,(now-prev)/1000):0;const real=now-prev;prev=now;let moving=false;
    if(t<END){t=Math.min(END,t+dt);moving=true;if(play){step();open=pose.open;grow(pose.Q,END-t,act.burst?clamp(t/END):1)}else setQ(qAt(T1?clamp(t/T1):1),END-t,crossing?clamp(t/(T1+.8)):1);
      if(real<1000)onFrame?.(real);if(frames++>8&&real<200){slow=lerp(slow,real,.08);if(slow>23&&scale===1){scale=.72;targets(scale)}}}
    if(Math.abs(yawTo-yaw)>.0004){yaw+=(yawTo-yaw)*(1-Math.exp(-dt*11));moving=true}else yaw=yawTo;
    if(moving){samples=0;draw(-1);wake();return}
    if(scale!==1){scale=1;targets(1);samples=0}
    if(samples<N){draw(samples++);wake();if(samples===N){prev=0;cv.dataset.ready=play?1:q;play?.rest?.();if(onDone){const f=onDone;onDone=null;f(q)}}}
    else prev=0}
  const redraw=()=>{samples=0;shadowDirty=true;delete cv.dataset.ready;wake()};

  cv.style.position='absolute';cv.style.inset='0';cv.style.opacity='0';cv.style.transition='opacity .3s';if(getComputedStyle(el).position==='static')el.style.position='relative';
  el.appendChild(cv);size();if(play)grow(pose.Q,0,1);else setQ(still?to:from,END-t,still?1:crossing?0:1);
  // 著色器先在背後編譯好，第一格就不會頓
  place();await rest(1);await renderer.compileAsync(scene,cam);for(const m of[blurM,aoM,outM,addM,cpM]){qm.material=m;await renderer.compileAsync(qs,qc);await rest()}
  size();draw(still?0:-1);await rest(1);
  // 左右拖曳小幅轉動；上下滑動仍交給頁面
  let id=null,x0=0,y0=0,yd=0;const down=e=>{id=e.pointerId;x0=e.clientX;yd=e.clientY;y0=yawTo;cv.style.cursor='grabbing'},move=e=>{if(e.pointerId!==id)return;const v=clamp(y0-(e.clientX-x0)/Math.max(280,w)*.7,-.26,.26);if(v!==yawTo){yawTo=v;try{cv.setPointerCapture(id)}catch{}delete cv.dataset.ready;wake()}},up=e=>{if(e.pointerId===id){id=null;cv.style.cursor='grab';if(play&&e.type==='pointerup'&&Math.hypot(e.clientX-x0,e.clientY-yd)<9)play.tap(open<.5?-1:pick(e))}};
  /** 點到哪一塊土地：把每區的地面與樹冠投影到螢幕，取最近的 */
  const pick=e=>{const b=cv.getBoundingClientRect(),X=(e.clientX-b.left)/b.width*2-1,Y=1-(e.clientY-b.top)/b.height*2;place();let best=-1,m=.36;book.regions.forEach((z,i)=>{for(const y of i===4?[.3,1.6,2.9]:[.2,1.5]){const p=V(z.x*.96,y,z.z*.8).project(cam),d=Math.hypot((p.x-X)*Math.min(1,cam.aspect),p.y-Y);if(d<m){m=d;best=i}}});return best};
  cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const ro=new ResizeObserver(()=>{if(size())redraw()});ro.observe(el);
  const io=new IntersectionObserver(e=>{visible=e[e.length-1].isIntersecting;if(visible){prev=0;wake()}});io.observe(el);
  // 手機把分頁丟到背景時可能收走顯示卡資源：通知外層重新打開
  const lost=e=>{e.preventDefault();cancelAnimationFrame(raf);raf=0;if(!dead)onLost?.()},restored=()=>{};
  cv.addEventListener('webglcontextlost',lost);cv.addEventListener('webglcontextrestored',restored);
  wake();
  return{
    /** 遊玩版：開始一段動作 */
    act(o){act={a:pose.Q.slice(),b:o.Q||pose.Q,oa:pose.open,ob:o.open??pose.open,T:o.T??2.2,near:o.near,burst:o.burst};t=0;frames=0;END=act.T+(o.tail??1.2);if(o.instant){t=END;step();open=pose.open;grow(pose.Q,0,1);redraw();return}delete cv.dataset.ready;prev=0;wake()},
    /** 以指定尺寸重新算圖，回傳 2D 畫布 */
    picture(a,b){const old=yaw;shift=1.25;const [c,x]=canvas(a,b);yaw=0;w=a;h=b;dpr=1;fitCache.clear();targets(1);shadowDirty=true;for(let i=0;i<N;i++)draw(i);x.drawImage(cv,0,0,a,b);yaw=old;shift=0;w=0;size();redraw();return c},
    destroy(){dead=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();cv.removeEventListener('webglcontextlost',lost);cv.removeEventListener('webglcontextrestored',restored);
    scene.traverse(o=>{o.geometry?.dispose();o.dispose?.();for(const m of[o.material].flat())if(m){m.map?.dispose();m.dispose()}});
    for(const x of[fibre,page.uP.value,page.uC.value,rtS.depthTexture,rtS,rtB,rtA,rtO,rtC,blurM,aoM,outM,addM,cpM,qm.geometry,sun.shadow,press,...Object.values(mats)])x?.dispose?.();
    renderer.dispose();renderer.forceContextLoss();cv.remove();pc.width=wc.width=1}}}

/** 已經改成長地圖的書；其餘仍是立體書 */
const MAPS=['sakura'];
/** 載入一本書的內容與對應的引擎，只下載這一本需要的檔案 */
export async function loadBook(id){if(!MAPS.includes(id))return{book:(await import(`./books/${id}.js`)).default,build};const[m,b]=await Promise.all([import('./map.js'),import(`./books/${id}-map.js`)]);return{book:b.default,build:m.build,long:true}}

export function webgl(){try{const c=document.createElement('canvas'),g=c.getContext('webgl2'),ok=!!(g&&(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float')));g?.getExtension('WEBGL_lose_context')?.loseContext();return ok}catch{return false}}

/**
 * 在 el 裡放一本花園立體書。先顯示 from 題，再長到 to 題。
 * book：'sakura'；still：true 時直接顯示 to 題的靜止畫面；onDone（選用）：畫面靜止後呼叫一次。
 */
export function mountGarden(el,{book='sakura',from=0,to=0,still=false,onDone,onFrame}={}){
  if(!BOOKS.includes(book))throw new Error('沒有這本書：'+book);
  let gone=false,g=null;const n=v=>clamp(Math.round(+v||0),0,90);to=n(to);from=Math.min(n(from),to); // 只會長大，不倒退
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)still=true;
  const pic=poster(el,book,still?to:from);
  const open=async first=>{const{book:b,build:make}=await loadBook(book);if(gone)return;
    const label=`${b.name}，已完成 ${to} 題`;pic.alt=label;
    if(!webgl()){pic.src=posterURL(el,book,to);onDone?.(to);return}
    g=await make(el,b,{from:first?from:to,to,still:first?still:true,onDone:first?onDone:null,onFrame,alive:()=>!gone,onLost:()=>{g?.destroy();g=null;pic.src=posterURL(el,book,to);if(!gone)setTimeout(()=>open(false).catch(fail),400)}});if(gone){g.destroy();g=null;return}
    el.querySelector('canvas')?.setAttribute('aria-label',label)};
  const fail=e=>{if(gone)return;console.error(e);el.querySelector('canvas')?.remove();pic.src=posterURL(el,book,to);onDone?.(to)};
  open(true).catch(fail);
  return{destroy(){if(gone)return;gone=true;g?.destroy();g=null;pic.remove()}}}

/** 預存的靜態圖：3D 準備好之前先顯示，也是不支援 WebGL 時的替代畫面 */
export const posterURL=(el,book,q)=>new URL(`./still/${book}-${typeof q==='string'?q:STAGES.filter(k=>k<=q).pop()}${el.clientWidth<el.clientHeight*1.45?'-m':''}.webp`,import.meta.url).href;
export function poster(el,book,q){const i=new Image;i.src=posterURL(el,book,q);i.alt='';i.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover';if(getComputedStyle(el).position==='static')el.style.position='relative';el.appendChild(i);return i}
