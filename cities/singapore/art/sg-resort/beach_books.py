"""Bain Street / 岁月书城.

The five retail plans on the merchant association's site are aligned with
the two surveyed Bain Street blocks, the side stair tower and the two
street frontages. The small shops are consolidated into runs. Four
walking flights serve the atrium. The homes are private shells, not rooms.
"""
from beach_bras import *

coral=surface('Bain Street / coral painted panels',0xB73A31,61,.614,.048)
aged=surface('Bain Street / painted headwalls',0xD5D3CA,61,.725,.078)
gate=surface('Bain Street / shaded galleries',0x383E3D,60,.514,.208)
tile=surface('Bain Street / arcade mosaic',0xA89A83,33,.382,.156)
wicker=surface('Bain Street / honey pine',0x9C693F,32,.499,.047)
mulberry=surface('Books / plum cloth',0x713640,32,.776,.041)
bindings=surface('Books / teal cloth',0x356A6B,32,.723,.062)
vellum=surface('Books / parchment',0xDED2B1,32,.682,.08)
saffron=surface('Books / ochre tape',0xE5A534,32,.584,.092)

ground=.142
rise=3.968
homes=19.982
high=74.922
floor_height=(high-homes)/20
artwork=[]
def printOn(i,p,x,y,z,w,h,flat=False):
    page=[int(i)]
    for u,v in [(1,-1),(-1,-1),(-1,1),(1,1)]:
        a=p(x+u*w*.5,y if flat else y+v*h*.5,z+v*h*.5 if flat else z)
        page.extend(round(c,5) for c in a)
    artwork.append(page)
def bbc():return orient(136481,.667)
def level(i):return ground+(i-1)*rise
def bounds(p,l,r,b,t):
    return shape(p,[(l,b),(r,b),(r,t),(l,t)])
def span(p,l,r,z,out=False):return corner(p,.5*(l+r),z,pi if out else 0.),r-l
def edge(p,x,l,r,front=False):return corner(p,x,.5*(l+r),-pi*.5 if front else pi*.5),r-l

def flat(b,p,i):
    """One open-air corridor and three coral kitchen balcony piers."""
    k,m,f=b.k,b.m,b.f
    g=ring(i)
    k.shaft(aged,g,homes-.532,homes,gate)
    k.cap(granite,g,homes-.534)
    volume(g,high,homes-.534)
    lobe=i==136482
    blocks=([-23.99,-13.6],[.14,11.66],[18.26,30.62]) if lobe else ([27.66,37.69],[46.73,56.17],[71.11,81.36])
    left,right=(-28.794,35.165) if lobe else (23.496,85.804)
    z0,z1=(-7.84,2.811) if lobe else (-41.44,-31.152)
    # The projected coloured wall and end walls meet the actual envelope.
    # Glazing sits behind the soffit, including the open corridor side.
    kitchen=corner(p,(left+right)*.5,z1 if lobe else z0,pi if lobe else 0)
    passage=corner(p,(left+right)*.5,z0 if lobe else z1,0 if lobe else pi)
    width=right-left
    for u in [left+.241,left+width*.224,left+width*.43,left+width*.57,right-width*.216,right-.286]:
        for z in (z0+.47,z1-.477):
            k.box(sandstone,u,(level(5)+homes-.527)/2,z,.496,homes-.494-level(5),.582,p)
            volume(rect(p,.503,.588,u,z),homes-.512,level(5))
    # Ends remain predominantly off-white with narrow lift/stair recesses.
    for u,s in ((left,-1),(right,1)):
        end,d=edge(p,u,z0,z1,s<0)
        wall(k,aged,end,d,homes,high)
        mullion(m,creamy,end,d*.344,homes,high,.517,.178)
        for j in range(20):
            y=homes+j*floor_height
            sill(m,concrete,end,d,y+.077,.061,.084)
            wall(m,shadow,end,1.265,y+.831,y+2.356,-.034,d*.197)
            for t in [1.293,1.864]:wall(f,aged,end,1.268,y+t,y+t+.051,-.071,d*.197)
        for side in (-1,1):
            mullion(k,aged,end,(d*.5-.226)*side,homes-.164,high+.226,.461,.743,-.025)
    wall(k,glazing(shadow,homes,high,20),passage,width,homes,high,1.24)
    wall(k,glazing(smalt,homes,high,20),kitchen,width,homes,high,.197)
    for j in range(20):
        y=homes+j*floor_height
        # Open corridor deck, raised handrail, shadowed entrance wall.
        sill(k,aged,passage,width,y+.487,1.524,.963,1.223,0,True)
        sill(m,concrete,passage,width,y+1.017,.326,.114,-.023)
        sill(m,gate,passage,width,y+floor_height-.113,1.433,.216,1.226,0,True)
        sill(k,aged,kitchen,width,y+.425,.594,.839,.181)
        sill(m,concrete,kitchen,width,y+2.549,.661,.345,.166,0,True)
        for n in range(11):
            x=width*((n+.5)/11-.5)
            wall(m,cocoa if (n+j)%4 else granite,passage,1.375,y+.896,y+2.317,1.153,x)
            if not n%2:wall(f,paper,passage,.921,y+2.431,y+2.481,.447,x+.893)
    for q in (kitchen,passage):
        for j in range(12):
            x=width*(j/11-.5)
            mullion(k,aged,q,x,homes-.168,high+.638,.497 if j in [0,11] else .354,1.923,1.319)
    for n in range(42):
        mullion(m,pewter,kitchen,width*((n+.5)/42-.5),homes,high,.074,.333,.201)
    # Three projected red bays have white edge trims and different banks
    # of laundry poles, condensers and partially drawn curtains.
    for index,(a,c) in enumerate(blocks):
        u=corner(p,(a+c)/2,z1+1.804 if lobe else z0-1.868,pi if lobe else 0.)
        w=c-a
        wall(k,glazing(shadow,homes,high,20),u,w,homes,high,.29)
        for s in (-1,1):
            k.box(aged,s*w*.5,(homes+high)*.5,.579,.553,high-homes,2.472,u)
            m.box(coral,s*(w*.5-.404),(homes+high)*.5,-.093,.371,high-homes,.742,u)
        for n in range(1,7):
            mullion(m,brightMetal,u,w*(n/7-.5),homes,high,.091,.321,.314)
        mullion(k,coral,u,0,homes,high,.836,.731,.306)
        for j in range(20):
            y=homes+j*floor_height
            sill(k,coral,u,w-.46,y+.486,.684,.964,.344)
            sill(m,coral,u,w-.461,y+2.585,.768,.357,.361)
            sill(m,creamy,u,w-.463,y+2.368,.816,.083,.349)
            sill(m,pewter,u,w-.513,y+1.89,.092,.061,.069)
            h=1141+index*101+j*19+(12 if lobe else 0)
            if noise(h)>.33:
                t=(1 if j%2 else -1)
                x=t*(w*.5-1.117)
                f.box(alba,x,y+.673,-.557,.932,.59,.504,u)
                f.box(granite,x,y+.367,-.571,1.036,.083,.541,u)
                f.rod(gate,u(x-.113,y+.689,-.808),u(x-.113,y+.689,-.849),.23,sides=8,caps=True)
                f.box(rim,x-.113,y+.693,-.861,.47,.044,.034,u)
                f.box(rim,x-.113,y+.693,-.864,.042,.47,.037,u)
            if noise(h+1)>.596:
                for l in range(3):
                    x=(l-1)*.714+(1.489 if j%2 else -1.489)
                    f.rod(rim,u(x,y+1.082,-.311),u(x,y+1.229,-2.119),.026,sides=4)
                    if noise(h+3+l)>.343:
                        col=[vellum,bindings,alba,ochre,felt][(h+l)%5]
                        a=u(x,y+1.183,-1.563)
                        f.polygon(col,a,u(x,y+1.218,-2.051),u(x+.071,y+.443,-2.17),u(x+.163,y+.393,-1.582))
                x=(1.387 if j%2 else -1.417)
                wall(f,creamy,u,1.016,y+1.,y+2.351,.161,x)
        for e in [-1,1]:
            m.box(coral,e*w*.216,high-.127,.582,w*.441,.423,1.908,u)
    k.shaft(aged,g,high-.084,high+.361,cover)
    for q,w,_ in faces(g):sill(m,concrete,q,w,high+.627,.23,.569,.063)
    for x in (left+width*.273,right-width*.274):
        t=corner(p,x,(z0+z1)*.5)
        plantRoom(m,t,5.872,4.672,high+.349,0,0,2.116)
        volume(rect(t,5.946,4.736),high+3.071,high-.01)
        for s in [-1,1]:
            q=corner(t,s*4.53,.043)
            m.rod(alba,q(0,high+.418,0),q(0,high+2.317,0),1.289,sides=10,caps=True)
            m.rod(steel,q(0,high+2.318,0),q(0,high+2.446,0),1.344,sides=10,caps=True)
            volume(circle(q,1.324,10),high+2.447,high-.023)
    volume(g,high+.378,high-.015)


