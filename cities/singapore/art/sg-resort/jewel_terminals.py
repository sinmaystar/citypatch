"""The four existing terminals, public links and transfer halls.
Modelled in metre space on the supplied OSM frontage polygons, with the
same notches used by the runtime. Long piers have separate section bounds
to keep 16-bit local coordinates and let the renderer cull entire wings.
"""
from jewel_common import *
from jewel_market import ash,milk,darkOak,claret,celadon,sage,creamStone,chrome,sign
from jewel_forest import plant
sheetMetal=surface('Rolled aluminium roof decking',0xBCC0BF,29,.363,.345)
facade=surface('Grey-blue check-in curtain wall',0x557477,28,.18,.637)
frit=surface('Fritted lantern',0x81A4AA,28,.186,.338)
lites=surface('Dark transfer windows',0x3C5157,28,.234,.433)
oxide=surface('Airside anodised panels',0x929592,29,.441,.141)
shale=surface('Structural airside frames',0x45505A,2,.402,.257)
ribbon=surface('Perforated roof baffle',0x958675,14,.455,.17)
tileEdge=surface('Terrazzo border',0x7E807A,26,.34,.114)
backlit=surface('Flight information / black glass',0x101D2C,0,.246,.122)
rowBlue=surface('Flight information / indigo',0x193955,0,.207,.041)
turquoise=surface('Flight information / landed',0x116E67,0,.24,.107)
salmon=surface('Flight information / calls',0x923D28,0,.242,.112)
arrival=Kit('Terminal / T1 arrivals and drop-off',852)
transfer=Kit('Terminal / information kiosks',578)
booth=Kit('Terminal / plinths, seating and displays',512)
canopyLights=Kit('Lamps / terminal warm downlights',539,False)
concourse=Kit('Terminal / public hall ceiling',668)
ceilings=Kit('Terminal / louvered cove detail',487,False)
landside=Kit('Land / T1 full-height arrivals glazing',515,False)
def clip(poly,threshold,lt):
    trimmed=[]
    for j,p in enumerate(poly):
        q=poly[j-1]
        a=p[1]<=threshold if lt else p[1]>=threshold
        b=q[1]<=threshold if lt else q[1]>=threshold
        if a!=b:trimmed.append(blend(q,p,(threshold-q[1])/(p[1]-q[1])))
        if a:trimmed.append(p)
    return trimmed

