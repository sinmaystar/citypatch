"""KPF's commercial cluster at the south-west end of Marina Bay."""
from finance_common import *
from finance_spring import foliage
blueLine=surface('Standard Chartered / blue sign enamel',0x2197C2,66,.312,.07)
greenLine=surface('Standard Chartered / fresh green enamel',0x48BB68,66,.342,.067)
marine=surface('Dark blue shadow box',0x294A5C,62,.295,.45)
pewter=surface('Dull silver framing',0x93A7AE,62,.28,.56)
def rooftopCradle(k,p,x,z,y,a):
    # Counterweight, articulated jib, hanging two-man basket and cables.
    q=corner(p,x,z,a)
    k.box(rim,0,y+.468,0,2.272,.837,2.225,q)
    k.rod(steel,q(0,y+.773,0),q(0,y+2.239,0),.492,.404,8,True)
    k.box(brightMetal,0,y+2.481,-1.213,.634,.536,6.793,q)
    k.box(slate,0,y+2.512,1.516,1.137,1.091,1.608,q)
    k.box(rim,0,y+2.431,-4.617,3.193,.356,.419,q)
    for u in [-1,1]:
        k.rod(jamb,q(u*1.438,y+2.413,-4.642),q(u*1.438,y+1.261,-4.642),.033)
    k.box(pewter,0,y+1.118,-4.663,3.515,.519,.83,q)
def logo(b,p,y,name,scale=1.,x0=0.,depth=-.612):
    k=b.k
    P=corner(p,x0,depth)
    def q(x,h,z=0.):return P(x*scale,y+h*scale,z)
    if name=='DBS':
        k.box(signRed,8.*scale,y,0,5.111*scale,5.111*scale,.171,P)
        for j in range(4):
            a=pi*j/2.
            pts=[q(8.+x*cos(a)-v*sin(a),x*sin(a)+v*cos(a),-.109) for x,v in [(0.,.0),(.562,.562),(2.188,2.189),(-.47,.542)]]
            k.polygon(whiteLed,pts[0],pts[2],pts[3])
            k.polygon(whiteLed,pts[0],pts[1],q(8.-1.78*sin(a),1.78*cos(a),-.109))
        signs('DBS',P,y,-.122,13.16*scale,6.28*scale,-2.681*scale,'way')
    elif name=='HSBC':
        k.box(whiteLed,6.821*scale,y,0,5.21*scale,5.21*scale,.162,P)
        for u in [-1,1]:
            k.polygon(signRed,q(6.821-2.583*u,2.584,-.112),q(6.821-2.583*u,-2.584,-.112),q(6.821-5.154*u,0,-.112))
            k.polygon(signRed,q(6.821,0,-.107),q(6.821+u*2.607,2.601,-.107),q(6.821+u*2.607,-2.606,-.107))
        signs('HSBC',P,y,-.122,14.42*scale,5.546*scale,-6.1*scale,'serif')
    elif name=='Standard Chartered':
        for z,h,label in [(-.11,1.437,'Standard'),(-.11,-1.397,'Chartered')]:
            signs(label,P,y+h*scale,z,14.92*scale,3.356*scale,-2.814*scale,'light')
        for s,c in [(1,blueLine),(-1,greenLine)]:
            k.rail(c,14,.593*scale,lambda u:q(8.13+1.583*sin((u-.14)*1.843*pi),s*(1.339+3.891*(u-.5)),-.226))
    else:signs(name,P,y,-.115,22.86*scale,3.531*scale,0,'way')
def louver(b,p,w,l,t):
    sill(b.k,slate,p,w,(t+l)*.5,.269,t-l)
    n=max(2,round((t-l)/.411))
    for i in range(n):sill(b.m,pewter,p,w,mix(l,t,(i+.519)/n),.087,.119,-.279)
def roofEquipment(b,q,y,width=24.6,depth=11.61):
    b.m.box(charcoal,0,y+.231,.134,width+.788,.372,depth+.236,q)
    for i in [-1,1]:
        plantRoom(b.m,q,width*.943,depth*.374,y+.416,0,i*.246*depth,2.046)
    for j in (-1,1):
        b.antenna(q,width*.44*j,y,depth*.54,4.973)
        rooftopCradle(b.f,q,j*width*.563,-depth*.527,y,-.63*j)