# Gaps across each slab register with the staircase. All the rails are
# physical. Slots in a rail therefore also mark true entrances and exits.
def fence(b,p,P,Q,h,broad=False):
    k,m,f=b.k,b.m,b.f
    a,c=p(P[0],0,P[1]),p(Q[0],0,Q[1])
    q,w,r=edgePoint(a[::2],c[::2])
    if w<.093:return
    y=h+.446 if broad else h+.164
    if broad:k.box(aged,0,y,0,w,.826,.193,q)
    else:m.box(aged,0,y,0,w,.294,.149,q)
    for hh in ([1.117] if broad else [.41,.61,.81,1.096]):
        m.rod(brightMetal,q(-w*.5,h+hh,0),q(w*.5,h+hh,0),.043 if hh>1. else .026,sides=4)
    n=max(1,round(w/1.914))
    for j in range(n+1):
        x=(w-.116)*(j/n-.5)
        m.rod(steel,q(x,y,0),q(x,h+1.112,0),.039,sides=4)
    volume(rect(q,w,.159),h+1.104,h-.021)

X0=-28.19;X1=85.731
Z0=-55.567;Z1=19.121
wellZ=-14.787
riseZ=-5.211
stepWest=37.117
stepEast=40.114
stairWidth=2.426
def upperPlate(b,p,j):
    k,m,f=b.k,b.m,b.f
    h=level(j)
    # Level 2–5 carry two light wells, a long secondary shaft between
    # the stacks of shops and the cut-away side of the Victoria arcade.
    cells=[
        (-21.39,24.226,-14.33,-10.928),
        (29.038,42.861,wellZ,7.98),
        (28.816,64.41,-31.852,-22.71),
        (67.338,78.233,-31.553,-23.186),
        (X0,1.856,Z0,-22.47),
        (1.856,23.764,-40.502,-22.47),
        (X0,-20.563,15.194,Z1)
    ]
    # Merge contiguous spans before making the top and bottom faces.
    xs=sorted(set([X0,X1,*[v for c in cells for v in c[:2]]]))
    def missing(x,z):
        return any(a<x<c and t<z<r for a,c,t,r in cells)
    drawn=[]
    for a,c in zip(xs,xs[1:]):
        mid=(a+c)/2
        zs=sorted(set([Z0,Z1,*[z for l,r,t,v in cells if l<mid<r for z in [t,v]]]))
        for t,r in zip(zs,zs[1:]):
            if r-t<.019 or missing(mid,(t+r)/2):continue
            if drawn and drawn[-1][1]==a and drawn[-1][2:]==(t,r):drawn[-1]=(drawn[-1][0],c,t,r)
            else:drawn.append((a,c,t,r))
    for a,c,t,r in drawn:
        g=bounds(p,a,c,t,r)
        k.cap(tile,g,h)
        m.cap(aged,g,h-.317)
        volume(g,h,h-.317)
    def band(P,Q,guard=True,broad=False):
        pp,qq=p(P[0],0,P[1]),p(Q[0],0,Q[1])
        q,w,r=edgePoint(pp[::2],qq[::2])
        wall(k,aged,q,w,h-.32,h)
        m.box(aged,0,h-.154,0,w,.284,.201,q)
        if guard:fence(b,p,P,Q,h,broad)
    # Railing at the outer edge, the corner court and service tower.
    outer=[(X0,-22.47),(X0,15.194),(-20.563,15.194),(-20.563,Z1),
           (X1,Z1),(X1,Z0),(1.856,Z0),(1.856,-40.502),(23.764,-40.502),
           (23.764,-22.47)]
    for i,(P,Q) in enumerate(pairs(outer)):
        if i==3:
            band(P,(-19.391,Z1),True,True)
            band((-19.391,Z1),(-9.618,Z1),False)
            band((-9.618,Z1),Q,True,True)
        else:band(P,Q,True,True)
    for l,r,t,v in [cells[0],*cells[2:4]]:
        for P,Q in pairs([(l,t),(r,t),(r,v),(l,v)]):band(P,Q)
    # East void has interleaving stair arrivals. Above the last stair
    # the western half of the barrier stays closed.
    band((29.038,wellZ),(29.038,7.98))
    band((29.038,7.98),(42.861,7.98))
    band((42.861,7.98),(42.861,riseZ+3.234))
    band((42.861,riseZ+3.234),(42.861,riseZ),False)
    band((42.861,riseZ),(42.861,wellZ))
    if j%2==0:
        band((42.861,wellZ),(29.038,wellZ))
    elif j==5:
        band((42.861,wellZ),(stepWest+stairWidth*.5,wellZ))
        band((stepWest+stairWidth*.5,wellZ),(stepWest-stairWidth*.5,wellZ),False)
        band((stepWest-stairWidth*.5,wellZ),(29.038,wellZ))
    else:
        band((42.861,wellZ),(stepEast+stairWidth*.5,wellZ))
        band((stepEast+stairWidth*.5,wellZ),(stepWest-stairWidth*.5,wellZ),False)
        band((stepWest-stairWidth*.5,wellZ),(29.038,wellZ))
    if j<5:
        a=stepWest-stairWidth*.5-.187
        g=bounds(p,a,42.883,riseZ,riseZ+3.237)
        m.shaft(aged,g,h-.303,h,tile)
        m.cap(alba,g,h-.302)
        volume(g,h,h-.303)
        fence(b,p,(a,riseZ),(a,riseZ+3.23),h)
        fence(b,p,(a,riseZ+3.23),(42.78,riseZ+3.23),h)
        if j==3:fence(b,p,(a,riseZ),(42.762,riseZ),h)
    else:fence(b,p,(42.861,riseZ+3.237),(42.861,riseZ),h)
    # Adjacent passage shop at the east end, spanning the atrium.
    for z in (wellZ-.48,riseZ+3.666):
        f.box(champagne,42.934,h+1.72,z,.184,1.014,.944,p)
        f.box(onyx,42.832,h+1.714,z,.091,.955,.861,p)
        signs('0'+str(j),corner(p,42.781,z,-pi*.5),h+1.74,-.046,.624,.711,0,'way')