def airwall(skin,ribs,lights,p,q,id,base,y):
    length,P=join(p,q)
    if length<.139:return
    # OSM plan rings are clockwise so local positive z is outdoors.
    def face(c,b,t,w=0):skin.sheet(c,0,length,b,t,w,P)
    def trim(kit,c,b,t,w,back):
        kit.polygon(c,P(0,b,w),P(0,t,back),P(length,t,back),P(length,b,w))
    pos=P(length*.5,0,0);x,z=pos[0],pos[2]
    # The checked baggage hall and the two terminal concourses meet the
    # new solid with an open cut. No glass is drawn through the corridor.
    if id==1 and abs(x)<63 and -180<z<-132.19:
        face(precast,-1,4.19)
        face(facade,10.43,y-2.2)
        face(oxide,y-2.2,y)
        return
    pocket=(id==2 and x<146 and 238<z<370) or (id==3 and x>-150 and 292<z<370)
    grade=3.671
    if pocket:
        face(precast,-1,4.17);face(clad,18.41,y)
        face(creamStone,4.17,18.41)
        if length>1.211:
            for k in range(6):
                b=4.231+k*2.033
                ribs.sheet(honey if k%2 else ash,0,length,b,b+2.012,.058,P)
        return
    civil=(id==1 and -146<z<-124 and abs(x)<136 or
        id==2 and 62<x<83 and 378<z<702 or
        id==3 and -74<x<-34 and 380<z<708 or
        id==4 and 236<x<279 and 2340<z<2675)
    deep=1.369 if civil else .527
    face(oxide,-1,grade+.61)
    face(lites,grade+.61,9.792)
    face(oxide,9.792,11.13)
    face(facade,11.13,y-3.197)
    face(oxide,y-3.197,y)
    trim(skin,silver,y-2.21,y-1.721,0,deep)
    trim(skin,roofBeam,y-1.721,y-.094,deep,deep)
    trim(skin,sheetMetal,y-.092,y,deep,0)
    trim(skin,oxide,9.682,10.139,0,deep*.55)
    trim(skin,precast,10.139,10.977,deep*.55,deep*.551)
    trim(skin,charcoal,10.977,11.153,deep*.55,0)
    if length<.977:return
    count=max(1,round(length/(2.878 if civil else 4.735)))
    span=length/count
    for j in range(count):
        x0=j*span
        t0=grade+.423
        # Physical vertical mullions and deeper support piers; subdivided
        # glass and office blinds are resolved by the material at distance.
        radius=.112 if civil else .088
        if j%4==0:
            ribs.box(stainless,x0,(t0+y)*.5-.691,.113,radius*2.4,y-t0-1.328,.417,P,False)
        else:
            ribs.sheet(silver,x0-.062,x0+.062,t0,y-1.773,.103,P)
    if civil:
        span=length/max(1,round(length/14.6))
        awning=12.733 if id==1 else 18.86
        for j in range(max(1,round(length/14.6))):
            a=j*span;b=a+span
            u=(a+b)*.5
            start=3.63 if id!=1 else 4.18
            ztop=awning
            cant=4.4 if id==1 else 5.36
            ribs.box(roofBeam,u,ztop-.173,cant*.5,span,.346,cant,P)
            ribs.box(ash,u,ztop-.425,cant*.5,span,.156,cant,P)
            ribs.box(charcoal,u,ztop-.291,cant,span,.099,.079,P)
            ribs.rod(shale,P(a,ztop-2.73,.282),P(a,ztop-.412,cant-.43),.122,.098,5)
            ribs.rod(silver,P(a,ztop-2.697,.199),P(a,y-1.94,.199),.144,.138,6)
            ribs.box(anodised,u,start+2.481,.413,6.734,4.842,.712,P)
            ribs.sheet(lites,u-2.818,u+2.818,start+.159,start+3.792,.811,P)
            for k in (-1,0,1):
                ribs.box(chrome,u+2.864*k,start+1.903,.831,.144,3.877,.167,P)
            lights.box(led,u,start+3.912,.851,5.751,.063,.063,P)
            lights.box(glow,u,ztop-.524,cant*.5,span-.131,.039,.113,P)
            if j%4==1:
                ribs.box(charcoal,u,start+4.456,.81,6.46,.781,.289,P)
                sign('T'+str(id)+'    Arrivals',P(u,start+4.456,.981),atan2(q[1]-p[1],q[0]-p[0])+pi,5.391,.483,'transit')
    if length>4.71:
        for h in (grade+3.174,11.13+(y-14.327)*.5,y-3.196):
            trim(ribs,stainless,h-.064,h+.064,.152,.151)
        trim(ribs,shale,y-.937,y-.639,deep+.025,deep+.025)
        if civil:trim(lights,led,y-1.537,y-1.445,deep+.023,deep+.023)
def shell(plan):
    x=plan['id'];B=plan['base'];y=B+plan['height']
    ring=plan['pts']
    # Clip the faces and roof at common pier datums. Additional dividing
    # faces are hidden against neighbouring sections.
    if x in [2,3]:limits=[(-100,767.851),(767.851,1660)]
    else:limits=[(-810,100)] if x==1 else [(2000,2870)]
    for j,(a,b) in enumerate(limits):
        feet=clip(clip(ring,a,False),b,True)
        stem='T'+str(x)+(' South' if j else ' Main')
        skin=Kit('Apron / '+stem+' envelope',2785)
        ribs=Kit('Apron / '+stem+' mullions',562,False)
        lights=Kit('Lamps / '+stem+' passenger lighting',647,False)
        skin.cap(sheetMetal,feet,y)
        for i,p in enumerate(feet):
            q=feet[i-1]
            if p[1] in (a,b) and q[1] in (a,b):continue
            airwall(skin,ribs,lights,q,p,x,B,y)
        if j==0:
            features(ribs,skin,lights,x,y)
            gateway(ribs,skin,lights,x,y)