lantern=surface('LeVeL33 / lantern glass',0x7293A3,47,.208,.452)
def terrace33(b,g,p):
    k,m=b.k,b.m
    # The sloping, luminous roof has a steel grille on the bay-facing
    # blade. The adjacent roof deck sits behind its translucent screen.
    low=173.951
    x,z=p(0,0,0)[::2]
    def head(a):
        u=(a[0]-x)*cos(.345)+(a[1]-z)*sin(.345)
        return 186.-10.431*clamp((u+14.2)/42.9)
    k.cap(slate,shrink(g,.978),174.139)
    for i,(a,c) in enumerate(pairs(g)):
        q,w,t=edgePoint(a,c)
        start=head(a);end=head(c)
        facing=cos(t-.345)>.91
        def post(u,r=0,shift=0.):return q(w*(u-.5),mix(start,end,u)+r,shift)
        if facing or abs(cos(t-.345))<.183:
            k.polygon(lantern if facing else dock,q(-w*.5,low,0),post(0),post(1),q(w*.5,low,0))
        else:
            k.polygon(steel,q(-w*.5,low,0),post(0),post(1),q(w*.5,low,0))
        for j in range(1,4):
            v=j/4
            m.rod(smoke,blend(q(-w*.5,low,0),post(0),v),blend(q(w*.5,low,0),post(1),v),.072)
        n=max(1,round(w/1.733))
        for j in range(n):
            u=j/n
            m.rod(steel,q(w*(u-.5),low,-.032),post(u,0,-.032),.09)
            if j%3==0:
                k.rod(pewter,q(w*(u-.5),low,.164),post(u,.076,.164),.236)
                if w>7.:
                    m.rod(rim,q(w*(u-.5),low,2.863),post(u,-.317,.134),.111)
            v=(j+.5)/n
            volume(rect(q,w/n,.491,w*(v-.5),.184),mix(start,end,v),low)
        k.rod(pewter,post(0.),post(1.),.245)
        m.rod(whiteLed,post(0.,-.244,-.117),post(1.,-.244,-.117),.084)
        if w>27. and facing:
            k.box(marine,-.26*w,178.07,-.234,17.271,6.656,.43,q)
            logo(b,q,178.251,'Standard Chartered',.702,-.26*w,-.511)
        if start>185.1:lens(m,q,-w*.5+.137,start,0.)
    roofEquipment(b,p,174.181,27.847,13.607)
    plantRoom(m,p,10.37,6.716,174.194,-9.084,14.859,2.434)
    for j in range(6):
        m.box(navy,j*3.948-8.572,174.692,-13.195,3.871,.207,4.573,p)
        m.box(pewter,j*3.948-8.572,174.853,-13.195,.093,.165,4.626,p)


