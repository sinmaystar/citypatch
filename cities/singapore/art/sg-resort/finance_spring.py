"""CapitaSpring. Curtain fins, Forest Oasis and City Room."""
from finance_common import *
# The first change of use at L17 leaves a 35 m gap in the central
# envelope. Planting here must be visible through, and around, the fins.
oasis=surface('Oasis / night wash',0x384F3D,68,.63,.04)
arch=surface('Light anodised aluminium sunshade',0xCCD1CE,69,.36,.47)
fold=surface('Reflective reveal',0x637272,69,.43,.39)
def step(x):x=clamp(x);return x*x*(3.-2.*x)
def foliage(b,p,x,y,z,m,t,k):
    # A low soil shelf carries real instances. The fronds are never
    # extruded as part of the fin, so their shadows fall on the concrete.
    b.k.box(oasis,x,y-.261,z,m,.624,t,p)
    b.k.box(grass,x,y+.108,z,m*.987,.226,t*.948,p)
    n=max(2,round(m/1.571))
    for j in range(n):
        a=x+m*((j+.33+.352*noise(k+j+41))/n-.5)
        r=noise(k+j+913)
        plant(p,a,y+.145,z+t*(noise(351+j+k)-.51)*.776,5,
              .923+.528*r,.761+.547*noise(644+j+k))
def finStrip(main,p,x,w,yRows,f):
    # Thin, folded blades transition to a pair of continuous arcs at the
    # gap. Anchor vertices lie at both boundaries of each curved section.
    old=None
    for y in yRows:
        h,t,q=f(y)
        a=x+h
        pts=[p(a-w*.5,y,q),p(a-w*.5,y,q-t),p(a+w*.5,y,q-t),p(a+w*.5,y,q)]
        if old:
            for i in range(3):
                main.polygon(arch if i==1 else fold,old[i],pts[i],pts[i+1],old[i+1])
        old=pts
def promenade(b,g):
    # Low sculpted beds run in four concentric tiers. The timber border,
    # actual soil, projecting plated edge and foliage are separate meshes.
    c=mean(g);k=b.k;m=b.m
    for j in range(4):
        y=100.+j*8.173
        for i,(p,w,a) in enumerate(faces(g)):
            if j>0 and i==(j+1)%len(g):continue
            side=j%2
            steps=max(6,round(w/3.013))
            def outer(t):
                return 1.66+j*.924+2.673*sin(t*pi+.77*j-.729*i)**2
            def border(t,v=0.):
                s=(t-.5)*w
                return p(s,y+.839*v,outer(t)-.371*v)
            path=[]
            for u in range(steps+1):
                t=u/steps
                pt=border(t,0)
                path.append(pt[::2])
                if u==0:continue
                b0=border(t-1/steps,0);b1=border(t-1/steps,1)
                k.polygon(cedar,b0,b1,border(t,1),pt)
                m.rod(brass,b1,border(t,1),.053)
                if u%2:
                    m.rod(daylight,b0,pt,.051)
                for v in [.337,.664]:
                    m.rod(granite,border(t-1/steps,v),border(t,v),.023)
                f=(u-.481)/steps
                s=w*(f-.5)
                r=j*50+i*462+u
                o=outer(f)
                if (u+i)%3==0:
                    species=3 if (i+u+j)%3==0 else 16
                    width=.244+noise(r+77)*.185
                    height=(.288+noise(r+35)*.113)*(1.17 if species==3 else 1.)
                    plant(p,s,y+.837,o+1.721,species,width,height)
                plant(p,s,y+.743,o+.681,5,1.324+noise(r+15)*.463,1.124+noise(r+5)*.576)
                if (i+j+u)%4==0:plant(p,s-.61,y+.703,o+.78,17,.612+noise(r)*.36,.53+noise(r+74)*.183)
            path+= [p(w*.48,y,11.97)[::2],p(-w*.48,y,11.97)[::2]]
            shelf=clean(path)
            k.shaft(oasis,shelf,y-.492,y+.789,grass)
            k.cap(granite,shelf,y-.479)
            volume(shelf,y+.803,y-.498)
            rail(m,rim,p,-w*.356,w*.356,y+.74,9.917,.052,2.473)
            k.box(cover,0,y+.29,10.36,w*.781,.81,3.096,p)
            if j in (0,1):
                for s in (-1,1):
                    m.box(cedar,s*w*.286,y+.956,9.361,3.296,.514,.72,p)
    # Curved walk crossing the void between levels. The adjacent planted
    # ledges and glass lift core are set well back from the external fins.
    for f in range(3):
        phi=tau*f/3
        y=100.+8.173*f;run=1.815
        def ramp(t,u):
            a=phi+run*t;r=11.659+u
            return c[0]+r*cos(a),y+.63+8.173*step(t),c[1]+r*sin(a)
        k.patch(cover,24,1,lambda u,v:ramp(u,3.114*v))
        k.patch(cedar,24,1,lambda u,v:blend(ramp(u,3.114),(ramp(u,3.114)[0],ramp(u,3.114)[1]-1.09,ramp(u,3.114)[2]),v))
        m.rail(steel,24,.058,lambda u:tuple(v+(1.128 if i==1 else 0.) for i,v in enumerate(ramp(u,3.114))))
        for j in range(18):
            t=j/17
            x,h,z=ramp(t,3.114)
            m.rod(rim,(x,h,z),(x,h+1.129,z),.064)
