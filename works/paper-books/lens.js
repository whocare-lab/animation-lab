// 鏡頭後製：柔焦、接觸陰影、調色，以及靜止後的多張累積。長地圖引擎使用。
import {WebGLRenderTarget,Scene,OrthographicCamera,Mesh,PlaneGeometry,ShaderMaterial,DepthTexture,Color,Vector2,Vector3,HalfFloatType,UnsignedIntType,LinearFilter,NearestFilter,CustomBlending,NoBlending} from './three.min.js';

const QUAD_V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const quadMat=(f,u,o={})=>new ShaderMaterial({vertexShader:QUAD_V,fragmentShader:'varying vec2 v;\n'+f,uniforms:u,depthTest:false,depthWrite:false,...o});


export function makeLens(renderer,mood){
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
  const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=i/b|0}return r};
  const focus=new Vector2(30,30),fogD=new Vector2(90,200);
  return{vignette:v=>{uX.uK.value.z=v},focus,fogD,halton,mats:[blurM,aoM,outM,addM,cpM],qs,qc,qm,
    size(a,b){rtS.setSize(a,b);rtO.setSize(a,b);rtC.setSize(a,b);rtB.setSize(a>>1,b>>1);rtA.setSize(a>>1,b>>1)},
    /** i<0：動態單張；i>=0：累積第 i 張 */
    shoot(scene,cam,i,tile){const a=rtS.width,b=rtS.height,j=Math.max(0,i),jx=i>0?halton(j,2)-.5:0,jy=i>0?halton(j,3)-.5:0;if(tile)cam.setViewOffset(tile.W,b,tile.x+jx,jy,a,b);else if(i>0)cam.setViewOffset(a,b,jx,jy,a,b);else cam.clearViewOffset();
      renderer.setRenderTarget(rtS);renderer.render(scene,cam);
      const ty=Math.tan(cam.fov*Math.PI/360);for(const u of[uB,uA,uX]){u.tC.value=rtS.texture;u.tD.value=rtS.depthTexture;u.uPx.value.set(1/a,1/b).multiplyScalar(u===uB?b/900:u===uX?2:1);u.uNF.value.set(cam.near,cam.far);u.uFo.value.copy(focus);u.uJ.value=i<0?0:halton(j,2);u.uTan.value.set(ty*cam.aspect,ty)}
      uX.uFd.value.copy(fogD);uA.uSz.value.set(a,b);uX.tB.value=rtB.texture;uX.tA.value=rtA.texture;pass(blurM,rtB);pass(aoM,rtA);
      if(i<0){pass(outM,null);return}
      pass(outM,rtO);T.value=rtO.texture;addM.uniforms.a.value=1/(i+1);pass(addM,rtC,false);T.value=rtC.texture;pass(cpM,null)},
    dispose(){for(const x of[rtS.depthTexture,rtS,rtB,rtA,rtO,rtC,blurM,aoM,outM,addM,cpM,qm.geometry])x.dispose()}}}
