"""Foster + Partners' South Beach. All four wings retain the OSM split.
The two roof screens reach the same elevation, but are independent
structures with opposite profiles standing above different floor stacks.
"""
from finance_marina import *
from finance_spring import step
diffuser=surface('Canopy / glazed clerestory',0x9AB9C3,71,.11,.281)
sun=surface('Canopy / champagne-coloured blades',0xDBC397,62,.437,.254)
cell=surface('Canopy / integrated solar collectors',0x293E4A,42,.167,.484)
ochre=surface('Auric south side cladding',0xAD8964,62,.387,.271)
blue=surface('Beach / indigo solar glass',0x1C406C,58,.093,.677)
cyan=surface('Beach / sea green solar glass',0x367284,57,.134,.587)
brightPane=surface('Beach / silvery end panel',0x578299,54,.11,.669)
brick=surface('NCO Club / exposed red brick',0x935E48,40,.815,.039)
feldspar=surface('Roof / unglazed terracotta',0x914934,41,.763,.028)
patina=surface('Roof / glazed celadon',0x48817F,41,.519,.176)
lime=surface('Heritage / mineral plaster',0xE7DBC1,61,.672,.049)
shutters=surface('Heritage / dark window sash',0x344F4C,61,.415,.078)
bronzeMullion=surface('Intrados / extruded bronze',0x8D7048,62,.32,.646)

def site():
    return orient(137933,.529)
def deckbase(p,w,l,r):
    return rect(p,w,r-l,0.,(l+r)*.5)

