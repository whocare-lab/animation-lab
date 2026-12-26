/* 先進封裝的電力與訊號流動：路徑跟著每一層移動，任何角度、任何拆開程度都有效。和 works/packaging 的影片同一套走法 */
window.chipFlow=THREE=>{
 const P=[],r=(s=>()=>{s=Math.imul(s^s>>>15,1|s)+0x6d2b79f5|0;return((s^s>>>14)>>>0)/4294967296})(7),u=(a,b)=>a+(b-a)*r();
 const dog=(a,b,y,l)=>{const dx=b[0]-a[0],dz=b[1]-a[1],m=Math.min(Math.abs(dx),Math.abs(dz)),X=Math.sign(dx),Z=Math.sign(dz);if(Math.abs(dx)>=Math.abs(dz)){const q=(Math.abs(dx)-m)/2;return[[a[0]+X*q,y,a[1],l],[a[0]+X*(q+m),y,b[1],l],[b[0],y,b[1],l]]}const q=(Math.abs(dz)-m)/2;return[[a[0],y,a[1]+Z*q,l],[b[0],y,a[1]+Z*(q+m),l],[b[0],y,b[1],l]]};
 /* 層：0 焊球 1 基板 2 中介層 3 HBM 4 DRAM 5 邏輯 */
 const pw=(x,z,d)=>{const bx=Math.max(-3.1,Math.min(3.1,Math.round((x*1.35+u(-.3,.3))/.347)*.347)),bz=Math.max(-2.2,Math.min(2.2,Math.round((z*1.45+u(-.25,.25))/.343)*.343));P.push([0,[[bx,.13,bz,0],[bx,.02,bz,1],[bx,.315,bz,1],...dog([bx,bz],[x,z],.315,1),[x,0,z,2],[x,.15,z,2],...(d===3?[[x,0,z,3],[x,.5,z,3]]:d===4?[[x,0,z,4],[x,.2,z,4]]:[[x,0,z,4],[x,.34,z,4],[x,0,z,5],[x,.25,z,5]])]])};
 for(const sx of[-1,1])for(const sz of[-1,1]){for(let i=0;i<10;i++)pw(sx*1.95+u(-.5,.5),sz*1.015+u(-.6,.6),3);
  for(let j=0;j<20;j++){const x0=sx*(1.42+.08*(j%4)),z0=sz*1.015+(j-9.5)*.066,x1=sx*(.92-.11*(j%3)),z1=sz*(.07+(sz>0?j:19-j)*.055),X=x1-sx*u(.25,.8),Z=Math.max(-1.12,Math.min(1.12,z1+u(-.2,.2)));P.push([1,[[x0,.14*(1+j*5%6),z0,3],[x0,0,z0,3],[x0,.155,z0,2],...dog([x0,z0],[x1,z1],.155,2),[x1,0,z1,4],[x1,.34,z1,4],[x1,0,z1,5],[x1,.415,z1,5],...dog([x1,z1],[X,Z],.415,5)]])}}
 for(let i=0;i<26;i++)pw(u(-.9,.9),u(-1.1,1.1),i%2?5:4);
 for(let i=0;i<36;i++){let a,b;if(i<24){const x=-2.6+i*5.2/23,s=i%2?1:-1;a=[x,s*1.86];b=[x*1.24,s*2.42]}else{const z=-1.6+((i-24)>>1)*.64,s=i%2?1:-1;a=[s*2.72,z];b=[s*3.32,z*1.25]}P.push([2,[[a[0],.1,a[1],2],[a[0],.315,a[1],1],...dog(a,b,.315,1),[b[0],.02,b[1],1],[b[0],.13,b[1],0]]])}
 const A=[],B=[],L=[],F=[],GAP=1.5;
 for(const[k,v]of P){const ph=r(),sp=u(.85,1.2);let s=0;for(let i=0;i<v.length-1;i++){const a=v[i],b=v[i+1],d=Math.hypot(b[0]-a[0],b[1]+b[3]*GAP-a[1]-a[3]*GAP,b[2]-a[2]),n=Math.max(1,Math.round(d/.055));for(let q=0;q<n;q++){const f=(q+.5)/n;A.push(a[0],a[1],a[2]);B.push(b[0],b[1],b[2]);L.push(a[3],b[3],f);F.push(k,s+d*f,ph,sp)}s+=d}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setAttribute('b',new THREE.Float32BufferAttribute(B,3));g.setAttribute('l',new THREE.Float32BufferAttribute(L,3));g.setAttribute('f',new THREE.Float32BufferAttribute(F,4));
 const U={Y:{value:new Float32Array(7)},n:{value:7},t:{value:0},h:{value:800},amp:{value:1}};
 const mk=x=>{const m=new THREE.ShaderMaterial({uniforms:{...U,x:{value:x}},transparent:true,depthWrite:false,depthTest:x>.9,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,
  vertexShader:`attribute vec3 b,l;attribute vec4 f;uniform float Y[7],n,t,h,amp,x;varying vec3 c;
  float w(float s,float lam,float v,float p,float d){float u=fract((v*t-s)/lam+p);return exp(-u*d)+exp(-(1.-u)*40.);}
  void main(){int i=int(l.x+.5),j=int(l.y+.5);vec3 p=mix(position+vec3(0.,Y[i],0.),b+vec3(0.,Y[j],0.),l.z);vec4 e=modelViewMatrix*vec4(p,1.);e.z+=.03;gl_Position=projectionMatrix*e;float I,z;vec3 lo,hi;
  if(f.x<.5){I=.20+1.25*w(f.y,1.15,1.9,f.z,5.);z=.17;lo=vec3(1.,.36,.03);hi=vec3(1.,.8,.4);}
  else if(f.x<1.5){float k=.7*w(-f.y,1.6,2.8,f.z+.37,9.);I=.13+1.35*w(f.y,.8,3.6*f.w,f.z,7.)+k;z=.115;lo=mix(vec3(.02,.5,1.),vec3(1.,.1,.7),k/(I+.001));hi=vec3(.6,.93,1.);}
  else{I=.12+1.1*w(f.y,.8,2.1,f.z,7.);z=.105;lo=vec3(.2,1.,.5);hi=vec3(.8,1.,.9);}
  I*=amp*x*step(max(l.x,l.y),n-.5);if(f.x>.5&&x<.9)I*=.45;c=mix(lo,hi,clamp(I-.75,0.,1.))*I;gl_PointSize=I<.004?0.:max(1.5,z*h*projectionMatrix[1][1]/(2.*gl_Position.w));}`,
  fragmentShader:`varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);a=a*a*a*.62+smoothstep(.36,.08,d)*.5;vec3 k=c*a;gl_FragColor=vec4(k,max(k.r,max(k.g,k.b))*.6);}`});
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=20;return o};
 const G=new THREE.Group();G.add(mk(1),mk(.3));G.set=(ys,n,t,h,a)=>{ys.forEach((y,i)=>U.Y.value[i]=y);U.n.value=n;U.t.value=t;U.h.value=h;U.amp.value=a;G.visible=a>.01};return G};