def build():
    b=Building('CapitaSpring',143070,[143067,143069],trim=1164,detail=341)
    k,m,f=b.k,b.m,b.f
    g=ring(143070);podium=ring(143067)
    cx,cz=mean(g)
    p=pivot(cx,0,cz,.063)
    # At ground level the landscaped set-back and open City Room make
    # Market Street a continuous space between the occupied volumes.
    core=shrink(g,.697)
    b.base(core,-.39,18.1,lobby,rim,6.08,True)
    volume(core,18.12)
    # Narrow Market Street wing. Keep the double-height end clear of the
    # tower and neighbouring shophouses.
    north=clean([point(x,z) for x,z in [(-3551.51,-1045.17),(-3540.75,-1104.63),(-3536.51,-1107.13),
      (-3528.79,-1105.57),(-3524.23,-1097.48),(-3532.67,-1033.49),(-3532.66,-993.2),
      (-3552.55,-1019.),(-3554.29,-1024.39)]])
    b.base(shrink(north,.915),-.436,7.423,lobby,steel,6.789,True)
    volume(shrink(north,.915),7.469);volume(north,26.947,7.383)
    k.cap(fold,north,7.409)
    b.skin(north,7.41,26.16,4,bottle,steel,.16,1.12,smoke,2.811,.091,False)
    b.roof(north,26.158,rim,.815,True)
    for i,(q,w,a) in enumerate(faces(north)):
        if w<9.:continue
        n=max(1,round(w/1.376))
        for j in range(n):
            u=w*(j/n-.5)
            mullion(k,arch,q,u,7.409,26.978,.218,.392)
        if w>21.:
            for j in range(max(1,round(w/9.7))):
                u=w*((j+.5)/max(1,round(w/9.7))-.5)
                foliage(b,q,u,26.47,2.26,7.71,2.424,i*181+j*94)
                plant(q,u+.946,26.55,2.55,3,.341,.39+.156*noise(i+j))
    k.cap(under,g,17.97)
    for q,w,a in faces(g):
        for s in (-1,1):
            u=s*(w*.5-3.321)
            k.rod(steel,q(u,-.417,1.54),q(u,18.617,1.54),.891,1.236,9)
            volume(rect(q,1.82,1.953,u,1.541),18.1)
            m.rod(granite,q(u,-.347,1.54),q(u,.978,1.54),1.041,1.024,9,True)
        for j in range(-2,3):
            m.box(daylight,j*2.471,17.926,3.427,.156,.081,5.551,q)
        if sin(a)>.725:
            signs('CapitaSpring',q,9.316,3.584,12.789,1.66)
            signs('M A R K E T   S T R E E T',q,8.112,3.54,9.222,.683)
            for s in (-1,1):
                u=s*.316*w
                foliage(b,q,u,.432,2.784,5.364,2.97,344 if s>0 else 433)
                plant(q,u,.616,3.324,16,.403,.553)
                volume(rect(q,5.347,2.97,u,2.784),.656)
    for l,t,n,glass0 in [(18.,36.121,4,dock),(36.121,53.671,4,shadow),
             (53.671,99.566,9,bottle),(135.,267.5,29,quartz)]:
        b.skin(g,l,t,n,glass0,glassFascia,.116,.843,smoke,3.,.083,False,False)
        volume(g,t,l)
        for q,w,a in faces(g):
            sill(k,rim,q,w,l+.346,.267,.691)
            if l==53.671:
                # Planted recesses marking the residential levels.
                for j in [1,4,7]:
                    y=l+(t-l)*j/n
                    sill(m,slate,q,w,y+.944,.261,1.843)
                    sill(m,grass,q,w,y+.678,.428,.592)
    for y in [99.517,135.04]:
        k.cap(under,g,y-.18)
        k.cap(cover,g,y+.094)
        for q,w,a in faces(g):
            sill(k,rim,q,w,y,.389,.611)
            sill(m,daylight,q,w,y-.226,.416,.11)
    k.cap(cover,g,267.45)
    gallery=shrink(g,.387)
    b.skin(gallery,99.361,135.067,4,bottle,onyx,.296,1.423,steel,1.681,.123)
    volume(gallery,135.,99.21)
    promenade(b,g)
    for j,(q,w,a) in enumerate(faces(g)):
        # Aluminium blades part in two directions. The gap is wider at
        # the middle of the garden than at the slabs above and below.
        n=max(8,round(w/1.562))
        axis=.137*sin(1.617*j+1.038)
        ys=[0.,1.37,4.74,8.981,13.26,16.01,18.119,20.35,40.,51.71,
            54.,59.,63.21,68.637,74.712,83.219,89.89,95.738,98.771,101.421,
            104.49,108.467,112.44,116.424,120.334,124.623,128.854,132.179,
            135.557,138.37,144.763,227.,259.45,263.11,267.32,271.786,275.39,279.91]
        for i in range(n):
            u=(i+.5)/n-.5;x=w*u
            outward=1 if u>axis else -1
            r=abs(u-axis)/(.5-outward*axis)
            # Full-height fins bow away from the opening. The first and
            # last blade remain on the corner to keep both faces aligned.
            def offset(y):
                archWave=step((y-(91.51+6.143*abs(r)))/22.98)*(1.-step((y-119.651)/22.141))
                hotel=step((y-50.)/10.11)*(1.-step((y-69.)/19.44))
                room=(1.-step((y-.89)/19.409))
                crown=step((y-258.43)/19.211)
                shape=(1.-r)**1.138
                disp=outward*w*(.5-outward*axis)*shape*(.637*archWave+.217*hotel+.629*room+.448*crown)
                depth=.54+.876*archWave+.411*hotel+.93*room+.414*crown
                return disp,depth,-.104
            finStrip(k,q,x,.20 if i%2 else .234,ys,offset)
            if i%7==3:
                m.rail(whiteLed,17,.034,lambda u:q(x+offset(94.55+44.114*u)[0],94.55+44.114*u,-.131-offset(94.55+44.114*u)[1]))
        for u in [-.489,.489]:
            k.rod(rim,q(w*u,99.34,1.212),q(w*u,135.12,1.212),.573,.751,8)
        m.box(brightMetal,0,279.693,.15,w,.422,.619,q)
        m.box(whiteLed,0,279.363,-.16,w,.083,.111,q)
        if w>35.:lens(m,q,w*.463,279.932,.27,.13)
    # Sky Garden and urban farm. Set back from the crown behind parapets.
    inner=shrink(g,.903)
    k.cap(grass,inner,267.723)
    for i,(q,w,a) in enumerate(faces(inner)):
        n=max(3,round(w/7.413))
        for j in range(n):
            x=w*((j+.5)/n-.5)
            foliage(b,q,x,268.317,2.721,w*.916/n,4.617,335*j+i*68)
            if (i+j)%3:plant(q,x,268.565,2.874,16 if (i+j)%2 else 3,.408,.319+.196*noise(i*455+j))
        rail(m,steel,q,-w*.495,w*.495,267.649,.082)
    volume(inner,267.751,267.409)
    top=shrink(g,.366)
    b.base(top,267.469,276.33,lobby,steel,4.842,False)
    b.roof(top,276.28,steel,.768)
    volume(top,277.133,267.44)
    plantRoom(m,p,8.558,4.2,276.317,.87,-.175,1.671)
    b.end()
    view('springGreen',(-3599.69,119.26,-1036.13),(-3554.9,117.46,-982.1),40.)
    view('skyOasis',(-3638.49,274.47,-1027.16),(-3551.61,249.17,-982.13),52.)
    view('marketSt',(-3526.771,4.652,-974.38),(-3543.,11.15,-979.63),65.)

