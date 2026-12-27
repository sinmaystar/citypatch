"""Two downtown office gardens, with different roof and shading systems."""
from finance_harbour import *
from finance_spring import arch
pixel=surface('Ocean / integrated light sill',0x486676,49,.354,.36)
petal=surface('CapitaGreen / vermilion shingle',0xC63739,50,.405,.31)
def ocean():
    b=Building('Ocean Financial Centre',143034,[143015,143072,143073,143074,143075],trim=978)
    k,m,f=b.k,b.m,b.f
    g=ring(143015)
    base=shrink(g,.878)
    b.base(base,-.347,13.977,lobby,brightMetal,6.312,False)
    volume(base,13.994)
    k.cap(under,g,13.952)
    P=orient(143015,-.489)
    for i,(q,w,a) in enumerate(faces(g)):
        if w<7.:continue
        k.rod(pewter,q(0,-.243,1.755),q(0,14.08,1.755),.517,.692,8)
        volume(rect(q,1.167,1.167,0,1.755),14.)
        m.box(daylight,0,13.908,1.465,.125,.097,3.117,q)
    # The rounded face points towards Marina Bay, and the tip of the
    # ship rises from a terrace over the top inhabited levels.
    low=13.935;high=208.96
    volume(g,high,low)
    for i,(q,w,a) in enumerate(faces(g)):
        b.curtain(q,w,low,high,39,quartz,marine,.084,.811,smoke,1.435,.083,False)
        for j in range(39):
            y=mix(low,high,j/39.)
            wall(k,pixel,q,w,y+.276,y+.633,-.179)
        for j in (8,22,33):
            y=mix(low,high,j/39.)
            sill(k,slate,q,w,y-1.106,.212,1.828)
            for u in (-1,0,1):sill(m,steel,q,w,y-1.121+.414*u,.238,.147)
        if w>7.:
            mullion(k,pewter,q,w*.481,low,high,.364,.23)
    k.cap(cover,g,high)
    inner=shrink(g,.808)
    b.skin(inner,208.917,224.286,3,lobby,glassFascia,.194,1.07,rim,1.781,.122)
    volume(inner,224.327,208.912)
    for i,(q,w,a) in enumerate(faces(g)):
        width=w*.923
        if w<6.91:continue
        foliage(b,q,0,209.654,1.53,width,1.851,438+i*75)
        if cos(a+.489)<-.36:plant(q,0,209.918,1.59,3,.333,.51)
    def height(x,z):
        u=(x-location(143015)[0])*cos(-.489)+(z-location(143015)[1])*sin(-.489)
        return 222.511+22.416*clamp((u+37.822)/71.032)
    for i,((x,z),(r,v)) in enumerate(pairs(g)):
        q,w,a=edgePoint((x,z),(r,v))
        y0=height(x,z);y1=height(r,v)
        def profile(t,s=0.):
            return q(w*(t-.5),mix(y0,y1,t)+s,0)
        k.polygon(dock,q(-w/2,209.,0),profile(0.),profile(1.),q(w/2,209.,0))
        k.rod(pewter,profile(0.),profile(1.),.293)
        m.rod(whiteLed,profile(0.,-.527),profile(1.,-.527),.107)
        n=max(1,round(w/1.635))
        for j in range(n):
            u=(j+.48)/n
            m.rod(steel,q(w*(u-.5),209.,.087),profile(u),.102)
            if j%4==0:
                m.rod(pewter,q(w*(u-.5),223.21,2.229),profile(u,-.294),.155)
        for j in range(1,6):
            u=209.+j*3.487
            if u>min(y0,y1)-.76:continue
            sill(k,glassFascia,q,w,u,.112,.511)
            wall(k,pixel,q,w,u-.186,u+.107,-.167)
        if y1>243.:lens(m,q,w*.5-.158,y1,.237)
        volume(rect(q,w,.342,0,.117),.5*(y0+y1),209.)
    for j in range(10):
        x0=-34.+j*6.613
        # Photovoltaic canopy at the recessed penthouse, with individual
        # backing rails and a break in the centre for maintenance.
        width=5.672
        for s in (-1,1):
            d=(6.981 if j<6 else 4.263)*s
            m.box(navy,x0,224.587,d,width,.24,abs(d)*1.693,P)
            for n in range(4):f.box(rim,x0-width*.465+width*n*.287,224.749,d,.057,.092,abs(d)*1.693,P)
    plantRoom(m,P,16.4,5.149,224.412,-11.14,1.387,1.262)
    # Stepped service wing attached to the curved front.
    wing=ring(143075)
    k.shaft(slate,wing,-.391,194.976,cover);volume(wing,194.978)
    for q,w,a in faces(wing):
        if w<9.:continue
        for j in range(38):
            u=8.683+4.879*j
            sill(k,glassFascia,q,w,u,.139,2.833)
            sill(m,pewter,q,w,u-1.463,.192,.167)
        for s in (-1,1):mullion(k,panel,q,w*.48*s,.08,194.934,.717,.351)
    # Three sides of the car park are planted. Short staggered strips
    # and hanging fronds break up the surface at pedestrian height.
    for j in (143072,143074):
        cover0=shrink(ring(j),.967)
        b.base(shrink(cover0,.96),-.371,4.796,lobby,steel,5.839,False)
        volume(shrink(cover0,.96),4.815)
        k.shaft(steel,cover0,4.751,14.633,cover);volume(cover0,14.677,4.688)
        for i,(q,w,a) in enumerate(faces(cover0)):
            if w<15.:continue
            if cos(a-.304)>.713 or sin(a)<-.617:
                wall(k,grass,q,w,4.697,14.341,-.15)
                n=round(w/2.379)
                for j0 in range(n):
                    x=w*((j0+.5)/n-.5)
                    m.box(grass if noise(i*48+j0)>.32 else vines,x,9.514,-.284,w/n+.027,9.72,.611,q)
                    for j1 in range(3):
                        h=5.213+j1*3.099
                        plant(q,x,h,-.566,5,1.19,1.838+noise(j0*71+j1)*1.367)
            else:
                for j0 in range(4):sill(k,slate,q,w,6.205+2.316*j0,.176,1.458)
    g0=ring(143073)
    k.shaft(slate,g0,14.643,19.921,cover);volume(g0,19.93,14.571)
    for q,w,a in faces(g0):louver(b,q,w,15.133,19.387)
    signs('OCEAN FINANCIAL CENTRE',corner(P,-8.696,17.216,pi-.11),7.296,-.172,25.921,1.733)
    b.end()
    view('oceanTop',(-3118.24,257.41,-837.42),(-3331.17,194.18,-898.37),38.)
