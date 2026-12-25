# 工具箱入口的五座 3D 小場景。用法：python dio.py 類別(逗號) 尺寸 取樣 張數 輸出夾
import bpy,sys,math,os,time
from mathutils import Vector
cats,SZ,SM,N,out=sys.argv[1].split(','),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
R=math.radians
def lin(h):
    h=h.lstrip('#');return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(0,2,4)))
def setup():
    global sc,co,MC;MC={}
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
    def area(l,e,z,c):
        d=bpy.data.lights.new('a','AREA');d.energy=e;d.size=z;d.color=c;o=bpy.data.objects.new('a',d);sc.collection.objects.link(o);o.location=l;o.rotation_euler=(Vector((0,0,.8))-Vector(l)).to_track_quat('-Z','Y').to_euler();o.parent=rig
    rig=bpy.data.objects.new('rig',None);sc.collection.objects.link(rig)
    area((-4,-5,7),620,3.5,(1,.96,.9));area((6,-3,4),210,4,(.85,.92,1));area((1,6,5),420,3,(1,.9,.8))
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(.8,.85,.95,1);b.inputs[1].default_value=.45
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.lens=70
    r=sc.render;r.engine='CYCLES';c=sc.cycles;c.samples=SM;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_prefilter='ACCURATE';c.max_bounces=5;c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.sample_clamp_indirect=4
    r.film_transparent=True;r.use_persistent_data=True;r.resolution_x=r.resolution_y=SZ;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.threads_mode='FIXED';r.threads=2
    sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.55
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
def base(a,b):
    cyl(0,0,-.14,2.35,.28,M(a,.5),.09,v=128);cyl(0,0,.02,2.12,.06,M(b,.55),.025,v=128)
def play():
    base('#e8542f','#f9c15a')
    for s in(-1,1):box(0,s*.33-.25,.14,3.9,.05,.07,M('#6f7680',.3,1),.015)
    for i in range(11):box(-1.8+i*.36,-.25,.085,.13,1.0,.06,M('#7a4a2c',.7),.015)
    G,C=M('#1f7a53',.32),M('#f7ecd2',.35);W=M('#24404f',.12,.2);D=M('#2b2f36',.5)
    box(0,-.25,.62,2.7,.92,.5,G,.1);box(0,-.25,1.1,2.7,.92,.56,C,.1);box(0,-.25,1.43,2.76,.98,.14,G,.06);box(-.1,-.25,1.56,1.0,.5,.12,M('#c8ccd2',.4),.04)
    for s in(-1,1):
        for i in range(5):box(-1.0+i*.5,-.25+s*.462,1.1,.37,.02,.34,W,.008)
    for s in(-1,1):
        box(s*1.352,-.25,1.1,.02,.66,.34,W,.008);sph(s*1.35,-.25,.62,.09,M('#ffe9a8',.3,0,0,3),(.4,1,1))
        for t in(-1,1):
            for q in(-.24,.24):cyl(s*.8+q,-.25+t*.33,.28,.15,.08,D,.015,(90,0,0),40)
    sph(-1.15,1.1,1.45,.62,M('#ff8a3c',.5,0,0,.35));cone(1.25,1.15,.75,.5,0,1.1,M('#2f8f5b',.6));cone(1.25,1.15,1.3,.36,0,.8,M('#3aa56b',.6));cyl(1.25,1.15,.16,.1,.3,M('#7a4a2c'))
    for x,y in((-1.4,-1.35),(1.2,-1.4)):sph(x,y,.16,.2,M('#3aa56b',.7),(1.3,1,.75))