def stairs(b,p,j):
    m,f=b.m,b.f
    up=j%2==1
    u=stepEast if up else stepWest
    z1,z2=(wellZ,riseZ) if up else (riseZ,wellZ)
    n=24;dy=rise/n
    h=level(j)
    w=stairWidth
    # Interleaved steps. Each piece is a separate walkable slab with a
    # thin nosing. The first and final risers meet their landing, and the
    # stair below retains full headroom.
    for i in range(n):
        a=mix(z1,z2,i/n); c=mix(z1,z2,(i+1)/n); z=(a+c)/2
        y=h+dy*(i+1)
        t=abs(c-a)
        m.box(granite,u,y-.142,z,w,.284,t,p)
        f.box(aged,u,y-.063,a,w,.123,.071,p)
        f.box(cocoa,u,y+.009,a+(c-a)*.144,w-.232,.019,.033,p)
        volume(rect(p,w,t+.007,u,z),y,y-.291)
        for s in (-1,1):
            x=u+s*(w*.5-.017)
            if i%4==0:m.rod(rim,p(x,y-.12,z),p(x,y+1.077,z),.034,sides=4)
            volume(rect(p,.088,t+.013,x,z),y+1.092,y-.254)
    for s in (-1,1):
        x=u+s*(w*.5-.017)
        for dh,r in [(1.138,.056),(.851,.029),(.647,.031),(.398,.031)]:
            m.rod(steel,p(x,h+dh,z1),p(x,h+rise+dh,z2),r,sides=5)
        m.rod(aged,p(x,h-.059,z1),p(x,h+rise-.059,z2),.102,sides=4)
        m.rod(daylight,p(x-s*.039,h+.143,z1),p(x-s*.039,h+rise+.143,z2),.021,sides=4)
        for z,y in [(z1,h),(z2,h+rise)]:
            m.rod(rim,p(x,y+.061,z),p(x,y+1.125,z),.058,sides=6)


def wallLetters(b,p,y,z,full=True):
    m=b.m
    w=8.416 if full else 7.466
    s=1. if full else .871
    for j,ch in enumerate('百胜楼'):
        signs(ch,p,y,z,1.766*s,1.887*s,(6.843-j*2.063)*s,'logoRed')
    signs('BRAS   BASAH',p,y+.422*s,z,w,1.003*s,-3.592*s,'transit')
    signs('C O M P L E X',p,y-.533*s,z,w*.963,.593*s,-3.592*s,'transit')
    m.box(champagne,0,y-1.177*s,z+.082,17.072*s,.098,.217,p)
def artFlags(b,p,y,z):
    # Five relief pictograms on stand-off panels over the street
    # entrance, with distinct brushed suns, open books and fine nibs.
    m,f=b.m,b.f
    for n,col in enumerate([saffron,bindings,mulberry,patina,ochre]):
        q=corner(p,(2-n)*3.721,z)
        m.box(warm,0,y,.145,3.033,3.569,.357,q)
        m.box(vellum,0,y,-.066,2.952,3.51,.11,q)
        f.box(col,0,y,-.157,2.744,3.216,.086,q)
        for j in range(4):
            u=(j-1.5)*.679
            f.box(champagne,u,y-1.43,-.216,.517,.029,.047,q)
        def at(x,h,d):return q(x,y+h,d)
        def paper(x,h,w,col):
            for s in [-1,1]:
                m.polygon(col,at(x,h,-.293),at(x+s*w*.45,h+.161,-.301),at(x+s*w*.45,h-.743,-.309),at(x,h-.888,-.298))
        if n%2==0:
            f.rod(brilliant,at(-.427,.693,-.213),at(-.427,.693,-.231),.492,sides=14,caps=True)
            paper(0,.047,2.093,gate if n!=2 else aged)
            for i in range(4):
                x=.328+i*.203
                f.rod(gate,at(x,.241,-.255),at(x+.09,.646+.132*i,-.278),.04)
        else:
            m.polygon(vellum,at(-.963,-.981,-.254),at(.538,.974,-.254),
                      at(1.132,.541,-.254),at(-.671,-1.263,-.254))
            m.polygon(gate,at(-.973,-.747,-.288),at(-.561,-1.177,-.288),at(-1.091,-1.327,-.288))
            for i in range(5):
                f.rod(aged,at(-1.007,.331+.161*i,-.243),at(-.627+i*.194,.332+.161*i,-.244),.031)

