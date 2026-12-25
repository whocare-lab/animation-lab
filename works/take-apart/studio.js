// Surface details for the four built-in examples. User models keep the generic builder.
function finishLayer(id,i,l,tools){
  const {m,add,inst,M,r,slab,lathe,tex,cache}=tools
  const T=THREE,{w,h,p}=l, tau=2*Math.PI
  const material=(color,roughness,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
  const batch=(geometry,transforms,mat)=>{
    const mesh=new T.InstancedMesh(geometry,mat,transforms.length)
    transforms.forEach((x,j)=>mesh.setMatrixAt(j,x))
    mesh.castShadow=mesh.receiveShadow=true
    tools.group.add(mesh)
  }
  const grain=(amount)=>{
    if(!cache.grain){
      const data=new Uint8Array(256*256)
      for(let j=0;j<data.length;j++)data[j]=r()*255
      const map=new T.DataTexture(data,256,256,T.RedFormat)
      map.wrapS=map.wrapT=T.RepeatWrapping
      map.magFilter=map.minFilter=T.LinearFilter
      map.needsUpdate=true
      cache.grain=map
    }
    m.bumpMap=cache.grain
    m.bumpScale=amount
  }
  function tint(g,paint){
    const pos=g.attributes.position,colors=[]
    for(let j=0;j<pos.count;j++){
      const c=paint(pos.getX(j),pos.getY(j)/h,pos.getZ(j),j)
      colors.push(c.r,c.g,c.b)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    m.color.set(0xffffff);m.vertexColors=true
    g.computeVertexNormals()
    return g
  }
  if(id==='boba'){
    if(i===0){
      Object.assign(m,{transmission:.94,thickness:.075,ior:1.48,opacity:1,roughness:.09,envMapIntensity:.85,side:T.FrontSide})
      const drops=[]
      for(let j=0;j<188;j++){
        const a=j*2.4,y=.38+r()*5.41,d=2.325+.175*(y-.12)/5.88
        const s=.012+r()**3*.047
        drops.push(M(Math.cos(a)*d,y,Math.sin(a)*d).scale(new T.Vector3(s,s*1.34,s)))
      }
      const water=material('#a8c6cd',.09,.42)
      Object.assign(water,{transparent:true,opacity:.68,depthWrite:false})
      batch(new T.SphereGeometry(1,10,7),drops,water)
      tools.group.children[0].castShadow=false
    }
    if(i===1){
      m.roughness=.15;m.clearcoat=1;m.color.set('#230e09')
      const q=h/4,pearls=[]
      for(let level=0;level<2;level++)for(let row=-4;row<=4;row++)for(let col=-4;col<=4;col++){
        const x=(col+(row%2)*.5)*.486,z=row*.421
        if(Math.hypot(x,z)<w/2-q)pearls.push(M(x,q+level*2*q,z))
      }
      inst(new T.SphereGeometry(q,16,12),pearls)
      return true
    }
    if(i===2||i===3||i===5){
      const radius=w/2,profile=[[0,0]]
      for(let j=0;j<=40;j++)profile.push([radius-.045*Math.exp(-Math.min(j,40-j)),h*j/40])
      profile.push([0,h])
      const g=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),112)
      add(tint(g,(x,y,z)=>{
        const a=Math.atan2(x,z),wave=.5+.25*Math.cos(9*a+y*3)+.25*Math.sin(15*a-y*6)
        if(i===3)return new T.Color('#733016').lerp(new T.Color('#ffe0ac'),Math.min(1,(y/(.64+wave**3))**.48))
        return new T.Color(i===2?'#60230a':'#ffefce').multiplyScalar(.84+wave*.2)
      }))
      m.roughness=i===5?.58:.23
      if(i===5)grain(.018)
      return true
    }
    if(i===4){
      const ice=[]
      for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)ice.push(M(x*1.04,0,z*1.04,[0,r()*.09,0]))
      Object.assign(m,{opacity:.67,roughness:.18,envMapIntensity:1})
      inst(slab(.94,.94,h,.16),ice)
      return true
    }
    if(i===6)m.color.set('#873a1f')
  }
  if(id==='burger'){
    if(i===0||i===2||i===6){
      const meat=i===2,top=i===6
      const path=[[0,0]],R=w/2
      for(let j=0;j<=56;j++){
        const u=j/56
        if(top)path.push([R*(1-.055*Math.exp(-u*48))*Math.cos(u*Math.PI/2)**.62,h*Math.sin(u*Math.PI/2)])
        else path.push([R-(meat?.09:.21)*Math.abs(2*u-1)**5,h*u])
      }
      path.push([0,h])
      const g=new T.LatheGeometry(path.map(v=>new T.Vector2(...v)),160)
      m.clearcoat=meat?.13:.05;m.roughness=meat?.74:.56
      grain(meat?.105:.036)
      add(tint(g,(x,y,z,j)=>{
        const a=Math.atan2(z,x),b=Math.sin(9*a+y*3)*Math.cos(11*y+a*6),f=Math.sin(38*a+3*y)*Math.cos(41*y-8*a)
        const rough=meat?.021*(b+f+Math.sin(79*a+130*y)+r()*2-1):.007*(b+f*.25)
        g.attributes.position.setXYZ(j,x*(1+rough),y*h,z*(1+rough))
        if(meat)return new T.Color('#451a0c').multiplyScalar(.87+.41*b+.39*f+r()*.42)
        return new T.Color('#ffcf77').lerp(new T.Color('#863007'),Math.min(1,.12+.76*(top?y:1-y)+.1*b+.04*f))
      }))
      if(top){
        const seeds=[]
        for(let j=0;j<106;j++){
          const a=j*2.39996,u=Math.sqrt((j+.4)/106)*.88,ang=Math.acos(u**(1/.62))
          const tilt=Math.atan(h*Math.cos(ang)**1.38/(.62*R*Math.sin(ang)))
          const matrix=M(R*u*Math.cos(a),h*Math.sin(ang)+.016,R*u*Math.sin(a),[0,-a,-tilt,'YXZ'])
          seeds.push(matrix.multiply(new T.Matrix4().makeRotationY(r()*tau)))
        }
        batch(new T.SphereGeometry(1,10,6).scale(.094,.028,.047),seeds,material('#ffe4aa',.59))
      }
      return true
    }
    if(i===1){
      add(lathe(3.4,h),material('#6e952a',.58))
      m.side=T.DoubleSide;m.roughness=.48;m.clearcoat=.11
      m.emissive.set('#132604')
      const g=new T.RingGeometry(1.7,w/2,192,28)
      add(tint(g,(x,_,z,j)=>{
        z=g.attributes.position.getY(j)
        const a=Math.atan2(z,x),u=Math.hypot(x,z)/(w/2)
        const k=1+(.077*Math.sin(a*7)+.045*Math.cos(a*23))*Math.max(0,(u-.6)/.4)**2
        const wave=Math.cos(12*a+u*7)*.65+Math.sin(a*27-5*u)*.35
        g.attributes.position.setXYZ(j,x*k,h*(.5+.5*wave*u+.85*wave*Math.max(0,(u*k-.97)*6)),z*k)
        return new T.Color('#285117').lerp(new T.Color('#c4e761'),u**3*(.78+.21*wave))
      }))
      return true
    }
    if(i===3){
      const g=new T.BoxGeometry(w,h,p,64,1,64),pos=g.attributes.position
      for(let j=0;j<pos.count;j++){
        const x=pos.getX(j),z=pos.getZ(j),over=Math.max(0,Math.hypot(x,z)-2.84)
        pos.setY(j,pos.getY(j)+h/2-over**1.6*(1+.28*Math.sin(2*x+z)))
      }
      g.computeVertexNormals();m.color.set('#ffab07');m.roughness=.4;add(g)
      return true
    }
    if(i===5){
      for(let j=0;j<4;j++){
        const ring=new T.TorusGeometry(w/2-.1-j*.31,h/2,12,88)
        ring.rotateX(Math.PI/2);add(ring).position.y=h/2
      }
      return true
    }
    if(i===4){m.color.set('#b31d0c');grain(.02)}
  }
  if(id==='phone'){
    if(i===0){m.color.set('#233442');m.metalness=.5;m.clearcoat=1}
    if(i===2){
      m.roughness=.45;m.metalness=.47;grain(.006)
      add(slab(w,p,h,.15))
      const foil=material('#b48b49',.34,.74)
      for(const z of [-1,1])add(slab(w+.012,.17,h,.025),foil).position.z=z*(p/2+.085)
      return true
    }
    if(i===4){
      m.roughness=.22
      add(slab(w,p,h,.53))
      // Hollow skirt spans the battery, coil and board, with a clear interior.
      const wall=new T.Shape()
      function outline(path,x,z,r){
        path.moveTo(-x+r,-z);path.lineTo(x-r,-z);path.quadraticCurveTo(x,-z,x,-z+r)
        path.lineTo(x,z-r);path.quadraticCurveTo(x,z,x-r,z)
        path.lineTo(-x+r,z);path.quadraticCurveTo(-x,z,-x,z-r)
        path.lineTo(-x,-z+r);path.quadraticCurveTo(-x,-z,-x+r,-z)
      }
      outline(wall,w/2,p/2,.53)
      const hole=new T.Path()
      outline(hole,2.01,4.23,.35);wall.holes.push(hole)
      const skirt=new T.ExtrudeGeometry(wall,{depth:.7,bevelEnabled:false})
      skirt.rotateX(Math.PI/2)
      add(skirt)
      const key=material('#727981',.26,.91)
      for(const z of [-2,-.9])add(slab(.075,.79,.17,.035),key).position.set(w/2+.0375,.08,z)
      return true
    }
    if(i===6){Object.assign(m,{opacity:.15,roughness:.04,envMapIntensity:.88});m.color.set('#7ea0bb')}
  }
  if(id==='chip'){
    if(i===0){m.roughness=.19;m.metalness=.96}
    if(i===2){
      const pins=[]
      for(let x=-10;x<=10;x++)for(let z=-7;z<=7;z++)pins.push(M(x*.26,.055,z*.25))
      batch(new T.CylinderGeometry(.056,.056,.11,10),pins,material('#da8147',.22,.92))
      add(slab(w,p,h-.11,.045)).position.y=.11
      tools.cap(false,h)
      return true
    }
    if(i===4||i===5){m.metalness=.55;m.roughness=.23}
    if(i===6){grain(.003);m.roughness=.32}
  }
  return false
}