def gateway(ribs,skin,lights,t,y):
    # Broad projecting portals at the public approaches. The T4 apron
    # has a continuous rounded fascia, with a warm soffit tapering into
    # a knife edge. The T3 visor is silver and exposes the tie-rods.
    if t==1:return
    x,z,x1,z1,width=({2:(69.3,379.,70.247,693.,12.687),
                       3:(-72.449,694.,-72.449,386.,19.082),
                       4:(245.,2357.,245.,2675.,19.482)})[t]
    length,p=join((x,z),(x1,z1));angle=atan2(z1-z,x1-x)
    low=y-(4.947 if t==4 else 3.239)
    curve=7.362 if t==4 else 3.37
    def frame(u,h,d):
        r=max(0,curve-min(u,length-u))
        tip=width-curve+sqrt(max(.0,curve*curve-r*r))
        return p(u,h,d*tip/width)
    n=max(1,round(length/12))
    face=darkOak if t==4 else oxide
    outer=silver if t==3 else chrome if t==4 else steel
    louver=oak if t==4 else stainless
    for j in range(n):
        a=j*length/n;b=(j+1)*length/n
        mid=(a+b)*.5
        # Glass-covered central roof trough, metal weathering cap and
        # asymmetric outer band with a shallow continuous light reveal.
        coords=[(-.718,low),(.76,low-.032),(.86*width,y-1.46),
                (width,y-.972),(width,y-.38),(width-.711,y+.17),
                (.829*width,y+.447),(-.718,y+.447)]
        for k,c in enumerate([shale,face,outer,steel,silver,sheetMetal,sheetMetal]):
            l,r=coords[k];v,h=coords[k+1]
            skin.polygon(c,frame(a,r,l),frame(a,h,v),frame(b,h,v),frame(b,r,l))
        if j==0 or j==n-1:
            u=a if j==0 else b
            skin.polygon(outer,*(frame(u,h,d) for d,h in coords))
        # Alternating wash traverses the passenger apron. Each shallow
        # reveal is a real recess visible in oblique views at the doors.
        for k in range(23 if t==4 else 11):
            q=(k+.5)/(23 if t==4 else 11)
            h=mix(low-.032,y-1.46,q)-.063
            d=mix(.76,.86*width,q)
            kit=lights if k%8==2 else ribs
            c=glow if k%8==2 and t!=3 else led if k%8==2 else louver
            kit.rod(c,frame(a,h,d),frame(b,h,d),.079,.079,4)
        lights.rod(led,frame(a,y-.915,width+.031),frame(b,y-.915,width+.031),.074)
        ribs.rod(shale,frame(a,low-.163,.42),frame(a,y-1.66,.861*width),.139)
        ribs.rod(silver,frame(a,low-.343,.43),frame(a,y-1.72,.84*width),.137)
        thrust=frame(a,low-3.984,.084)
        start=frame(a,7.983,.089)
        ribs.rod(roofBeam,start,thrust,.231,.3,8)
        for u in ([a+1.071] if j==0 else [a-1.511,a+1.511]):
            ribs.rod(roofBeam,thrust,frame(u,y-2.676,width*.487),.228,.163,8)
        if j%6==2:
            u=mid;high=low-2.439
            ribs.box(shale,u,high,1.466,8.714,2.713,.663,p)
            lights.box(glow,u,high-1.351,1.466,8.411,.084,.461,p)
            sign('Terminal '+str(t),p(u,high,1.823),angle+pi,7.964,.977,'way')
        # Roof plant behind the party-wall cores. Grouped enclosures
        # contain side louvers, fan hubs, intake wells and raised curbs.
        if j%4==2 and j<n-1:
            u=mid
            d=-12.571 if t!=3 else -8.674
            if t==3:continue # continuous reflector field over T3
            if t==4:d=-4.772
            ribs.box(oxide,u,y+.627,d,12.646,.238,4.34,p)
            for k in range(4):
                X=u+(k-1.5)*3.067
                ribs.box(steel,X,y+1.156,d,2.81,.918,3.761,p)
                ribs.box(roofBeam,X,y+1.666,d,2.891,.143,3.854,p)
                for j0 in range(3):
                    ribs.box(charcoal,X,y+.852+.248*j0,d+1.911,2.437,.139,.081,p)
                ribs.rod(shale,p(X,y+1.74,d),p(X,y+1.86,d),1.074,1.094,9,True)
                ribs.rod(oxide,p(X,y+1.86,d),p(X,y+1.974,d),.431,.411,7,True)
def features(ribs,skin,lights,t,y):
    # Roof systems remain identifiable in the circuit from the tower.
    if t==3:
        # Shallow north-light glazing with asymmetric double reflectors.
        # The louver angle varies across the main daylighting plate.
        skin.box(sheetMetal,-151.514,y+.28,538,198,.555,297.4)
        for row in range(40):
            z=394+7.381*row
            for col in range(23):
                if col==1 and row==38:continue
                x=-246+8.51*col
                d=.57+.337*sin(row*.315+col*.251)
                p=pivot(x,y+.59,z,0)
                ribs.polygon(frit,p(-2.536,.211,-2.83),p(2.599,.211,-2.83),p(2.599,.211,2.83),p(-2.536,.211,2.83))
                for k in [-1,1]:
                    z0=k*2.796
                    ribs.polygon(roofBeam,p(-2.668,.113,z0),p(2.672,.113,z0),
                            p(2.672,.544+d,z0*.461),p(-2.668,.544+d,z0*.461))
        for k in (-1,1):
            skin.box(steel,-151.514+k*98.647,y+.52,538,1.115,1.052,297.48)
    elif t==4:
        # Petal-shaped skylights over the long central galleria.
        skin.box(oxide,324,y+.252,2516,147,.546,303)
        for j in range(18):
            z=2384+j*15.53
            for i in range(7):
                x=262+i*20.6
                p=pivot(x,y+.56,z,.467 if (i+j)%2==1 else -.467)
                def surface(u,v):
                    t=sin(pi*u)
                    return p(14.065*u-7.032,.213+t*(.51+.628*sin(pi*v)),t*(v-.5)*7.897)
                ribs.patch(frit,5,2,surface)
                for k in (0,1):ribs.rail(roofBeam,5,.107,lambda u:surface(u,k))
    elif t==2:
        skin.box(silver,156,y+.274,528,157,.548,277)
        for k in range(17):
            z=391.17+16.56*k
            skin.box(oxide,155.6,y+.774,z,151,.49,1.24)
            ribs.box(frit,154.4,y+.646,z+3.442,128,.204,4.347)
            ribs.box(roofBeam,154.4,y+.816,z+1.389,128,.511,.347)
        for x in [92,121,147,177,207]:
            ribs.box(roofBeam,x,y+.801,528,1.146,1.104,277.4)
    elif t==1:
        skin.box(sheetMetal,0,y+.159,-221.76,198.4,.311,128)
        for x in range(-92,93,12):
            skin.box(oxide,x,y+.457,-221.76,1.741,.467,127.35)
            ribs.box(frit,x+3.736,y+.421,-215,4.836,.225,96)
            ribs.box(roofBeam,x+3.736,y+.519,-215,.213,.273,96)