def film():
    base('#6b2fa0','#c9a2f0')
    D,W=M('#22242b',.35),M('#fbf7ee',.4)
    box(-.15,-.1,.85,2.3,.16,1.4,D,.06,(-8,0,0))
    for i in range(6):poly([(-.2,-.13),(.02,-.13),(.2,.13),(-.02,.13)],.02,W if i%1==0 else D,(-1.05+i*.37,-.31,1.42),(82,0,0),.004)
    o=box(-.1,.16,1.83,2.3,.16,.26,D,.05,(-8,-13,0))
    for i in range(6):
        a=R(13);d=-.95+i*.38;poly([(-.2,-.13),(.02,-.13),(.2,.13),(-.02,.13)],.02,W,(-.1+d*math.cos(a),.07,1.83+d*math.sin(a)),(82,-13,0),.004)
    poly([(-.26,-.32),(.34,0),(-.26,.32)],.12,M('#ff5a3c',.3),(-.15,-.27,.72),(82,0,0),.05)
    def reel(x,y,z,r,rot):
        import mathutils
        e=bpy.data.objects.new('e',None);sc.collection.objects.link(e);P=[cyl(0,0,-.13,r,.05,M('#d9dde3',.25,1),.02),cyl(0,0,.13,r,.05,M('#d9dde3',.25,1),.02),cyl(0,0,0,r*.82,.2,M('#3a2a20',.4),.01)]+[cyl(math.cos(k*TAU/5)*r*.58,math.sin(k*TAU/5)*r*.58,.15,r*.2,.03,M('#6b2fa0',.5),.005) for k in range(5)]+[cyl(0,0,.16,r*.14,.05,M('#ff5a3c',.4),.01)]
        for p in P:p.parent=e
        e.location=(x,y,z);e.rotation_euler=tuple(R(a) for a in rot)
    TAU=math.tau;reel(1.35,-.85,.62,.55,(72,0,20));reel(1.25,.95,.82,.75,(80,0,-8))
    for i,(c) in enumerate(('#ffb02e','#ff5a3c','#3fb7c9')):box(-1.35+i*.42,-1.25,.2+i*.04,.34,.34,.3+i*.08,M(c,.4),.05)
def trip():
    base('#0f7fa8','#8fd8ea')
    Y,S=M('#ff7a2f',.35),M('#d65a17',.4);D=M('#2b2f36',.4);Mt=M('#d9dde3',.25,1)
    box(-.35,.1,1.12,1.55,.72,1.75,Y,.2)
    for i in range(4):box(-.35-.51+i*.34,.1,1.12,.08,.78,1.5,S,.03)
    for x in(-.75,.05):cyl(x,.25,2.3,.04,.75,Mt,.01)
    box(-.35,.25,2.68,.95,.12,.12,D,.05);box(-.35,.1,2.04,.5,.16,.1,D,.04)
    for x in(-.9,.2):
        for y in(-.15,.35):cyl(x,y,.16,.13,.1,D,.03,(0,90,0))
    P=M('#e5262f',.25);sph(1.25,-.55,1.42,.42,P);cone(1.25,-.55,.82,0,.36,.95,P);sph(1.25,-.93,1.45,.17,M('#ffffff',.3),(1,.35,1));cyl(1.25,-.55,.08,.3,.05,M('#0c6485',.6),.01)
    box(-1.35,-1.05,.13,.95,.62,.1,M('#1f3b6e',.5),.04,(0,0,18));tor(-1.35,-1.05,.19,.15,.018,M('#f0c766',.3,1))
    cyl(.75,1.35,.55,.045,1.0,M('#7a4a2c'));sph(.75,1.35,1.2,.42,M('#2f9e62',.7));sph(1.15,1.2,.85,.28,M('#3fb573',.7))
    C=M('#ffffff',.6)
    for x,y,z,r in((-1.55,.95,2.35,.24),(-1.28,1.0,2.45,.3),(-.98,1.0,2.34,.22)):sph(x,y,z,r,C)