def paired(south):
    if south:
        b=Building('South Beach / JW Marriott and Residences',137935,[137944,137945,137946,137947],trim=961,detail=326)
        # Flow18 above hotel accommodation. Occupied upper floors reach
        # 190.8 m, below the tilted sun break.
        p=corner(site(),26.496,46.769,-.0175)
        w=23.864
        splits=[(-29.441,1.322),(6.674,29.452)]
        bands=[(13.197,36.626,6),(42.61,60.52,5),(67.22,83.756,4),
               (91.535,117.361,6),(124.88,157.859,8),(165.641,190.8,6)]
    else:
        b=Building('South Beach / office tower',137936,[137939,137940,137941,137942,137943],trim=941,detail=326)
        p=corner(site(),-5.667,-85.348,.00513)
        w=28.24
        splits=[(-26.168,-3.107),(2.546,26.154)]
        bands=[(12.246,51.351,8),(61.087,98.833,8),(108.614,143.511,7),(152.07,170.1,4)]
    k,m,f=b.k,b.m,b.f
    L=splits[0][0];R=splits[1][1]
    span=R-L
    # Lower west glazing is swept out where the structure touches the
    # wind canopy. On the upper floors the alignment becomes vertical.
    def tail(y):
        height=74.1 if south else 57.
        return (7.784 if south else 4.852)*(1.-clamp((y-9.2)/height))**2.74
    def x(y):return -w*.5-tail(y)
    def section(t,l,r,c=0.):
        return shape(p,[(x(t)+c,l+c),(w*.5-c,l+c),(w*.5-c,r-c),(x(t)+c,r-c)])
    # Parallel lift cores carry the planted courts. They occupy only a
    # fraction of the width so players can see through the sky gardens.
    for j,(a,d) in enumerate(splits):
        mid=(a+d)*.5
        q=corner(p,2.681,mid)
        core=rect(q,w*.371,(d-a)*.668,.268,0,.552)
        k.shaft(smalt,core,9.,bands[-1][1]+1.334)
        volume(core,bands[-1][1]+1.334,9.06)
        for r,width,t in faces(core):
            for i in range(round(width/2.231)):
                mullion(m,pewter,r,width*(i/round(width/2.231)-.5),12.,bands[-1][1],.183,.151)
        # Main public waiting areas and the covered slot through the base.
        g=shape(p,[(-w*.457,a+1.326),(w*.441,a+1.317),(w*.441,d-1.167),(-w*.457,d-1.24)])
        b.base(g,-.249,13.231,lobby,panel,6.394,True)
        volume(g,bands[0][0]+.33)
        for X0 in (-w*.437,w*.431):
            for v in (a+1.143,d-1.227):
                k.rod(panel,p(X0,-.16,v),p(X0,bands[-1][1],v),.636,.49,10)
                volume(rect(p,1.163,1.152,X0,v),bands[-1][1])
        # Distinct material and bay spacing on the hotel and office wings.
        for level,(low,top,count) in enumerate(bands):
            start=low
            high=top
            # These setbacks leave slender end reveals beside the sky
            # decks and articulate the two independent wings.
            high-=1.141 if (j and level%2==0 and not south) else .0
            if not south and level==len(bands)-1 and j:high-=4.186
            A=a+(.426 if not j and level%2 else 0)
            D=d-(.401 if j and level%2==0 else 0)
            glass=glazing(smalt if south else cyan,start,high,count)
            azur=glazing(brightPane if south and level>2 else blue,start,high,count)
            gap=glazing(silver,start,high,count)
            g=section(start,A,D)
            g2=section(high,A,D)
            k.cap(ochre,g,start)
            if level==len(bands)-1:k.cap(cover,g2,high)
            volume(g,high,start)
            for i in range(count):
                b0=mix(start,high,i/count)
                t=mix(start,high,(i+1)/count)
                # West face: behind the horizontal silver fins are
                # deep recessed loggias with warmer panels at the edge.
                def west(y,z,depth=0.):return p(x(y)-depth,y,z)
                k.polygon(glass,west(b0,A),west(t,A),west(t,D),west(b0,D))
                shelf=.718 if south else .458
                colour=sun if south and (i%4==1 or level>=4) else panel
                for y,outer,h,tint in [(b0,shelf,.779 if south else .459,colour),
                                       (b0+1.188,.282,.124,brightMetal)]:
                    xmid=x(y)-outer*.5-.068
                    (k if h>.2 else m).box(tint,xmid,y+h*.5,(A+D)*.5,outer+.222,h,D-A,p)
                k.box(slate,x(b0)-.071,b0+.871,(A+D)*.5,.297,.175,D-A,p)
                if south:
                    # A sunshade, a distinct sill and the dark slot
                    # between the louvres are visible from the hotel.
                    k.box(brightMetal,x(b0)-.617,b0+1.795,(A+D)*.5,.937,.194,D-A,p)
                    m.box(ochre,x(b0)-.247,b0+2.483,(A+D)*.5,.386,.15,D-A,p)
                blades=max(1,round((D-A)/1.679))
                for k1 in range(blades):
                    z=mix(A,D,k1/blades)
                    m.polygon(brightMetal,west(b0,z,.064),west(t,z,.064),west(t,z+.087,.064),west(b0,z+.087,.064))
                # The end glazing is serrated. Each pane reflects the
                # daylight from a slightly different angle. The zigzag
                # joint shadows remain sharp on an oblique fly-past.
                for z,s in ((A,-1),(D,1)):
                    def at(u,y,shift=0.):return p(mix(x(y),w*.5,u),y,z+s*shift)
                    outer=(j==0 and s<0) or (j==1 and s>0)
                    if outer:
                        n=10 if south else 11
                        for a0 in range(n):
                            u=a0/n;r=(a0+1)/n
                            seed=(j*113+i*33+level*337+a0)
                            prism=.016+.071*noise(seed)
                            dye=azur if noise(seed+122)>.112 else gap
                            k.polygon(dye,at(u,b0),at(u,t),at(r,t,prism),at(r,b0,prism))
                            m.polygon(rim,at(r,b0),at(r,t),at(r,t,prism),at(r,b0,prism))
                            m.polygon(rim,at(u,b0,.026),at(u,b0+.096,.026),at(r,b0+.096,prism+.026),at(r,b0,prism+.026))
                            if noise(seed+541)<.183:
                                tint=marine if i%2 else slate
                                m.polygon(tint,at(u,b0+.053,.037),at(u,b0+.74,.037),at(r,b0+.74,prism+.038),at(r,b0+.053,prism+.038))
                    else:
                        k.polygon(blue,at(0,b0),at(0,t),at(1,t),at(1,b0))
                        m.polygon(steel,at(0,b0,.069),at(0,b0+.373,.069),at(1,b0+.373,.069),at(1,b0,.069))
                # East-facing full-height windows and service spine.
                east=corner(p,w*.5,(A+D)*.5,.5*pi)
                wall(k,azur,east,D-A,b0,t)
                sill(k,pewter,east,D-A,b0+.236,.139,.437)
            east=corner(p,w*.5,(A+D)*.5,.5*pi)
            for h in range(round((D-A)/1.57)):
                mullion(m,panel,east,(D-A)*(h/round((D-A)/1.57)-.5),start,high,.099,.071)
            # Long sunshade blades are supported by stainless frames
            # mounted separately from the actual window wall.
            for side in (A,D):
                k.rod(panel,p(w*.5,low,side),p(w*.5,high,side),.203)
            if level!=len(bands)-1:
                ctr=(A+D)*.5
                k.shaft(pewter,g2,high-.034,high+.363,cover)
                seed=13727+j*18+level
                v=corner(p,x(high)+1.848,ctr,-pi*.5)
                foliage(b,v,0,high+.742,0,D-A-3.98,1.974,seed)
                for num in range(4):
                    u=(D-A-5.5)*((num+.5)/4.-.5)
                    plant(v,u,high+.917,.014,17,1.061+.473*noise(seed+num),.731+.488*noise(seed+52*num))
                    if (num+level)%3==1:plant(v,u,high+.914,.526,3,.448,.33)
                    creeper(m,v,u,-1.836,high+1.3,2.473,1.029+.76*noise(num+j),seed+num*47)
                for h in (-1,1):
                    plant(p,-4.63,high+.383,mid+h*2.497,17,.684,.751)
                rail(m,panel,corner(p,x(high)-.12,ctr,-pi*.5),.5*(A-D),.5*(D-A),high+.381,0,.059,2.037)
            if level==len(bands)-1:
                roofEquipment(b,q,high+.767,w*.534,(D-A)*.64)
        # The real buildings have several uninterrupted vertical
        # tie-rods, well clear of the recessed terrace parapets.
        grid=max(4,round((d-a)/5.694))
        for i in range(grid+1):
            z=mix(a,d,i/grid)
            y0=bands[0][0]+.045
            y1=217.42 if south else 181.59
            for y in (26.,45.,72.,y1):
                k.rod(brightMetal,p(x(y0)-1.517,y0,z),p(x(y)-1.517,y,z),.213,.208,5)
                y0=y
            for h0,h1,n in bands:
                for j1 in range(n):
                    y=mix(h0,h1,j1/n)+.362
                    m.rod(pewter,p(x(y)-1.427,y,z),p(x(y)-.052,y,z),.103)
    for i,(low,upper,n) in enumerate(bands):
        # Only these short, recessed corridors cross the shaft of light
        # between blocks. A continuous opaque rectangle hides the split.
        a,d=splits[0][1],splits[1][0]
        back=corner(p,-4.818,(a+d)*.5,-pi*.5)
        b.curtain(back,d-a,low+.069,upper-.18,n,navy,marine,.081,.592,steel,1.153)
        for t in ([low-.102,upper-3.812] if i<3 else [low-.106]):
            a,d=splits[0][1],splits[1][0]
            g=rect(p,w*.638,d-a+.374,1.,(d+a)*.5)
            k.shaft(navy,g,t,t+3.961)
            volume(g,t+3.961,t)
            for h in [t,t+3.895]:
                k.box(pewter,1.,h,(d+a)*.5,w*.661,.223,d-a+.365,p)
        if south and i==2:
            k.box(water,-6.986,84.293,0,5.439,.126,33.071,p)
            k.box(cover,-6.652,84.092,0,6.525,.264,33.774,p)
            rail(m,brightMetal,corner(p,-10.064,0,-pi*.5),-17.37,17.37,84.178,0,.056,2.14)
    # Two lifted crown frames incline in opposite directions. Unlike a
    # solid roof, they are open between the raking main blades.
    high=217.5
    for q,(a,d) in enumerate(splits):
        slopeA=217.03 if south else 181.59
        slopeB=193.054 if south else 217.03
        start=bands[-1][1]
        if not south:start-=4.186*q
        def beam(u,v,h=0):
            return p(mix(-w*.5-1.517,w*.5+1.319,u),mix(slopeA,slopeB,u)+h,mix(a,d,v))
        n=max(4,round((d-a)/3.76))
        for j in range(n+1):
            u=j/n
            k.rod(brightMetal,beam(0,u),beam(1,u),.521,.489,4)
            m.rod(steel,beam(0,u,-.542),beam(1,u,-.531),.182)
            for side in [0,1]:
                xx=mix(-w*.5-1.517,w*.5+1.319,side)
                if side==1:
                    k.rod(panel,p(xx,start,mix(a,d,u)),beam(side,u),.219,.21,5)
                    k.rod(panel,p(w*.5-.133,start,mix(a,d,u)),p(xx,start,mix(a,d,u)),.17,.171)
        for side,t in [(0.,slopeA),(1.,slopeB)]:
            k.rod(panel,beam(side,0),beam(side,1),.401,.401)
            if t>205.:
                m.rod(whiteLed,beam(side,0,.313),beam(side,1,.313),.123)
                for endpoint in (0,1):m.rod(beacon,beam(side,endpoint,.222),beam(side,endpoint,.469),.142,.129,6,True)
        volume(rect(p,w+3.12,d-a,-.1,(a+d)*.5),high,min(slopeA,slopeB)-.21)
    if south:
        entrance=corner(p,-w*.451,-13.,-pi*.5)
        signs('JW  MARRIOTT',entrance,5.722,-.661,14.48,1.172,0.,'serif')
        view('jwTop',world(p,-55.,233.,72.),world(p,-3.381,170.9,0),48)
        view('jwBalcony',world(p,-98.,62.23,-23.13),world(p,-2.,76.28,5.37),51)
    else:
        signs('SOUTH  BEACH   TOWER',corner(p,-w*.457,13.,-pi*.5),6.921,-.761,14.53,.94)
        view('businessTower',world(p,-68.,117.,73.),world(p,-4.,128.,0),57)
    b.end()