def seating(x,y,z,a,n=5,reverse=True,kit=booth):
    # Bench modules use one shared rail and cast-aluminium armrests.
    p=pivot(x,y,z,a);w=n*.613
    for edge in [-1,1]:
        if not reverse and edge>0:continue
        kit.box(shale,0,.372,.277*edge,w-.068,.128,.147,p)
        for s in (-1,1):
            kit.box(polished,s*w*.39,.184,.294*edge,.129,.381,.292,p)
            kit.box(charcoal,s*w*.39,.027,.301*edge,.221,.054,.388,p)
        for i in range(n):
            X=((n-1)*.5-i)*.613;col=lites if i%3==0 else celadon
            kit.box(col,X,.491,.372*edge,.551,.148,.507,p)
            kit.box(shale,X,.786,.092*edge,.57,.714,.156,p)
            kit.box(col,X,.842,.188*edge,.527,.573,.091,p)
            kit.rod(stainless,p(X+.288,.696,.164*edge),p(X+.288,.696,.63*edge),.036,sides=5)
    solid(p,0,0,w,1.219,y,y+1.136)

def pot(x,y,z,r=1.03,k=3):
    transfer.rod(creamStone,(x,y,z),(x,y+.82,z),r*.733,r,12,True)
    transfer.rod(darkOak,(x,y+.814,z),(x,y+.902,z),r,r*1.04,12,True)
    transfer.rod(ground,(x,y+.9,z),(x,y+.963,z),r*.93,r*.93,12,True)
    solid(identity,x,z,r*1.68,r*1.68,y,y+.938)
    for j in range(7):
        X=x+.526*r*cos(tau*j/7);Z=z+.526*r*sin(tau*j/7)
        plant(X,y+.812,Z,4 if j%3==1 else 5,.62,.84)
    plant(x,y+.853,z,k,.343 if k==3 else .559,.218 if k==3 else .962)

def desk(x,y,z,angle,text,width=7.75):
    p=pivot(x,y,z,angle)
    half=width*.5
    transfer.box(ash,0,.546,0,width,1.092,1.383,p)
    transfer.box(darkOak,0,.114,-.693,width,.228,.218,p)
    transfer.box(sage,0,1.123,-.081,width+.201,.133,1.617,p)
    canopyLights.box(glow,0,.985,-.713,width-.104,.053,.079,p)
    for i in range(round(width/.193)):
        q=i/round(width/.193)
        booth.box(honey,width*(q-.5)+.079,.603,-.74,.079,.764,.086,p,False)
    n=max(2,round(width/3))
    for j in range(n):
        u=width*((j+.5)/n-.5)
        transfer.box(charcoal,u,1.498,-.189,.762,.476,.152,p)
        transfer.box(matte,u,1.498,-.271,.712,.427,.031,p)
        booth.rod(stainless,p(u,1.13,-.165),p(u,1.333,-.165),.049)
    for s in (-1,1):
        u=s*(half-.287)
        transfer.rod(chrome,p(u,.711,.664),p(u,2.847,.664),.065,sides=6)
    transfer.box(charcoal,0,2.783,.644,width,.796,.237,p)
    canopyLights.box(led,0,2.377,.633,width-.238,.043,.082,p)
    sign(text,p(0,2.757,.484),angle,width-.631,.469,'transit')
    solid(p,0,0,width,1.463,y,y+1.199)

