"""Raffles City. Two hotel wings, flared office tower and the round
Stamford landmark sit on a single podium that steps back at street level.
"""
from beach_hotel import *
concrete=surface('Stamford / ivory precast',0xD4CEC0,61,.714,.066)
mosaic=surface('Raffles City / cream mosaic shell',0xC6BFAF,61,.634,.141)
shadeGrey=surface('Stamford / shaded balcony infill',0x485353,62,.337,.346)
railGlass=surface('Raffles City / smoke glass',0x53605E,54,.124,.508)
darkBar=surface('Stamford / ribbed aluminium shade',0x4A4C48,62,.412,.393)
redStone=surface('Raffles City / pink-beige granite',0xBB9986,61,.623,.14)
def rc():
    return orient(137863,.595)

def rooms(b,g,lo,hi,n,origin,storey=1.,hotel=True,balcony=True):
    k,m=b.k,b.m
    # The guard and the back wall are concentric with the slab rather
    # than separate flat strips. The radius closes up at each mitre.
    outer=shrink(g,1.021,origin)
    dark=shrink(g,.958 if balcony else .982,origin)
    transom=shrink(g,1.013,origin)
    skin=glazing(smalt if hotel else silver,lo,hi,n)
    y=(hi-lo)/n
    for j,((a,c),(d,e),(u,v)) in enumerate(zip(pairs(dark),pairs(outer),pairs(transom))):
        q,w,angle=edgePoint(a,c)
        f,span,o=edgePoint(d,e)
        if span<.18:continue
        wall(k,skin,q,w,lo,hi)
        nframes=max(1,round(span/3.217))
        for l in range(nframes):
            x=span*(l/nframes-.5)
            if balcony:
                m.box(concrete,x,(lo+hi)*.5,.531,.213,hi-lo,1.087,f)
                wall(m,steel,q,.083,lo,hi,-.031,w*((l+.51)/nframes-.5))
            elif w>1:
                mullion(k,concrete,f,x,lo,hi,.391,.052,.272)
                mullion(m,steel,q,w*((l+.538)/nframes-.5),lo,hi,.097,.096,-.053)
        if not balcony:
            k.box(mosaic,-span*.5+.243,(lo+hi)*.5,.176,.538,hi-lo,.482,f)
        for n0 in range(n):
            h=lo+n0*y
            t=h+.324*storey
            if balcony:
                k.polygon(concrete,(d[0],h,d[1]),(d[0],t,d[1]),(e[0],t,e[1]),(e[0],h,e[1]))
                m.polygon(under,(d[0],h,d[1]),(e[0],h,e[1]),(c[0],h,c[1]),(a[0],h,a[1]))
                m.polygon(cover,(d[0],t,d[1]),(a[0],t,a[1]),(c[0],t,c[1]),(e[0],t,e[1]))
                k.polygon(shadeGrey,(u[0],t,u[1]),(u[0],h+.973,u[1]),(v[0],h+.973,v[1]),(v[0],t,v[1]))
                m.polygon(pewter,(u[0],h+.974,u[1]),(u[0],h+1.053,u[1]),(v[0],h+1.053,v[1]),(v[0],h+.974,v[1]))
            else:
                sill(k,mosaic if hotel else concrete,f,span+.02,h+.61,.421,1.193,.377)
                sill(m,darkBar,f,span,h+1.273,.132,.119,.053)
    k.cap(under,g,lo)
    k.cap(cover,g,hi)