def paper():
    base('#9c1c32','#f3b6a6')
    PG=M('#fbf4e4',.6);z=.05
    for c,w,d,h,a in(('#1d4e89',2.1,1.5,.34,4),('#e0a21b',1.95,1.4,.28,-7),('#2c7a55',1.8,1.32,.32,9)):
        for s in(-1,1):box(-.25,.2,z+(.025 if s<0 else h-.025),w,d,.05,M(c,.4),.02,(0,0,a))
        box(-.25,.2,z+h/2,w*.95,d*.94,h-.08,PG,.01,(0,0,a));q=R(a);box(-.25-math.cos(q)*(w/2-.02),.2-math.sin(q)*(w/2-.02),z+h/2,.06,d,h,M(c,.4),.025,(0,0,a));z+=h
    K=M('#20242e',.55);cyl(-.25,.2,z+.17,.44,.34,K,.03);box(-.25,.2,z+.38,1.35,1.35,.07,K,.02,(0,0,28));sph(-.25,.2,z+.44,.06,M('#f0b53a',.4))
    g=M('#f0b53a',.4);box(.12,-.14,z+.43,.95,.03,.02,g,.005,(0,0,-42));cyl(.47,-.46,z+.22,.018,.42,g,0);cone(.47,-.46,z-.02,.07,.03,.2,g)
    e=[tor(1.2,-1.0,.95,.46,.065,M('#2b2f36',.3,.6),(72,0,24)),cyl(1.2,-1.0,.95,.44,.03,M('#dff4ff',.03,0,.9),.005,(72,0,24))]
    a=Vector((1.2,-1.0,.95));d=Vector((.42,-.02,-.8)).normalized();p=a+d*.78;o=cyl(p.x,p.y,p.z,.075,.62,M('#c8432b',.4),.03);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    for i,c in enumerate(('#ff8a3c','#3fb7c9','#f7ecd2')):box(-1.35+i*.1,-1.2+i*.06,.07+i*.045,.72,.52,.04,M(c,.5),.01,(0,0,14-i*13))
def work():
    base('#17604a','#a8dcc0')
    for i,(h,c) in enumerate(((.55,'#f7c948'),(.95,'#f39a2d'),(1.4,'#ea6a2a'),(2.0,'#d9381e'))):box(-1.3+i*.55,.65,h/2+.05,.42,.42,h,M(c,.35),.06)
    D=M('#2b2f36',.35);box(.35,-.85,.24,1.25,1.25,.2,D,.04);box(.35,-.85,.37,.72,.72,.08,M('#c9ced6',.25,1),.03);box(.35,-.85,.42,.46,.46,.04,M('#1f8a63',.3),.01)
    g=M('#f0c766',.25,1)
    for s in(-1,1):
        for i in range(6):
            t=-.5+i*.2;box(.35+t,-.85+s*.69,.15,.08,.2,.05,g,.01);box(.35+s*.69,-.85+t,.15,.2,.08,.05,g,.01)
    W=M('#fbf7ee',.25);o=cyl(1.35,.55,.45,.4,.75,W,.05);cyl(1.35,.55,.80,.34,.06,M('#4a2817',.2),.005);tor(1.8,.55,.45,.22,.055,W,(90,0,0));tor(1.35,.55,.825,.375,.028,W)
    box(-1.15,-1.0,.12,.85,1.1,.05,M('#fbf4e4',.6),.015,(0,0,16))
    for i in range(4):box(-1.12-.02*i,-.72-.17*i,.152,.5,.035,.012,M('#17604a',.6),.002,(0,0,16))
T=time.time()
for c in cats:
    setup();globals()[c]()
    for k in range(N):
        a=R(-90+(-28+56*k/(N-1) if N>1 else 14));el=R(24);t=Vector((0,0,.92));d=11.2
        co.location=t+d*Vector((math.cos(a)*math.cos(el),math.sin(a)*math.cos(el),math.sin(el)));co.rotation_euler=(t-co.location).to_track_quat('-Z','Y').to_euler()
        f=f'{out}/{c}_{k:02d}.png'
        if os.path.exists(f):continue
        sc.render.filepath=f;bpy.ops.render.render(write_still=True)
    print('F',c,round(time.time()-T),flush=True)