def victoria(b,p):
    k,m,f=b.k,b.m,b.f
    # Victoria Street. Notice the inset two-storey road windows under
    # the five shallow display panels. The adjacent narrow building
    # belongs to a different parcel and does not share these openings.
    q=corner(p,-28.272,1.978,-pi*.5)
    k.box(concrete,0,12.148,.172,24.734,8.469,.728,q)
    volume(rect(q,24.736,.726,0,.171),16.386,7.91)
    for s in [-1,1]:
        x=s*11.827
        k.box(concrete,x,4.045,.084,1.053,8.244,.931,q)
        volume(rect(q,1.056,.929,x,.085),8.172)
    for t in (-1,1):
        u=t*5.987
        m.box(sandstone,u,7.866,-.014,10.322,.653,.562,q)
        m.box(warm,u,4.222,-.011,10.357,.44,.677,q)
        m.box(shutters,u,5.878,.29,9.628,3.067,.074,q)
        m.box(aged,u,4.308,-.322,9.849,.484,.572,q)
        for v in range(8):
            x=u+(v-3.5)*1.152
            m.box(alba,x,5.851,.107,.131,3.229,.176,q)
            plant(q,x,4.435,-.206,5,1.161,.748)
    k.box(aged,.0,4.016,0,2.154,7.928,.713,q)
    volume(rect(q,2.155,.733,0,0),7.992)
    volume(rect(q,23.899,.881),7.969,4.057)
    for j in range(7):
        m.box(aged,(j-3)*3.97,12.06,-.254,.041,8.202,.046,q)
    m.box(cappuccino,0,3.707,-.961,22.67,.391,2.25,q)
    m.box(daylight,0,3.491,-2.021,22.013,.032,.071,q)
    volume(rect(q,22.671,2.248,0,-.969),3.91,3.472)
    wallLetters(b,q,14.367,-.412)
    artFlags(b,q,10.437,-.571)
    signs('BOOKS    /    ART    /    MUSIC',q,3.705,-2.131,6.992,.279,0,'way')
    # North Bridge Road has a second public entrance facing the library.
    far=corner(p,85.837,-20.889,pi*.5)
    k.box(concrete,0,13.345,-.082,21.965,6.322,.737,far)
    volume(rect(far,21.967,.769,0,-.081),16.513,10.182)
    wallLetters(b,far,13.912,-.668,False)
    for j in range(5):
        m.box([bindings,saffron,vermilion,patina,mulberry][j],(j-2)*3.31,11.341,-.481,3.061,1.048,.214,far)
    signs('B A I N    S T R E E T',far,11.313,-.62,11.642,.351,0,'way')
    # Stair and lift tower set back above Bain Street.
    g=bounds(p,-20.391,-8.327,15.316,26.46)
    k.shaft(aged,g,-.171,20.064,cover)
    volume(g,20.076)
    q=corner(p,-14.278,26.491,pi)
    for i in range(4):
        h=3.877+rise*i
        wall(m,gate,q,9.927,h,h+1.773,-.041)
        for j in range(12):
            x=(j-5.5)*.873
            m.box(sandstone,x,h+.846,-.141,.129,1.786,.282,q)
        m.box(alba,0,h-.112,-.237,10.416,.379,.489,q)
    # Open recess behind the awning on each side of the sign pier.
    for x in [-6.117,5.997]:
        side=corner(corner(p,-28.272,1.978,-pi*.5),x,2.653)
        m.box(alba,0,1.746,.162,10.1,3.261,.477,side)
        wall(m,lobby,side,8.987,.168,3.194,-.088)
        for j in range(7):mullion(m,pewter,side,(j-3)*1.423,.171,3.267,.083,.155,-.127)
        volume(rect(side,10.1,.473,0,.164),3.417)
def siakson():
    b=Building('Siakson Building',136500,far=2110,trim=696,detail=229)
    p=bbc()
    k,m,f=b.k,b.m,b.f
    g=ring(136500)
    k.shaft(aged,g,-.164,18.197,cover)
    volume(g,18.2)
    for q,w,a in faces(g):
        z=sin(a-.667)
        rd=cos(a-.667)<-.568
        if z>.42 or cos(a-.667)>.58:continue
        for j in range(4):
            h=3.764+j*3.283
            wall(m,shadow if j<2 else smalt,q,w*.766,h+.312,h+2.912,-.056)
            if rd:
                for i in range(12):
                    x=(i-5.5)*w*.069
                    m.box(concrete,x,h+1.615,-.317,.151,2.666,.689,q)
            else:
                for i in range(3):
                    x=(i-1)*w*.344
                    m.box(aged,x,h+1.531,-.218,.611,2.933,.422,q)
            m.box(aged,0,h-.027,-.186,w*.926,.422,.54,q)
        m.box(aged,0,17.811,-.263,w,.942,.481,q)
        m.box(concrete,0,2.996,-.266,w,.807,.583,q)
        if rd:
            signs('S I A K S O N   BUILDING',q,17.871,-.576,7.912,.503,0,'dark')
            signs('S I A K S O N',q,3.036,-.579,5.223,.524,0,'dark')
            wall(k,gate,q,w*.881,.043,2.731,-.108)
            wall(m,lobby,q,w*.751,.18,2.644,-.136)
            for n in range(9):mullion(f,steel,q,(n-4)*w*.09,.167,2.668,.054,.117,-.192)
        else:
            wall(m,shutters,q,w*.758,.93,2.12,-.049)
            for n in range(6):sill(f,concrete,q,w*.763,1.1+.182*n,.13,.093,-.091)
    plantRoom(m,p,3.471,4.526,18.189,-24.916,26.749,1.362)
    volume(rect(p,3.495,4.529,-24.917,26.741),19.989,18.19)
    b.end()


def strip(b,p,l,r,z,t,storey,n,names=None,out=False,code=0):
    """Double-fronted runs share structural walls and deck levels."""
    m,k,f=b.m,b.k,b.f
    y=level(storey); h=rise-.329 if storey!=5 else 3.927
    g=bounds(p,l,r,z,t)
    volume(g,y+h,y-.012)
    cap=storey==5
    if cap:k.cap(cover,g,y+h)
    for q,w,a in faces(g):wall(m,gate,q,w,y-.014,y+h)
    for side in [0,1]:
        q,w=span(p,l,r,t if side else z,bool(side))
        u=w/n
        for j in range(n):
            c=j if not side else n-j-1
            x=(j+.5)*u-w*.5
            face=corner(q,x,0)
            sign=names[c] if names and side==out else None
            variant=(c+storey*7+side*3+code)%9
            col=[bindings,steel,mulberry,ochre,coral,onyx,creamy,shutters,gate][variant]
            sill(m,aged,face,u-.042,y+3.373,.194,.489,-.042)
            wall(m,col,face,u-.248,y+2.643,y+3.432,-.235)
            if variant==4 and not sign:
                wall(m,sandstone,face,u-.171,y+.077,y+2.65,-.081)
                for i in range(8):
                    wall(f,pewter,face,u-.252,y+.087+i*.312,y+.112+i*.312,-.111)
            else:
                wall(m,lobby if variant%3 else mainPane,face,u-.278,y+.077,y+2.65,-.068)
                for i in range(4):
                    mullion(m,pewter,face,u*(i/4-.5),y+.033,y+2.672,.056,.096,-.078)
                sill(m,aged,face,u-.054,y+.133,.223,.19,-.039)
                if storey<=2:
                    sill(f,pewter,face,u-.181,y+2.173,.149,.073,-.072)
                    f.box(champagne,0,y+1.243,-.203,.033,.534,.053,face)
                    f.box(champagne,-.108,y+1.243,-.203,.033,.534,.053,face)
            if sign:
                style='dark' if variant==6 else ('transit' if variant==5 else 'way')
                signs(sign,face,y+3.038,-.284,u*.839,.417,0,style)
                m.box(daylight,0,y+2.579,-.206,u-.451,.049,.107,face)
            if storey!=5:
                k.box(aged,-u*.5+.091,y+h*.5,-.113,.243,h+.029,.373,face)
        if storey==5:
            m.box(aged,0,y+h-.219,-.217,w,.411,.591,q)