def annex():
    # Hotel wing east of Beach Road. The lower pool is on the garden
    # terrace of this block; it is separate from Flow18 by the tower.
    b=Building('South Beach / six-storey hotel wing',137938)
    p=corner(site(),27.41,105.207,-.0175)
    g=ring(137938)
    base=rect(p,19.717,54.586,0,0,1.117)
    b.base(base,-.238,11.464,lobby,ochre,7.211,True)
    volume(base,11.53)
    b.k.cap(ochre,g,11.43)
    b.skin(g,11.433,23.586,3,blue,marine,.031,.766,pewter,1.434,.068)
    volume(g,23.596,11.428)
    b.roof(shrink(g,1.006),23.641,rim,.716)
    q=corner(p,-12.08,0,-pi*.5)
    for j in range(31):
        x=(j-15)*1.841
        mullion(b.m,brightMetal,q,x,11.384,23.718,.115,.471)
        for h in (11.716,15.676,19.714,23.699):
            b.m.box(ochre,x,h,-.681,1.743,.288,1.342,q)
    b.k.box(cover,.371,23.974,-3.674,16.711,.643,35.536,p)
    b.k.box(water,-1.275,24.327,-3.666,9.227,.107,33.66,p)
    # Ebb 6 is open to the sky along Beach Road. A light pergola on
    # the opposite edge provides a return to the hotel and shelters
    # individual daybeds. Keep the three long view axes over the pool.
    k,m,f=b.k,b.m,b.f
    for i in range(18):
        a=corner(p,5.934,-18.879+1.794*i)
        m.box(daylight,-1.812,24.436,0,1.711,.062,.762,a)
        m.box(cocoa,-1.842,24.358,0,1.853,.113,.821,a)
        m.box(lime,-1.223,24.546,0,.467,.171,.713,a)
    for s in (-1,1):
        for i in range(5):
            x=s*9.249
            z=17.215+i*2.574
            k.box(pewter,x,26.793,z,.142,5.987,.135,p)
            m.rod(rim,p(x,28.022,z),p(s*6.617,29.417,z),.077)
    for i in range(6):
        z=-24.281+7.93*i
        m.box(pewter,10.329,26.728,z,.137,5.796,.149,p)
        m.rod(steel,p(10.329,27.184,z),p(5.701,29.681,z),.078)
        m.rod(rim,p(10.329,29.481,z),p(5.73,29.136,z),.085)
    for i in range(24):
        v=-26.091+i*1.747
        # Edge softened by the same rise and fall as the plaza canopy.
        w=8.134+1.11*sin(v*.194)
        h=29.817+.619*cos(v*.149)
        for j in range(4):
            u=10.911-w*(j+.5)*.25
            m.box(ochre,u,h-.041*j,v,w*.248,.127,1.536,p)
        k.box(panel,10.956-w*.5,h-.177,v,w+.429,.247,.178,p)
        m.rod(steel,p(10.249,h-.543,v),p(11.331,24.19,v),.033)
    for j in range(13):
        x=(j-6)*1.66
        m.box(ochre,x,29.629+.331*cos(x*.258),22.093,1.437,.131,11.746,p)
    for z in (16.845,22.49,27.55):
        k.box(panel,0,29.435,z,21.727,.391,.147,p)
    volume(rect(p,8.017,41.684,7.163,-5.851),30.079,29.184)
    volume(rect(p,21.84,11.63,0,22.056),29.946,29.278)
    for s in (-1,1):
        r=corner(p,s*9.541,-1.,pi*.5)
        foliage(b,r,0,23.984,0,48.,2.73,917+s)
        for j in range(6):plant(r,-19.486+7.626*j,24.14,0,3,.354+.148*noise(s+j*8),.34)
    b.antenna(p,10.,24.,27.,3.67)
    b.end()
