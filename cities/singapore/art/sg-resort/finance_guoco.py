"""Tanjong Pagar. Guoco Tower, City Room and a dated construction stage."""
from finance_harbour import *
from finance_sail import water
rust=surface('Weathering steel',0x855E48,62,.466,.38)
woodLining=surface('Bronze soffit',0x9C795A,62,.571,.27)
shutter=surface('Formwork screen',0x497885,62,.603,.151)
lifting=surface('Tower crane paint',0xD59435,62,.469,.217)
def guoco():
    b=Building('Guoco Tower',146512,[146509,146511,146513],trim=916)
    k,m,f=b.k,b.m,b.f
    base=ring(146512);office=ring(146509);home=ring(146511);hotel=ring(146513)
    P=orient(146512,-.107);p=orient(146509,-.104)
    # Ground-level double-height hall with a deep shaded setback towards
    # the park. The entrance canopy and glazed drum are separate elements.
    inner=shrink(base,.894)
    b.base(inner,-.423,10.764,lobby,steel,6.817,True)
    volume(inner,10.817)
    k.cap(woodLining,base,10.747)
    for side in (-1,1):
        q=corner(P,0,27.148*side,pi if side>0 else 0)
        for i in range(-7,8):
            x=i*7.387
            if -4.<x<4.:continue
            k.box(rim,x,5.379,1.32,.783,10.91,.921,q)
            m.box(basalt,x,.581,1.32,.904,1.377,1.071,q)
            volume(rect(q,.771,.908,x,1.32),10.782)
            m.box(daylight,x+3.18,10.649,.325,5.861,.142,.123,q)
        k.box(rim,0,5.38,.131,33.442,.518,7.39,q)
        m.box(steel,0,5.274,-3.617,33.568,.374,.28,q)
        signs('G U O C O    T O W E R',q,6.639,-.537,19.476,1.487)
    b.skin(base,10.733,30.,4,quartz,slate,.237,1.128,rim,1.496,.151)
    volume(base,30.,10.713)
    for q,w,a in faces(base):
        for i in range(1,round(w/4.178)):
            u=w*(i/round(w/4.178)-.5)
            mullion(k,champagne,q,u,10.75,30.,.139,.681)
        sill(k,rim,q,w,29.441,.382,1.27)
        sill(m,whiteLed,q,w,29.817,.419,.123)
    # The lower western volume is the Sofitel hotel, not a second
    # full-height office blade. The south-facing deck carries the pool.
    b.skin(hotel,30.,98.633,15,smalt,steel,.119,1.334,pewter,1.394,.092,False)
    b.roof(hotel,98.611,rim,1.265)
    volume(hotel,100.,30.)
    for q,w,a in faces(hotel):
        if w>30.:
            for i in range(1,14):mullion(k,champagne,q,w*(i/14.-.5),30.,98.619,.429,.514)
            k.box(slate,0,95.647,-.578,15.872,4.156,.247,q)
            signs('S O F I T E L',q,95.618,-.768,12.556,2.71)
    roofEquipment(b,orient(146513,-.104),98.633,20.749,9.877)
    hp=orient(146513,-.104)
    k.box(cover,0,30.218,27.,35.781,.403,14.279,hp)
    k.box(water,0,30.412,27.,29.086,.149,9.073,hp)
    volume(rect(hp,35.761,14.286,0,27.),30.536,29.91)
    for j in range(9):m.box(bone,(j-4)*3.232,30.653,33.124,1.188,.377,2.064,hp)
    for i in range(11):
        x=-54.682+i*4.732
        if x>-8.:continue
        foliage(b,P,x,30.521,24.752,4.334,3.474,i*12+37)
        if i%2:plant(P,x,30.797,24.716,3,.557,.648+noise(713+i)*.177)
    b.skin(office,30.,177.547,32,cobalt,marine,.092,.944,rim,1.471,.098)
    volume(office,177.602,29.963)
    for i,(q,w,a) in enumerate(faces(office)):
        n=round(w/4.483)
        for j in range(n+1):
            x=w*(j/n-.5)
            mullion(k,rim,q,x,30.,177.719,.189,.362)
            mullion(m,pewter,q,x+.154,30.,177.604,.079,.307)
        for y in (65.763,107.721,149.224,174.47):louver(b,q,w,y,y+1.789)
        for s in [-1,1]:
            mullion(k,pewter,q,s*(w*.5-.564),30.,177.562,1.16,.616)
            mullion(m,whiteLed,q,s*(w*.5-.112),31.557,177.462,.122,.647)
        if w>57.:
            k.box(marine,-.286*w,171.433,-.397,19.513,5.633,.438,q)
            signs('GUOCO TOWER',q,171.441,-.703,17.774,2.356,-.286*w)
    # The transition at 180 m leaves a full planted ledge beside the
    # short axis of the six-bedroom penthouse and residence floors.
    b.roof(office,177.56,steel,.793,True)
    k.box(panel,0,178.067,12.516,48.173,.531,13.549,p)
    k.box(water,0,178.318,12.493,46.543,.224,10.729,p)
    volume(rect(p,48.296,13.651,0,12.516),178.444,177.53)
    for j in range(10):
        x=(j-4.5)*5.428
        foliage(b,p,x,178.249,23.871,5.284,3.251,1959+j*7)
        if j%2==1:plant(p,x,178.38,23.831,3,.537,.527+.171*noise(j*82))
        m.box(bone,x,178.122,20.387,1.243,.533,2.349,p)
    centre=orient(146511,-.107)
    for j,(l,t,n) in enumerate([(177.469,235.584,15),(239.741,279.876,10)]):
        b.skin(home,l,t,n,smalt,steel,.143,.926,rim,1.313,.073)
        volume(home,t,l)
        for q,w,a in faces(home):
            for s in (-1,1):
                mullion(k,pewter,q,s*(w*.5-.819),l,t,1.732,.482)
            if w>45.:
                for i in range(9):
                    x=(i-4)*w/9.068
                    if i in (1,4,7):
                        for floor in range(n):
                            y=mix(l,t,floor/n)
                            sill(k,pewter,q,w*.089,y+.211,1.331,.383,-.226,x)
                            wall(m,glassFascia,q,w*.089,y+.362,y+1.362,-1.532,x)
                            sill(m,steel,q,w*.089,y+1.391,.313,.089,-1.272,x)
                    else:
                        mullion(k,pewter,q,x,l,t,.251,.417)
                    if i%3==1:
                        mullion(m,whiteLed,q,x+w*.053,l,t,.118,.422)
            else:
                for i in (-1,0,1):mullion(k,slate,q,i*w*.249,l,t,1.063,.473)
    mid=shrink(home,.74)
    k.shaft(lobby,mid,235.539,239.771,under)
    volume(mid,239.81,235.557)
    k.cap(under,home,239.753)
    for q,w,a in faces(home):
        for s in (-1,1):
            k.box(steel,s*w*.435,237.681,1.071,.571,4.26,.832,q)
        sill(k,grass,q,w*.979,236.209,.313,1.033)
        m.box(whiteLed,0,239.626,.119,w,.137,.112,q)
    # The crown, panoramic viewing ledge and recessed services sit
    # beneath a rectangular open steel grid aligned to the plan.
    peak=shrink(home,.924)
    b.base(peak,279.867,286.584,lobby,rim,4.436,False)
    volume(peak,286.773,279.813)
    k.cap(slate,peak,286.643)
    for q,w,a in faces(home):
        k.box(pewter,0,289.666,.206,w+.53,.811,.656,q)
        m.box(whiteLed,0,289.18,-.148,w,.163,.158,q)
        n=round(w/4.087)
        for j in range(n+1):
            x=w*(j/n-.5)
            k.box(steel,x,284.798,.339,.424,10.228,.578,q)
            m.rod(rim,q(x,286.381,2.433),q(x,289.449,.314),.12)
        volume(rect(q,w,.597,0,.287),290.031,279.883)
        lens(m,q,w*.449,290.089,.169,.162)
    k.box(lobby,5.223,280.194,13.745,10.728,.537,4.899,centre)
    rail(m,panel,centre,-.096,10.481,280.451,16.137)
    volume(rect(centre,10.796,4.927,5.223,13.745),280.517,279.843)
    roofEquipment(b,centre,286.652,22.741,13.61)
    b.end()
    view('guocoTop',(-3896.28,282.516,-135.261),(-4042.865,214.939,-226.82),52.)
