# 工具箱入口的五座 3D 小場景。用法：python dio.py 類別(逗號) 尺寸 取樣 張數 輸出夾
import bpy,sys,math,os,time
from mathutils import Vector
cats,SZ,SM,N,out=sys.argv[1].split(','),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
R=math.radians
def lin(h):
    h=h.lstrip('#');return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(0,2,4)))
W0,H0=1440,900
def setup(key=(1,.95,.88),a=(1,.6,.3),b=(.4,.7,1),look=(0,0,1.05)):
    global sc,co,MC;MC={}
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
    def area(l,e,z,c,zy=None):
        d=bpy.data.lights.new('a','AREA');d.energy=e;d.size=z;d.color=c
        if zy:d.shape='RECTANGLE';d.size_y=zy
        o=bpy.data.objects.new('a',d);sc.collection.objects.link(o);o.location=l;o.rotation_euler=(Vector(look)-Vector(l)).to_track_quat('-Z','Y').to_euler()
    area((-1,1.5,6.5),420,4.5,key,1.6);area((-4.2,5.2,3.4),210,1.2,a,3);area((5.2,4.2,3.2),230,1.0,b,3.4);area((-7,-2.5,5.5),70,3,a);area((1.5,-6,4.5),130,3,(1,.98,.95))
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;n=w.node_tree.nodes['Background'];n.inputs[0].default_value=(.010,.012,.016,1)
    fm=bpy.data.materials.new('f');fm.use_nodes=True;t=fm.node_tree;p=t.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(.014,.015,.018,1)
    nz=t.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=.9;nz.inputs['Detail'].default_value=5;mr=t.nodes.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.18;mr.inputs['To Max'].default_value=.42;t.links.new(nz.outputs[0],mr.inputs['Value']);t.links.new(mr.outputs[0],p.inputs['Roughness'])
    bpy.ops.mesh.primitive_plane_add(size=90);bpy.context.object.data.materials.append(fm)
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.lens=62;cam.dof.use_dof=True;cam.dof.aperture_fstop=3.2;cam.shift_x=-.17
    r=sc.render;r.engine='CYCLES';c=sc.cycles;c.samples=SM;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL';c.denoising_prefilter='ACCURATE';c.max_bounces=7;c.transmission_bounces=7;c.use_adaptive_sampling=True;c.adaptive_threshold=.04;c.sample_clamp_indirect=4
    r.use_persistent_data=True;r.resolution_x=W0;r.resolution_y=H0;r.resolution_percentage=round(SZ/W0*100);r.image_settings.file_format='PNG';r.threads_mode='FIXED';r.threads=2
    sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.5
def M(h,rough=.45,metal=0,glass=0,emit=0):
    k=(h,rough,metal,glass,emit)
    if k in MC:return MC[k]
    m=bpy.data.materials.new('m');m.use_nodes=True;I=m.node_tree.nodes['Principled BSDF'].inputs;I['Base Color'].default_value=(*lin(h),1);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal;I['Transmission Weight'].default_value=glass
    if emit:I['Emission Color'].default_value=(*lin(h),1);I['Emission Strength'].default_value=emit
    MC[k]=m;return m
def fin(o,m,bev=0,rot=None,smooth=True):
    if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=4;q.limit_method='ANGLE'
    if smooth:
        for p in o.data.polygons:p.use_smooth=True
        w=o.modifiers.new('n','WEIGHTED_NORMAL') if bev else None
    if rot:o.rotation_euler=tuple(R(a) for a in rot)
    o.data.materials.append(m);return o