def shell(y,x):
    # The southern end returns to ground in a broad double wave, while
    # successive slices have alternating peaks and valleys above the plaza.
    south=step((y-89.)/55.)
    east=step((x+21.)/41.)
    bridge=step((-y-12)/49.)
    h=13.176+2.748*sin(x*.126+y*.038)+2.274*sin(y*.073-x*.044-.72)
    h+=1.347*sin(x*.062+y*.102)+1.641*exp(-((y+2.)/19.)**2)
    h+=1.326*bridge*cos((x-24.)*.106)
    h=mix(h,14.314+6.237*sin((x+20.)*.096)+.09*(140.-y),south)
    h+=east*1.247*exp(-((y-29.)/35.)**2)
    return h
def envelope(z):
    # Row widths come from the 72-point canopy outline. The indent at
    # the historic blocks and offsets of both tower slots are intentional.
    left=-41.14
    if z< -118:left=-40.893
    elif z< -111:left=-30.84
    elif z< -59:left=-19.83
    elif z< -53:left=-47.57
    elif z< -47:left=-33.314
    elif z< -41:left=-29.93
    elif z< -34:left=-26.287
    elif z< -14:left=-2.66
    elif z< -5:left=-28.65
    elif z< 1:left=-39.6
    elif z< 8:left=-44.863
    elif z< 14:left=-15.863
    elif z< 20:left=-20.398
    elif z< 26:left=-26.38
    elif z< 79:left=-33.03
    elif z< 85:left=-39.416
    elif z< 91:left=-36.78
    elif z< 145:left=-33.06
    elif z< 151:left=-37.118
    if z< -116:right=20.15
    elif z< -108:right=47.44
    elif z< -102:right=51.18
    elif z< -63:right=54.184
    elif z< -58:right=48.629
    elif z< -53:right=44.632
    elif z< -47:right=39.8
    elif z< -40:right=34.34
    elif z< -34:right=32.839
    elif z< -4:right=31.423
    elif z< 2:right=36.287
    elif z< 8:right=40.146
    elif z< 146:right=45.17
    elif z< 151:right=34.91
    else:right=25.38
    return left,right
def wave():
    b=Building('South Beach / 280 metre microclimate canopy',137933,far=2570,trim=513,detail=190)
    p=site()
    k,m,f=b.k,b.m,b.f
    n=46
    def station(i):return mix(-123.237,155.973,i/n)
    for j in range(n):
        z=station(j+.5)
        a,d=envelope(z)
        # Two ribbons slip past the towers, leaving clerestories along
        # each face. The open band reaches the inner face of the blade.
        spans=[(a,d)]
        if -111.61<z<-59.05:spans=[(8.382,d)]
        if 17.1<z<134.24:
            spans=[(a,14.142+.016*(z-17)),(38.146+.016*(z-17),d)]
        for start,end in spans:
            if end-start<1:continue
            slots=max(2,round((end-start)/1.286))
            def q(i,t,d0=0.):
                u=mix(start,end,i/slots)
                v=station(j+t)
                # Sawtooth edge height, in addition to the large swell.
                h=shell(v,u)+(.416-.851*t)+d0
                return p(u,h,v)
            for i in range(slots):
                x=mix(start,end,(i+.5)/slots)
                openEnd=(z< -104.73 and x>18.) or (z>137 and x>27.07)
                cladding=sun
                if (z>77. and -28.1<x< -8.43 or z< -63.172 and 19.72<x<40.53) and j%4!=0:
                    cladding=cell
                # Solid panel, upper folded edge and north-facing glass
                # between each strip. Individual setbacks make the lower
                # surface read as a run of fins at eye level.
                v0=.012 if not openEnd else .147
                v1=.737 if not openEnd else .608
                k.polygon(cladding,q(i,v0),q(i+1,v0),q(i+1,v1),q(i,v1))
                k.polygon(brightMetal,q(i,v0,.081),q(i,v0,-.473),q(i+1,v0,-.473),q(i+1,v0,.081))
                k.polygon(steel,q(i,v1,.038),q(i+1,v1,.038),q(i+1,v1,-.371),q(i,v1,-.371))
                # Solid solar collectors only face up. The soffit keeps
                # the champagne colour of the neighbouring blades.
                if cladding==cell:m.polygon(sun,q(i,v0,-.149),q(i,v1,-.149),q(i+1,v1,-.149),q(i+1,v0,-.149))
                if not openEnd:
                    k.polygon(diffuser,q(i,v1,-.212),q(i+1,v1,-.212),q(i+1,1.012,.621),q(i,1.012,.621))
                if i%2==0 or openEnd:
                    m.rod(rim,q(i,v0,-.227),q(i,v1,-.279),.056)
                    m.rod(pewter,q(i,v1,-.217),q(i,1.012,.616),.064)
                f.rod(bronzeMullion,q(i,v0,-.033),q(i,v1,-.038),.048)
                if i%7==0:
                    f.rod(daylight,q(i,v0,-.071),q(i,v1,-.089),.032)
            for i in [0,slots]:
                k.polygon(panel,q(i,0,.042),q(i,1,.061),q(i,1,-.592),q(i,0,-.579))
            # A small number of local soffit contacts rather than one
            # solid cuboid. No contact volume descends to ground.
            slices=max(1,round((end-start)/7.941))
            for i in range(slices):
                x1=mix(start,end,i/slices)
                x2=mix(start,end,(i+1)/slices)
                h=shell(z,(x1+x2)*.5)
                volume(rect(p,x2-x1,station(j+1)-station(j),(x1+x2)*.5,z),h+.479,h-.76)
    # Steel supports are along the windward edge and separate from
    # original loadbearing brick walls. Reserve a continuous north-south
    # pedestrian route along the centre of the sheltered pavement.
    for j in range(n):
        z=station(j+.018)
        if j%3 or j in (0,45):continue
        a,d=envelope(z)
        for x in (a+2.149,d-2.084):
            if -113.7<z<-57.8 and x<9.4:continue
            if 15.2<z<135 and 11.72<x<40:continue
            h=shell(z,x)+.252
            k.box(panel,x,h*.5-.048,z,.415,h+.327,.452,p)
            m.box(steel,x+.241,h*.5,z,.132,h,.166,p)
            f.box(steel,x,.361,z,.582,.637,.694,p)
            volume(rect(p,.564,.568,x,z),h+.017)
            for side in (-1,1):
                m.rod(pewter,p(x,h-1.85,z),p(x+.934*side,shell(z+.198,x+.934*side)+.031,z+.198),.139)
    b.end()