def plaza():
    # Existing survey is a narrow shelter directly over the MRT exit.
    b=Building('Tanjong Pagar / City Room',146502,far=1349,trim=526,detail=183)
    p=orient(146502,-.129)
    g=rect(p,18.419,34.441)
    k,m,f=b.k,b.m,b.f
    pavement=rect(p,26.629,44.86,bevel=1.761)
    k.shaft(cover,pavement,-.417,.096,cover)
    volume(pavement,.096)
    for i in range(-5,6):
        m.box(granite,i*2.278,.097,0,.151,.011,44.764,p)
    for z in [-13.184,0.,13.184]:
        m.box(basalt,0,.099,z,26.595,.014,.234,p)
    for sign in [-1,1]:
        for j in [-1,1]:
            u=10.31*sign;v=j*8.611
            m.box(granite,u,.482,v,2.373,.831,8.874,p)
            m.box(grass,u,.934,v,2.16,.198,8.561,p)
            volume(rect(p,2.471,9.,u,v),.963)
            for idx in range(7):
                plant(p,u+.277*noise(99*idx),.943,v+1.16*(idx-3),5,.936,1.252)
            plant(p,u,1.041,v,3,.564,.724)
            m.box(steel,u-1.57*sign,.311,v,.371,.452,7.931,p)
            m.box(cedar,u-1.57*sign,.576,v,.78,.124,8.268,p)
            volume(rect(p,.711,8.254,u-1.57*sign,v),.618)
            for z0 in [-.246,0.,.246]:
                f.box(slate,u-1.566*sign+z0,.639,v,.025,.027,8.267,p)
    k.cap(lobby,g,15.723)
    volume(g,15.892,14.709)
    for s in [-1,1]:
        k.box(rust,s*9.056,15.263,0,.398,.919,34.669,p)
        k.box(rust,0,15.263,s*17.052,18.533,.919,.406,p)
        m.box(daylight,s*8.894,14.776,0,.097,.141,34.639,p)
        for d in [-1,1]:
            u=s*8.384;v=d*15.219
            k.box(rust,u,7.221,v,.529,15.273,.877,p)
            m.box(granite,u,.429,v,.799,1.142,.954,p)
            volume(rect(p,.631,.917,u,v),15.241)
            for j in [-1,1]:
                k.rod(rust,p(u,10.175,v),p(u-.361*s,14.948,v+j*2.09),.263,.211,4)
    for j in range(12):
        z=(j-5.5)*3.096
        k.box(rust,0,15.425,z,18.237,.568,.229,p)
        m.box(whiteLed,0,15.067,z,17.418,.107,.138,p)
        if j%2==1:m.box(steel,0,14.989,z,1.147,.591,.741,p)
    for i in range(14):
        x=(i-6.5)*1.321
        m.box(rim,x,15.689,0,.097,.184,34.427,p)
        for j in range(11):
            z=(j-5)*3.089
            f.box(navy,x,15.84,z,1.051,.086,2.763,p)
    b.end()
    view('guocoRoom',(-4080.319,3.74,-149.61),(-4084.848,8.792,-185.54),59.)


