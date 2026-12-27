"""Passenger links from the two landside terminal halls to Jewel.
Horizontal chainage follows the OSM centre lines and drops into the
same local space as the floor plates. Neither walkway crosses a road.
"""
from jewel_common import *
walkGlass=Kit('Cladding / terminal link screens',930,False)
connect=Kit('Terminal / landside transfer halls',1437)
joinery=Kit('Terminal / wayfinding and soffits',734)
connectGlass=Kit('Cladding / terminal hall glazing',1012,False)
warm=Kit('Lamps / airport guide light',666,False)
L1,L2=4.18,10.1
def floor(kit,c,p,u,v,U,V,y,h):
    kit.box(c,(u+U)/2,y-h/2,(v+V)/2,U-u,h,V-v,p)
    solid(p,(u+U)/2,(v+V)/2,U-u,V-v,y-h,y)
def portal(side):
    t=2 if side>0 else 3
    p=lambda x,y,z:(x*side,y,z)
    front=82.61 if side==1 else 86.91
    outer=142.278 if side==1 else 149.48
    rear=103.09 if side==1 else 122.17
    tip=238.926 if side==1 else 292.573
    clip=369.416
    width=outer-front
    shelf=18.85
    floor(connect,quartz,p,front-3.238,337.815,front+.008,349.762,L1,.583)
    floor(connect,terrazzo,p,front,329.8,outer,clip,L1,1.679)
    floor(connect,terrazzo,p,rear,tip,outer,329.985,L1,1.721)
    turn=343.54
    # Opening for an actual staircase through a split mezzanine slab.
    a=98.61;b=110.85;e=turn-2.41;f=turn+2.41
    for parcel in ((rear,tip,outer,329.81),(front,329.80,outer,e),
                   (front,f,outer,clip),(front,e,a,f),(b,e,outer,f)):
        floor(connect,quartz,p,*parcel,L2,.583)
    floor(connect,roofBeam,p,front-.573,329.56,outer,clip,shelf,.717)
    floor(connect,roofBeam,p,rear-.49,tip-.685,outer,329.91,shelf,.717)
    for j in range(34):
        x=a+.36*(j+.5);y=mix(L1,L2,(j+1)/34)
        connect.box(quartz,x,y-.183,turn,.369,.366,4.82,p)
        joinery.box(steel,x-.146,y+.006,turn,.061,.015,4.82,p)
        if j%3==0:warm.box(led,x-.189,y-.123,turn,.024,.053,4.61,p)
        solid(p,x,turn,.363,4.798,y-.388,y)
    for k in (-1,1):
        z=turn+2.357*k
        for i in range(10):
            m,n=i/10,(i+1)/10
            X,Y=mix(a,b,m),mix(a,b,n)
            j,l=mix(L1,L2,m),mix(L1,L2,n)
            barrier((X*side,z),(Y*side,z),j-.263,l+1.151)
            joinery.rod(stainless,p(X,j+.008,z),p(X,j+1.174,z),.046,.042,5)
            connectGlass.polygon(clear,p(X,j+.042,z),p(X,j+1.107,z),p(Y,l+1.107,z),p(Y,l+.042,z))
            joinery.rod(rail,p(X,j+1.113,z),p(Y,l+1.113,z),.071,.073,6)
            barrier((X*side,z),(Y*side,z),L2-.549,L2+1.094)
        arail((a*side,z),(b*side,z),L2)
    arail((a*side,e),(a*side,f),L2)
    # Northern T2 edge receives the link from the west. T3 receives its
    # bridge squarely on the short end, at the north-most window bay.
    def frontage(A,B,slots):
        a=(A[0]*side,A[1]);b=(B[0]*side,B[1])
        length,q=join(a,b)
        distances=sorted([0,length]+[x for lo,hi,k in slots for x in (lo,hi)])
        for r,h in zip(distances[:-1],distances[1:]):
            for level,(y,top) in enumerate([(L1,L2-.581),(L2,shelf-.694)]):
                if any(lo<=(r+h)/2<=hi and k==level for lo,hi,k in slots):continue
                m=max(1,round((h-r)/2.44))
                for j in range(m):
                    u,v=mix(r,h,j/m),mix(r,h,(j+1)/m)
                    joinery.box(charcoal,u,(y+top)/2,0,.111,top-y,.233,q)
                    connectGlass.sheet(glass,u,v,y,top,0,q)
                joinery.box(stainless,(r+h)/2,y+.422,0,h-r,.873,.28,q)
                joinery.box(steel,(r+h)/2,top-1.21,0,h-r,.104,.189,q)
                barrier(q(r,0,0)[::2],q(h,0,0)[::2],y,top)
        connect.box(clad,length/2,shelf-.121,0,length,.638,.658,q)
        warm.box(glow,length/2,shelf-.5,0,length,.047,.354,q)
    frontage((front,329.8),(front,clip),[(8.257,19.198,0),(27.06,34.006,0),(27.06,34.006,1)])
    frontage((front,329.8),(rear,329.8),[])
    frontage((rear,tip),(rear,329.8),[(1.24,8.761,1)] if t==2 else [])
    # Jewel is reached on the outer side of T3 L2. The inner doors
    # go to the hotel on both L1 and L2, with different crossfall.
    frontage((rear,tip),(outer,tip),[(3.34,8.88,0),(3.34,8.88,1),
                                    (19.478,26.968,1)] if t==3 else [])
    if t==3:
        for y in (L1,L2):
            u=128.28
            joinery.box(charcoal,u,y+3.747,tip,5.565,.791,.347,p)
            joinery.box(steel,u,y+3.381,tip,5.569,.065,.511,p)
            warm.box(glow,u,y+3.32,tip,5.126,.06,.257,p)
            for ysign,direction,text in ((y+3.75,pi,'↑    Crowne Plaza'),(y+3.75,0,
               '↑   T3    •    MRT' if y==L1 else '↑   T3     Jewel    →')):
                lettering.append([text,list(p(u,ysign,tip-.201*cos(direction))),direction,4.98,.498,'transit'])
    # Plinths, painted void edges and overhead public directions.
    for z in [337.81,349.271]:
        joinery.box(anodised,front-1.241,L1+1.916,z,2.844,3.837,.241,p)
        joinery.box(stainless,front-.482,L1+2.047,z,.527,4.131,.493,p)
        warm.box(led,front-2.652,L1+1.991,z,.061,4.113,.121,p)
        solid(p,front-1.212,z,2.836,.253,L1,L1+4.145)
    connect.box(charcoal,front-1.44,L1+4.337,turn,3.381,.978,13.571,p)
    warm.box(led,front-1.446,L1+3.826,turn,2.6,.058,12.837,p)
    lettering.append(['T'+str(t)+'    JEWEL   ↑',list(p(front-3.174,L1+4.342,turn)),-pi/2*side,7.912,.637,'transit'])
    for u,y,z,text in [(94.782,L1+3.881,turn,'JEWEL    ↑   L2'),
          (116.32 if t==2 else 143.94,L2+3.989,tip+8.277,'JEWEL   ←' if t==2 else '↑   JEWEL')]:
        if y<9:
            joinery.box(charcoal,u,y,z,.218,.799,5.563,p)
            lettering.append([text,list(p(u-.133,y,z)),-pi/2*side,4.871,.485,'transit'])
            for v in [-1,1]:joinery.rod(steel,p(u,y+.237,z+v*2.189),p(u,L2-.502,z+v*2.189),.023)
        else:
            joinery.box(charcoal,u,y,z,5.773,.961,.233,p)
            lettering.append([text,list(p(u,y,z+.133)),pi,5.181,.531])
            for v in [-1,1]:joinery.rod(steel,p(u+v*2.1,y+.372,z),p(u+v*2.1,shelf-.583,z),.027)
    # High roof over the transfer hall. Rhythmic fillets and warm LED
    # coves lead from the metro entrance to the head of the covered walk.
    for k in range(ceil((clip-tip)/5.791)):
        z=tip+(k+.5)*5.791
        if z>clip:continue
        start=rear if z<329.8 else front
        joinery.box(stainless,(outer+start)/2,shelf-.882,z,outer-start,.303,.164,p)
        warm.box(led,(outer+start)/2,shelf-1.043,z,outer-start-.57,.042,.074,p)
        if k%2==0 and not 334<z<354 and not 305.2<z<317.45:
            x=outer-6.44
            connect.rod(precast,p(x,L1,z),p(x,shelf-.645,z),.398,.522,8)
            solid(p,x,z,.742,.742,L1,shelf-.61)
    for z in (332.77,356.65,365.173):
        warm.box(led,(front+outer)*.5,L2-.612,z,outer-front-1,.047,.166,p)
        for i in range(7):
            x=front+(outer-front)*(i+.5)/7
            joinery.box(steel,x,L2-.603,z+.358,3.21,.074,.218,p)