def openBooks(f,q,x,y,z,c,scale=1.):
    a=.156*scale;d=.131*scale
    for s in [-1,1]:
        t=corner(q,x,z)
        f.box(c,s*a*.508,y+.007,.003,a,.013,d*2.113,t)
        f.box(vellum,s*a*.471,y+.026,.003,a*.938,.023,d*1.963,t)
        f.polygon(paper,t(0,y+.053,-d),t(s*a*.923,y+.039,-d),
                  t(s*a*.923,y+.039,d),t(0,y+.053,d))
    printOn(52+len(artwork)%4,q,x,y+.061,z,a*1.876,d*1.963,True)
def bookcase(b,q,u,y,z,seed,width=2.116,h=1.953,count=5,obstacle=True):
    f=b.stock;rng=random.Random(seed)
    p=corner(q,u,z)
    f.box(cocoa,0,y+.5*h,.077,width,h,.127,p)
    for x in (-width*.5,width*.5):
        f.box(wicker,x,y+.5*h,-.133,.058,h+.114,.443,p)
    for l in range(count+1):
        height=y+(h-.076)*l/count+.036
        f.box(wicker,0,height,-.118,width,.058,.422,p)
        if l==count:continue
        x=-width*.5+.093
        while x<width*.5-.116:
            w=rng.uniform(.058,.172)
            top=height+(h-.08)/count*rng.uniform(.624,.97)
            edge=min(width*.5-.078,x+w)
            if edge-x<.026:break
            d=rng.uniform(-.319,-.261)
            c=rng.choice([bindings,concrete,alba,saffron,shutters,patina,felt,cocoa,mulberry,sandstone,vellum])
            # A front, the fore-edge, and one return break up the spines
            # at a grazing view. There are no duplicate internal interfaces.
            x0=x+.004;a=height+.031
            f.polygon(c,p(x0,a,d),p(x0,top,d),p(edge,top,d),p(edge,a,d))
            f.polygon(c,p(x0,a,.011),p(x0,top,.011),p(x0,top,d),p(x0,a,d))
            f.polygon(vellum,p(x0,top,d),p(x0,top,.018),p(edge,top,.018),p(edge,top,d))
            if rng.random()>.171:
                printOn(16+rng.randrange(32),p,(x0+edge)*.5,(a+top)*.5,d-.0021,edge-x0-.001,top-a-.009)
            x=edge+.006
    if obstacle:volume(rect(p,width+.058,.481,0,-.123),y+h+.05,y-.014)
def bookshop(b,p):
    # Unit #01-17. The shelving and reading desk are set pieces, based
    # on the merchant association's retail plan, not a scanned interior.
    q=corner(p,39.211,-32.226,pi)
    m,f=b.m,b.f
    g=b.extra[0]
    y=ground;h=3.643
    w,d=10.081,8.213
    for s in [-1,1]:
        x=s*(w*.5-.083)
        m.box(creamy,x,y+1.8,d*.5,.171,h,d,q)
        volume(rect(q,.176,d,x,d*.5),y+h,y-.013)
        x=s*3.151
        m.box(wicker,x,y+.288,0,3.614,.568,.298,q)
        volume(rect(q,3.616,.313,x,0),y+h,y-.023)
        wall(g,clarity,q,3.539,y+.551,y+2.56,-.031,x)
        for j in [-1,0,1]:
            m.box(cocoa,x+j*1.764,y+1.534,-.083,.084,2.002,.156,q)
        m.box(champagne,s*1.376,y+1.322,-.062,.139,2.61,.219,q)
        m.box(onyx,x,y+.746,.487,3.073,.449,.877,q)
        f.box(alba,x,y+1.016,.433,3.146,.096,.899,q)
        # Street-facing display with upright covers, red cloth spines,
        # cream page blocks and raised gold stripes.
        for n in range(7):
            a=x+(n-3)*.407
            e=y+1.069
            title=corner(q,a,.299+.061*(n%2),(n-2)*.043)
            col=[mulberry,bindings,alba,cocoa,saffron,redStone,gate][n]
            f.box(col,0,e+.207,0,.294,.418,.073,title)
            f.box(vellum,0,e+.418,.006,.273,.009,.041,title)
            printOn(n+(8 if s<0 else 0),title,0,e+.207,-.045,.284,.408)
        wall(f,aged,q,2.961,y+.122,y+1.047,.938,x)
        volume(rect(q,3.173,.976,x,.458),y+1.042,y-.023)
        # Side and rear bookcases under the concealed light strip.
        for j in range(3):
            at=corner(q,s*4.756,2.167+j*2.075,-pi*.5*s)
            bookcase(b,at,0,y+.019,0,971+j*5+s,1.985,2.19,5)
        bookcase(b,q,s*3.3,y+.013,7.938,988+s,2.526,2.212,5)
        f.box(daylight,s*3.791,y+3.331,d*.56,.187,.132,d-.792,q)
    m.box(aged,0,y+h*.51,d-.09,w,h,.17,q)
    volume(rect(q,w,.174,0,d-.093),y+h,y-.011)
    m.box(champagne,0,y+3.081,-.163,w,1.058,.54,q)
    m.box(bindings,0,y+3.076,-.437,w-.203,.891,.123,q)
    signs('SENG   YEW   BOOK   STORE',q,y+3.092,-.536,7.554,.658,0,'way')
    signs('01–17',q,y+3.017,-.542,1.139,.273,4.127,'way')
    volume(rect(q,w,.609,0,-.191),y+h,y+2.541)
    m.box(vellum,0,y+3.481,d*.484,w-.091,.167,d*.944,q)
    for j in range(3):
        x=(j-1)*2.164
        for z in [1.767,4.449,6.961]:
            f.rod(cocoa,q(x,y+2.851,z),q(x,y+3.451,z),.016,sides=4)
            f.rod(bindings,q(x,y+2.786,z),q(x,y+2.967,z),.212,.087,8)
            f.rod(daylight,q(x,y+2.751,z),q(x,y+2.803,z),.186,sides=9,caps=True)
    # Freestanding shelves provide traversable loops and a reading table.
    for s in [-1,1]:
        u=corner(q,s*2.263,3.551,pi*.5)
        for j in range(2):
            v=corner(u,0,.128 if j else -.128,pi*j)
            bookcase(b,v,0,y+.019,0,1100+s+j*2,2.319,1.413,3,False)
        volume(rect(u,2.397,.923),y+1.486,y-.011)
        f.box(cocoa,0,y+1.466,.0,2.383,.064,.958,u)
        for j in range(4):
            v=corner(u,(j-1.5)*.584,-.017,.136*j)
            openBooks(f,v,0,y+1.499,.0,bindings if j%2 else felt)
    f.box(wicker,0,y+.814,6.69,3.966,.098,1.164,q)
    for s in [-1,1]:
        f.box(cocoa,s*1.867,y+.43,6.689,.091,.798,1.081,q)
        f.box(brass,s*1.691,y+.907,6.819,.422,.085,.176,q)
        f.rod(champagne,q(s*1.691,y+.948,6.818),q(s*1.691,y+1.571,6.821),.023,sides=6)
        f.rod(bindings,q(s*1.691-.221,y+1.572,6.821),q(s*1.691+.221,y+1.572,6.821),.116,sides=8,caps=True)
        f.box(daylight,s*1.691,y+1.465,6.781,.394,.042,.087,q)
    volume(rect(q,3.972,1.173,0,6.694),y+.864,y-.009)
    for j in range(4):
        u=corner(q,(j-1.51)*.682,6.43,.159*sin(j*7.5))
        openBooks(f,u,0,y+.872,0,[mulberry,coral,gate,wicker][j],1.52)
    signs('B A I N    S T R E E T',q,y+2.363,8.006,3.115,.227,0,'dark')
    for j in range(4):
        x=(j-1.5)*.876
        m.box(wicker,x,y+1.643,8.034,.79,.998,.121,q)
        m.box(china,x,y+1.643,7.961,.731,.943,.074,q)
        printOn(48+j,q,x,y+1.643,7.91,.654,.83)
    # Lower outdoor shelf facing the court at a slight angle.
    t=corner(q,4.057,-.826,-.18)
    bookcase(b,t,0,y+.014,0,3973,1.874,1.461,3)
    f.box(bindings,0,y+1.656,-.017,1.948,.281,.186,t)
    signs('SECOND   HAND',t,y+1.669,-.126,1.724,.183,0,'way')
    volume(rect(t,1.937,.233),y+1.817,y+1.469)
    view('books',world(q,.783,1.736,-3.869),world(q,-.239,1.738,2.013),65.)
    view('readers',world(q,.369,1.719,1.969),world(q,-.136,1.582,6.933),69.)
    view('spines',world(q,.566,1.611,4.569),world(q,2.813,1.219,3.768),57.)
    view('bainShop',world(q,2.233,1.684,-7.293),world(q,.012,1.798,.831),51.)
    view('plates',world(q,-1.46,1.646,5.339),world(q,-.422,1.277,6.871),68.)
    view('jackets',world(q,2.192,1.494,-1.074),world(q,3.264,1.428,.233),49.)


