# 工具卡封面（論文、職場、形象照、公仔）。用法：python covers.py 名稱(逗號或 all) 寬 取樣 張數 輸出夾；沿用 studio.py 的燈光與材質
# 論文與研究：Python 3.11 + bpy 4.3，使用新的目錄以免沿用舊影格。
# python covers.py read,synth,steps,tmpl,search 504 3 84 frames
# 於 src 執行，將 name 換成對應的封面名稱。只更新 MP4，保留原有靜態圖。
# ffmpeg -framerate 14 -i frames/name_%03d.png -vf 'hqdn3d=3:2:3:2,unsharp=5:5:0.35,scale=720:480:flags=lanczos,format=yuv420p' -an -c:v libx264 -preset slow -crf 22 -maxrate 580k -bufsize 700k -movflags +faststart ../img/name.mp4
import sys,os,random
here=os.path.dirname(os.path.abspath(__file__));SP=[p for p in(here+'/studio.py','/home/claude/animation-lab/toolbox/src/studio.py') if os.path.exists(p)][0]
names,WD,SMP,NF,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
sys.argv=['x','x',str(WD),str(SMP),str(NF),OUT];src=open(SP).read();exec(src[:src.index('T=time.time()')])
W0,H0=720,480;rnd=random.Random(4)
CO,TE,AM,BL,VI=(1,.45,.28),(.1,.8,.72),(1,.62,.28),(.5,.7,1),(.55,.35,1)
def mv(objs,loc=(0,0,0),rot=(0,0,0),s=1):
    e=bpy.data.objects.new('e',None);sc.collection.objects.link(e)
    for o in objs:
        if o.parent is None:o.parent=e
    e.location=loc;e.rotation_euler=tuple(R(a) for a in rot);e.scale=(s,s,s);return e
def new(f):
    b=set(bpy.data.objects);f();return [o for o in bpy.data.objects if o not in b]
def rod(a,b,r,m):
    a,b=Vector(a),Vector(b);d=b-a;o=cyl(*((a+b)/2),r,d.length,m,0,v=20);o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');return o
def rrect(w,h,r,n=6):
    p=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1):a=R(a0+90*i/n);p.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return p
def lines(w,x0,y0,n,dy,z,m,seed=1,hl=None):
    q=random.Random(seed);o=[]
    for i in range(n):
        L=w*(1 if i%6!=5 else q.uniform(.4,.75));o.append(box(x0+L/2,y0-i*dy,z,L,dy*.34,.004,hl if hl and i in(4,5) else m,0))
    return o
PG=lambda:M('#efe7d6',.65);INK=lambda:M('#3a3633',.7);GO=lambda:M('#d9a441',.25,1)
def curve_page(side,H=2.5,Wd=1.75):
    n=28;vs=[];fs=[]
    def z(u):return .10+.30*math.sin(min(1,u*1.0)*math.pi*.92)**.8*(1-.35*u)
    for i in range(n+1):
        u=i/n
        for y in(-H/2,H/2):vs.append((side*u*Wd,y,z(u)))
    for i in range(n):
        a=i*2;f=(a,a+2,a+3,a+1);fs.append(f if side>0 else f[::-1])
    me=bpy.data.meshes.new('p');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('p',me);sc.collection.objects.link(o);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.09;q.offset=-1;fin(o,PG());return z,Wd
def read():
    setup((1,.94,.86),CO,BL,(0,0,.4))
    box(0,0,.05,3.75,2.72,.07,M('#5a1720',.5),.02)
    for s in(-1,1):
        z,Wd=curve_page(s);q=random.Random(5+s)
        for r in range(17):
            if s<0 and r<3:
                if r==1:y=1.02
                else:continue
            y=1.08-r*.127;hl=s>0 and r in(6,7,8);n=12
            L=(q.uniform(.35,.7) if r%6==5 else 1)
            for k in range(int(n*L)):
                u=.12+.78*(k+.5)/n;x=s*u*Wd if s>0 else -(1.02-u)*Wd;uu=abs(x)/Wd;dz=(z(uu+.01)-z(uu-.01))/(.02*Wd)*s
                if hl:box(x,y,z(uu)+.004,.78*Wd/n+.012,.10,.004,M('#f0a63c',.5),0,(0,-math.degrees(math.atan(dz)),0))
                box(x,y,z(uu)+.009,.78*Wd/n+.004,.036 if not(s<0 and r==1) else .085,.004,INK(),0,(0,-math.degrees(math.atan(dz)),0))
    b=lambda:(tube(.60,.70,.10,GO(),-.05,.03),cyl(0,0,0,.60,.045,GL(),.02,v=96),cyl(0,-1.02,0,.055,.62,GO(),.02,(90,0,0)),cyl(0,-1.62,0,.085,.75,M('#2a1512',.3),.04,(90,0,0)))
    lens=mv(new(b),(.98,.18,.78),(8,-6,38));box(.25,-1.55,.2,.12,.6,.012,M('#c0392b',.5),.002)
    def scan(u):
        phase=TAU*u
        lens.location=(.05+.90*math.cos(phase),.18-.44*math.sin(phase),.79+.05*math.sin(phase)**2)
        lens.rotation_euler=(R(8),R(-6*math.cos(phase)),R(28+10*math.cos(phase)))
        return 4*math.sin(phase)
    ANI['f']=scan
    return .42,8.35,42,-12
