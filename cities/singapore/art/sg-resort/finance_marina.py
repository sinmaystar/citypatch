"""Marina One. Four separate buildings opening onto the Green Heart."""
from finance_quay import *
from finance_sail import water

cocoa=surface('Marina One / bronze anodising',0x674839,62,.336,.45)
vineFrame=surface('Marina One / warm horizontal shade louvres',0x866244,62,.408,.36)
ink=surface('Marina One / smoked insulated units',0x244143,55,.124,.551)
vine=surface('Climbing vegetation',0x427033,45,.71,.046)
fern=surface('Pale climbers',0x759743,45,.71,.042)
damp=surface('Water garden / bronze mirror',0x163D3D,70,.186,.502)
waterBlade=surface('Water garden / riffled falls',0x729DA4,46,.193,.274)
def world(p,x,y,z):
    a,b,c=p(x,y,z)
    return (a+X,b+Y,c+Z)
def ribbon(p,a,b,t,h,col,K,depth=.32,drop=.21):
    # Sew continuous sections across all three faces of a projecting
    # ribbon. Corners share stations, with a separate shaded soffit.
    def node(j,r,dh):
        x,z=a[j]
        dx,dz=b[j]
        return (x+r*dx,h+dh,z+r*dz)
    for j in range(len(a)-1):
        l,r=node(j,depth,0),node(j+1,depth,0)
        K.polygon(col,node(j,0,0),l,r,node(j+1,0,0))
        A,B=node(j,depth,-drop),node(j+1,depth,-drop)
        K.polygon(col,l,A,B,r)
        if t:K.polygon(cocoa,A,B,node(j+1,0,-drop),node(j,0,-drop))