def displays(b,p):
    """Recessed light boxes, framing samples and shelf copies. Group the
    fine grain units at each staircase into a few shop windows. Directory
    numbers are for orientation, not the locations of shop front doors.
    """
    m,f,glass=b.m,b.f,b.extra[0]
    floorNames=[
      ('PRINTS  &  COLOUR','BOOKS  /  STATIONERY','FOOD  COURT'),
      ('02   /   PRINT','ANN  PRINT  SHOP    #02-03','STAMPS  &  COINS    #02-05'),
      ('03   /   ART','ART  FRIEND    #03-33','CAPE  OF  GOOD  HOPE    #03-19'),
      ('04   /   DESIGN','BASHEER  GRAPHIC  BOOKS    #04-19','BOOKS  &  MUSIC')]
    def cases(u,start,end,j,side,idx,name,sections=1):
        q,w=edge(p,u,start,end,side)
        y=level(j)
        wall(m,aged,q,w-.104,y+.081,y+3.536,-.021)
        sill(m,granite,q,w-.057,y+.089,.148,.164,-.006)
        sill(m,creamy,q,w-.021,y+3.433,.342,.359,-.004)
        shade=[bindings,coral,mulberry,shutters][(j+idx)%4]
        sill(m,shade,q,w-.316,y+2.823,.237,.624,-.031,end=True)
        signs(name,q,y+2.819,-.291,min(w-.829,7.475),.394)
        sill(f,daylight,q,w-.541,y+2.474,.107,.037,-.099)
        sill(m,cocoa,q,w-.349,y+.491,.277,.513,-.009,end=True)
        volume(rect(q,w-.1,.316,0,-.133),y+3.579,y-.017)
        for k in range(sections):
            W=(w-.266)/sections
            a=corner(q,(k-(sections-1)*.5)*W,0)
            pale=idx!=2 if j%2 else idx==2
            wall(m,creamy if pale else gate,a,W,y+.749,y+2.498,-.034)
            mullion(m,pewter,a,.5*W-.044,y+.679,y+2.471,.079,.16,-.136)
            if k==0:mullion(m,pewter,a,-.5*W+.032,y+.657,y+2.471,.069,.16,-.135)
            picks=max(2,int((W-.477)/1.012))
            seed=idx+7*j+k
            for i in range(picks):
                x=(i-(picks-1)*.5)*(W-.353)/picks
                num=(seed*5+i)%16
                if (i+seed)%3==2:
                    # Pair of desktop picture frames, held by separate
                    # horizontal cleats. Shadow line remains behind them.
                    for h in [1.158,1.952]:
                        f.box(wicker,x,y+h,-.085,.715,.596,.091,a)
                        f.box(vellum,x,y+h,-.141,.64,.517,.021,a)
                        printOn(52+(num+int(2*h))%4,a,x,y+h,-.157,.567,.446)
                else:
                    k0=[wicker,onyx,champagne][num%3]
                    m.box(k0,x,y+1.561,-.096,.827,1.117,.087,a)
                    f.box(vellum,x,y+1.561,-.143,.762,1.057,.019,a)
                    printOn(48+num%4 if i%3==1 else num,a,x,y+1.561,-.159,.679,.889)
                f.box(steel,x,y+.829,-.138,.293,.087,.033,a)
                f.box(aged,x,y+.826,-.162,.225,.048,.006,a)
            # The two sides are lit separately, so the hallway still
            # appears open while glass catches the player's movement.
            wall(glass,clarity,a,W-.153,y+.764,y+2.453,-.231)
            for i in range(1,3):
                mullion(f,brightMetal,a,(i/3-.5)*W,y+.753,y+2.456,.02,.033,-.239)
    for j,names in enumerate(floorNames,1):
        for i,(u,l,r) in enumerate([(23.613,-21.294,-15.342),
                        (26.581,-6.826,2.254),(25.711,6.769,15.531)] if j==1 else
                          [(23.383,-19.788,-15.042),(26.226,-6.99,.314),
                           (25.554,5.24,14.421)]):
            cases(u,l,r,j,False,i,names[i],2 if i else 1)
    for i,(l,r,label) in enumerate([(-14.123,-6.241,'FINE  ART  /  FRAMING'),
          (-6.241,3.164,'PRINTS  &  CALLIGRAPHY'),(3.164,13.029,'BOOKBINDING')]):
        cases(46.967,l,r,1,True,i,label,3)