def bistro(b,p):
    m,f=b.m,b.f
    # Freestanding cafe furniture, clear of the Esplanade MRT approach.
    # Bent chair legs and lattice backs are only drawn at walking range.
    for ix,(x,z,colour) in enumerate([(-10.52,34.,lime),(-10.637,40.5,lime),(-10.861,47.,lime),
                        (-11.011,65.21,shutters),(-10.49,71.679,shutters),(-10.84,93.,sun),
                        (-10.764,99.52,sun),(-10.911,112.436,lime),(-10.94,119.017,lime),(-10.79,125.314,lime)]):
        q=corner(p,x,z,.163*noise(ix+24))
        def radial(a,r,h):return q(r*cos(a),h,r*sin(a))
        m.rod(steel,q(0,.114,0),q(0,.924,0),.106,sides=6)
        m.rod(steel,q(0,.122,0),q(0,.178,0),.522,.459,10,True)
        m.rod(teak,q(0,.862,0),q(0,.974,0),.871,.873,14,True)
        volume(rect(q,2.84,2.847,0,0,.617),1.19)
        m.rod(bronzeMullion,q(0,.904,0),q(0,3.974,0),.061,sides=7)
        f.rod(daylight,q(0,3.033,0),q(0,3.231,0),.16,.17,9,True)
        for j in range(8):
            a=tau*j/8;d=tau*(j+1)/8
            mid=(a+d)*.5
            c=q(0,3.886,0)
            e=radial(a,2.463,3.043)
            f1=radial(mid,2.276,2.941)
            g=radial(d,2.463,3.043)
            m.polygon(colour,e,c,f1)
            m.polygon(colour,f1,c,g)
            f.rod(teak,q(0,3.77,0),e,.041)
            f.rod(brass,q(0,2.897,0),radial(a,1.328,3.32),.029)
            m.polygon(colour,e,f1,radial(mid,2.276,2.788),radial(a,2.462,2.87))
            m.polygon(colour,f1,g,radial(d,2.462,2.87),radial(mid,2.276,2.788))
        for j in range(4):
            a=pi*.5*j+noise(ix*73+j)*.111
            chair=corner(q,1.214*sin(a),-1.214*cos(a),a)
            m.box(cedar,0,.611,0,.569,.098,.53,chair)
            for s in (-1,1):
                for side in (-1,1):
                    f.rod(steel,chair(s*.241,.116,side*.226),chair(s*.219,.632,side*.201),.029)
                f.rod(steel,chair(s*.233,.634,-.197),chair(s*.234,1.195,-.303),.032)
            m.box(teak,0,1.04,-.276,.557,.273,.096,chair)
            f.box(lime,.497*cos(a),1.018,.456*sin(a),.113,.117,.123,q)
    for j,z in enumerate([27.136,54.,78.08,104.681,130.261]):
        P=corner(p,-10.941,z)
        m.box(granite,0,.426,0,6.026,.634,1.529,P)
        f.box(steel,0,.757,0,6.062,.073,1.581,P)
        foliage(b,P,0,.813,0,5.964,1.37,14652+j)
        plant(P,-1.118,1.011,0,3,.417,.399)
        volume(rect(P,6.061,1.51),.892)
    for u,v,text,det in [(-5.385,144.056,'SOUTH BEACH','←  Esplanade MRT  ·  CC3'),
                 (-4.957,83.42,'JW  MARRIOTT','Hotel lobby  →'),(18.613,-38.16,'SOUTH BEACH','Tower   ·   Offices  ↑')]:
        Q=corner(p,u,v,pi)
        m.box(slate,0,1.569,0,1.261,2.883,.196,Q)
        m.box(bronzeMullion,0,.21,0,1.43,.204,.442,Q)
        m.box(champagne,.603,1.612,0,.068,2.76,.242,Q)
        m.box(daylight,-.119,1.984,-.104,.88,.022,.025,Q)
        signs(text,Q,2.453,-.109,1.139,.164,0,'serif')
        signs(det,Q,1.591,-.112,1.117,.158,0,'way')
        volume(rect(Q,1.287,.313),3.024)
