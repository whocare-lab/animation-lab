// 紙材料行：亂數、輪廓、書本用的厚紙板與紙材質。所有書共用。
import {BufferGeometry,BufferAttribute,Mesh,MeshStandardMaterial,CanvasTexture,RepeatWrapping,
  Vector3,Color,DoubleSide,NoColorSpace} from './three.min.js';

export const V=(x=0,y=0,z=0)=>new Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export const ramp=(q,a,b)=>clamp((q-a)/(b-a));
export const back=x=>{x=clamp(x);const c=1.25,u=x-1;return 1+(c+1)*u*u*u+c*u*u};
/** 固定種子亂數：同樣的種子永遠得到同樣的花園 */
export function rng(seed){let a=seed>>>0;
  const f=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  f.in=(x,y)=>x+(y-x)*f();f.pick=l=>l[f()*l.length|0];return f}
/** 有機輪廓：半徑隨角度起伏，方便判斷「某點在不在紙片裡」 */
export function blob(rx,rz,seed,rough=.09){const r=rng(seed),h=[2,3,4,5,7].map(k=>[k,r()*6.28,rough*r.in(.5,1)*2.4/k]);
  const at=a=>{let m=1;for(const[k,p,s]of h)m+=s*Math.sin(k*a+p);return m};
  return{at,rx,rz,pts:(n=72,s=1)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,m=at(a)*s;return[Math.cos(a)*rx*m,Math.sin(a)*rz*m]}),
    depth:(x,z)=>Math.hypot(x/rx,z/rz)/at(Math.atan2(z/rz,x/rx))}}

const WHITE=[1,.975,.94];
const rgb=c=>{const k=c instanceof Color?c:new Color(c);return[k.r,k.g,k.b]};
/** 收集三角形，合併成一個幾何。e=1 是紙面，e=0 是切口（材質會畫成白邊） */
export class Cut{
  constructor(){this.p=[];this.n=[];this.c=[];this.e=[]}
  tri(a,b,c,col,ea=1,eb=1,ec=1,n){const N=V().subVectors(b,a).cross(V().subVectors(c,a)).normalize();
    if(n?.isVector3&&n.dot(N)<0){[b,c]=[c,b];[eb,ec]=[ec,eb];if(Array.isArray(col[0]))col=[col[0],col[2],col[1]]}n=n||N; // 正反面一律與指定法線一致
    const C=Array.isArray(col[0])?col:[col,col,col];
    [a,b,c].forEach((v,i)=>{this.p.push(v.x,v.y,v.z);const m=n.isVector3?n:n[i];this.n.push(m.x,m.y,m.z);this.c.push(...C[i])});this.e.push(ea,eb,ec);return this}
  quad(a,b,c,d,col,e=1,n){return this.tri(a,b,c,col,e,e,e,n).tri(a,c,d,col,e,e,e,n)}
  /** 平放的厚紙片（星形輪廓）；wall 是切口顏色 */
  slab(pts,y,th,color,{wall=WHITE,ox=0,oz=0,dome=0,inset=.05}={}){const col=rgb(color),n=pts.length,up=V(0,1,0),P=(p,s,h)=>V(ox+p[0]*s,h,oz+p[1]*s),top=y+th;
    const s=p=>1-inset/Math.max(.05,Math.hypot(p[0],p[1]));
    for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],A=P(a,1,top),B=P(b,1,top),a1=P(a,s(a),top+dome*.12),b1=P(b,s(b),top+dome*.12);
      this.tri(A,a1,B,col,0,1,0,up).tri(B,a1,b1,col,0,1,1,up);
      const a2=P(a,s(a)*.55,top+dome),b2=P(b,s(b)*.55,top+dome),c=P([0,0],1,top+dome*1.25);
      this.tri(a1,a2,b1,col,1,1,1,up).tri(b1,a2,b2,col,1,1,1,up).tri(a2,c,b2,col,1,1,1,up);
      this.quad(A,B,P(b,1,y),P(a,1,y),wall)}
    return this}
  geo(){const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new BufferAttribute(new Float32Array(this.n),3));
    g.setAttribute('color',new BufferAttribute(new Float32Array(this.c),3));g.setAttribute('aE',new BufferAttribute(new Float32Array(this.e),1));return g}
}

/** 紙纖維：灰階浮雕，乘在顏色上 */
export function fibreTexture(){const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),r=rng(77);
  x.fillStyle='#e6e6e6';x.fillRect(0,0,S,S);
  for(let i=0;i<2600;i++){const a=r()*6.283,l=r.in(3,13),X=r()*S,Y=r()*S,b=r.in(-1,1);x.lineWidth=r.in(.4,1.1);
    for(const[d,k]of[[0,200],[.9,255]]){x.strokeStyle=`rgba(${k},${k},${k},${r.in(.12,.42)})`;for(const ox of[-S,0,S])for(const oy of[-S,0,S]){if(X+ox<-20||X+ox>S+20||Y+oy<-20||Y+oy>S+20)continue;x.beginPath();x.moveTo(X+ox+d,Y+oy+d);x.quadraticCurveTo(X+ox+Math.cos(a+b)*l*.5+d,Y+oy+Math.sin(a+b)*l*.5+d,X+ox+Math.cos(a)*l+d,Y+oy+Math.sin(a)*l+d);x.stroke()}}}
  const t=new CanvasTexture(c);t.wrapS=t.wrapT=RepeatWrapping;t.colorSpace=NoColorSpace;t.generateMipmaps=true;t.anisotropy=4;return t}
/** 紙材質：纖維、白色切口、背光透亮 */
export function paperMaterial(fibre,{through=.25,rough=.92,metal=0,edge=[.08,.24],grain=1.6,strength=.55,color=0xffffff,emissive=0,emissiveIntensity=0}={}){
  const m=new MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:metal,side:DoubleSide,color,emissive,emissiveIntensity});
  m.onBeforeCompile=s=>{s.uniforms.uF={value:fibre};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aE;varying float vE;varying vec2 vF;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      vE=aE;vec3 fp=position;
      #ifdef USE_INSTANCING
      fp=(instanceMatrix*vec4(position,1.)).xyz;
      #endif
      vF=vec2(fp.x+fp.y*.37,fp.z+fp.y*.93)*${grain.toFixed(2)};`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uF;varying float vE;varying vec2 vF;')
      .replace('#include <color_fragment>',`#include <color_fragment>
      diffuseColor.rgb*=mix(1.,texture2D(uF,vF).r*1.11,${strength.toFixed(2)});
      diffuseColor.rgb=mix(vec3(1.,.985,.965),diffuseColor.rgb,smoothstep(${edge[0].toFixed(3)},${edge[1].toFixed(3)},vE));`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS>0
      reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*max(0.,dot(-normal,directionalLights[0].direction))*${(through/Math.PI).toFixed(4)};
      #endif`)};
  m.customProgramCacheKey=()=>[through,edge,grain,strength].join();return m}

export function part(geo,mat){const m=new Mesh(geo,mat);m.castShadow=m.receiveShadow=true;return m}
/** 平滑曲線取樣（Catmull-Rom） */
export function curve(ps,n=12){const o=[],P=i=>ps[clamp(i,0,ps.length-1)];
  for(let k=0;k<=n;k++){const u=k/n*(ps.length-1),i=Math.min(ps.length-2,u|0),t=u-i,a=P(i-1),b=P(i),c=P(i+1),d=P(i+2),f=(a,b,c,d)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
    o.push(V(f(a.x,b.x,c.x,d.x),f(a.y,b.y,c.y,d.y),f(a.z,b.z,c.z,d.z)))}return o}