def mall(b,p):
    k,m,f=b.k,b.m,b.f
    g=ring(136481)
    k.shaft(aged,g,-.137,ground,tile)
    volume(g,ground)
    for j in range(2,6):upperPlate(b,p,j)
    for j in range(1,5):stairs(b,p,j)
    for side in (0,1):
        z=-32.594 if side else 7.552
        for j in range(6):
            x=(j-2.5)*8.012+52.126
            if z==7.552 and x<43.:continue
            if z<0 and x<45.:continue
            m.box(aged,x,8.076,z,.437,15.962,.448,p)
            m.box(granite,x,.584,z,.493,.886,.487,p)
            volume(rect(p,.491,.487,x,z),16.17)
    for x in [-24.241,-12.861,-1.481,9.901,21.281]:
        for z in [-21.933,-10.176,14.651]:
            m.box(aged,x,8.019,z,.461,15.974,.482,p)
            volume(rect(p,.467,.491,x,z),16.121)
    for x,z in [(27.683,-21.981),(28.318,-13.733),(42.681,8.479),(43.389,-13.793),
                (28.203,7.273),(84.811,-31.897),(84.82,-16.041),(58.061,-23.479),
                (45.1,-49.81),(24.963,-38.41),(28.151,-32.507)]:
        m.box(aged,x,8.017,z,.519,15.927,.501,p)
        volume(rect(p,.524,.511,x,z),16.125)
    # Unit groupings follow the Jan directory plan, reduced where the
    # kiosk divisions are too fine to read from the aisles.
    strip(b,p,-23.289,23.613,-21.294,-15.342,1,7,
          ['Artpreciation',None,'MO   BAO   FANG',None,'COLOUR   SHOP','SIMS   GALLERIA',None])
    strip(b,p,-16.109,26.581,-6.826,2.254,1,6,
          [None,'OH   WUNDER','CONDA   PRINT',None,'KETOJIAK','SHALOM   COLOR'],True,2)
    strip(b,p,-7.774,25.711,6.769,15.531,1,3,[None,'FOOD  COURT',None],False,7)
    strip(b,p,46.967,58.309,-14.123,13.029,1,2,['GUAN  YUN  ZHAI',None],False,6)
    strip(b,p,59.419,68.126,-20.972,13.087,1,2,None,False,4)
    strip(b,p,71.247,82.116,-20.877,13.44,1,2,['CHEERS','PRESTIGE  TIME'],False,3)
    strip(b,p,3.619,34.336,-52.019,-43.868,1,3,[None,'FOOD  CENTRE',None],True,6)
    strip(b,p,36.622,63.693,-52.037,-44.281,1,2,['SINGPOST',None],True,1)
    strip(b,p,45.237,65.811,-40.364,-33.744,1,2,[None,'ONE  SIGN'],True,3)
    strip(b,p,68.936,82.114,-51.819,-35.107,1,2,['TEN  RENS  TEA',None],True,4)
    for j in range(2,5):
        strip(b,p,-22.697,23.383,-19.788,-15.042,j,5,None)
        strip(b,p,-22.637,26.226,-6.99,.314,j,6,None,True)
        strip(b,p,-7.213,25.554,5.24,14.421,j,4,None,False,1)
        strip(b,p,3.828,81.751,-51.597,-44.151,j,9,None,True)
        strip(b,p,29.47,64.367,-40.249,-34.559,j,4,None,True)
        strip(b,p,48.363,82.704,-19.173,14.417,j,4,
              ['POPULAR',None,None,None] if j==3 else None,False,4)
        q=corner(p,48.258,-2.52,-pi*.5)
        m.box(aged,0,level(j)+2.18,0,31.31,1.117,.203,q)
        if j>2:
            m.box(coral,4.817,level(j)+2.253,-.539,14.42,1.076,.153,q)
            signs('P O P U L A R',q,level(j)+2.229,-.652,11.844,.938,4.83,'way')
        for i in range(11):
            x=(i-5)*2.917
            mullion(m,concrete,q,x,level(j),level(j)+3.672,.317,.461,-.011)
            wall(m,smalt,q,2.463,level(j)+.13,level(j)+1.738,-.123,x)
            wall(f,warm,q,2.636,level(j)+2.817,level(j)+3.539,-.125,x)
    strip(b,p,48.142,82.736,-19.263,14.83,5,4,[None,'POPULAR  BOOKSTORE',None,None],False,4)
    volume(rect(p,4.681,6.126,4.377,-48.813),18.303,level(5))
    plantRoom(m,p,4.61,6.079,level(5),4.377,-48.813,1.741)
    for j in range(5):
        x=5.71+j*4.577
        u=corner(p,x,-40.874)
        m.box(aged,0,16.372,0,4.454,.787,1.241,u)
        m.box(grass,0,16.776,0,4.376,.071,1.149,u)
        volume(rect(u,4.452,1.229),16.793,level(5))
        plant(u,.137,16.755,0,3,.54,.493)
        for s in [-1,1]:plant(u,s*1.221,16.791,0,5,1.213,1.014)
    for j in [0,1,2]:
        q=corner(p,18.62+j*3.489,-20.877)
        m.box(aged,0,16.289,0,3.341,.611,.846,q)
        m.box(grass,0,16.603,0,3.283,.083,.777,q)
        volume(rect(q,3.356,.865),16.629,level(5))
        for s in [-1,1]:plant(q,s*.88,16.616,0,17,.617,.763)

def bazaar(b,p):
    m,f=b.m,b.f
    # Round demonstration dais in the performance court. The two shallow
    # steps remain traversable from the shopping concourse.
    q=corner(p,31.622,-4.124)
    for i in range(2):
        g=circle(q,2.811-.316*i,24)
        f.shaft(cappuccino,g,ground-.031+i*.176,ground+.174+i*.176,wicker)
        volume(g,ground+.174+i*.176)
    # Suspended trade lanterns. Adjacent rows have different droops.
    for row,(a,d,z,h) in enumerate([(-22.17,24.17,-22.829,5.462),(-22.19,24.11,-32.419,5.843),
                                    (27.968,61.617,-31.907,6.238),(27.968,61.617,-22.612,6.492)]):
        line=lambda t:p(mix(a,d,t),h-1.004*sin(t*pi),z)
        f.rail(gate,19,.021,line,4)
        n=round((d-a)/3.45)
        for j in range(n):
            x,y,v=line((j+.5)/n)
            s=pivot(x,y-.692,v,.667+j*.73)
            f.rod(cocoa,s(0,.013,0),s(0,.697,0),.014,sides=4)
            f.patch(lambda u,v:vermilion if int(12*u)%2 else coral,12,6,
                    lambda u,v:s((.161+.237*sin(v*pi))*cos(u*tau),.725*v-.349,
                               (.161+.237*sin(v*pi))*sin(u*tau)))
            for h0 in [-.345,.376]:
                f.rod(champagne,s(0,h0,0),s(0,h0+.047,0),.178,sides=8,caps=True)
            f.rod(saffron,s(0,-.357,0),s(0,-.557,0),.027,.076,6)
    for u in [-19.48,-10.514,-1.81,7.717,16.741]:
        a,b0=p(u,5.721,-33.2),p(u,5.495,-21.537)
        f.rod(steel,a,b0,.027)
        f.rod(aged,a,p(u,.131,-33.2),.064,sides=6)
        volume(rect(p,.147,.143,u,-33.199),5.743)
    # Arcaded stage frontage and the old concentration of independent
    # booksellers along the north side of the shopping court.
    q=corner(p,31.277,-11.018,pi)
    for s in [-1,1]:
        x=s*2.301
        m.box(shutters,x,1.677,0,.102,3.091,.122,q)
        volume(rect(q,.121,.16,x),3.22)
    m.box(bindings,0,2.038,0,4.653,2.339,.11,q)
    volume(rect(q,4.693,.126),3.227,.879)
    signs('THE  CITY  OF  BOOKS',q,2.436,-.089,4.076,.532,0,'way')
    signs('B A I N     S T R E E T',q,1.741,-.098,3.437,.289,0,'transit')
    for j in range(5):
        x=(j-2)*.631
        m.box([saffron,mulberry,brilliant,ochre,aged][j],x,1.223,-.107,.517,.064,.051,q)
    # Wayfinding discs frame the stair without spanning either lane.
    for j in range(1,5):
        q=corner(p,35.017,wellZ-.533)
        y=level(j)
        m.box(gate,0,y+1.256,0,.151,2.38,.173,q)
        f.rod(champagne,q(0,y+2.323,.106),q(0,y+2.323,.209),.413,sides=16,caps=True)
        f.rod(bindings,q(0,y+2.323,-.033),q(0,y+2.323,-.104),.388,sides=16,caps=True)
        signs('0'+str(j),q,y+2.321,-.157,.559,.423,0,'way')
        volume(rect(q,.766,.19),y+2.687,y-.022)