def lanes():
    b=Building('South Beach / protected avenue',137932)
    p=site()
    k,m,f=b.k,b.m,b.f
    # Link the retained command block, the old club, a walk-up row
    # and the two tower entrances. Walkway contours follow the roof.
    pavement=shape(p,[(-30,152),(-30,8.7),(-41,8.7),(-41,-4.1),
            (-3.57,-4.1),(-3.57,-51.72),(9.66,-59.7),(9.66,-112.4),
            (-35.9,-112.4),(-35.9,-122.4),(46.47,-122.4),(46.47,-61.97),
            (31.6,-42.6),(31.6,16.24),(14.,16.24),(14.,151.74)])
    k.shaft(cover,pavement,-.386,.123,cover)
    volume(pavement,.123)
    bistro(b,p)
    for x,z1,z2 in [(-4.,8.69,151.32),(-15.45,8.69,151.38),(8.8,-52.17,151.18),(15.6,-112.,15.2),(23.697,-113.81,13.)]:
        for u in (x-.18,x+.18):m.box(basalt,u,.144,(z1+z2)*.5,.133,.03,z2-z1,p)
    # Upper walkway lamps have a stack of four brise-soleil louvres.
    for i,(x,z1,z2) in enumerate([(-26.8,26.3,68.),(-29.,88.,135.),(9.,25.,64.3),
             (11.,80.7,129.),(18.,-111.2,-68.17),(28.,-47.,-7.)]):
        n=max(1,round((z2-z1)/12.94))
        for j in range(n):
            z=mix(z1,z2,(j+.5)/n)
            base=rect(p,3.057,8.17,x,z,.584)
            m.shaft(basalt,base,.011,.357,grass)
            volume(base,.361)
            plant(p,x,.32,z,3,.471+.073*noise(j+37*i),.374+.091*noise(i+4*j))
            for h in (-3.15,-2.061,-.839,1.417,2.83):plant(p,x,.39,z+h,17,.452+.161*noise(i+j+h),.435)
            P=corner(p,x-.933,z+3.1)
            for t in (-1,1):m.box(steel,t*.193,2.412,0,.076,4.722,.143,P)
            m.box(pewter,0,1.418,0,.435,2.511,.315,P)
            for t in range(4):
                f.box(ochre,0,3.944+.236*t,0,.321,.128,.382,P)
                f.box(daylight,0,3.949+.236*t,-.188,.297,.098,.082,P)
                f.box(pewter,0,3.86+.236*t,0,.458,.058,.587,P)
    # Shop windows recessed between the separate older buildings.
    for j,(x,z,w,d) in enumerate([(-21.,39.6,9.59,15.4),(-20.63,67.6,9.57,16.33),(-21.44,96.,10.69,12.86),
                      (-22.737,119.,11.637,22.481),(22.,-27.441,9.93,26.797),(36.,-82.,13.48,38.64)]):
        g=rect(p,w,d,x,z,.841)
        b.base(g,.072,5.539,lobby,pewter,5.303,False)
        m.shaft(steel,shrink(g,1.031),5.432,5.89,grass)
        volume(g,5.88)
        front=1 if x<0 else -1
        r=corner(p,x+front*.5*w,z,front*.5*pi)
        m.box(onyx,0,4.375,-.424,8.21,.973,.271,r)
        signs(('COFFEE','B A K E R Y','SOUTH  BEACH','KITCHEN','CAFÉ','A V E N U E')[j],r,4.366,-.607,6.731,.541)
        for s in (-1,1):
            z0=z+s*(d*.5-1.978)
            foliage(b,p,x,5.954,z0,w*.874,2.163,81+j+s)
            m.box(grass,x,2.841,z+s*(d*.5+.323),w*.836,5.274,.401,p)
            for a in range(14):
                creeper(m,p,x+w*.751*(a/13.-.5),z+s*(d*.5+.62),5.674,.994,3.843+noise(j*97+a),j*823+a,fern if a%4==1 else vine)
    heritageBuilding(b,137932,p,-40.,45.781,13.493,65.657,8.993,'THE  ASSEMBLY')
    drillHall(b,p)
    b.end()

def archLight(b,q,w,sillY,apex,rise,depth=-.163):
    """Recessed fanlight and radiating masonry over vertical jambs."""
    m,f=b.m,b.f
    h=apex-rise
    wall(m,lobby,q,w,sillY,h,depth)
    for side in (-1,1):
        m.box(lime,side*(w*.5+.115),(h+sillY)*.5,depth-.018,.247,h-sillY,.236,q)
    def ring(t,v):
        a=t*pi
        return q((w*.5+v)*cos(a),h+(rise+v)*sin(a),depth-.057)
    for i in range(16):
        a=i/16;b0=(i+1)/16
        m.polygon(lobby,q(0,h,depth),ring(a,0),ring(b0,0))
        m.polygon(lime,ring(a,0),ring(a,.241),ring(b0,.241),ring(b0,0))
        f.rod(shutters,ring(a,0),ring(b0,0),.047)
        if i%2==1:f.rod(pewter,ring(a,.041),ring(a,.229),.011)
    for t in range(-3,4):
        x=t*w*.125
        f.box(shutters,x,(h+sillY)*.5,depth-.088,.033,h-sillY,.049,q)
        f.rod(shutters,q(x,h,depth-.087),q(x,h+rise*sqrt(1-(t/4)**2),depth-.087),.018)
    m.box(shutters,0,h,depth-.083,w,.077,.058,q)