def box(x,y,z,sx,sy,sz,m,bev=.05,rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return fin(o,m,bev,rot)
def cyl(x,y,z,r,h,m,bev=.03,rot=None,v=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(x,y,z),vertices=v);return fin(bpy.context.object,m,bev,rot)
def sph(x,y,z,r,m,sc_=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=48,ring_count=24);o=bpy.context.object;o.scale=sc_;return fin(o,m)
def tor(x,y,z,R1,r,m,rot=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R1,minor_radius=r,location=(x,y,z),major_segments=64,minor_segments=20);return fin(bpy.context.object,m,0,rot)
def cone(x,y,z,r1,r2,h,m,rot=None):
    bpy.ops.mesh.primitive_cone_add(radius1=r1,radius2=r2,depth=h,location=(x,y,z),vertices=64);return fin(bpy.context.object,m,0,rot)
def poly(pts,th,m,loc,rot,bev=.04):
    n=len(pts);v=[(a,b,-th/2) for a,b in pts]+[(a,b,th/2) for a,b in pts];f=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    me=bpy.data.meshes.new('p');me.from_pydata(v,[],f);o=bpy.data.objects.new('p',me);sc.collection.objects.link(o);o.location=loc;return fin(o,m,bev,rot)

TAU=math.tau
BR=lambda:M('#d9a441',.24,1);ST=lambda:M('#c9ced6',.2,1);DK=lambda:M('#2a2d33',.34,.9);GL=lambda:M('#eaf6ff',.02,0,1);RU=lambda:M('#c0142c',.08,0,.6)
def lat(pts,m,z=0,seg=128,loc=(0,0),rot=None):
    vs=[];fs=[];n=len(pts)
    for i in range(seg):
        a=TAU*i/seg
        for r,h in pts:vs.append((r*math.cos(a),r*math.sin(a),h))
    for i in range(seg):
        for k in range(n):
            a,b=i*n+k,i*n+(k+1)%n;c,d=((i+1)%seg)*n+(k+1)%n,((i+1)%seg)*n+k;fs.append((a,d,c,b))
    me=bpy.data.meshes.new('l');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('l',me);sc.collection.objects.link(o);o.location=(*loc,z);return fin(o,m,.008,rot)
def tube(r0,r1,h,m,z,b=.02,loc=(0,0)):return lat([(r0,b),(r0+b,0),(r1-b,0),(r1,b),(r1,h-b),(r1-b,h),(r0+b,h),(r0,h-b)],m,z,loc=loc)
def gear(x,y,z,r,n,th,m,sp=5,ph=0,hub=None):
    t=r*TAU/n*.5;pts=[]
    for i in range(n):
        for a,q in((-.27,r*.93),(-.13,r*1.04),(.13,r*1.04),(.27,r*.93)):
            g=TAU*(i+a)/n+ph;pts.append((q*math.cos(g),q*math.sin(g)))
    N=len(pts);inn=[(r*.76*math.cos(math.atan2(p[1],p[0])),r*.76*math.sin(math.atan2(p[1],p[0]))) for p in pts]
    v=[(*p,-th/2) for p in pts]+[(*p,-th/2) for p in inn]+[(*p,th/2) for p in pts]+[(*p,th/2) for p in inn];f=[]
    for i in range(N):
        j=(i+1)%N;f+=[(i,i+N,j+N,j),(i+2*N,j+2*N,j+3*N,i+3*N),(i,j,j+2*N,i+2*N),(i+N,i+3*N,j+3*N,j+N)]
    me=bpy.data.meshes.new('g');me.from_pydata(v,[],f);o=bpy.data.objects.new('g',me);sc.collection.objects.link(o);o.location=(x,y,z);o.data.materials.append(m);q=o.modifiers.new('b','BEVEL');q.width=.008;q.segments=2;q.limit_method='ANGLE'
    for k in range(sp):
        a=TAU*k/sp+ph;box(x+math.cos(a)*r*.42,y+math.sin(a)*r*.42,z,r*.74,r*.10,th*.9,m,.006,(0,0,math.degrees(a)))
    cyl(x,y,z,r*.2,th*1.5,m,.01);cyl(x,y,z+th*.9,r*.09,th*.8,hub or RU(),.008)
def play():
    setup((1,.93,.82),(1,.55,.22),(.55,.75,1))
    tube(1.62,1.86,.30,DK(),.16,.04);tube(1.50,1.63,.34,BR(),.15);cyl(0,0,.2,1.6,.06,M('#3b3f47',.42,1),.01,v=128)
    for r in range(1,9):tor(0,0,.232,r*.18,.004,M('#8d949f',.2,1))
    gear(-.42,.25,.42,.92,60,.09,BR(),5,.1);gear(.72,-.35,.42,.52,34,.09,ST(),4,.05);gear(.62,.72,.56,.42,28,.08,BR(),4,.2);gear(-.5,-.88,.56,.48,32,.08,ST(),5,.1)
    gear(-.42,.25,1.12,.62,42,.08,ST(),5,.3);gear(.5,-.05,1.42,.78,52,.08,BR(),6,.15);gear(-.2,.3,1.95,.5,34,.07,M('#e0a08a',.22,1),5,.2)
    tube(1.36,1.52,.09,ST(),2.38,.02);tube(.0,.0,.0,ST(),0) if 0 else None
    for x,y in((-.42,.25),(.5,-.05)):cyl(x,y,1.15,.045,2.1,ST(),.01)
    for k in range(12):
        a=TAU*k/12;box(math.cos(a)*1.44,math.sin(a)*1.44,2.48,.12 if k%3 else .2,.035,.03,BR(),.006,(0,0,k*30))
    for k in range(3):
        a=TAU*k/3+.5;cyl(math.cos(a)*1.44,math.sin(a)*1.44,1.4,.028,2.0,DK(),.006)
def film():
    setup((.92,.96,1),(.55,.35,1),(.3,.75,1),(0,0,1.2))
    K=M('#17181c',.42,.55);R=M('#24262b',.6,.2)
    tube(.98,1.22,.22,ST(),.06,.03);tube(.95,1.28,.5,K,.30,.04);tube(1.0,1.36,.62,R,.84,.03)
    for i in range(72):
        a=TAU*i/72;box(math.cos(a)*1.365,math.sin(a)*1.365,1.15,.05,.06,.50,R,.012,(0,0,math.degrees(a)))
    tube(1.0,1.31,.30,K,1.50,.03);tube(1.02,1.345,.05,M('#d42a2a',.3,.6),1.62,.01);tube(1.0,1.42,.46,R,1.84,.03)
    for i in range(80):
        a=TAU*i/80;box(math.cos(a)*1.425,math.sin(a)*1.425,2.07,.04,.055,.34,R,.01,(0,0,math.degrees(a)))
    tube(1.08,1.46,.22,K,2.34,.04);tube(.86,1.10,.10,M('#0c0d10',.5,.3),2.36,.02);tube(.98,1.09,.03,BR(),2.46,.006)
    cyl(0,0,1.1,.96,.05,M('#050608',.6),0)
    for k in range(9):
        a=TAU*k/9;box(math.cos(a)*.62,math.sin(a)*.62,1.55+k*.004,.95,.62,.012,M('#33363d',.3,.9),.002,(0,0,math.degrees(a)+52))
    gm=M('#cfd8ff',.0,0,1);o=sph(0,0,1.42,1.22,gm,(.80,.80,.80));o.location=(0,0,1.50)
    for e in range(24):
        a=TAU*e/24;box(math.cos(a)*1.318,math.sin(a)*1.318,1.72,.012,.018 if e%3 else .03,.10,M('#e9edf2',.4,0,0,.4),0,(0,0,math.degrees(a)))
def trip():
    setup((1,.96,.9),(1,.62,.3),(.25,.8,.9),(0,0,.9))
    t=(0,0,.0);tube(1.62,1.92,.46,BR(),.10,.07);cyl(0,0,.22,1.66,.10,M('#0d2f38',.35,.2),.01,v=128)
    I=M('#f1ead8',.45);cyl(0,0,.285,1.52,.03,I,.004,v=128)
    for k in range(72):
        a=TAU*k/72;L=.16 if k%6==0 else .08;box(math.cos(a)*(1.46-L/2),math.sin(a)*(1.46-L/2),.304,L,.018 if k%6 else .03,.008,M('#1b2a30',.5),0,(0,0,k*5))
    def star(r,w,c1,c2,z,ph):
        for k in range(4):
            a=TAU*k/4+ph
            for s,c in((1,c1),(-1,c2)):
                b=a+s*TAU/8;p=[(0,0),(r*math.cos(a),r*math.sin(a)),(w*math.cos(b),w*math.sin(b))];poly(p if s>0 else p[::-1],.02,M(c,.35,.3),(0,0,z),(0,0,0),.002)
    star(.85,.2,'#8c6a2c','#d9b15a',.312,TAU/8);star(1.18,.26,'#0f3b47','#1f6f80',.326,0)
    for s,c in((1,'#c0202c'),(-1,'#d8dde3')):poly([(0,-.085),(1.12*s,0),(0,.085)][::(1 if s>0 else -1)],.03,M(c,.22,.7),(0,0,.44),(0,0,58),.006)
    cyl(0,0,.45,.11,.12,BR(),.02);sph(0,0,.52,.055,RU())
    tube(1.50,1.70,.10,BR(),.50,.03)
    import mathutils
    lid=[tube(1.58,1.90,.12,BR(),0,.04),cyl(0,0,.05,1.62,.05,M('#c08f38',.3,1),.01,v=128)]+[tor(0,0,.0,r,.012,M('#e7c06a',.2,1)) for r in(.4,.8,1.2)]
    e=bpy.data.objects.new('e',None);sc.collection.objects.link(e)
    for o in lid:o.parent=e;o.location.y+=0
    e.location=(0,1.98+.36,.62+1.72);e.rotation_euler=(R(78),0,0)
    cyl(0,1.92,.5,.09,.7,BR(),.02,(0,90,0));tor(0,-2.12,.33,.17,.045,BR(),(0,0,0))
def paper():
    setup((1,.94,.86),(1,.45,.3),(.6,.75,1),(0,0,.8))
    PG=M('#efe6d2',.7);z=.02;G=M('#d9a441',.28,1)
    for c,w,d,h,a in(('#3a0d14',2.9,2.05,.42,6),('#12202e',2.72,1.95,.34,-8),('#20302a',2.6,1.86,.38,3)):
        q=R(a);C=M(c,.62)
        for s in(0,1):box(0,0,z+(.03 if not s else h-.03),w,d,.06,C,.02,(0,0,a))
        box(.03*math.cos(q),.03*math.sin(q),z+h/2,w-.12,d-.1,h-.1,PG,.004,(0,0,a))
        px=lambda u,v:(u*math.cos(q)-v*math.sin(q),u*math.sin(q)+v*math.cos(q))
        n=9
        for k in range(1,n):
            x,y=px(.03,-(d-.1)/2-.0005);box(x,y,z+.05+(h-.1)*k/n,w-.125,.003,.004,M('#bfb398',.8),0,(0,0,a))
        x,y=px(-w/2+.02,0);box(x,y,z+h/2,.1,d,h,C,.045,(0,0,a))
        for v in(-.36,.36):x,y=px(-w/2-.034,v*d);box(x,y,z+h/2,.012,.05,h*.92,G,.003,(0,0,a))
        z+=h
    for ins,t in((.14,.012),(.20,.006)):
        w,d=2.6-2*ins,1.86-2*ins;q=R(3)
        for u,v,l,m_ in((0,d/2,w,1),(0,-d/2,w,1),(w/2,0,d,0),(-w/2,0,d,0)):
            x,y=u*math.cos(q)-v*math.sin(q),u*math.sin(q)+v*math.cos(q);box(x,y,z+.001,l if m_ else t,t if m_ else l,.006,G,0,(0,0,3))
    B=M('#0c0d11',.12,.1);e=bpy.data.objects.new('e',None);sc.collection.objects.link(e)
    P=[cyl(0,0,.75,.105,1.25,B,.03),cyl(0,0,.12,.11,.05,G,.008),cyl(0,0,1.40,.108,.06,G,.008),cone(0,0,-.08,.05,.10,.36,B),cyl(0,0,-.27,.052,.03,G,.004),cone(0,0,-.46,.004,.062,.36,G)]
    for o in P:o.parent=e
    P[-1].scale=(1,.35,1);d=Vector((.85,.42,.0)).normalized();e.rotation_euler=Vector((d.x,d.y,.075)).to_track_quat('Z','Y').to_euler();e.location=(-.35,-.42,z+.125)
    e2=[tor(x,-1.62,.40,.34,.028,M('#8a6a3a',.2,1),(74,0,0)) for x in(-.5,.3)]+[tor(-.1,-1.60,.52,.10,.022,M('#8a6a3a',.2,1),(74,0,0))]
    for x in(-.5,.3):cyl(x,-1.62,.40,.33,.02,GL(),.004,(74,0,0))
    for x in(-.85,.65):box(x,-1.25,.44,.03,.8,.035,M('#8a6a3a',.2,1),.008,(-8,0,0))
def work():
    setup((.9,.97,1),(.1,.8,.75),(1,.5,.25),(0,0,1.0))
    ns=globals();src=open('/home/claude/p2/scene.py').read()
    a=src.index("def mat(");b=src.index("P={}");c_=src.index("for k in P:P[k]=");body=src[a:c_]
    ns2=dict(bpy=bpy,sc=sc,math=math,Vector=Vector);exec(body,ns2);P=ns2['P'];EX=dict(sub=.05,inter=.62,h1=1.18,h2=1.18,h3=1.18,h4=1.18,dram=1.18,logic=1.85)
    for k,l in P.items():
        for o in l:
            o.location=(o.location.x*.74,o.location.y*.74,(o.location.z*.74+EX[k]));o.scale=(.74,.74,.74)
T=time.time()
for c in cats:
    globals()[c]();tz,d,el={'play':(1.12,12.0,25),'film':(1.12,11.2,36),'trip':(1.42,14.6,32),'paper':(.55,10.6,30),'work':(1.2,11.4,25)}[c]
    for k in range(N):
        a=R(-90+(-24+48*k/(N-1) if N>1 else 16));e=R(el);t=Vector((0,0,tz));co.location=t+d*Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)));co.rotation_euler=(t-co.location).to_track_quat('-Z','Y').to_euler();co.data.dof.focus_distance=d-1.1
        f=f'{out}/{c}_{k:02d}.png'
        if os.path.exists(f):continue
        sc.render.filepath=f;bpy.ops.render.render(write_still=True)
    print('F',c,round(time.time()-T),flush=True)