def mbTower(number):
    # CTBUH's architectural heights replace the identical 245 m defaults.
    key,top,storeys,heading,label={1:(144507,186.,33,.345,'Standard Chartered'),
        2:(145751,245.,50,.558,'HSBC'),3:(145750,240.,46,.132,'DBS')}[number]
    g=ring(key);p=orient(key,heading)
    b=Building('Marina Bay Financial Centre / '+str(number),key,[145756,145757,145765,145766] if number==3 else [])
    k,m,f=b.k,b.m,b.f
    b.base(shrink(g,.851),-.442,13.987,lobby,pewter,6.569,True)
    volume(shrink(g,.852),14.)
    k.cap(under,g,13.938)
    for i,(q,w,a) in enumerate(faces(g)):
        if w<20.:continue
        n=max(3,round(w/9.542))
        for j in range(n):
            x=w*((j+.5)/n-.5)
            if abs(x)<4.:continue
            k.rod(pewter,q(x,-.271,1.851),q(x,14.02,1.851),.742,.742,10)
            m.rod(granite,q(x,-.424,1.851),q(x,.884,1.851),.813,.827,10,True)
            volume(rect(q,1.313,1.313,x,1.851),13.975)
            m.box(daylight,x,13.87,1.756,.183,.146,4.614,q)
        if cos(a-heading)>.76:
            k.box(pewter,0,5.962,1.318,min(w,25.698),.571,5.973,q)
            m.box(rim,0,5.838,-1.761,min(w,25.78),.241,.217,q)
            m.box(daylight,0,5.701,-1.776,min(w,25.78),.061,.226,q)
            signs('M A R I N A   B A Y    |    '+str(number),q,6.817,1.873,17.68,1.438)
    for base,high,n in [(13.943,174.,31)] if number==1 else [(13.943,230.,48)] if number==2 else [(13.943,217.973,42)]:
        volume(g,high,base)
        for i,(q,w,a) in enumerate(faces(g)):
            b.curtain(q,w,base,high,n,dock if number==1 else cobalt,marine,.142,.96,pewter,1.515,.063,False)
            for j in range(n):
                y=mix(base,high,j/n)
                sill(m,steel,q,w,y+.743,.119,.097,-.147)
                if not j%2 and w>20.:sill(m,pewter,q,w,y+1.013,.196,.054,-.158)
            if w>9.:
                for s in (-1,1):
                    mullion(k,glassFascia,q,s*(w*.5-.324),base,high,.643,.397)
                    mullion(m,pewter,q,s*(w*.5-.615),base,high,.132,.416)
                for j in range(1,round(w/7.483)):
                    x=(j/round(w/7.483)-.5)*w
                    mullion(m,pewter,q,x,base,high,.122,.27)
            for j in ([12,23] if number==1 else [14,29,41] if number==2 else [14,29]):
                y=mix(base,high,j/n)
                louver(b,q,w,y-.121,y+1.951)
                if w>20.:sill(m,whiteLed,q,w,y-.161,.141,.089,-.279)
            if number==3:
                sill(k,glassFascia,q,w,217.214,.321,1.47)
            if number==1 and cos(a-heading)>.72:
                # Recessed LeVeL33 terrace above the standard floor grid.
                sill(k,rim,q,w,168.87,1.895,.554)
                rail(m,pewter,q,-w*.484,w*.484,169.146,-1.832,.065,2.663)
                for j in range(5):
                    x=(j-2)*w*.164
                    m.box(cedar,x,169.647,-1.412,w*.109,.957,.638,q)
                    m.box(grass,x,170.247,-1.412,w*.107,.543,.686,q)
                signs('LeVeL33',q,171.785,-.434,8.711,2.257)
        k.cap(cover,g,high)
    if number==1:
        terrace33(b,g,p)
        b.end()
        return
    crowns=[(g,230.,245.,3)] if number==2 else [
        (ring(145757),217.973,240.,3),(ring(145766),217.973,238.,3)]
    for c,(h,l,t,n) in enumerate(crowns):
        # A separate outer penthouse screen masks cooling towers while
        # preserving the open gap and stepped ends of the roof.
        topGlass=t-(8.79 if number==1 else 10.739)
        if topGlass>l+.333:
            b.skin(h,l,topGlass,n if number==3 else 1,cobalt,marine,.13,.893,pewter,1.518,.074,False)
        else:topGlass=l
        volume(h,t,l)
        for q,w,a in faces(h):
            wall(k,glassFascia,q,w,topGlass,t)
            louver(b,q,w,topGlass+.198,topGlass+2.385)
            for j in range(1,max(1,round(w/1.527))):
                x=w*(j/max(1,round(w/1.527))-.5)
                mullion(m,steel,q,x,topGlass,t,.092,.214)
            for y in [t-1.143,t-.413,t-.051]:
                sill(k,pewter if y>t-.8 else marine,q,w,y,.271,.16)
            sill(m,whiteLed,q,w,t-.677,.212,.103,-.136)
            if w>6.:
                lens(m,q,w*.473,t+.091,.123,.167)
                mullion(k,pewter,q,-w*.5+.128,topGlass,t,.312,.274)
            if w>30. and ((number!=3 and abs(cos(a-heading))>.953) or
                (number==3 and not c and cos(a-heading)>.956) or
                (number==3 and c and (cos(a-heading)<-.932 or sin(a-heading)>.95))):
                logo(b,q,t-4.397,label,.941 if number==1 else 1.037,x0=-w*.055)
        cap=shrink(h,.981)
        k.cap(charcoal,cap,t-3.716)
        for q,w,a in faces(cap):
            wall(m,steel,q,w,t-3.723,t-.186)
            sill(m,pewter,q,w,t-.137,.561,.221)
        x,z=mean(h)
        roofEquipment(b,pivot(x,0,z,heading),t-3.66,22.7 if number==3 else 25.48,13.268)
    b.end()