def office(p,s):
    name='West' if s>0 else 'East'
    ids=[145752,145753,145759,145760,145761] if s<0 else [146570,146571,146562,146574,146575]
    b=Building('Marina One / '+name+' office tower',ids[0],ids[1:])
    k,m,f=b.k,b.m,b.f
    # The irregular interior wall is handled as its own curved surface.
    # The six outer chords are snapped to the OSM bay and service core.
    g=shape(p,[(-47.26,s*17.762),(1.21,s*17.774),(4.51,s*25.331),
                (15.141,s*35.643),(26.794,s*45.184),(33.44,s*54.372),
                (33.361,s*85.861),(-23.581,s*85.956),(-23.577,s*66.139),
                (-38.964,s*66.137),(-38.968,s*64.168),(-47.346,s*64.161)])
    lobby0=shrink(g,.851,p(-19.,0.,s*38.)[::2])
    b.base(lobby0,-.241,12.336,lobby,champagne,7.122,True,'MARINA ONE · '+name.upper()+' TOWER')
    volume(lobby0,12.466)
    k.cap(under,g,12.367)
    # Inside-facing fluted edge follows an S bend. A vertical taper at
    # the waist changes the shadow cast by every balcony projection.
    stops=[(1.25,17.76),(2.816,22.62),(5.424,26.587),(10.716,31.822),
           (17.846,36.857),(24.172,41.957),(29.174,47.816),(33.431,54.022)]
    def curve(y):
        pts=[];direction=[]
        for j,(x,z) in enumerate(stops):
            weight=sin(pi*j/(len(stops)-1))
            dx=.827*sin(y*.038+.7*s+j*.479)+.219*cos(y*.067+j*.34)
            d=(1.91+dx*2.784+2.03*max(.0,1.-y*.025))*weight
            q=p(x+d,y,s*(z-.661*d))
            pts.append((q[0],q[2]))
            e=p(x+d+.836,0,s*(z-.661*d-.547))
            direction.append((e[0]-q[0],e[2]-q[2]))
        return pts,direction
    lo=12.34;hi=194.98;n=29
    for q,w,a in faces(g):
        if w<15. and w>4. and abs(q(0,0,0)[0]-location(145754)[0])<53.:
            # Check against the local court face. These short chords are
            # replaced by the warped office wall, not modelled twice.
            cx,cy,cz=q(0,0,0)
            x0,z0=location(145754)
            u=cos(.553)*(cx-x0)+sin(.553)*(cz-z0)
            if u>1.:continue
        if w>18.:
            for j in range(round(w/7.44)):
                x=w*((j+.5)/round(w/7.44)-.5)
                k.rod(granite,q(x,-.163,1.78),q(x,12.503,1.78),.583,sides=8)
                volume(rect(q,1.1,1.104,x,1.78),12.463)
        b.curtain(q,w,lo,hi,n,ink,cocoa,.123,1.211,rim,1.561,.086,False)
        if w>3.4:
            for j in range(n):
                h=mix(lo,hi,j/n)
                sill(m,vineFrame,q,w+.13,h+2.131,.436,.236)
                sill(m,pewter,q,w+.16,h+4.294,.286,.167)
            mullion(k,champagne,q,-w*.5,lo,197.07,.444,.417)
        wall(k,ink,q,w,hi,205.837)
        for j in range(4):
            sill(k,vineFrame,q,w+.157,196.347+j*2.848,.91,.39)
        if w>52.:
            q0=corner(q,0,-1.034)
            m.box(cocoa,0,200.691,0,23.746,4.988,.261,q0)
            signs('MARINA ONE',q0,200.753,-.178,20.71,3.279)
    for j in range(n+2):
        h,T=[mix(lo,hi,i/n) for i in (j,j+1)]
        if j==n+1:T=206.725
        a,d=curve(h);c,e=curve(T)
        for i in range(len(stops)-1):
            def q(r,v,y):return (r[v][0],y,r[v][1])
            k.polygon(glazing(ink,lo,hi,n),q(a,i,h),q(c,i,T),q(c,i+1,T),q(a,i+1,h))
            if j%2==0:
                f.rod(steel,q(a,i,h),q(c,i,T),.093)
        ribbon(p,a,d,True,h+.272,vineFrame,k,1.162,.362)
        ribbon(p,a,d,True,h+.958,cocoa,k,.983,.399)
        r,d=curve(h+2.517);r1,d1=curve(h+4.632)
        ribbon(p,r,d,False,h+2.517,champagne,m,.713,.139)
        ribbon(p,r1,d1,False,h+4.632,vineFrame,m,.574,.165)
    # Large projective shade at the highest office floor and balcony.
    crown=shrink(g,1.038)
    plinth(k,crown,205.884,206.34,cocoa)
    b.roof(g,206.398,pewter,.759)
    volume(g,207.157,12.33)
    plantRoom(m,p,18.28,11.361,206.416,-19.,s*39.,4.991)
    roofEquipment(b,corner(p,3.753,s*63.432),206.581,27.484,13.815)
    for x in [-18.,24.]:b.antenna(p,x,206.417,79.61*s,6.8)
    b.end()

def homes(p,s):
    b=Building('Marina One / '+('Garden Tower' if s<0 else 'Park Tower'),
               145755 if s<0 else 146572)
    k,m,f=b.k,b.m,b.f
    g=shape(p,[(92.38,10.763*s),(115.728,11.912*s),(115.513,85.987*s),
          (66.45,86.133*s),(64.66,62.649*s),(88.681,58.382*s),(88.198,32.362*s)])
    lobby0=shape(p,[(95.227,13.519*s),(112.731,14.388*s),(112.361,82.371*s),
          (67.369,82.549*s),(67.31,63.611*s),(91.9,60.545*s),(91.94,33.28*s)])
    b.base(lobby0,-.214,9.704,lobby,brightMetal,6.03,True,'MARINA  ONE  RESIDENCES')
    volume(lobby0,9.713)
    k.cap(under,g,9.713)
    # The street elevations have staggered stacks, the courtyard side
    # bows outward, and each flat has a slim, projecting guard and soffit.
    for q,w,a in faces(g):
        if w>7.:
            n=max(1,round(w/7.943))
            for j in range(n):
                x=w*((j+.5)/n-.5)
                k.box(panel,x,4.691,1.241,1.033,10.021,1.089,q)
                volume(rect(q,1.036,1.094,x,1.244),9.733)
        b.curtain(q,w,9.711,138.547,33,smalt,slate,.131,1.003,pewter,1.604,.09,False)
        wall(k,pewter,q,w,138.531,140.926)
        if w<5.:continue
        n=max(1,round(w/11.911))
        for j in range(33):
            y=mix(9.711,138.547,j/33)
            d=1.031+.486*cos(pi*(j+.41*s)/6.16)
            sill(k,brightMetal,q,w+.622,y+.106,d,.216)
            sill(m,cocoa,q,w+.418,y+.413,d+.034,.121)
            wall(m,ink,q,w+.102,y+.464,y+1.174,-d+.09)
            sill(m,vineFrame,q,w+.116,y+1.192,.161,.133,-d+.064)
        for i in range(n):
            x=w*(i/n-.5)
            mullion(k,cocoa,q,x,9.751,140.96,.686,1.414)
            if i%2==0:mullion(k,panel,q,x+.383,9.742,140.97,.184,1.67)
        sill(k,panel,q,w+.67,140.735,1.823,.523)
    b.roof(g,140.868,brightMetal,.927)
    volume(g,141.812,9.67)
    plantRoom(m,p,11.043,17.861,141.12,104.56,s*36.111,2.46)
    plantRoom(m,p,12.41,9.321,141.12,76.31,s*73.,2.62)
    for i in range(13):plant(p,111.873,141.043,s*(15.+i*5.442),5,1.417,1.162)
    b.end()