def stamford():
    b=Building('Raffles City / Swissôtel The Stamford',139043,trim=1136,detail=428)
    k,m,f=b.k,b.m,b.f
    p=corner(rc(),28.89,54.849)
    # D-shaped in plan. The cylindrical side looks onto Stamford Road
    # while the two flat sides return to the point above the pool deck.
    g=shape(p,[(26.13*cos(t),26.13*sin(t)) for t in [mix(-.143,pi+.149,j/24) for j in range(25)]]
            +[(-2.013,-28.01),(2.831,-27.894)])
    origin=p(0,0,0)[::2]
    low=29.879
    volume(g,225.98,low-.137)
    rooms(b,g,low,208.2,59,origin)
    for h in (31.09,58.4,112.6,171.9,207.53):
        for q,w,a in faces(shrink(g,1.029,origin)):
            sill(k,mosaic,q,w+.014,h,.139,.453)
    h1=208.2;h2=217.449
    # Separate the darker sky restaurants from the luminous rim.
    for q,w,a in faces(shrink(g,.978,origin)):
        b.curtain(q,w,h1,h2,3,shadow,alba,.223,.464,steel,1.416,.093,False)
    for q,w,a in faces(shrink(g,1.025,origin)):
        sill(k,basalt,q,w+.017,208.612,.167,.837)
        sill(m,daylight,q,w,209.084,.14,.127,-.112)
        sill(k,concrete,q,w+.027,217.745,.123,.629)
        mullion(m,concrete,q,-w*.499,208.86,217.69,.181,.091)
        wall(k,darkBar,q,w,217.9,224.877)
        for j in range(8):sill(m,slate,q,w,218.21+j*.79,.159,.371)
        sill(k,concrete,q,w+.023,225.232,.189,1.424)
        sill(m,whiteLed,q,w,225.861,.176,.087,-.173)
    k.cap(charcoal,shrink(g,1.024,origin),224.371)
    for a in (0.911,2.197):
        # Individually seated letters follow a broad chord of the drum.
        name='SWISSÔTEL'
        for i,ch in enumerate(name):
            t=a-(i-(len(name)-1)*.5)*.092
            r=corner(p,27.088*cos(t),27.088*sin(t),t+pi*.5)
            signs(ch,r,221.46,-.073,2.376 if ch!='I' else 1.469,3.848,0,'way')
    roofEquipment(b,p,224.348,21.993,15.91)
    for i in (0.,1.17,2.95):
        b.antenna(p,18.63*cos(i),224.427,18.63*sin(i),7.279)
    b.end()
    view('stamford',world(p,129.,97.,231.),world(p,-4.,114.,.6),54)
    view('stamfordSuite',world(p,38.,236.,65.),world(p,-2.,201.,4.),47)
    view('stamfordRoad',world(p,-59.28,2.211,73.676),world(p,-20.11,25.082,16.913),66)
def office():
    b=Building('Raffles City / office tower',137866,trim=956)
    p=corner(rc(),-64.311,2.914,pi*.25)
    g=ring(137866)
    volume(g,158.,29.712)
    origin=p(0.,0.,0.)[::2]
    rooms(b,g,29.817,152.242,35,origin,hotel=False,balcony=False)
    for q,w,a in faces(g):
        louver(b,q,w,152.067,157.048)
        sill(b.k,concrete,q,w+.34,157.516,.483,.944)
        if w>12.:
            # Corner grooves between the vertical IBM-era panels.
            v=round(w/3.067)
            for i in range(v+1):
                x=w*(i/v-.5)
                mullion(b.k,mosaic,q,x,29.857,157.982,.717,.624)
                mullion(b.m,darkBar,q,x+.228,30.237,157.113,.075,.181,-.653)
    b.k.cap(rim,shrink(g,.998,origin),156.373)
    roofEquipment(b,p,156.463,19.6,18.)
    b.end()
    view('rafflesCityTower',world(p,-142.,93.,88.),world(p,-4.,116.,.6),49)

def fairmont():
    b=Building('Raffles City / Fairmont',137865)
    p=rc()
    a=shape(p,[(-41.183,-40.26),(-19.52,-16.73),(-14.42,-17.01),(7.91,-39.78),
               (7.63,-43.72),(-13.83,-67.213),(-18.057,-66.767),(-41.62,-44.03)])
    o=corner(p,36.94,-41.789)
    rounded=shape(o,[(24.13*cos(t),24.13*sin(t)) for t in [mix(-1.695,1.752,j/21.) for j in range(22)]]
                  +[(-26.184,1.87),(-25.969,-1.996)])
    for idx,(g,x) in enumerate([(a,-16.94),(rounded,36.949)]):
        z=-41.792
        P=corner(p,x,z)
        origin=p(x,0,z)[::2]
        rooms(b,g,29.869,86.738,19,origin,hotel=True,balcony=True)
        volume(g,88.,29.833)
        q=shrink(g,1.033,origin)
        for f,w,t in faces(q):
            sill(b.k,concrete,f,w+.071,86.787,.166,.843)
            sill(b.m,daylight,f,w,86.968,.147,.079,-.281)
            sill(b.m,basalt,f,w+.078,87.446,.132,.528)
        roofEquipment(b,P,86.755,16.227,12.287)
        if idx==1:
            signs('Fairmont',corner(P,24.981,0,pi*.5),83.23,-.386,12.74,3.751,0.,'serif')
    q=rect(p,5.16,4.773,9.209,-41.713)
    b.k.shaft(shadow,q,30.,84.24)
    volume(q,84.24,29.9)
    b.end()
    view('fairmont',world(p,146.,72.,-122.),world(p,12.,64.,-45.),46)