def overhead(x,y,z,a,w,text,opposite,top):
    p=pivot(x,y,z,a)
    transfer.box(charcoal,0,0,0,w,.872,.236,p)
    for k in [-1,1]:transfer.rod(stainless,p(w*k*.39,.344,0),p(w*k*.39,top-y,0),.039)
    canopyLights.box(led,0,-.457,0,w-.176,.051,.094,p)
    sign(text,p(0,0,-.148),a,w-.573,.511,'transit')
    sign(opposite,p(0,0,.148),a+pi,w-.573,.511,'way')

def display(x,y,z,angle,arrivals=False):
    # Illustrative flight data, generated for the game. Signage and
    # aluminium display panels can be repositioned as a single unit.
    p=pivot(x,y,z,angle)
    w=5.976
    if not arrivals:
        for u in (-1.832,1.832):
            transfer.box(dark,u,1.736,0,.26,3.471,.36,p)
            booth.box(chrome,u,.104,0,.462,.208,.548,p)
        solid(p,0,0,w,.434,y,y+3.925)
    transfer.box(darkOak,0,2.487,0,6.352,3.218,.376,p)
    booth.box(charcoal,0,2.487,-.17,6.213,3.072,.242,p)
    booth.sheet(backlit,-w*.5,w*.5,1.03,3.952,-.296,p)
    sign('Arrivals' if arrivals else 'Departures',p(1.951,3.685,-.336),angle,1.982,.287,'transit')
    sign('S I N    •    Changi',p(-1.864,3.675,-.336),angle,1.967,.182,'way')
    canopyLights.box(glow,0,3.461,-.311,5.81,.028,.023,p)
    points=['Tokyo','Kuala Lumpur','Amsterdam','Jakarta','Manila','Osaka','Taipei','Melbourne']
    for i,station in enumerate(points):
        level=3.281-i*.281
        if i%2==0:booth.sheet(rowBlue,-2.931,2.931,level-.137,level+.137,-.304,p)
        booth.sheet(turquoise if i<5 else salmon,-2.886,-1.108,level-.103,level+.103,-.315,p)
        code='S '+str((212,510,648,934,1753,3612,563,713)[i])
        if arrivals:
            label='Landed' if i<5 else 'Expected'
            gate='Belt '+str((i*3+4)%7+1)
        else:
            label='Boarding' if i<5 else 'Final Call'
            gate='Gate '+('F' if x>0 else 'B')+str(2+i)
        for u,txt,length in [(2.421,code,.898),(.931,station,1.711),(-.603,gate,.928),(-2.,label,1.54)]:
            sign(txt,p(u,level,-.331),angle,length,.174,'way')
    if arrivals:return
    # The hotel and both northern travelators look directly at the
    # reverse face. From those approaches the MRT sits inboard and
    # the Jewel entrances are at the outer ends of the two terminals.
    a=angle-pi
    p=pivot(x,y,z,a)
    booth.box(shale,0,2.488,-.208,6.264,3.137,.064,p)
    booth.sheet(backlit,-3.047,3.047,1.013,3.976,-.254,p)
    booth.sheet(rowBlue,-.447,2.971,1.103,3.871,-.267,p)
    sign('T3' if x<0 else 'T2',p(1.297,2.629,-.287),a,2.863,1.765,'transit')
    sign('D E P A R T U R E',p(1.298,1.561,-.289),a,2.976,.298,'way')
    for j,(place,outside) in enumerate([('Jewel',True),('Skytrain',True),('MRT',False)]):
        v=3.322-j*.838
        left=(x>0)==outside
        label='←  '+place if left else place+'  →'
        sign(label,p(-1.716,v,-.29),a,2.019,.383,'transit' if j==0 else 'way')
        booth.box(chrome,-1.702,v-.432,-.284,2.136,.017,.016,p)
    for side in (-1,1):
        booth.box(polished,side*3.064,2.477,-.27,.051,3.001,.081,p)
        canopyLights.box(led,side*3.122,2.453,-.249,.019,2.753,.023,p)

def terminalPod(x,y,z,a):
    # Small baggage and check-in stations like the islands in T2.
    p=pivot(x,y,z,a)
    for i in (-1,0,1):
        u=i*1.181
        booth.box(darkOak,u,.137,0,.782,.274,.497,p)
        booth.box(milk,u,.556,0,.846,.829,.673,p)
        booth.box(chrome,u,.977,-.077,.875,.117,.739,p)
        booth.box(milk,u,1.194,.054,.721,.594,.347,p)
        booth.box(dark,u,1.441,-.034,.798,.621,.165,p)
        booth.sheet(rowBlue,u-.364,u+.364,1.176,1.707,-.124,p)
        booth.sheet(turquoise,u-.319,u+.319,1.21,1.287,-.136,p)
        sign('Check-in',p(u,1.553,-.139),a,.61,.086)
        booth.box(silicone,u,.884,-.344,.523,.073,.043,p)
        canopyLights.box(led,u,.888,-.366,.288,.017,.017,p)
        canopyLights.box(glow,u,.256,-.345,.663,.041,.043,p)
    solid(p,0,0,3.268,.892,y,y+1.768)