def corridor(key):
    coords=layout['links'][key]
    # Heading changes are intersected at a common mitre on both sides,
    # leaving continuous weather protection through the sharpest turn.
    def tangent(i):
        u,v=coords[i+1]
        x,z=coords[i]
        d=hypot(u-x,v-z)
        return (u-x)/d,(v-z)/d
    def joint(i,w,y):
        p=tangent(max(i-1,0));q=tangent(min(i,len(coords)-2))
        d=1+p[0]*q[0]+p[1]*q[1]
        x,z=coords[i]
        return x-w*(p[1]+q[1])/d,y,z+w*(p[0]+q[0])/d
    for j in range(len(coords)-1):
        def P(t,w,h):return blend(joint(j,w,L2+h),joint(j+1,w,L2+h),t)
        def panel(kit,c,u,v,y,t):kit.polygon(c,P(0,u,y),P(1,u,y),P(1,v,t),P(0,v,t))
        n=hypot(coords[j][0]-coords[j+1][0],coords[j][1]-coords[j+1][1])
        if j==0:gap=7.74/n
        else:gap=0
        panel(viaduct,quartz,-3.11,3.11,0,0)
        panel(viaduct,clad,-3.109,3.109,-.615,-.615)
        panel(viaduct,silver,-3.186,3.186,3.795,3.795)
        panel(viaduct,cream,-3.177,3.177,3.511,3.511)
        obstacle([P(t,v,0)[::2] for t,v in [(0,-3.115),(1,-3.115),(1,3.115),(0,3.115)]],L2-.615,L2)
        obstacle([P(t,v,0)[::2] for t,v in [(0,-3.15),(1,-3.15),(1,3.15),(0,3.15)]],L2+3.512,L2+3.785)
        for s in (-1,1):
            panel(viaduct,slate,s*3.11,s*3.11,-.615,.552)
            panel(viaduct,clad,s*3.176,s*3.176,3.504,3.795)
            panel(walkGlass,glass,s*3.105,s*3.105,.551,3.504)
            panel(viaductFine,stainless,s*3.121,s*3.121,2.83,2.907)
            panel(viaductFine,steel,s*3.121,s*3.121,.561,.647)
            panel(viaductFine,charcoal,s*.681,s*.619,.021,.021)
            panel(warm,led,s*1.282,s*1.163,3.481,3.481)
            barrier(P(0,s*3.07,0)[::2],P(1,s*3.07,0)[::2],L2,L2+3.48,.09)
            for k in range(max(1,round(n/2.85))):
                d=k/max(1,round(n/2.85))
                viaductFine.rod(polished,P(d,s*3.087,.26),P(d,s*3.087,3.555),.075,.092,4)
            viaductFine.rod(stainless,P(0,s*2.918,1.037),P(1,s*2.918,1.037),.041,.041,5)
        for k in range(ceil(n/18.6)):
            t=(k+.34)/ceil(n/18.6)
            a=P(t,-3.04,-.546);b=P(t,3.04,-.546)
            viaduct.rod(steel,a,b,.278,.278,4)
        if n>62:
            for i in range(round(n/31.17)):
                t=(i+.5)/round(n/31.17)
                # Kept in the verge of the covered walkway. A separate
                # roadway pass validates the underpasses.
                x,y,z=P(t,0,-.67)
                viaduct.rod(precast,(x,1.828,z),(x,y,z),.461,.592,10)
                for s in [-1,1]:
                    viaduct.rod(stainless,(x,y-1.433,z),P(t,2.774*s,-.617),.194,.214,6)