def pool(p,b,x,z,r):
    q=corner(p,x,z)
    k,m,f=b.k,b.m,b.f
    k.shaft(cover,drum(q,r+3.274),29.963,30.239)
    k.shaft(blue,drum(q,r),30.255,30.413,water)
    join(m,alba,drum(q,r),30.427,drum(q,r+.427),30.429)
    for i in range(12):
        t=i*pi/6
        a=r+2.247
        base=corner(q,cos(t)*a,sin(t)*a,t+pi*.5)
        if i%4==0:
            k.rod(pewter,base(0.,30.233,0.),base(0.,33.093,0.),.069)
            k.rod(alba,base(0.,32.56,0.),base(0.,33.083,0.),1.728,.17,9,True)
            continue
        f.box(teak,0,30.453,0,.962,.179,2.058,base)
        f.box(lime,0,30.613,.228,.872,.14,1.658,base)
        f.box(alba,0,30.741,-.701,.863,.397,.324,base)
    volume(drum(q,r+3.31),30.258,29.97)
def mall():
    b=Building('Raffles City / Shopping Centre',137863,trim=652,detail=263)
    p=rc()
    k,m,f=b.k,b.m,b.f
    g=ring(137863)
    G=shrink(g,.911,p(-11.,0,1.)[::2])
    origin=p(-11.,0.,0.)[::2]
    b.base(G,-.238,9.817,lobby,brightMetal,7.582,True)
    volume(G,9.853)
    volume(g,30.011,9.616)
    # Street colonnade, bronze reveals and new storefront glazing.
    k.cap(under,g,9.631)
    for i,(q,w,a) in enumerate(faces(g)):
        dia=.616
        if w>6.69:
            for j in range(max(1,round(w/8.106))):
                x=w*((j+.5)/round(w/8.106)-.5)
                if abs(x)<3.67:continue
                k.rod(concrete,q(x,-.142,1.82),q(x,9.731,1.82),dia,dia*.959,10)
                m.rod(basalt,q(x,-.162,1.82),q(x,.83,1.82),dia*1.04,dia*1.067,10)
                volume(rect(q,1.213,1.221,x,1.82),9.716)
        b.curtain(q,w,9.579,17.301,2,railGlass,rim,.137,.749,steel,1.862,.09)
        sill(k,mosaic,q,w+.041,17.515,.298,.692)
        wall(k,redStone,q,w,17.484,29.873)
        for y in (19.02,24.577,29.74):sill(k,concrete,q,w+.091,y,.381,.448)
        n=max(1,round(w/2.758))
        for j in range(n):
            x=w*(j/n-.5)
            mullion(m,concrete,q,x,17.938,29.612,.229,.217)
        if w>16.75:
            m.box(onyx,0,12.542,-.231,w*.726,3.052,.339,q)
            signs('R A F F L E S   C I T Y',q,12.685,-.471,min(w*.651,25.567),1.647,0,'serif')
            m.box(brightMetal,0,8.854,-.78,w+.29,.326,2.31,q)
            m.box(whiteLed,0,8.668,-1.87,w,.065,.073,q)
        if w>30.:
            for s in (-1,1):
                x=s*w*.282
                t=corner(q,x,-.562)
                m.box(slate,0,22.037,0,12.73,7.423,.319,t)
                m.box(ochre,0,22.03,-.184,11.987,6.68,.104,t)
                signs('Raffles City',t,22.172,-.278,10.918,1.583,0,'serif')
            for j in range(9):
                x=w*((j+.5)/9-.5)
                f.box(steel,x,9.124,.386,6.437,.953,.426,q)
                f.box(daylight,x,8.563,.384,5.917,.109,.489,q)
    k.cap(cover,g,30.)
    b.roof(shrink(g,.984,origin),30.126,panel,.879)
    for x,z,r in [(-13.91,31.443,9.834),(7.241,11.453,10.243)]:pool(p,b,x,z,r)
    for j,(x,z) in enumerate([(-33.,33.),(-25.,46.),(-11.,50.),(4.,43.),(21.5,15.13),(-31.8,20.),(-10.83,9.1),(3.224,-7.633)]):
        foliage(b,p,x,30.412,z,7.76,3.11,239+j)
        plant(p,x+.617,30.513,z,3,.62,.667+.174*noise(j))
    # Convention roof, roof lights and the west equipment deck.
    for i in range(4):
        plantRoom(m,p,19.93,5.49,30.16,-58.24,31.541+8.64*i,1.978)
        k.box(brightPane,-47.3,30.79,-45.24+8.458*(i-1.5),17.691,1.32,6.383,p)
        for j in range(6):m.box(panel,-47.3+3.047*(j-2.5),31.464,-45.24+8.458*(i-1.5),.132,.13,6.649,p)
    b.end()
    view('rcPools',world(p,45.,124.,26.),world(p,-12.,31.,12.01),58)
    view('rcMall',world(p,-91.91,2.076,81.826),world(p,-61.32,12.81,70.007),62)
    view('cityHallMRT',world(p,7.11,1.932,98.741),world(p,-3.918,4.32,83.571),64)
def build():
    stamford()
    office()
    fairmont()
    mall()