def plantedIsland(x,y,z,w=2.8,d=6.36):
    def lozenge(u,s,h):
        a=tau*u
        r=s*(1-.094*cos(3*a+.546))
        return x+w*r*cos(a),y+h,z+d*r*sin(a)
    transfer.patch(ash,28,1,lambda a,t:lozenge(a,.814+.172*t,.714*t))
    transfer.patch(ground,28,1,lambda a,t:lozenge(a,t,.721))
    transfer.patch(honey,28,1,lambda a,t:lozenge(a,.93+.223*t,.519))
    transfer.patch(darkOak,28,1,lambda a,t:lozenge(a,1.153,.438+.081*t))
    canopyLights.rail(glow,28,.021,lambda a:lozenge(a,1.099,.422))
    for k in range(27):
        X,Y,Z=lozenge(k*.399,.587+noise(k)*.314,.673)
        plant(X,Y,Z,5,.648+noise(k)*.421,.836+noise(k+1)*.471)
        if k%6==0:plant(X,Y,Z,7,.814,1.067)
        if k%7==0:plant(X,Y,Z,4,.961,.847)
    for k in (-1,1):
        plant(x+.53*k,y+.688,z+d*.31*k,17,.793,1.142+.276*k)
        plant(x-.497*k,y+.598,z+d*.483*k,20,.834,1.073)
    obstacle([lozenge(j/24,1.164,0)[::2] for j in range(24)],y,y+.876)

def carts(x,y,z,a,n=5,kit=booth):
    p=pivot(x,y,z,a)
    # Telescoping pushcarts on rubber castors, with chrome luggage
    # retainers and rear basket. Keep the footprint accessible on foot.
    for k in range(n):
        u=(k-(n-1)*.5)*.283
        kit.box(steel,0,.221,u,.517,.058,.821,p)
        for s in [-1,1]:
            kit.rod(stainless,p(.261*s,.193,u-.462),p(.261*s,1.049,u-.606),.023,sides=5)
            kit.rod(charcoal,p(.22*s,.112,u-.423),p(.279*s,.112,u-.423),.108,.108,8,True)
            kit.rod(polished,p(.261*s,.681,u-.547),p(.261*s,.681,u-.211),.021,sides=5)
        kit.rod(charcoal,p(-.274,1.059,u-.608),p(.274,1.059,u-.608),.029,sides=6)
        kit.box(shale,0,.567,u-.317,.542,.239,.274,p)
        kit.box(matte,0,.569,u-.468,.456,.188,.047,p)
    solid(p,0,-.097,.671,n*.283+.921,y,y+1.089)