def drillHall(b,p):
    # The former volunteer drill hall (1933) has no separate OSM shell.
    # Its long walls follow the gap in the surveyed canopy directly
    # north of the command block. The wide, low front faces Beach Road.
    k,m,f=b.k,b.m,b.f
    q=corner(p,-46.973,-23.64,-pi*.5)
    for i,(w,a,d,h) in enumerate([(34.671,0.,4.544,3.479),
             (22.91,.108,5.933,7.138),(19.498,.215,42.187,10.971)]):
        g=rect(q,w,d-a,0,(a+d)*.5)
        k.shaft(lime,g,-.178 if not i else (3.45 if i==1 else -.217),h,granite)
        volume(g,h)
        sill(m,shutters,q,w+.12,h-.091,.165,.33,a,end=True)
        for sign in (-1,1):
            x=sign*(w*.5-.844)
            if not i:archLight(b,corner(q,sign*14.413,0),2.656,.117,2.855,1.352)
            if i==1:
                wall(m,shutters,q,.914,4.437,6.511,-.053,x)
                wall(m,warm,q,.78,4.51,6.435,-.091,x)
                for j in range(-2,3):mullion(f,shutters,q,x+j*.128,4.513,6.432,.017,.016,-.111)
                for j in range(7):sill(f,shutters,q,.78,4.66+j*.261,.026,.018,-.11,x)
            if i:
                x=sign*6.234
                f.box(pewter,x,h-1.933,a-.064,.126,.496,.171,q)
                f.box(daylight,x,h-1.946,a-.172,.092,.288,.048,q)
    # Main ridge, triangular gable and small finial.
    for d in (.215,42.187):
        k.polygon(lime,q(-9.749,10.971,d),q(9.749,10.971,d),q(0,14.566,d))
    for s in [-1,1]:
        k.polygon(feldspar,q(s*9.978,10.928,.401),q(0,14.531,.401),
                  q(0,14.531,42.091),q(s*9.978,10.928,42.091))
        r=corner(q,s*9.745,22.064,s*pi*.5)
        for j in range(-4,5):
            x=j*3.817
            wall(m,smalt,r,2.482,4.095,9.447,-.043,x)
            for i in (-1,0,1):mullion(m,shutters,r,x+i*.638,4.118,9.464,.084,.096,-.064)
            for y in (5.71,7.723):sill(m,shutters,r,2.481,y,.11,.091,-.055,x)
    volume(rect(q,12.826,41.61,0,21.145),13.774,10.922)
    m.rod(shutters,q(0,13.777,.387),q(0,18.38,.387),.069,.042,8,True)
    m.box(lime,0,13.872,.049,.577,.826,.54,q)
    # Art Deco stepped centre and narrow leaded window.
    for w,t,d in ((7.148,4.062,-.071),(6.783,11.691,-.089),(4.958,11.981,-.122),(2.544,12.227,-.159)):
        k.box(lime,0,t*.5,d,w,t,.619,q)
        # Top an individual step with the dark coping strip. Do not
        # continue it across the centre of the tall, uninterrupted window.
        nextW=6.783 if w>7. else 4.958 if w>6. else 2.544 if w>3. else 0.
        if nextW:
            for s in (-1,1):
                sill(m,shutters,q,(w-nextW)*.5+.132,t-.063,.066,.418,d-.314,s*(w+nextW)*.25)
        else:sill(m,shutters,q,w+.137,t-.063,.066,.418,d-.314)
        if w>6:
            for s in (-1,1):
                h0=3.422 if w>7 else 4.01
                m.box(shutters,s*w*.497,(t+h0)*.5,d-.331,.329,t-h0,.111,q)
    wall(m,shutters,q,1.962,.167,10.817,-.514)
    for y0,y1 in ((.712,2.593),(3.57,6.972),(8.764,10.41)):
        for i in (-1,0,1):
            x=i*.486
            wall(m,cyan,q,.316,y0,y1,-.561,x)
            wall(f,diffuser,q,.071,y0+.084,y1-.073,-.581,x)
            for y in (y0+.289,y1-.29):sill(f,pewter,q,.327,y,.062,.042,-.571,x)
    for s in (-1,1):
        for i in (0,1,2):mullion(m,shutters,q,s*(3.79+i*.734),.982,1.503,.113,.116,-.047)
        m.box(pewter,s*1.644,2.947,-.429,.035,5.873,.031,q)
        # Low, clipped shrubs keep the tall strips of glass unobstructed.
        m.box(granite,s*7.73,.182,-1.977,10.13,.407,1.366,q)
        volume(rect(q,10.146,1.38,7.73*s,-1.977),.397)
        m.box(grass,s*7.73,.486,-1.977,10.023,.319,1.276,q)
        plant(q,s*7.426,.427,-1.814,2,.419,.641)
        plant(q,s*11.693,.403,-1.882,3,.356,.493)
        for j in range(14):
            x=s*(2.973+j*.728)
            plant(q,x,.384,-1.876+noise(91+j)*.293,5,.697,.835)
            if j%3==1:plant(q,x,.435,-2.346,17,.364,.381)
        for x in [1.294,5.964,9.784]:
            m.box(steel,x*s,.2,-.974,.446,.367,.157,q)
            m.box(daylight,x*s,.402,-.974,.379,.033,.118,q)
    # Modern foyer along the inner pedestrian spine.
    t=corner(q,0,42.187,pi)
    b.k.box(lobby,0,4.122,-.191,12.131,8.002,.352,t)
    for j in range(-4,5):mullion(m,brightMetal,t,j*1.512,.014,8.131,.063,.329,-.326)
    k.box(onyx,0,3.779,-1.016,10.177,.326,2.383,t)
    f.box(daylight,0,3.651,-2.213,9.816,.043,.084,t)
    signs('G R A N D   B A L L R O O M',t,4.511,-.788,8.698,.525)
    view('drillHall',world(q,1.65,1.842,-29.282),world(q,0,6.812,.746),47.)
    view('hallPortal',world(q,-.832,1.842,-12.519),world(q,.89,6.071,.044),59.)