def build():
    portal(1);portal(-1)
    corridor('T2');corridor('T3')
    for s in (1,-1):
        boarding(s);platform(s)

def boarding(side):
    from jewel_market import sign,chrome
    terminal=2 if side>0 else 3;other=3 if side>0 else 2
    x=137.73 if side>0 else -143.63
    z=310.2 if side>0 else 313.4
    a=-pi/2*side;p=pivot(x,L2,z,a)
    # Transfer to the elevated train from the public arrivals concourse.
    # Sign, lift portal and access call button face the open passage.
    joinery.box(anodised,0,2.324,1.884,6.382,4.648,3.761,p)
    connect.box(steel,0,.118,.213,6.618,.238,.583,p)
    joinery.box(charcoal,0,1.651,-.024,3.5,3.302,.146,p)
    joinery.box(charcoal,0,3.887,-.113,6.561,.974,.375,p)
    sign('Skytrain    →    T'+str(other),p(0,3.869,-.336),a,5.963,.562,'transit')
    for s in (-1,1):
        joinery.box(stainless,s*1.689,1.728,-.104,.177,3.423,.421,p)
        joinery.box(steel,s*.795,1.569,-.103,1.542,3.118,.069,p)
        joinery.box(clad,s*.795,.237,-.148,1.519,.447,.044,p)
        joinery.box(silver,s*.052,1.587,-.144,.031,3.143,.056,p)
        warm.box(led,s*1.829,1.689,-.166,.062,3.345,.092,p)
        for j in (0,1,2,3,4,5):
            joinery.box(honey,s*(1.974+.21*j),1.637,-.109,.123,3.339,.136,p)
    joinery.box(charcoal,-2.242,1.361,-.184,.473,.812,.163,p)
    warm.box(led,-2.242,1.301,-.276,.174,.174,.044,p)
    sign('T'+str(other),p(-2.242,1.556,-.282),a,.356,.161,'rail-lift')
    joinery.box(steel,0,.017,-.334,3.594,.031,.476,p)
    warm.box(glow,0,3.245,-.181,3.162,.073,.136,p)
    solid(p,0,1.838,6.486,4.123,L2,L2+4.55)
    # A grain of tactile paving and a faint arc of enamel mark the
    # announcement point without placing game-world floating labels.
    for i in range(12):
        joinery.box(chrome,(i-5.5)*.25,.019,-1.05,.164,.029,.279,p)
    for j in range(23):
        t=pi*j/23
        p0=p(3.217*cos(t),.027,-.681-3.217*sin(t))
        p1=p(3.217*cos(t+pi/23),.027,-.681-3.217*sin(t+pi/23))
        joinery.rod(rings,p0,p1,.018,sides=4)
    sign('T'+str(terminal),p(2.66,2.172,-.228),a,.88,.453,'rail-lift')