def plaza():
    mall=Building('Marina Bay Link Mall / forecourt',145767,[145764,144517],far=2600,trim=938,detail=293)
    p=orient(145764,.575)
    k,m,f=mall.k,mall.m,mall.f
    g=ring(145764)
    # The central drive is open at ground level. The sky-lit concourse
    # lies between towers, never over a road or across the bay's walkway.
    k.shaft(steel,g,11.683,13.861,cover);k.cap(under,g,11.68)
    volume(g,13.896,11.668)
    for j,(q,w,a) in enumerate(faces(g)):
        if w<17.:continue
        sill(k,pewter,q,w,12.993,.416,1.285)
        sill(m,daylight,q,w,11.865,.228,.109)
        if w>68.:
            if j!=0:
                for i in range(1,round(w/11.87)):
                    x=(i/round(w/11.87)-.5)*w
                    if abs(x)<6.:continue
                    k.rod(rim,q(x,-.224,2.31),q(x,11.879,2.31),.498,.735,10)
                    volume(rect(q,1.174,1.174,x,2.31),11.848)
                    m.box(daylight,x,11.608,3.331,.211,.147,4.982,q)
            m.box(steel,0,13.84,-.217,w,.371,.623,q)
            signs('MARINA BAY FINANCIAL CENTRE',q,13.041,-.493,29.24,1.216)
    axis=ring(144517)
    q,w,a=max(faces(axis),key=lambda q:q[1])
    # Diagonal atrium skylight: this 69 x 10 m strip is not a fourth
    # 245 m office tower. Re-use the long plan axis on the podium.
    c,d=mean(axis);Q=pivot(c,0,d,a)
    k.shaft(steel,shrink(axis,.967),13.862,14.296,slate)
    def roof(u,v):return Q((u-.5)*67.24,14.283+4.073*sin(pi*v),(v-.5)*9.653)
    k.patch(lobby,1,14,roof)
    for i in range(21):
        m.rail(pewter,14,.079,lambda v:roof(i/20,v))
        if not i%2:
            m.box(daylight,(i/20-.5)*67.24,11.623,0,.143,.172,9.185,Q)
    for i in range(7):
        m.rod(steel,roof(0,i/6),roof(1,i/6),.077)
    for z in (-4.738,4.738):k.box(pewter,0,14.47,z,67.188,.502,.473,Q)
    volume(shrink(axis,.936),17.762,13.833)
    # Island retail frontages leave a continuous pedestrian route from
    # Marina Boulevard to the tower lobbies beneath the drive canopy.
    for x,z,w,d,a,name in [(-3061.87,-506.158,25.812,17.533,.534,'Marina Bay Link Mall'),
          (-3104.37,-478.619,37.876,18.634,.567,'Marina Bay'),
          (-3031.37,-483.261,17.216,12.481,.136,'Boulevard')]:
        Q=pivot(x-X,0,z-Z,a)
        base=rect(Q,w,d,bevel=1.217)
        mall.base(base,-.382,11.594,lobby,steel,4.741,True,name)
        volume(base,11.66)
        for s in (-1,1):
            m.box(cover,s*(w*.5+.596),.427,0,1.89,.786,d*.771,Q)
            m.box(grass,s*(w*.5+.596),.881,0,1.787,.336,d*.772,Q)
            for j in range(-2,3):
                plant(Q,s*(w*.5+.597),1.04,j*d*.133,5,1.284,1.237)
    mall.end()