def build():
    p=bbc()
    for i,label in [(136482,'231'),(136483,'233')]:
        b=Building('Bras Basah Complex / Block '+label,i,far=3260,trim=776,detail=196)
        flat(b,p,i)
        b.end()
    b=Building('Bras Basah Complex / book arcades',136481,far=1670,trim=546,detail=179)
    b.stock=Kit('Bras Basah Complex / book bindings',66,False)
    b.stock.units=2048
    b.extra=[Kit('Bras Basah Complex / glazing',169,False),b.stock]
    mall(b,p)
    displays(b,p)
    victoria(b,p)
    bookshop(b,p)
    bazaar(b,p)
    b.end()
    siakson()
    view('bookCity',world(p,139.442,54.691,-92.72),world(p,13.315,33.417,-16.774),52.)
    view('bookBlock',world(p,74.528,50.322,-79.395),world(p,45.571,53.661,-41.167),59.)
    view('bain',world(p,-52.811,2.817,36.337),world(p,-23.662,10.371,11.346),58.)
    view('booksEntry',world(p,-59.466,2.483,22.571),world(p,-27.981,9.788,4.071),49.)
    view('bainDeck',world(p,32.972,17.823,-18.23),world(p,71.324,42.319,-28.179),71.)
    view('bainStairs',world(p,31.861,2.204,-.846),world(p,40.76,4.542,-9.28),74.)
    view('bainGallery',world(p,36.189,5.757,-5.417),world(p,25.732,5.624,-2.527),67.)
    view('bainCases',world(p,43.061,1.716,-9.567),world(p,46.917,1.744,-11.489),66.)
    view('bookStreet',world(p,8.521,1.818,-27.197),world(p,36.941,2.592,-26.535),59.)
    view('bainPass',world(p,36.244,1.827,-23.613),world(p,45.013,3.977,-31.28),67.)
    view('bookCourt',world(p,31.968,11.129,8.974),world(p,34.918,3.077,-7.724),63.)


def offlinePress():
    """One embedded atlas shared by book jackets and hand-printed posters.
    Generate the sheet once with node cities/singapore/art/sg-resort/book-press.mjs.
    """
    target=out/'book-plates.png'
    if not target.exists():raise FileNotFoundError('Run node cities/singapore/art/sg-resort/book-press.mjs first')
    image=bpy.data.images.load(str(target),check_existing=True)
    image.pack()
    label=bpy.data.materials.new('Bras Basah / binding paper')
    label.use_nodes=True
    tree=label.node_tree;surface=tree.nodes['Principled BSDF']
    texture=tree.nodes.new('ShaderNodeTexImage');texture.image=image
    tree.links.new(texture.outputs[0],surface.inputs['Base Color'])
    tree.links.new(texture.outputs[0],surface.inputs['Emission Color'])
    surface.inputs['Emission Strength'].default_value=.113
    surface.inputs['Roughness'].default_value=.67
    name='Bras Basah Complex / paper impressions'
    geo=bpy.data.meshes.new(name)
    verts=[];ind=[];uv=[]
    for i,*corners in artwork:
        if i<16:x,y,w,h=(i%8)*256,(i//8)*334,256,334
        elif i<48:x,y,w,h=(i-16)*64,668,64,322
        elif i<52:x,y,w,h=(i-48)*512,990,512,654
        else:x,y,w,h=(i-52)*512,1644,512,404
        a=(x+3)/2048;c=(x+w-3)/2048;t=1-(y+3)/2048;r=1-(y+h-3)/2048
        uv.extend([(a,r),(c,r),(c,t),(a,t)])
        n=len(verts)
        verts.extend([to_blender(corners[j:j+3]) for j in range(0,12,3)])
        ind.append((n,n+1,n+2,n+3))
    geo.from_pydata(verts,[],ind)
    geo.materials.append(label)
    layer=geo.uv_layers.new(name='Printed paper')
    for u,loop in zip(uv,layer.data):loop.uv=u
    artworkLayer=bpy.data.objects.new(name,geo)
    bpy.data.collections['Bras Basah Complex'].objects.link(artworkLayer)
    # Broad, low-output LED panels above the stalls, with smaller points
    # behind the sculptural glass in the circular Carlton entrance.
    for x,z in ((37.1,-35.),(41.312,-35.),(39.211,-38.658)):
        px,py,pz=bbc()(x,3.228,z)
        bpy.ops.object.light_add(type='AREA',location=(px,-pz,py))
        light=bpy.context.object
        light.name='Bookstore / broad spectrum lighting'
        light.rotation_euler[2]=-.667
        light.data.shape='RECTANGLE';light.data.size=3.03;light.data.size_y=1.877
        light.data.energy=76.
        light.data.color=(1.,.876,.659)
    q=corner(ref(),52.276,19.65,pi*.75)
    for x,y,z,strength,rad in [(0,6.773,-1.401,646.,.634),(-2.011,3.326,2.719,164.,.348),(2.011,3.326,2.719,164.,.348)]:
        px,py,pz=q(x,y,z)
        bpy.ops.object.light_add(type='POINT',location=(px,-pz,py))
        light=bpy.context.object
        light.name='Carlton / warm art light'
        light.data.energy=strength
        light.data.shadow_soft_size=rad
        light.data.color=(1.,.793,.529)