def arrivals():
    y=lobby;h=levels[3]
    # Set a public forecourt just inside the measured terminal frontage.
    # A continuous floor to both outer portals reaches the drop-off kerb.
    for b,t,c in ((3.323,y,quartz),(9.43,h,precast),(21.65,22.633,sheetMetal)):
        arrival.box(c,0,(b+t)/2,-155.831,124.37,t-b,47.221)
        solid(identity,0,-155.831,124.37,47.221,b,t)
    for s in (-1,1):
        arrival.box(tileEdge,35*s,y-.182,-130.653,14.678,.364,3.72)
        solid(identity,35*s,-130.653,14.672,3.72,y-.375,y)
        arrival.box(precast,s*62.08,7.081,-155.912,.247,5.846,46.882)
    arrival.box(cream,0,7.116,-179.129,124.447,5.957,.617)
    arrival.box(ash,0,7.418,-178.649,117,3.881,.346)
    barrier((-62,-178.812),(62,-178.812),y,10)
    # Glass partitions, full-height jambs and safety band. Preserve the
    # central link and both side entrances that meet the kerb.
    z=-132.46
    for x,u in [(-62.1,-39.343),(-30.74,-9.124),(9.124,30.74),(39.343,62.1)]:
        n=round((u-x)/2.861)
        for i in range(n):
            a,b=mix(x,u,i/n),mix(x,u,(i+1)/n)
            arrival.box(steel,a,6.784,z,.094,5.188,.316)
            landside.sheet(glass,a,b,y+.314,9.421,z)
        arrival.box(stainless,(x+u)*.5,y+.189,z,u-x,.38,.351)
        arrival.box(silver,(x+u)*.5,y+1.417,z,u-x,.066,.12)
        arrival.box(shale,(x+u)*.5,8.352,z,u-x,.117,.187)
        barrier((x,z),(u,z),y,9.421)
    for s in [-1,1]:
        x=35*s
        for d in (-1,1):
            X=x+4.382*d
            arrival.box(polished,X,6.474,z,.323,4.622,1.278)
            canopyLights.box(led,X-.179*d,6.474,z,.072,4.472,.136)
        arrival.box(shale,x,8.343,z,9.504,.987,1.488)
        sign('Terminal 1', (x,8.347,z+.773),pi,7.863,.619)
        sign('Taxi     ↑     Pick-up', (x,8.347,z-.779),0,7.731,.484,'transit')
        for v in [-143.627,-164.148]:
            for X in [11.312,26.132,43.447,55.711]:
                cyl(arrival,precast,X*s,v,.421,y,h-.413,12)
                cyl(booth,stainless,X*s,v,.487,y+.014,y+.438,12)
                cyl(booth,oak,X*s,v,.451,y+.468,y+3.122,12)
                cyl(canopyLights,led,X*s,v,.487,y+3.132,y+3.198,12)
                solid(identity,X*s,v,.899,.899,y,9.462)
        for X in [16.24,23.284,47.553,54.572]:
            seating(X*s,y,-158.77,0,7)
            seating(X*s,y,-150.581,0,7)
        for X,V in [(21.163,-158.67),(14.359,-167.44),(29.323,-143.64),(51.841,-138.49),(45.981,-165.86)]:
            pot(X*s,y,V,1.257,17 if V<-163 else 3)
        desk(25.743*s,y,-172.63,pi,'Transport    •    Taxi' if s<0 else 'Ground Transport',10.283)
        desk(48.619*s,y,-172.63,pi,'Visitor Services' if s<0 else 'Information',9.853)
        for i in range(8):
            X=s*(6.283+7.113*i)
            arrival.box(tileEdge,X,y+.008,-155.932,.060,.017,46.927)
    # An oval planting island echoes the public garden at the heart of
    # the arrivals hall. The straight axial route to Jewel remains clear.
    for s in [-1,1]:
        x=8.444*s;v=-154.25
        def edge(u,k,h):return x+cos(tau*u)*2.053*k,h,v+sin(tau*u)*6.129*k
        transfer.patch(ash,28,1,lambda u,t:edge(u,1,y+.789*t))
        transfer.patch(ground,28,1,lambda u,t:edge(u,t,y+.789))
        transfer.patch(honey,28,1,lambda u,t:edge(u,1.04+.16*t,y+.616))
        transfer.patch(darkOak,28,1,lambda u,t:edge(u,1.2,y+.538+.079*t))
        canopyLights.rail(glow,28,.036,lambda u:edge(u,1.016,y+.498))
        for j in range(11):
            X,Y,Z=edge(j*.433,.61,y+.634)
            plant(X,Y,Z,5,.84,.94)
            if j%2:plant(X,Y,Z,20,.887,1.043)
        plant(x,y+.728,v,3,.536,.234)
        obstacle([edge(j/20,1.19,0)[::2] for j in range(20)],y,y+.861)
    desk(0,y,-172.962,pi,'T1     Arrivals',11.282)
    for s in (-1,1):
        display(10.426*s,y,-178.075,pi,True)
        display(17.012*s,y,-178.075,pi,True)
        carts(s*11.838,y,-135.907,pi if s<0 else 0,6)
        carts(s*27.782,y,-149.65,0,7)
        for j in range(18):
            u=s*(.518+j*.279)
            booth.box(chrome,u,6.613,-178.382,.084,4.842,.179)
    overhead(.114,7.879,-139.714,0,10.638,'↑    Jewel    •    Rain Vortex','↑    T1    Arrivals',9.415)
    overhead(.114,7.859,-162.214,0,9.452,'↑    Jewel    •    MRT','T1    •    Arrivals',9.415)
    for j in range(21):
        z=-134.421-j*2.166
        concourse.box(darkOak,0,9.398,z,123.6,.072,.318)
        canopyLights.box(led,0,9.337,z+.121,123.1,.064,.092)
        if j%2==1:
            for i in range(12):
                X=(i-5.5)*9.916
                ceilings.box(steel,X,9.352,z-.576,6.117,.167,.604)
                ceilings.box(shale,X,9.248,z-.576,5.948,.091,.487)
    for i in range(62):
        x=(i-30.5)*1.975
        ceilings.box(cream,x,9.407,-155.795,.112,.106,45.985)
    for j in range(34):
        x=(j-16.5)*3.69
        arrival.box(shale,x,15.93,-132.218,.162,11.598,.427)
        arrival.sheet(facade,x-1.843,x+1.843,h,21.655,-132.421)
    arrival.box(steel,0,10.223,-131.794,125,.783,1.421)
    arrival.box(shale,0,21.27,-130.787,125,1.213,4.124)
    arrival.box(silver,0,21.85,-130.225,125,.557,6.317)
    canopyLights.box(led,0,20.571,-129.316,124,.093,.162)
    sign('CHANGI    •    T1',(0,17.525,-131.38),pi,26.842,2.139)