petalEdge=surface('Intake / folded lip',0x81191E,50,.418,.19)
shingle=surface('Pearly white intake liner',0xE1DEDC,48,.317,.323)
def funnel(b,p):
    k,m,f=b.k,b.m,b.f
    # Photo check against the cladding contractor: two upright, opposed
    # flares, four low scoops. The red throats and white backs are discrete
    # warped sheets separated by daylight; no radially symmetric cone.
    k.box(petalEdge,0,206.51,0,5.858,13.62,5.765,p)
    k.box(petal,0,213.171,0,6.574,.254,6.695,p)
    volume(rect(p,6.08,6.067),213.272,200.)
    for i,(a,dx,dz,lip,reach,width,tilt) in enumerate([
        (.009,0.,-1.641,244.912,5.73,17.942,1.996),
        (pi-.029,0.,1.613,243.187,5.686,18.579,-1.856),
        (-1.213,-1.867,-1.621,228.716,14.527,13.881,1.259),
        (.91,1.944,-1.523,229.213,14.871,14.821,-1.363),
        (pi-1.235,2.157,1.643,224.471,14.435,14.263,1.843),
        (pi+.883,-1.783,1.567,225.195,14.719,14.896,-1.526)]):
        q=corner(p,dx,dz,a)
        low=208.79 if i<2 else 206.538
        def surfacePoint(t,v,outer=0.):
            s=t*2.-1.
            h=lip-low
            rad=reach*(v*.061+.939*v**(2.43 if i<2 else 1.66))
            w=1.912+(width*.5-1.912)*v**1.521
            belly=(1.-s*s)*v**1.318*(2.772 if i<2 else 3.416)
            y=low+h*v+v**1.82*(tilt*s-.806*abs(s))
            if i>1:y+=1.832*v*(1.-v)-2.167*v*s*s
            # A closed return tapers out at the two sharp steel arrises.
            skin=outer*(.124+.925*(1.-s*s)*sin(v*pi*.817))
            return q(s*w+.54*v,-.117*skin+y,-rad-belly-skin)
        k.patch(petal,14,19,lambda u,v:surfacePoint(u,v))
        k.patch(shingle if i<2 else petal,14,19,lambda u,v:surfacePoint(1.-u,v,1.))
        k.patch(shingle if i<2 else petalEdge,14,2,lambda u,v:surfacePoint(u,1.,v))
        for side in (0.,1.):
            k.patch(petalEdge,1,19,lambda u,v:surfacePoint(side,v,u),False)
            m.rail(petalEdge,22,.05,lambda v:surfacePoint(side,v,.433))
        m.rail(shingle if i<2 else petalEdge,19,.059,lambda u:surfacePoint(u,1.,.561))
        for j in range(1,10):
            m.rail(petalEdge,7,.018,lambda u:surfacePoint(u,j/10.))
        for j in range(6):
            a=surfacePoint(.07,j/6.)
            e=surfacePoint(.93,j/6.)
            c=surfacePoint(.943,(j+1)/6.,1.)
            d=surfacePoint(.053,(j+1)/6.,1.)
            volume(clean([q[::2] for q in [a,e,c,d]]),max(c[1],d[1]),min(a[1],e[1]))
        if i<2:
            point=surfacePoint(1. if i==0 else 0.,1.)
            lens(m,identity,point[0],point[1],point[2],.089)
    # Concrete air-handling enclosure alongside, trussed perimeter and
    # garden-maintenance catwalk are visible through gaps between blades.
    k.box(alba,7.11,203.834,2.991,5.449,13.613,5.408,p)
    k.box(granite,7.11,210.747,2.991,5.484,.193,5.43,p)
    volume(rect(p,5.437,5.381,7.11,2.991),210.786,196.937)
    for j in range(3):
        x=5.921+j*1.277
        m.rod(steel,p(x,210.87,2.891),p(x,211.453,2.891),.401,.404,12,True)