def synth():
    setup((1,.94,.86),CO,BL,(0,0,1))
    tube(.0,1.0,.10,M('#1b1c20',.35,.6),0,.02) if 0 else cyl(0,0,.06,1.0,.12,M('#1b1c20',.35,.6),.03,v=128);tor(0,0,.13,.96,.018,GO())
    cyl(0,0,.45,.045,.7,GO(),.01);tube(.18,.26,.06,GO(),.80,.02);sph(0,0,1.22,.42,M('#ffb37a',.03,0,1));sph(0,0,1.22,.15,M('#ffb070',.5,0,0,9))
    signals=[]
    for k in range(7):
        a=R(200+k*(-220/6)+0);a=R(-20+k*220/6);x,y=2.05*math.cos(a),1.35*math.sin(a);h=.95+.35*math.sin(a)
        def f():
            box(0,0,0,.86,.035,1.14,PG(),.012)
            q=random.Random(k)
            box(-.05,-.021,.42,.56,.006,.055,INK(),0)
            for r in range(9):L=.66*(q.uniform(.5,1) if r%4==3 else 1);box(-.33+L/2,-.021,.28-r*.085,L,.006,.022,M('#e07a4e',.5) if r==k%7+1 else INK(),0)
        th=math.degrees(math.atan2(y+4,x))-90;mv(new(f),(x,y,h),(0,0,th*.55));p=Vector((x*.80,y*.72-.03,h));c=Vector((0,0,1.22));d=(p-c).normalized();rod(c+d*.43,p,.011,GO());sph(*p,.035,GO())
        cyl(x,y,(h-.57)/2,.014,max(.02,h-.57),GO(),0)
        dot=sph(*p,.052,M('#ffb856',.22,.3,0,4))
        signals.append((dot,p,c+d*.43))
    def collect(u):
        for i,(dot,source,target) in enumerate(signals):
            t=(u*2-i/7)%1
            dot.location=source.lerp(target,t)
            dot.scale=(math.sin(t*math.pi)**.5,)*3
        return 14*math.sin(TAU*u)
    ANI['f']=collect
    return 1.05,8.6,14,0
def steps():
    setup((1,.94,.86),CO,BL,(0,0,.9))
    cyl(0,0,.05,1.75,.10,M('#17181b',.3,.5),.03,v=128)
    stairs=[]
    for k in range(10):
        a=262-k*31;h=.18+k*.165;q=R(a);last=k==9
        def f():
            box(.98,0,h/2+.1,1.0,.46,h,M('#d9cfbd' if not last else '#e8b45a',.38 if not last else .25,0 if not last else 1),.018);box(.98,0,h+.112,1.02,.48,.022,GO(),.006)
        stairs.append(mv(new(f),rot=(0,0,a)))
    cyl(0,0,1.0,.16,2.0,M('#22242a',.3,.8),.02)
    a=R(262-9*31);x,y=.98*math.cos(a),.98*math.sin(a);B=M('#0c0d11',.12,.1);z=1.80
    e=mv(new(lambda:(cyl(0,0,.75,.085,1.0,B,.02),cyl(0,0,.24,.09,.04,GO(),.006),cyl(0,0,1.27,.088,.05,GO(),.006),cone(0,0,.12,.03,.075,.22,B),cone(0,0,-.06,.004,.045,.24,GO()))),(x,y,z+.17),(10,16,0))
    def climb(u):
        # Keep each column seated on the plinth as it extends.
        progress=(u+.49)%1
        for i,step in enumerate(stairs):
            phase=(progress-.051*i)%1
            t=min(1,phase/.15,(1-phase)/.16)
            height=.09+.91*t*t*(3-2*t)
            step.scale.z=height
            step.location.z=.1*(1-height)
        e.location.z=.1+1.69*stairs[-1].scale.z+.25+.09*(1-math.cos(TAU*u*2))
        e.rotation_euler.y=R(16+6*math.sin(TAU*u))
        return 16*math.sin(TAU*u)
    ANI['f']=climb
    return 1.42,10.6,26,-6