def crane(b,p,y0,h,d):
    k,m,f=b.k,b.m,b.f
    # The mast, lattice boom and wire ropes are physical members and
    # stay fixed at the construction stage depicted here.
    for s in (-1,1):
        for r in (-1,1):
            k.rod(lifting,p(1.073*s,y0,1.073*r),p(1.073*s,h,1.073*r),.204)
        k.rod(lifting,p(-9.85,h,.834*s),p(d,h,.834*s),.174)
        k.rod(steel,p(-9.85,h,.834*s),p(0,h+8.409,0),.081)
        for t in [.66,.977]:k.rod(steel,p(t*d,h,.834*s),p(0,h+8.409,0),.066)
    k.rod(lifting,p(0,h,0),p(0,h+8.539,0),.273,.168)
    k.rod(lifting,p(-9.85,h+1.472,0),p(d,h+1.472,0),.169)
    n=round((d+9.861)/2.367)
    for i in range(n):
        x=mix(-9.85,d,i/n);u=mix(-9.85,d,(i+1)/n)
        for s in [-1,1]:
            m.rod(lifting,p(x,h,.834*s),p((x+u)*.5,h+1.472,0),.093)
            m.rod(lifting,p(u,h,.834*s),p((x+u)*.5,h+1.472,0),.093)
        m.rod(lifting,p(u,h,.834),p(u,h,-.834),.093)
    levels=round((h-y0)/2.715)
    for j in range(levels):
        l=mix(y0,h,j/levels);t=mix(y0,h,(j+1)/levels)
        for i in range(4):
            q=corner(p,0,0,i*pi*.5)
            s=(-1)**(j+i)
            k.rod(lifting,q(-1.073*s,l,-1.072),q(1.073*s,t,-1.072),.097)
            k.rod(lifting,q(-1.073,t,-1.072),q(1.073,t,-1.072),.123)
    k.box(granite,-8.158,h-.575,0,3.34,2.68,2.713,p)
    for i in range(4):m.box(slate,-9.353+i*.777,h-.577,0,.074,2.696,2.753,p)
    k.box(shadow,1.119,h-2.132,-1.623,2.561,2.274,1.785,p)
    m.box(alba,1.119,h-.798,-1.623,2.771,.472,1.931,p)
    for r in [-.43,.43]:m.rod(steel,p(d*.748+r,h,0),p(d*.748,h-14.956,0),.038)
    m.box(lifting,d*.748,h-15.219,0,.916,.742,.343,p)
    lens(k,p,0,h+8.528,0,.232);lens(k,p,d,h+1.47,0,.152)
    volume(rect(p,2.212,2.216),h+8.633,y0)
    volume(rect(p,d+9.92,1.81,(d-9.85)*.5,0),h+1.529,h-.18)