def platform(side):
    # Airside block is pierced along the surveyed station notch. The
    # animated train is visible in its own enclosure before departure.
    x=167.132 if side>0 else -167.676
    z=311.26 if side>0 else 271.42
    a=277.721 if side>0 else 244.537
    b=337 if side>0 else 293.241
    y=17.214
    p=pivot(x,0,(a+b)/2,0)
    n=b-a
    connect.box(precast,0,y+3.867,0,14.438,.614,n,p)
    connect.box(cream,0,y+3.471,0,14.162,.177,n,p)
    connect.box(clad,0,y+1.314,n*.5,14.343,6.616,.386,p)
    for side0 in [-1,1]:
        connect.box(quartz,5.214*side0,y-.217,0,3.56,.434,n,p)
        connect.box(dark,6.902*side0,y+1.32,0,.249,6.326,n,p)
        connect.box(charcoal,3.521*side0,y-.263,0,.197,.526,n,p)
        warm.box(led,3.664*side0,y+.017,0,.152,.027,n,p)
        warm.box(led,4.719*side0,y+3.369,0,.237,.036,n,p)
        warm.box(glow,6.241*side0,y+3.344,0,.124,.034,n,p)
        connectGlass.sheet(clear,-n*.5,n*.5,y,y+2.712,0,lambda k,h,u:p(side0*3.619,h,k))
        m=round(n/2.436)
        for j in range(m):
            w=(j/m-.5)*n
            connect.box(stainless,3.614*side0,y+1.383,w,.147,2.791,.132,p)
            joinery.box(anodised,6.718*side0,y+1.466,w,.287,2.923,.154,p)
            joinery.box(steel,4.615*side0,y+3.334,w,4.398,.148,.209,p)
            if j%6==2:
                q=p(6.71*side0,0,w)
                connect.box(honey,q[0],y+1.462,q[2],.254,2.694,7.118)
                connect.box(charcoal,q[0]-.246*side0,y+1.792,q[2],.326,.875,5.843)
                lettering.append(['Terminal '+('2' if side>0 else '3'),[q[0]-.438*side0,y+1.792,q[2]],-pi/2*side0,4.95,.54,'transit'])
        connect.box(charcoal,3.691*side0,y+2.814,0,.181,.498,n,p)
        warm.box(led,3.61*side0,y+2.604,0,.122,.08,n,p)