def transferHalls():
    for side in [-1,1]:
        t=2 if side>0 else 3
        edge=142.238 if side>0 else 149.41
        v0=238.97 if side>0 else 292.753
        x0=103.151 if t==2 else 122.27
        front=82.72 if t==2 else 86.92
        for z in (337.33,365.123):
            if z>354:
                desk(116.134*side,lobby,z,0,'T'+str(t)+'    Information')
            for x in [91.461,125.123]:
                pot(x*side,lobby,z,1.11,20)
        for x in (102,110.4,125.6,134.2):
            seating(x*side,lobby,356.88,0,6)
        for x in (97.5,115.23,132.65):
            seating(x*side,levels[3],360.4,0,6)
            pot((x+3.974)*side,levels[3],360.4,.981,17)
        for x in (101.456,132.761):
            pot(x*side,levels[3],339.433,.948,17)
        # Preserve both passenger routes and the long pull from the
        # stairs to the viewing window of each Skytrain lift.
        up=levels[3]
        if t==2:
            for z in (258.443,284.427,311.742):
                plantedIsland(108.441,up,z,2.544,6.463)
                if z<290:
                    plantedIsland(123.114,up,z+2.417,2.231,4.264)
            for z in [252.17,270.611,282.727,295.839,321.476]:
                seating(133.432,up,z,pi*.5,8)
                if z<309:
                    pot(133.37,up,z+3.761,.997,17)
            for z in [265.128,289.98,325.557]:
                terminalPod(123.786,up,z,pi)
            display(121.671,up,318.91,pi)
            display(124.871,up,275.47,pi)
            desk(139.426,up,276.182,-pi/2,'Passenger Services')
            pot(106.653,up,325.472,1.321,20)
        else:
            plantedIsland(-126.517,up,318.423,2.423,6.47)
            display(-130.15,up,307.917,pi)
            terminalPod(-130.151,up,326.546,pi)
            seating(-141.886,up,323.484,pi*.5,7)
        carts(140.187*side,up,335.314,pi*.5*side)
        carts(113.124*side,lobby,337.443,-pi*.5*side)
        # Rounded wood-baffle ceiling bands in T2. T3's counterpart is
        # pale with narrow silver slats and triangular return baffles.
        def rib(x,z,d):
            height=17.816-.526*(.5+.5*sin(x*.217+z*.047))-.347*sin(z*.29+x*.165)
            r=height if side>0 else 17.817-.473*abs(cos(z*.173-.28*x))
            return side*x,r+d,z
        for j in range(ceil((edge-front)/.467)):
            x=front+j*.467
            v=v0 if x>x0 else 329.81
            n=max(3,round((369.3-v)/5.358))
            ends=[rib(x,mix(v,369.23,k/n),0) for k in range(n+1)]
            for k,p in enumerate(ends[:-1]):
                q=ends[k+1]
                if j%13==0:canopyLights.rod(glow if t==2 else led,p,q,.052)
                else:
                    ceilings.polygon(ash if side>0 else oxide,p,q,
                        (q[0],q[1]+.518,q[2]),(p[0],p[1]+.518,p[2]))
                    ceilings.polygon(oak if side>0 else silver,p,q,
                        (q[0]+.135,q[1],q[2]),(p[0]+.135,p[1],p[2]))
        for z in (334.91,351.44,359.771,366.267):
            U=(edge+front)*.5*side
            for k in [-1,1]:
                ceilings.box(ribbon,U,9.376,z+.291*k,edge-front-.411,.214,.312)
            canopyLights.box(led,U,9.365,z,edge-front-.714,.091,.157)
        for j in range(37):
            z=330.212+j*1.061
            if 340.44<z<346.57:continue
            ceilings.box(honey if side>0 else sage,(edge+front)*.5*side,9.487,z,edge-front-.341,.067,.059)
        for x in [90.577,124.322]:
            overhead(x*side,7.741,354.438,pi/2,6.913,'MRT   ↓   Trains','↑   T'+str(t)+'    Jewel',9.426)
        overhead(119.48*side if side>0 else -133.772,14.516,327.812,pi,8.423,
            '↑   Skytrain     •     Jewel','MRT    ↑',17.951)

def build():
    for plan in layout['terminals']:shell(plan)
    arrivals()
    transferHalls()