def residence(suites=False):
    key,theta,h,n=(144511,1.368,227.,66) if suites else (144516,-.549,222.,55)
    b=Building('Marina Bay Suites' if suites else 'Marina Bay Residences',key,[144512] if suites else [])
    k,m,f=b.k,b.m,b.f
    p=orient(key,theta)
    g=ring(key)
    bottom=19.621 if suites else 14.859
    b.base(shrink(g,.868),-.336,bottom,lobby,granite,6.051,True,'Marina Bay Suites' if suites else 'Marina Bay Residences')
    k.cap(under,g,bottom-.014)
    volume(shrink(g,.868),bottom)
    for i,(q,w,a) in enumerate(faces(g)):
        if w<9.:continue
        for s in [-1,1]:
            x=s*.422*w
            k.rod(steel,q(x,-.316,1.371),q(x,bottom,1.371),.437,.693,7)
            volume(rect(q,1.054,1.067,x,1.371),bottom)
    low=bottom
    bands=[21,44,n-2] if suites else [16,32,n-3]
    for j,level in enumerate(bands):
        high=mix(bottom,h-6.669,level/(n-(2 if suites else 3)))
        floors=level-(bands[j-1] if j else 0)
        gap=4.834 if j<2 else 0.
        t=high-gap
        H=(t-low)/floors
        for i,(q,w,a) in enumerate(faces(g)):
            b.curtain(q,w,low,t,floors,cobalt if suites else dock,marine,.136,.771,smoke,1.572,.089,False)
            for s in [-1,1]:
                mullion(k,pewter,q,w*.49*s,low,t,.415,.416)
            if w<15.:continue
            runs=max(1,round(w/11.86))
            # Balconies stand clear of the reflective rooms behind.
            for r in range(runs):
                x=w*((r+.5)/runs-.5)
                width=w/runs*(.602 if suites else .751)
                depth=1.136+.677*noise(i*31+j*17+r)
                mullion(m,steel,q,x-width*.496,low,t,.173,depth*.791)
                for floor0 in range(floors):
                    y=low+H*floor0
                    sill(k,pewter,q,width,y+.119,depth,.259,-.097,x)
                    wall(k,glassFascia,q,width,y+.253,y+1.177,-depth-.091,x)
                    wall(m,brightMetal,q,width,y+1.139,y+1.221,-depth-.117,x)
                    if floor0%6==j%4:
                        sill(m,grass,q,width*.611,y+1.152,.25,.476,-depth+.282,x)
            if suites or i%2==0:
                mullion(k,brightMetal,q,w*.312,low,t,.964,.56)
        volume(g,t,low)
        if gap:
            inner=shrink(g,.722)
            k.cap(under,g,high-.016)
            k.shaft(lobby,inner,t,high)
            k.cap(cover,g,t)
            volume(inner,high,t)
            for i,(q,w,a) in enumerate(faces(g)):
                if w<9.:continue
                for x in [w*.4,-w*.4]:
                    k.box(rim,x,t+gap*.5,1.114,.743,gap,1.002,q)
                sill(k,grass,q,w*.961,t+.642,.322,.984,-.219)
                sill(k,panel,q,w,t+.176,.515,.423,-.334)
                m.box(daylight,0,high-.11,.236,w*.927,.14,.162,q)
                for a in range(max(1,round(w/4.341))):
                    u=w*((a+.5)/max(1,round(w/4.341))-.5)
                    plant(q,u,t+.431,.55,5,1.515,1.786)
        low=high
    coverRing=shrink(g,.923)
    k.cap(slate,g,h-6.638)
    k.shaft(marine,coverRing,h-6.651,h-.572,cover)
    for q,w,a in faces(coverRing):
        louver(b,q,w,h-6.417,h-1.276)
        sill(k,brightMetal,q,w,h-.478,.429,.764)
        if w>20.:
            lens(m,q,-w*.482,h,.092,.144)
            for x in [-.316*w,0.,.316*w]:
                mullion(k,panel,q,x,h-6.573,h,.35,.53)
    volume(coverRing,h,h-6.682)
    roofEquipment(b,p,h-.516,16.776,6.526)
    if suites:
        podium=ring(144512)
        b.base(shrink(podium,.96),-.447,5.183,lobby,granite,7.523,False)
        volume(shrink(podium,.96),5.182)
        b.skin(podium,5.156,20.5,5,shadow,pewter,.229,1.731,steel,2.562,.154,False)
        b.roof(podium,20.457,slate,.762)
        volume(podium,21.214,5.154)
        for i,(q,w,a) in enumerate(faces(podium)):
            if w<32.:continue
            for j in range(round(w/8.629)):
                x=w*((j+.5)/round(w/8.629)-.5)
                foliage(b,q,x,21.016,2.681,7.867,3.578,j*32+i*69)
                plant(q,x,21.426,2.672,3,.463,.536+noise(i+j)*.266)
    b.end()