def creeper(k,p,x,z,h,w,long,seed,col=vine):
    # Origin at the planting lip. Vary taper and gravity rather than
    # stamping an upright shrub on the vertical face.
    a=noise(seed+.671)
    old=None
    for j in range(5):
        u=j/4.
        X=x+.274*w*sin((u*6.123+seed))*(.29+u)
        H=h-long*u
        r=w*(1.018-u**1.85)*(.372+.239*noise(seed+j*32))
        v=z-.09-.219*sin(pi*u)+.081*noise(seed+j*43)
        verts=[p(X-r,H+.147*w*noise(seed+j*2),v+.157),
               p(X,H,v-.26*a),p(X+r,H-.147*w*noise(seed+j*8),v+.136)]
        if old:
            for z0 in [0,1]:k.polygon(col,old[z0],verts[z0],verts[z0+1],old[z0+1])
        old=verts

def garden(p):
    b=Building('Marina One / Green Heart',145754,far=2681,trim=781,detail=291)
    k,m,f=b.k,b.m,b.f
    x0=40.179
    # Raised, continuous hardscape between Straits View and the park.
    pavement=shape(p,[(-47.14,-17.15),(1.246,-17.95),(33.472,-56.036),(66.209,-55.467),
        (88.589,-46.911),(90.23,-10.148),(115.619,-9.926),(115.911,10.281),
        (90.981,10.693),(88.521,45.313),(64.95,55.742),(33.941,51.199),
        (1.97,17.572),(-47.45,17.24)])
    k.shaft(cover,pavement,-.428,.099,cover);volume(pavement,.099)
    def walk(s,d,y=0):
        x=mix(-26.217,99.112,s)
        a=sin(pi*s)
        z=a*(1.129*sin(4*pi*s)-1.316*cos(2*pi*s))-.918*a
        return p(x,.132+.215*a*a+y,z+d)
    for j in range(76):
        r=j/76;s=(j+1)/76
        nodes=[walk(r,-2.192),walk(s,-2.192),walk(s,2.192),walk(r,2.192)]
        k.polygon(cedar,*nodes)
        volume([a[::2] for a in nodes],(nodes[0][1]+nodes[1][1])*.5)
        for d in [-1,1]:
            m.polygon(cocoa,walk(s,2.192*d),walk(r,2.192*d),walk(r,2.192*d,-.262),walk(s,2.192*d,-.262))
            m.rod(champagne,walk(r,2.163*d),walk(s,2.163*d),.05)
            if j%3==0:
                f.rod(daylight,walk(r,2.175*d,-.026),walk(r+.004,2.175*d,-.026),.046)
        for i in range(7):
            u=mix(r,s,i/7)
            f.rod(cocoa,walk(u,-2.186,.004),walk(u,2.186,.004),.011)
    def curve(a,y,d=0.):
        # A gently drawn-in east end and long western return. The centre
        # of each curve migrates with floor height, as on the radial ramp.
        offset=1.618*sin(a*3.+.37*y)+.63*cos(a*5.-y*.313)
        u=x0+2.782*sin(y*.287)+(31.687+y*.386+offset+d)*cos(a)
        v=.95*cos(.413*y)+(23.284+y*.619+offset+d)*sin(a)
        return (u,v)
    def pt(a,y,d=0,h=0):
        x,z=curve(a,y,d)
        return p(x,y+h,z)
    def bearings(a,y,d=0):
        u=pt(a,y,d);v=pt(a+.0031,y,d)
        return pivot(u[0],0,u[2],atan2(u[2]-v[2],u[0]-v[0]))
    def rim(K,y,d,c,deep,h,dy=0,soffit=False,N=64):
        def pt1(u,w,v):return pt(tau*u,y,d+w,dy+v)
        K.patch(c,N,1,lambda u,v:pt1(u,v*deep,0.))
        K.patch(c,N,1,lambda u,v:pt1(u,0.,-.216*v if h is None else -h*v))
        if soffit:K.patch(cocoa,N,1,lambda u,v:pt1(u,v*deep,-h))
    # Shopfronts and service passage openings. Omit sectors under both
    # ends of the promenade so a person can cross the site uninterrupted.
    for j in range(40):
        a=tau*j/40;c=tau*(j+1)/40
        mid=(a+c)*.5
        if abs(sin(mid))<.325:continue
        X0,Z0=curve(a,0,5.321);X1,Z1=curve(c,0,5.321)
        A=p(X0,0,Z0)[::2];B=p(X1,0,Z1)[::2]
        q,w,d=edgePoint(B,A)
        # Reversed chord makes local -z point into the garden.
        wall(k,lobby,q,w,.05,8.477)
        k.box(champagne,0,4.289,.19,w+.016,.614,.489,q)
        m.box(daylight,0,3.942,-.013,w,.067,.128,q)
        for u in [-.5,-.24,0,.24]:
            mullion(m,pewter,q,w*u,.09,8.4,.107,.168)
        if j%3==1:
            v=['KITCHEN','GARDEN','COFFEE','GALLERY','DINING'][j%5]
            m.box(cocoa,0,3.657,-.277,w*1.314,.643,.411,q)
            signs(v,q,3.654,-.538,w*.761,.408)
        k.box(granite,0,1.896,.38,w,.443,1.042,q)
        volume(rect(q,w+.135,1.14,0,.568),8.341)
        if j%2==1:
            x=.374*w
            k.rod(alba,q(x,.083,-2.113),q(x+1.016,10.891,.783),.383,.581,9)
            volume(rect(q,.776,.978,x,-2.038),10.895)
    # Four belts of planted balconies. Keep the interior edge in physical
    # geometry, all the way out to the garden-level LOD.
    for j,y in enumerate([4.511,8.819,13.314,17.971]):
        rim(k,y,0.,vineFrame,6.99,.513,0.,True)
        rim(k,y,-.332,cocoa,.592,.191,-.444)
        rim(m,y,-.179,champagne,.361,.167,-.782)
        rim(m,y,-.113,vineFrame,.31,.123,-1.094)
        rim(k,y,-.079,grass,1.671,.671,.648,False)
        rim(k,y,-.192,vineFrame,.146,.163,.671,False)
        rim(m,y,-.214,brightMetal,.134,.073,1.192)
        rim(m,y,-.359,daylight,.136,.087,-.539)
        for i in range(48):
            a=tau*i/48
            q=bearings(a,y);w=tau*(29.+y*.437)/48.
            m.rod(pewter,pt(a,y,-.198,.012),pt(a,y,-.198,1.207),.042)
            if j==3 and i%3==0:
                plant(q,0,y+.631,2.51,3,.563,.573)
            if j in [0,2] and i%2==0:
                plant(q,-.22,y+.639,.727,5,1.327,1.493)
            if i%2==1 or j%2==1:
                r=noise(j+87*i)
                plant(q,0,y+.539,.804,5,1.377+.72*r,1.391+.69*r)
                if i%3==1:plant(q,1.276,y+.631,.89,17,.856,.879)
                if i%3!=1 and not (j==0 and abs(sin(a))<.24):
                    for l in range(3):
                        creeper(m,q,-.324+l*.356,-.326,y+.778,.682+.482*noise(i+l*131),.616+2.159*r+.581*noise(j+l*219),j+2293*i+l,fern if l==1 else vine)
            if i%2==0:
                g=[pt(u,y,d)[::2] for u,d in [(a,0),(a+tau/24,0),(a+tau/24,7.),(a,7.)]]
                volume(g,y+.672,y-1.14)
        # Dark recessed shop windows behind the deep planted ledge.
        if j<3:
            k.patch(smalt,64,1,lambda u,v:pt(tau*u,y,5.163,4.721*v),False)
            for i in range(48):
                a=tau*i/48
                m.rod(cocoa,pt(a,y,5.011),pt(a,y,5.011,4.728),.149)
                if j==0:
                    m.rod(pewter,pt(a,y,2.631,.112),pt(a,y,2.631,4.535),.178)
                for K,z,w,c in [(m,.641,.104,champagne),(m,3.182,.134,champagne)]:
                    def beam(u):return pt(a+u*tau/48,y,5.081,z)
                    K.rod(c,beam(0),beam(1),w)
    # Western entrance. A run of metal mullions, timber soffit strips
    # and downlights provides a scale reference beneath the deep ledge.
    for x in [5.188,77.427]:
        q=corner(p,x,0,0 if x<20. else pi)
        for s in [-1,1]:
            for j in range(5):
                u=j*1.421-4.14
                m.box(champagne,u,2.142,6.993*s,.207,4.468,.224,q)
                m.box(lobby,u+.651,2.116,7.123*s,1.431,4.376,.159,q)
            m.box(basalt,-1.025,.434,6.894*s,8.115,.761,.481,q)
            volume(rect(q,7.812,.557,-.993,7.021*s),4.337)
        k.box(cocoa,-.581,3.645,0,8.294,.217,14.613,q)
        volume(rect(q,8.301,14.616,-.574,0),4.923,3.541)
        for i in range(37):
            m.box(vineFrame,-.693,3.511,(i-18)*.378,8.287,.111,.244,q)
        for s in [-1,1]:
            m.box(daylight,-.643,3.422,s*2.678,8.187,.091,.128,q)
            for i in range(3):
                m.box(steel,2.417*i-3.011,3.46,s*4.367,.456,.174,.604,q)
                m.box(whiteLed,2.417*i-3.011,3.362,s*4.367,.238,.071,.294,q)
    # Planting island edges have a solid wall and a separate soil line.
    # We leave a six-metre axial passage and secondary openings to the
    # paths that run behind the trees.
    seed=810
    for u,z,rx,rz,h in [(15.,-10.631,5.756,6.32,.648),
         (25.31,11.848,9.18,6.19,1.052),(48.319,12.33,10.324,7.683,1.112),
         (64.43,-11.93,6.126,6.49,.883),(69.31,7.197,4.327,3.18,.814),
         (24.237,-11.58,3.98,3.42,.784),(55.626,-8.093,5.889,3.714,.926),
         (12.437,7.577,4.857,3.437,.727)]:
        q=corner(p,u,z)
        ring0=shape(q,[(rx*cos(tau*i/19),rz*sin(tau*i/19)) for i in range(19)])
        k.shaft(basalt,ring0,.06,h,grass)
        volume(ring0,h)
        for q1,w,a in faces(ring0):
            m.box(cedar,0,h-.021,-.123,w+.159,.159,.496,q1)
            f.box(daylight,0,h-.158,-.186,w+.083,.063,.127,q1)
        for j in range(26):
            a=j*2.417
            v=.321+.581*noise(seed+j)
            x=cos(a)*v*(rx-.722);t=sin(a)*v*(rz-.76)
            if j%8==0 and rx>5.216:
                palm=j%16!=0 or rx<7.
                plant(q,x,h-.024,t,3 if palm else 16,.721+.33*noise(seed+j*3),.653+.382*noise(seed+j*7))
                volume(rect(q,.51,.546,x,t),7.68,h-.023)
            else:
                plant(q,x,h-.063,t,5 if j%3 or rx<4.5 else 17,1.368,1.027+.589*noise(seed+93*j))
        seed+=87
    # A pair of spillways above a shallow basin on the north edge. The
    # height is measured from L1 to the upper gallery. Metal cap, wet
    # wall, turbulent outer surface and lit water line are independent.
    q=corner(p,40.445,-15.31,pi)
    basin=rect(q,25.821,13.118,0,1.781,1.852)
    k.shaft(basalt,basin,.082,.633,slate)
    k.cap(damp,shrink(basin,.962),.647)
    volume(basin,.655)
    for r,w,a in faces(basin):
        m.box(alba,0,.661,-.011,w+.044,.198,.273,r)
        f.box(daylight,0,.416,-.025,w,.044,.098,r)
    for i in range(4):
        length=21.71-i*4.116
        m.box(basalt,0,.421-.073*i,-4.862-.433*i,length,.441-.079*i,.55,q)
        m.box(daylight,0,.463-.079*i,-5.124-.433*i,length-.162,.046,.054,q)
    rail(f,champagne,q,-5.628,5.628,.33,-6.81,.038,1.911)
    m.box(basalt,0,.322,-6.66,11.62,.221,.633,q)
    volume(rect(q,11.62,.222,0,-6.807),1.463)
    for i in range(9):
        x=(i-4)*2.568
        z=.09+.034*x*x
        m.box(basalt,x,6.96,z,2.596,12.821,1.273,q)
        for j in range(16):
            h=.962+j*.784
            f.box(slate,x,h,z-.812+noise(i+331*j)*.14,2.571,.751,.314,q)
        volume(rect(q,2.58,1.382,x,z),13.489,.623)
        k.box(champagne,x,13.686,z+.562,2.611,.738,3.182,q)
        k.box(cover,x,13.414,z+6.667,2.641,.61,11.481,q)
        m.box(daylight,x,13.333,z-1.081,2.526,.147,.111,q)
        if i in [0,4,8]:
            foliage(b,q,x,13.939,z+.571,2.46,1.966,i+68)
            plant(q,x,14.262,z+.641,17,1.247,1.477)
            continue
        def waterFall(u,v):
            X=x+(u-.5)*2.217
            drop=12.718*v
            return q(X+.067*sin(u*8.367+v*9.112)*v,13.361-drop,z-1.027-1.064*sqrt(v)-.836*v+.104*sin(5.*u+v*5.141))
        k.patch(waterBlade,8,12,waterFall)
        for column in range(11):
            u=(column+.358)/11
            def stream(v):
                a,b0,c=waterFall(u,v)
                r=.162*noise(903+i*13+column)
                return (a-.091-r*cos(v*5.64),b0,c+.136+r*v)
            m.rail(waterBlade,9,.015+.03*noise(51*i+column),stream,3)
        for r in range(19):
            a=r*2.315
            q0=x+.79*cos(a)
            m.rod(waterBlade,q(q0,.665,z-2.929+.459*sin(a)),q(q0,.756+.326*noise(18*r+i),z-2.916+.332*sin(a)),.318,.099,5)
    for x in [.477,82.136]:
        q=corner(p,x,0,pi*.5 if x>50. else -pi*.5)
        m.box(cocoa,0,3.962,.059,13.99,.948,.472,q)
        signs('G R E E N      H E A R T',q,3.965,-.212,8.522,.544)
        for t in [-1,1]:
            m.box(champagne,4.977*t,5.786,.637,.097,4.202,.112,q)
    b.end()
    view('greenHeart',world(p,18.941,2.092,1.319),world(p,44.416,7.45,-15.1),57.)
    view('greenHeartWalk',world(p,-12.729,1.83,1.461),world(p,43.647,5.243,-2.87),53.)
    view('greenHeartSky',world(p,38.41,1.961,2.931),world(p,64.13,38.62,-31.49),79.)
    view('marinaOne',world(p,221.71,251.761,57.74),world(p,12.376,116.65,1.31),57.)
    view('gardenFalls',world(p,36.711,1.998,2.267),world(p,41.994,6.831,-11.72),65.)
def build():
    p=orient(145754,.553)
    for s in [-1,1]:office(p,s);homes(p,s)
    garden(p)