def skyFrame(b,g):
    k,m=b.k,b.m
    for i,(p,w,a) in enumerate(faces(g)):
        low=196.756;high=215.671
        n=max(2,round(w/5.859))
        for j in range(n+1):
            u=(j/n-.5)*w
            k.box(arch,u,.5*(high+low),.153,.39,high-low,.492,p)
            m.box(pewter,u+.188,.5*(high+low),.136,.114,high-low,.491,p)
            if j<n:
                for l in range(3):
                    z=low+6.304*l
                    m.rod(steel,p(u,z,.367),p(u+w/n,z+6.311,.367),.067)
                    m.rod(steel,p(u+w/n,z,.367),p(u,z+6.311,.367),.067)
        for j in range(7):
            y=mix(low,high,j/6)
            k.box(arch,0,y,.058,w,.296,.41,p)
            if j%2==0:m.box(whiteLed,0,y-.166,.27,w,.075,.152,p)
            if j>=5:m.box(steel,0,y+.426,.235,w,.113,.591,p)
        if w>22.:
            k.box(pewter,0,high-.273,.763,w,.192,1.218,p)
            rail(m,pewter,p,-w*.5,w*.5,high-.191,1.312,.056,2.686)
        volume(rect(p,w,.378,0,.177),high,low)
def green():
    b=Building('CapitaGreen',144467,[144505],trim=886)
    p=orient(144505,.564)
    g=ring(144505);gf=ring(144467)
    k,m,f=b.k,b.m,b.f
    b.base(shrink(gf,.84),-.347,12.131,lobby,rim,8.935,True,'CapitaGreen')
    volume(shrink(gf,.84),12.15)
    b.skin(gf,12.11,26.926,3,bottle,slate,.215,1.376,pewter,1.714,.103)
    volume(gf,26.972,12.071)
    k.cap(slate,gf,12.109)
    for i,(q,w,a) in enumerate(faces(gf)):
        n=max(2,round(w/9.316))
        for j in range(n):
            x=w*((j+.5)/n-.5)
            if abs(x)<3.24:continue
            k.rod(alba,q(x,0.,1.236),q(x,12.268,1.236),.742,1.192,8)
            volume(rect(q,1.64,1.64,x,1.236),12.06)
    for j,(low,high,n) in enumerate([(26.95,70.31,8),(78.26,129.82,10),(137.55,196.857,12)]):
        volume(g,high,low)
        b.skin(g,low,high,n,bottle,steel,.218,1.033,pewter,1.617,.071)
        for i,(q,w,a) in enumerate(faces(g)):
            plans=max(2,round(w/8.668))
            H=(high-low)/n
            for s in (-1,1):
                mullion(k,alba,q,w*.49*s,low,high,.631,.874)
            for n0 in range(plans):
                x0=w*((n0+.5)/plans-.5)
                side=-1 if n0%2 else 1
                u=x0+w/plans*.326*side
                mullion(k,pewter,q,u,low,high,.461,1.139)
                mullion(m,brightMetal,q,u+.273,low,high,.173,1.232)
                for l in range(n):
                    if (l+n0+i)%3!=1:
                        y=low+H*l
                        x=x0+sin(i+l+n0)*.547
                        span=w/plans*(.677+.244*noise(n0+13*l+i*17))
                        sill(k,slate,q,span,y+.416,1.226,.763,-.079,x)
                        sill(k,grass,q,span*.972,y+1.273,.736,1.174,-.389,x)
                        plant(q,x,y+.774,-.967,5,1.376,1.097+.923*noise(i*37+l*94+n0))
                        if (l+j+n0)%4==1:
                            plant(q,x+1.539,y+.914,-.848,17,.483,.594)
        # Sky gardens at levels 14 and 26 and a planted sky forest at
        # level 40. Cutbacks reveal a shadowed second glazing line.
        gap=7.958 if j==0 else 7.783 if j==1 else 4.921
        core=shrink(g,.711 if j<2 else .513)
        k.shaft(lobby,core,high-.111,high+gap,cover)
        volume(core,high+gap,high-.078)
        if j<2:k.cap(slate,g,high+gap-.09)
        for i,(q,w,a) in enumerate(faces(g)):
            sill(k,steel,q,w,high+.095,.279,.431)
            if j<2:
                for x in (-w*.431,w*.431):
                    k.box(pewter,x,high+.5*gap,.989,.76,gap,.816,q)
                m.box(daylight,0,high+gap-.15,.561,w*.919,.149,.11,q)
            count=max(1,round(w/6.627))
            for s in range(count):
                x=w*((s+.5)/count-.5)
                foliage(b,q,x,high+.519,2.051,w/count,3.215,i*43+j*351+s)
                if j==2 or (s+i)%2:
                    z=.264 if j<2 else .52
                    plant(q,x,high+.753,2.314,16 if (i+s)%2 else 3,z+.11,z+.082*noise(i+j+s))
    plantRoom(m,p,9.627,5.116,201.821,-6.581,1.583,1.944)
    funnel(b,corner(p,2.82,-3.44,1.811))
    skyFrame(b,g)
    view("funnelClose",(-3616.151,264.77,-742.212),(-3552.122,224.57,-758.4),45.)
    b.end()
    view('greenFunnel',(-3711.67,238.731,-686.418),(-3553.21,191.457,-753.491),39.)
def build():
    ocean()
    green()