def progress():
    # SOM's construction report documents the superstructure at L15.
    # The 305 m planning envelope from the GIS dataset is not completed.
    b=Building('The Skywaters / 15th-floor construction stage',146515,[146516,146517,146518,146519,146520],trim=779)
    k,m,f=b.k,b.m,b.f
    t=ring(146515)
    g=shrink(t,.945)
    k.shaft(granite,g,-.183,.31,basalt);volume(g,.331)
    for q,w,a in faces(g):
        k.box(alba,0,1.669,.145,w+.132,3.462,.279,q)
        volume(rect(q,w,.271,0,.146),3.421)
        m.box(steel,0,3.379,.116,w+.15,.132,.414,q)
        if w>31.:
            n=round(w/4.004)
            for j in range(n):m.box(rim,w*(j/n-.5),1.669,-.026,.106,3.356,.088,q)
            k.box(slate,0,1.729,-.116,24.931,2.671,.131,q)
            signs('THE    SKYWATERS',q,1.774,-.207,17.341,1.277)
    p=orient(146520,-.851)
    P=corner(p,0.,21.366)
    podium=rect(P,78.,64.,bevel=3.461)
    k.shaft(basalt,podium,.233,12.988,cover);volume(podium,13.)
    for q,w,a in faces(podium):
        if w<6.:continue
        for j in range(round(w/4.781)):
            x=w*(j/round(w/4.781)-.5)
            mullion(m,sandstone,q,x,.317,12.874,.516,.394)
        for y in [4.713,8.86,12.924]:sill(k,shutter,q,w,y,.579,1.47)
    for i in range(12):
        y=13.+i*5.07
        g=rect(p,74.21,61.373 if i<9 else 46.53,0,21.324 if i<9 else 14.27,2.064)
        k.shaft(granite,g,y+4.6,y+5.075,cover)
        k.cap(under,g,y+4.601)
        volume(g,y+5.077,y)
        for q,w,a in faces(g):
            if w<7.:
                if i>=9:wall(k,shutter,q,w+.461,y,y+5.046,-.617)
                continue
            n=round(w/7.43)
            for j in range(n):
                x=w*((j+.5)/n-.5)
                k.box(sandstone,x,y+2.309,1.611,1.014,4.696,1.14,q)
            if i<6:wall(k,dock,q,w,y,y+4.757,.347)
            elif i>8:
                k.box(shutter,0,y+2.671,-.616,w,5.065,.329,q)
                for j in range(n*2):m.box(steel,w*(j/(2*n)-.5),y+2.666,-.896,.112,5.063,.169,q)
            else:
                m.box(orange,0,y+1.117,.146,w,.153,.127,q)
            sill(k,orange if i>=9 else granite,q,w,y+4.819,.874,.387)
    head=rect(p,22.3,13.31,0,6.72)
    k.shaft(sandstone,head,12.874,80.763,granite);volume(head,80.741,12.68)
    for q,w,a in faces(head):
        m.box(lifting,0,78.296,-.349,w,4.228,.696,q)
        n=round(w/.955)
        for j in range(n):
            x=w*(j/n-.5)
            m.box(steel,x,79.817,-.641,.079,6.128,.263,q)
    crane(b,corner(p,18.869,6.435,-.357),73.786,108.418,37.3)
    crane(b,corner(p,-23.781,27.457,2.62),73.89,98.144,28.893)
    for j in range(12):
        u=(j%6-2.5)*9.117
        v=-4.171 if j<6 else 33.42
        for n in range(3):
            m.box(woodLining if j%3 else shutter,u+.11*n,74.106+.247*n,v,6.716,.214,2.538,p)
        if j%2:
            for n in range(-4,5):
                f.rod(rust,p(u-2.93,74.863,v+n*.193),p(u+2.93,74.863,v+n*.193),.078)
    for q,w,a in faces(g):
        if w<6.:continue
        m.box(orange,0,75.169,0,w,.172,.183,q)
        for j in range(round(w/2.513)):
            m.box(rim,w*(j/round(w/2.513)-.5),74.516,0,.116,1.369,.121,q)
    b.end()
    view('shentonWorks',(-3750.798,123.549,-124.374),(-3886.842,80.61,-91.532),48.)
def build():
    guoco()
    plaza()
    progress()