def tmpl():
    setup((1,.94,.86),CO,BL,(0,0,.9))
    box(0,0,.09,3.5,1.5,.18,M('#1a1b1f',.3,.6),.03);[box(0,y,.185,3.3,.03,.02,GO(),.004) for y in(-.62,.62)]
    chapters=[]
    for k in range(5):
        x=-1.32+k*.66
        def f():
            box(0,0,0,1.5,.035,1.75,M('#eaf4ff',.03,0,1),.012)
            for z,s in((.86,1),(-.86,1)):box(0,0,z,1.5,.05,.03,GO(),.006)
            for u in(-.745,.745):box(u,0,0,.03,.05,1.75,GO(),.006)
            m=M('#ffd9b0',.5,0,0,1.1) if k==0 else M('#e9dcc6',.6)
            box(-.28,-.024,.60,.66,.006,.075,m,0)
            q=random.Random(k*3)
            if k in(1,3):
                for i in range(3):box(-.42+i*.42,-.024,.22,.34,.006,.34,M('#e07a4e',.5) if i==k//2 else m,0)
                r0=-.10
            else:r0=.36
            for r in range(int((r0+.66)/.13)):L=1.18*(q.uniform(.45,.8) if r%4==3 else 1);box(-.6+L/2,-.024,r0-r*.13,L,.006,.028,m,0)
        chapters.append(mv(new(f),(x,.0,1.08),(0,0,62)))
    def unfold(u):
        for i,page in enumerate(chapters):
            # Turn all leaves together to maintain separation as the focus travels.
            focus=(.5+.5*math.cos(TAU*(u-i/5)))**5
            page.location.z=1.08+.42*focus
            page.rotation_euler.z=R(55+18*math.sin(TAU*u))
        return 7*math.sin(TAU*u)
    ANI['f']=unfold
    return 1.2,8.5,15,-16
def search():
    setup((1,.94,.86),CO,BL,(0,0,1))
    for x in(-1.25,1.25):
        tube(.38,.56,.16,GO(),0,.03,(x,0));cyl(x,0,.30,.44,.5,M('#1c1e23',.3,.7),.03);[tor(x,0,.16+i*.1,.447,.012,M('#ff9a5c',.4,0,0,3) if i==2 else ST()) for i in range(5)];cyl(x,0,.62,.30,.10,GO(),.02);sph(x,0,.74,.13,M('#ffb070',.5,0,0,5))
    q=random.Random(12);P=[Vector((0,0,1.62))]
    while len(P)<24:
        a=q.uniform(0,TAU);r=q.uniform(.5,1.75);p=Vector((math.cos(a)*r*1.05,math.sin(a)*r*.6,1.55+q.uniform(-.65,.85)))
        if all((p-o).length>.42 for o in P):P.append(p)
    done=set()
    for i,p in enumerate(P):
        for j in sorted((j for j in range(len(P)) if j!=i),key=lambda j:(P[j]-p).length)[:2 if i else 7]:
            k=(min(i,j),max(i,j))
            if k not in done:done.add(k);rod(P[k[0]],P[k[1]],.010,GO())
    for x in(-1.25,1.25):
        for j in sorted(range(len(P)),key=lambda j:(P[j]-Vector((x,0,.8))).length)[:2]:rod((x,0,.74),P[j],.012,GO())
    for i,p in enumerate(P):sph(*p,.23 if i==0 else q.choice((.07,.09,.12)),M('#ffa968',.4,0,0,4) if i==0 else (GL() if i%5==0 else (M('#e07a4e',.25,.6) if i%4==0 else ST())))
    # Follow successive links out from the central reference.
    routes=[]
    for a,b in sorted(done):
        if (P[a]-P[0]).length_squared > (P[b]-P[0]).length_squared:
            a,b=b,a
        routes.append((sph(*P[a],.044,M('#ffc978',.25,0,0,5)),P[a],P[b]))
    def trace(u):
        for dot,start,end in routes:
            t=(2*u-(start-P[0]).length*.48)%1
            dot.location=start.lerp(end,t)
            dot.scale=(max(0,math.sin(math.pi*t)),)*3
        return 29*math.sin(TAU*u)
    ANI['f']=trace
    return 1.2,8.55,14,6
def kuorong():
    setup((.95,.98,1),TE,AM,(0,0,.8));C=rrect(1.12,1.62,.10)
    cs=['#123f38','#17544a','#1d6a5c','#d9cdb4','#b9562f','#24463f']
    def card(col,mark):
        poly(C,.022,M(col,.42),(0,0,0),(0,0,0),.006)
        g=GO();
        for w,h,t in((.98,1.48,.010),):
            for x,y,sx,sy in((0,h/2,w,t),(0,-h/2,w,t),(w/2,0,t,h),(-w/2,0,t,h)):box(x,y,.0125,sx,sy,.004,g,0)
        if mark:tor(0,.12,.014,.24,.012,g);[box(math.cos(R(a))*.33,.12+math.sin(R(a))*.33,.013,.08,.012,.004,g,0,(0,0,a)) for a in range(0,360,30)];box(0,-.42,.013,.5,.018,.004,g,0);box(0,-.52,.013,.34,.018,.004,g,0)
    for i in range(26):mv(new(lambda:poly(C,.022,M('#efe7d6' if i<25 else '#123f38',.5),(0,0,0),(0,0,0),.004)),(-1.55+rnd.uniform(-.01,.01),.55,.02+i*.024),(0,0,14+rnd.uniform(-1,1)))
    fan=[]
    for i in range(7):
        fan.append(mv(new(lambda:card(cs[i%6],1))))
    def spread(u):
        f=.5-.5*math.cos(TAU*u)
        for i,o in enumerate(fan):
            t=i-3
            focus=(.5+.5*math.cos(TAU*(u-i/7)))**6
            o.location=(.45+t*(.19+.18*f),.32-i*.1,1.01-.04*abs(t)**1.6+.25*focus)
            o.rotation_euler=(R(78),R(-t*(3+6*f)),0)
        return 9*math.sin(TAU*u)
    ANI['f']=spread
    return 1.02,7.9,13,4
def halfbook():
    setup((.95,.98,1),TE,AM,(0,0,.5))
    import mathutils
    n=110;vs=[];fs=[];path=lambda u:(-2.15+4.3*u,.75*math.sin(u*5.6+.4)-.1)
    def H(x,y):
        d=min(math.hypot(x-path(i/40)[0],y-path(i/40)[1]) for i in range(41));v=mathutils.noise.fractal(Vector((x*.8+3,y*.8,1.3)),1,2,5)
        return .16+max(-.1,v)*.55*min(1,max(0,(d-.16)/.6))+(x+2.4)*.10
    for j in range(n*2//3+1):
        for i in range(n+1):x=-2.6+5.2*i/n;y=-1.6+3.2*j/(n*2//3);vs.append((x,y,H(x,y)))
    w=n+1
    for j in range(n*2//3):
        for i in range(n):a=j*w+i;fs.append((a,a+1,a+w+1,a+w))
    me=bpy.data.meshes.new('t');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('t',me);sc.collection.objects.link(o)
    m=bpy.data.materials.new('topo');m.use_nodes=True;t=m.node_tree;p=t.nodes['Principled BSDF'];p.inputs['Roughness'].default_value=.55
    g=t.nodes.new('ShaderNodeNewGeometry');s=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(g.outputs['Position'],s.inputs[0]);mu=t.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=16;t.links.new(s.outputs['Z'],mu.inputs[0]);fr=t.nodes.new('ShaderNodeMath');fr.operation='FRACT';t.links.new(mu.outputs[0],fr.inputs[0]);cr=t.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(*lin('#d2a24a'),1);cr.color_ramp.elements[0].position=.08;cr.color_ramp.elements[1].color=(*lin('#15433b'),1);cr.color_ramp.elements[1].position=.14;t.links.new(fr.outputs[0],cr.inputs[0]);t.links.new(cr.outputs[0],p.inputs['Base Color'])
    fin(o,m);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.12;q.offset=-1
    pr=None
    for i in range(121):
        x,y=path(i/120);c=Vector((x,y,H(x,y)+.035))
        if pr is not None:rod(pr,c,.022,GO())
        pr=c
    for k in range(6):
        x,y=path(.03+.94*k/5);z=H(x,y);h=.55+.09*k;l=k==5;cyl(x,y,z+h/2,.022,h,ST(),0);cyl(x,y,z+.03,.10,.05,GO(),.012);sph(x,y,z+h+.09,.12 if not l else .17,M('#ffcf8a' if not l else '#ff8a4a',.4,0,0,3 if not l else 9))
    marker=sph(0,0,0,.11,M('#ffad43',.25,.1,0,5))
    def visit(u):
        x,y=path(.03+.94*u)
        marker.location=(x,y,H(x,y)+.16)
        marker.scale=(min(1,u*18,(1-u)*18),)*3
        return 11*math.sin(TAU*u)
    ANI['f']=visit
    return .71,9.5,30,-8
def regression():
    setup((.95,.98,1),TE,AM,(0,0,1))
    box(0,0,.06,3.4,2.0,.12,M('#17191d',.3,.6),.03)
    for i in range(9):box(-1.6+i*.4,0,.125,.006,1.9,.006,M('#4fd0bb',.4,0,0,.8),0)
    for i in range(6):box(0,-.95+i*.38,.125,3.2,.006,.006,M('#4fd0bb',.4,0,0,.8),0)
    q=random.Random(3);f=lambda x:1.05+x*.42
    for i in range(46):
        x=q.uniform(-1.5,1.5);y=q.uniform(-.8,.8);z=f(x)+q.gauss(0,.17);sph(x,y,z,.062,ST() if i%3 else M('#3fc4ac',.2,.6));rod((x,y,.13),(x,y,z-.05),.0035,M('#5a6068',.4,.8))
    for x,y,dz in((-.75,-.35,.95),(.35,-.6,.80),(.95,-.3,-.72)):sph(x,y,f(x)+dz,.10,M('#ff5a36',.3,0,0,3.5));rod((x,y,f(x)),(x,y,f(x)+dz),.008,M('#ff5a36',.3,0,0,2))
    L=1.72;box(0,0,f(0),2*L/math.cos(math.atan(.42)),1.7,.014,M('#8fe6d8',.04,0,1),.003,(0,-math.degrees(math.atan(.42)),0))
    for y in(-.85,.85):rod((-L,y,f(-L)),(L,y,f(L)),.022,GO())
    scan=rod((0,-.85,0),(0,.85,0),.022,M('#9cffe8',.3,.25,0,2))
    def fit(u):
        x=-L*math.cos(TAU*u)
        scan.location=(x,0,f(x)+.03)
        return 18*math.sin(TAU*u)
    ANI['f']=fit
    return 1.02,8.0,16,-14
def tsmc():
    setup((.95,.98,1),TE,AM,(0,0,1))
    def wf():
        cyl(0,0,0,1.42,.035,M('#7f8fa8',.12,1),.008,(90,0,0),v=160)
        cols=['#4a6fa5','#5c86b8','#7a64a8','#3f8f98']
        for i in range(-6,7):
            for j in range(-6,7):
                x,z=i*.205,j*.205
                if math.hypot(abs(x)+.1,abs(z)+.1)<1.36:box(x,-.02,z,.187,.006,.187,M(cols[(i*3+j*5)%4],.16,1),0);box(x,-.0245,z,.08,.003,.12,M('#c9b27a',.2,1),0)
    wafer=mv(new(wf),(.55,.75,1.52),(-8,0,-10));box(.55,.75,.07,1.3,.4,.14,M('#17191d',.3,.6),.03)
    hs=[1.55,1.02,.78,.60];cs=['#d9a441']*4
    for k,h in enumerate(hs):
        x=-1.75+k*.80;n=round(h/.075)
        for i in range(n):cyl(x+rnd.uniform(-.008,.008),-.65+rnd.uniform(-.008,.008),.04+i*.075,.32,.066,M('#d9a441',.24,1) if k<3 else M('#3fc4ac',.2,.9),.014,v=72)
        if k:
            for i in range(9):u=i/8;px=x-.8+.8*u;pz=(hs[k-1]+.1)*(1-u)+(h+.1)*u+.28*math.sin(u*math.pi);sph(px,-.65,pz,.026,M('#7ff0da',.4,0,0,4))
    def turn(u):
        wafer.rotation_euler.y=TAU*u
        return 10*math.sin(TAU*u)
    ANI['f']=turn
    return 1.34,9.4,12,-6
def duet():
    setup((.95,.98,1),TE,AM,(0,0,.9))
    cyl(0,0,.06,1.72,.12,M('#17191d',.3,.6),.03,v=160);tor(0,0,.125,1.62,.016,GO())
    for k in range(12):
        a=R(k*30+15);h=.26+.07*(k%3);mv(new(lambda:box(1.28,0,.12+h/2,.36,.34,h,M('#3fc4ac',.25,.3) if k in(3,8,10) else M('#d8d3c6',.4),.035)),rot=(0,0,k*30+15))
    rings=[]
    for x,m,rot in((-.36,GO(),(90,0,24)),(.36,ST(),(90,0,-58))):
        rings.append(tor(x,0,1.22,.66,.085,m,rot))
    cyl(0,0,.35,.10,.5,GO(),.02);sph(0,0,1.22,.10,M('#8ff5e2',.4,0,0,7))
    def sync(u):
        rings[0].rotation_euler.z=R(24+18*math.sin(TAU*u))
        rings[1].rotation_euler.z=R(-58+18*math.sin(TAU*u))
        return -10*math.sin(TAU*u)
    ANI['f']=sync
    return .95,7.8,20,0
def airadar():
    setup((.95,.98,1),TE,AM,(0,0,.6));e0=[]
    def f():
        tube(1.55,1.82,.34,M('#22252a',.3,.8),0,.05);tube(1.50,1.57,.36,GO(),.0,.01);cyl(0,0,.10,1.52,.06,M('#04211f',.25,.1),.0,v=128)
        for r in(.38,.76,1.14,1.48):tor(0,0,.135,r,.006,M('#4fe0c8',.4,0,0,2.2))
        for a in range(0,180,30):box(0,0,.135,2.96,.005,.004,M('#4fe0c8',.4,0,0,1),0,(0,0,a))
        before=set(bpy.data.objects)
        for i in range(40):
            a0=62-i*1.6;poly([(0,0),(1.48*math.cos(R(a0)),1.48*math.sin(R(a0))),(1.48*math.cos(R(a0-1.62)),1.48*math.sin(R(a0-1.62)))][::-1],.003,M('#2ce0bf',.6,0,0,round(2.6*(1-i/40)**2,3)+.02),(0,0,.139),(0,0,0),0)
        e0.append(mv([o for o in bpy.data.objects if o not in before]))
        for a,r,s in((40,.95,.07),(18,.62,.05),(120,1.1,.045),(200,.8,.06),(255,1.25,.045),(300,.5,.05),(330,1.05,.06),(160,.45,.04)):sph(r*math.cos(R(a)),r*math.sin(R(a)),.16,s,M('#ffd08a' if s>.055 else '#b8fff0',.4,0,0,7))
        for k in range(36):box(1.69*math.cos(R(k*10)),1.69*math.sin(R(k*10)),.345,.10 if k%3 else .17,.014,.01,M('#e8ecef',.4,0,0,.7),0,(0,0,k*10))
    mv(new(f),(0,.1,.72),(34,0,0));box(0,.45,.28,1.5,1.0,.5,M('#17191d',.3,.6),.06)
    def sweep(u):
        e0[0].rotation_euler.z=TAU*u
        return 11*math.sin(TAU*u)
    ANI['f']=sweep
    return .86,8.0,20,0
# ── 動畫 ──
ANI={}
def bust(suit,shirt,tie,skin='#cdbfae'):
    S=M(skin,.42);J=M(suit,.72)
    H=sph(0,0,1.98,.40,S,(.80,.92,1.10));lat([(0,-.0),(.20,0),(.175,.18),(.19,.42),(0,.42)],S,1.32)
    prof=[(0,0),(.98,0),(1.02,.28),(.97,.62),(.80,.86),(.52,1.0),(.27,1.07),(0,1.08)];o=lat(prof,J,.28);o.scale=(1,.56,1)
    q=o.modifiers.new('s','SUBSURF');q.levels=1;q.render_levels=2
    F=lambda pts,m,y,th=.03:poly(pts,th,m,(0,y,0),(90,0,0),.008)
    F([(-.20,1.33),(.20,1.33),(.0,.62)],M(shirt,.7),-.50,.10)
    F([(-.055,1.24),(.055,1.24),(.085,.80),(0,.66),(-.085,.80)],M(tie,.5),-.565,.03)
    for s in(-1,1):
        P=[(s*.17,1.36),(s*.38,1.20),(s*.40,1.02),(s*.30,.99),(s*.02,.56)];F(P if s<0 else P[::-1],M(suit,.55),-.56,.035)
        P=[(s*.03,1.30),(s*.20,1.38),(s*.17,1.18)];F(P if s<0 else P[::-1],M('#ffffff',.6),-.545,.03)
def portrait():
    setup((1,.96,.92),VI,(1,.6,.45),(0,0,1.5))
    for o in [o for o in bpy.data.objects if o.type=='LIGHT']:o.data.energy*=.42
    bust('#1b2333','#eceff4','#5b3fa8');cyl(0,0,.16,.5,.32,M('#17181c',.3,.7),.03)
    def soft():
        box(0,0,0,.95,.10,1.35,M('#141518',.5),.03);box(0,-.06,0,.86,.01,1.26,M('#fff3e2',.5,0,0,5),0)
    def arm(x,y,z,rz):
        e=mv(new(soft),(x,y,z),(0,0,rz));cyl(x+.05,y+.05,z/2-.3,.022,z-.4,ST(),0)
    arm(-1.85,.75,1.75,-62);arm(1.95,1.2,1.65,58)
    # 前景取景框
    for sx in(-1,1):
        for sz in(-1,1):
            x,z=sx*.78,1.72+sz*.78;box(x-sx*.09,-.95,z,.18,.012,.012,M('#ffffff',.4,0,0,2.4),0);box(x,-.95,z-sz*.09,.012,.012,.18,M('#ffffff',.4,0,0,2.4),0)
    d=bpy.data.lights.new('k','AREA');d.energy=230;d.size=.8;d.color=(1,.9,.8);k=bpy.data.objects.new('k',d);sc.collection.objects.link(k)
    def an(u):
        a=R(-90+62*math.sin(u*TAU));k.location=(2.7*math.cos(a),2.7*math.sin(a),2.9+.3*math.cos(u*TAU));k.rotation_euler=(Vector((0,0,1.75))-k.location).to_track_quat('-Z','Y').to_euler();return 5*math.sin(u*TAU)
    ANI['f']=an;return 1.46,8.4,5,0
def figurine():
    setup((1,.96,.92),VI,(1,.6,.45),(0,.4,1.2))
    J=M('#2f5d50',.62);S=M('#f0c9a8',.45);Hr=M('#1c1512',.35);P=M('#2a2f3c',.6);W=M('#f4f4f2',.5)
    def fig():
        for s in(-1,1):
            sph(s*.17,-.05,.09,.16,W,(1,1.35,.6));cyl(s*.17,0,.33,.135,.42,P,.05);o=cyl(s*.43,0,.80,.10,.50,J,.09,(0,s*-24,0));sph(s*.54,-.02,.56,.10,S)
        o=lat([(0,0),(.34,0),(.37,.10),(.33,.40),(.22,.56),(0,.60)],J,.50);tube(.14,.23,.10,M('#e8e2d4',.6),1.02,.04);box(0,-.355,.78,.012,.02,.44,GO(),.003)
        for s in(-1,1):box(s*.18,-.335,.70,.15,.03,.12,M('#264b41',.6),.012,(8,0,0))
        sph(0,0,1.55,.56,S,(1,.95,.94));sph(0,.05,1.64,.585,Hr,(1.0,.96,.92)).location=(0,.10,1.68)
        for i in range(7):t=-1+i/3;sph(t*.36,-.42+abs(t)*.13,1.90-abs(t)*.05,.15,Hr,(1,.62,.85))
        for s in(-1,1):
            sph(s*.20,-.500,1.50,.062,M('#17110f',.08),(1,.5,1.25));sph(s*.20-.018,-.532,1.535,.018,M('#ffffff',.2,0,0,1.5));tor(s*.20,-.535,1.50,.135,.013,GO(),(90,0,0));sph(s*.34,-.44,1.37,.055,M('#eaa488',.6),(1,.35,.6));sph(s*.555,-.0,1.50,.085,S)
        box(0,-.55,1.51,.14,.012,.014,GO(),.003);o=tor(0,-.505,1.345,.055,.011,M('#8c4a3a',.5),(90,0,0));o.scale=(1.1,.55,1)
    e=mv(new(fig),(-.55,-.15,.42));cyl(-.55,-.15,.33,.78,.14,M('#1b1c21',.25,.7),.03,v=128);tor(-.55,-.15,.40,.74,.014,M('#b79cff',.4,0,0,5));cyl(-.55,-.15,.14,.9,.28,M('#121317',.35,.6),.03,v=128)
    # 玻璃櫥窗
    g=M('#eef4ff',.0,0,1);box(-.55,-.15,1.52,2.05,1.9,.02,M('#101114',.4,.5),.004).location=(-.55,-.15,2.92)
    for x in(-1.56,.46):
        for y in(-1.08,.78):box(x,y,1.46,.03,.03,2.9,GO(),.004)
    for z in(.02,2.9):
        for y in(-1.08,.78):box(-.55,y,z,2.05,.03,.03,GO(),.004)
        for x in(-1.56,.46):box(x,-.15,z,.03,1.86,.03,GO(),.004)
    # 櫥窗外穿同款外套的人形
    def hum():
        prof=[(0,0),(.52,0),(.56,.08),(.55,.40),(.60,.80),(.66,1.06),(.56,1.24),(.36,1.36),(.17,1.42),(0,1.43)];o=lat(prof,J,.72);o.scale=(1,.58,1);q=o.modifiers.new('s','SUBSURF');q.levels=2;q.render_levels=2
        cyl(0,0,.38,.03,.75,GO(),0);cyl(0,0,.03,.42,.06,M('#17181c',.3,.7),.02);lat([(0,0),(.155,0),(.14,.2),(.15,.36),(0,.36)],S,2.02);sph(0,0,2.60,.33,S,(.82,.92,1.1));sph(0,.06,2.69,.36,Hr,(.84,.92,1.02))
        o=tube(.16,.25,.12,M('#e8e2d4',.6),2.06,.04);box(0,-.375,1.42,.012,.02,1.0,GO(),.003,(-3,0,0));tor(0,0,2.60,.001,.0005,GO())
        for s in(-1,1):tor(s*.115,-.325,2.60,.085,.010,GO(),(90,0,0))
        box(0,-.335,2.61,.07,.01,.012,GO(),.002)
        for s in(-1,1):
            o=cyl(s*.62,0,1.45,.13,1.0,J,.11,(0,s*-7,0));q=o.modifiers.new('s','SUBSURF');q.levels=1;q.render_levels=1;sph(s*.69,0,.92,.10,S)
    mv(new(hum),(1.55,.35,0),(0,0,-26))
    d=bpy.data.lights.new('k','AREA');d.energy=95;d.size=1.2;d.color=(1,.93,.85);k=bpy.data.objects.new('k',d);sc.collection.objects.link(k);k.location=(-.55,-.9,2.85);k.rotation_euler=(Vector((-.55,-.1,1.2))-k.location).to_track_quat('-Z','Y').to_euler()
    def an(u):e.rotation_euler=(0,0,u*TAU);return 3*math.sin(u*TAU)
    ANI['f']=an;return 1.42,9.0,8,4
ALL=['read','synth','steps','tmpl','search','kuorong','halfbook','regression','tsmc','duet','airadar','portrait','figurine']
os.makedirs(OUT,exist_ok=True)
for nm in ALL if names=='all' else names.split(','):
    T=time.time();ANI.clear();rnd.seed(4);tz,d,el,az=globals()[nm]();cam=co.data;cam.shift_x=0;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.004,.005,.007,1);cam.lens=58;cam.dof.aperture_fstop=4;f=ANI.get('f')
    if f and nm not in ('portrait','figurine'):
        sc.render.threads=min(4,os.cpu_count() or 1)
        sc.cycles.denoising_prefilter='FAST'
    for k in range(NF if f else 1):
        da=f(k/NF+(.08 if NF==1 else 0)) if f else 0;a=R(-90+az+da);e=R(el);t=Vector((0,0,tz));co.location=t+d*Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)));co.rotation_euler=(t-co.location).to_track_quat('-Z','Y').to_euler();cam.dof.focus_distance=d-.6
        p=f'{OUT}/{nm}_{k:03d}.png'
        if os.path.exists(p) and NF>1:continue
        sc.render.filepath=p;bpy.ops.render.render(write_still=True)
    print('F',nm,round(time.time()-T,1),flush=True)