def heritageBuilding(b,key,p,x,z,w,d,h,label,blueRoof=False):
    q=corner(p,x,z,-.0358 if key==137930 else 0.)
    k,m,f=b.k,b.m,b.f
    g=rect(q,w,d)
    k.shaft(brick if blueRoof else lime,g,-.33,h,granite)
    volume(g,h)
    r0=rect(q,w+2.063,d+2.127)
    m.cap(lime,r0,h-.085)
    r1=rect(q,w*.527,d-w*.421)
    r2=rect(q,w*.514,d-w*.437)
    roof=rect(q,.281,d-w*.883)
    if blueRoof:
        join(k,patina,r0,h-.087,r1,h+1.71)
        join(k,lime,r1,h+1.71,r2,h+2.715)
        join(k,patina,r2,h+2.71,roof,h+4.213)
        k.cap(lime,roof,h+4.207)
        volume(r2,h+4.184,h)
    else:
        join(k,feldspar,r0,h-.087,roof,h+3.753)
        k.cap(feldspar,roof,h+3.753)
        volume(r2,h+3.694,h)
        # Fine clay tile courses cast their own shadows on the glazed
        # surface. End gables stop below the main ridge.
        for side in (-1,1):
            for j in range(1,13):
                t=j/13
                x=side*mix((w+2.063)*.5,.14,t)
                y=h+mix(-.069,3.766,t)
                v=.5*mix(d+2.127,d-w*.883,t)-.23
                f.rod(brick,q(x,y,-v),q(x,y,v),.045)
    for t,span,a in faces(g):
        assembly=key==137932 and span>20.
        n=max(3,round(span/(3.452 if blueRoof else 3.058)))
        sill(k,lime,t,span+.16,h-.137,.811,.264)
        sill(k,granite,t,span,.178,.127,.54)
        sill(m,lime,t,span,h*.47,.323,.175)
        for j in range(n):
            x0=span*((j+.5)/n-.5)
            if assembly and abs(x0)<2.44:
                if x0>.012:continue
                archLight(b,t,2.685,.146,3.327,1.461,-.227)
                m.box(lime,0,4.175,-.757,11.58,.358,1.616,t)
                m.box(granite,0,4.782,-1.611,4.132,.765,.161,t)
                for s in [-1,1]:
                    m.box(lime,s*3.841,2.248,-.184,.446,4.294,.476,t)
                    m.box(lime,s*3.841,3.926,-.368,.681,.296,.871,t)
                    for Y in [4.436,5.247]:
                        m.box(shutters,s*3.924,Y,-1.611,3.731,.063,.053,t)
                    for j in range(5):m.box(steel,s*(2.057+j*.934),4.839,-1.611,.038,.861,.052,t)
                    wall(m,warm,t,1.11,5.714,8.133,-.061,s*.955)
                    for n0 in (-1,0,1):mullion(f,shutters,t,s*.955+n0*.374,5.694,8.167,.031,.093,-.091)
                signs('ASSEMBLY',t,4.774,-1.731,3.914,.516,0,'way')
                signs('J W    M A R R I O T T',t,.921,-2.061,6.012,.661)
                m.box(shutters,0,.599,-2.028,6.157,.115,.127,t)
                for s in (-1,1):
                    m.box(pewter,s*2.764,.393,-2.015,.117,.584,.121,t)
                    m.box(lime,s*5.843,3.674,-.093,.445,6.853,.293,t)
                for sign in [-1,1]:
                    m.box(basalt,sign*6.526,.213,-2.077,6.491,.411,1.274,t)
                    m.box(grass,sign*6.526,.498,-2.077,6.41,.437,1.153,t)
                    for j in range(9):plant(t,sign*(3.722+.693*j),.414,-2.137,5,.614,.518)
                    plant(t,sign*7.311,.414,-2.137,2,.293,.437)
                    volume(rect(t,6.492,1.279,sign*6.526,-2.077),.756)
                continue
            elif abs(x0)<1.9 and span>18.:
                if x0>0:continue
                door=corner(t,0,-.288)
                m.box(lobby,0,1.768,0,3.417,3.407,.133,door)
                m.box(onyx,0,3.59,-.947,5.447,.272,2.177,door)
                signs(label,door,3.847,-2.091,5.416,.452)
                levels=[h*.721]
            else:levels=[h*.255,h*.721]
            for y in levels:
                ht=h*.316
                span0=.886 if blueRoof else 1.316
                m.box(lime,x0,y,-.075,span0+.273,ht+.326,.22,t)
                m.box(shutters,x0,y,-.199,span0+.114,ht+.132,.103,t)
                m.box(smalt,x0,y,-.251,span0,ht,.047,t)
                f.box(lime,x0,y,-.292,.075,ht,.079,t)
                for s in (-1,1):f.box(lime,x0,y+.197*ht*s,-.293,span0,.059,.08,t)
                if key==137931:
                    for s in (-1,1):
                        angle=1.314 if y>4. else .097
                        shutter=corner(t,x0+s*.697,-.326,s*angle)
                        x1=-s*.316
                        m.box(lime,x1,y,0,.629,ht-.023,.072,shutter)
                        for j in range(10):
                            f.box(granite,x1,y+ht*(j/11-.414),-.041,.537,.036,.021,shutter)
                    sill(f,lime,t,1.439,y+ht*.5+.086,.39,.087,-.004,x0)
            m.box(lime,x0,h-.44,-.427,.162,.497,1.116,t)
    if blueRoof:
        for t,span,a in faces(r1):
            n=max(1,round(span/2.06))
            for j in range(n):wall(m,smalt,t,span/n-.16,h+1.82,h+2.559,-.086,span*((j+.5)/n-.5))
    if key==137931:
        for s in (-1,1):
            k.box(granite,s*8.399,.072,0,3.472,.14,d+4.,q)
            for i in range(7):
                z=(i-3)*7.288
                m.box(panel,s*8.014,.475,z,.733,.681,.753,q)
                plant(q,s*8.014,.728,z,17,.7,.951)
                volume(rect(q,.744,.758,s*8.014,z),.819)
def heritage():
    b=Building('South Beach / NCO Club',137930)
    heritageBuilding(b,137930,site(),-50.38,128.62,20.54,54.36,8.719,'THE  NCO  CLUB',True)
    b.end()
    b=Building('South Beach / former army quarters',137931)
    heritageBuilding(b,137931,site(),-38.121,-91.137,14.591,53.88,9.934,'SOUTH  BEACH  QUARTER')
    b.end()
def build():
    paired(False)
    paired(True)
    annex()
    wave()
    lanes()
    heritage()
    p=site()
    view('beachTowers',world(p,-118.,142.,336.),world(p,.07,97.807,5.),46)
    view('beachWave',world(p,-92.,97.,205.),world(p,-4.611,11.631,62.17),51)
    view('beachSteps',world(p,-6.83,2.161,129.438),world(p,-8.832,7.35,102.217),53)
    view('beachFront',world(p,-56.647,1.98,173.79),world(p,-6.,12.19,137.51),64)
    view('beachCourts',world(p,5.77,1.991,10.179),world(p,4.336,8.81,42.333),57)
    view('beachBistro',world(p,-6.44,1.874,132.131),world(p,-10.413,3.202,121.476),56)
    view('beachClub',world(p,-74.162,2.08,84.461),world(p,-50.774,7.617,111.941),55)
    view('assembly',world(p,-77.384,2.108,46.092),world(p,-42.319,5.816,45.781),38.)
    view('quarter',world(p,-53.71,1.874,-52.831),world(p,-40.931,6.128,-76.183),55.)
    view('ebbSix',world(p,-8.315,44.893,151.287),world(p,25.042,24.926,104.372),54.)
    view('beachPool',(-3123.13277,14.834,-2230.13019),(-3048.2583,15.644,-2180.1921),76.)
    view('beachHotel',(-3123.13277,14.834,-2230.13019),(-3048.2583,24.426,-2180.1921),48.)