def quay():
    for south in (True,False):
        key,top,n,theta=(144465,140.,29,.564) if south else (144508,245.,50,-.55)
        b=Building('One Raffles Quay / '+('South' if south else 'North'),key,[144486] if south else [])
        g=ring(key);p=orient(key,theta)
        k,m=b.k,b.m
        h=top-9.417
        b.base(shrink(g,.9),-.325,14.683,lobby,brightMetal,6.798,True,'ONE RAFFLES QUAY')
        volume(shrink(g,.903),14.716);volume(g,h,14.651)
        k.cap(slate,g,14.652)
        for i,(q,w,a) in enumerate(faces(g)):
            if w<2.:
                wall(k,steel,q,w,14.61,h)
                continue
            b.curtain(q,w,14.65,h,n-2,dock,glassFascia,.061,1.133,smoke,1.43,.097,False)
            if w<9.:continue
            for s in [-1,1]:
                mullion(k,pewter,q,s*w*.5,14.65,h,.423,.263)
                k.rod(rim,q(s*w*.427,-.419,1.062),q(s*w*.427,14.761,1.062),.811,.811,9)
                volume(rect(q,1.52,1.52,w*.427*s,1.062),14.724)
            if w>35.:
                nR=round(w/4.367)
                for j in range(nR):
                    u=w*((j+.5)/nR-.5)
                    mullion(k,pewter,q,u,14.652,h,.141,.447)
                    mullion(m,brightMetal,q,u+.122,14.652,h,.066,.182)
            for j in ([9,20] if south else [16,34]):
                y=mix(14.65,h,j/(n-2))
                louver(b,q,w,y-.57,y+1.966)
                sill(m,whiteLed,q,w,y+2.049,.326,.081)
        k.cap(cover,g,h)
        head=shrink(g,.954)
        k.shaft(glassFascia,head,h,top-.476,cover);volume(head,top,h)
        for q,w,a in faces(head):
            if w<2.:continue
            louver(b,q,w,h+1.43,top-1.786)
            for j in range(round(w/3.163)):
                mullion(k,pewter,q,w*(j/max(1,round(w/3.163))-.5),h,top,.209,.327)
            sill(k,brightMetal,q,w,top-.371,.433,.451)
            sill(m,whiteLed,q,w,top-.741,.431,.118)
            if w>=39.:
                lens(m,q,.481*w,top,.163)
                if not south:signs('ONE RAFFLES QUAY',q,top-4.671,-.523,23.974,2.37)
        roofEquipment(b,p,top-.451)
        b.end()
    bridge=Building('One Raffles Quay / through-block arcade',144460)
    k,m=bridge.k,bridge.m
    # Follow the gap between the two existing entrance halls.
    c,d=point(-3352.3,-690.79)
    p=pivot(c,0,d,.5781)
    g=rect(p,61.47,21.979)
    k.shaft(pewter,g,10.23,11.339,steel);k.cap(cover,g,10.215)
    volume(g,11.336,10.22)
    b0=rect(p,24.713,18.462,-13.413,.164)
    bridge.skin(b0,11.35,37.193,6,shadow,pewter,.237,1.937,steel,2.781,.084)
    volume(b0,37.306,11.13)
    plantRoom(m,p,11.213,8.178,37.211,-13.171,.043,2.37)
    for s in (-1,1):
        k.box(steel,0,10.78,s*10.98,61.664,1.114,.225,p)
        for j in [-2,-1,1,2]:
            x=j*12.361
            k.rod(pewter,p(x,-.326,s*8.637),p(x,10.374,s*8.637),.535,.687,8)
            volume(rect(p,1.172,1.172,x,s*8.637),10.376)
        m.box(daylight,0,10.173,s*8.809,59.721,.099,.122,p)
    bridge.end()
def build():
    plaza()
    for j in [1,2,3]:mbTower(j)
    residence();residence(True)
    quay()
    view('mbfcBay',(-3024.23,19.67,-1177.14),(-3094.34,114.33,-518.66),30.)
    view('mbfcRoof',(-2895.37,270.211,-696.11),(-3094.84,183.18,-499.6),40.)
    view('mbfcDrive',(-3026.28,4.219,-597.149),(-3096.52,14.834,-562.32),51.)
    view('mbfcSuite',(-3219.12,192.414,-434.382),(-3316.71,146.574,-631.4),57.)
    view('orqNorth',(-3476.77,267.541,-788.2),(-3339.27,184.21,-703.82),45.)


