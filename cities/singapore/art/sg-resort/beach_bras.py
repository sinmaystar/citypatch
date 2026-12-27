"""Carlton Hotel, Bras Basah Road • 76 Bras Basah Road.
The long hotel, pool terrace, later extension, and curved entrance
screen each retain a separate footprint and independent height.
"""
from beach_exhibition import *
from finance_harbour import roofEquipment,louver
from finance_spring import foliage
from math import sqrt
import random

copperStone=surface('Carlton / muted rose granite',0xA4776A,61,.619,.076)
pearled=surface('Carlton / silvery grey sun boxes',0xB6B8B8,62,.332,.31)
cappuccino=surface('Carlton / dark copper fascia',0x604B40,62,.396,.281)
newPane=surface('Carlton / platinum-coated bays',0x3B5360,51,.13,.486)
mainPane=surface('Carlton / deep grey solar glass',0x243240,52,.109,.63)
creamy=surface('Carlton / pale plaster',0xCFBDAC,61,.616,.073)
vermilion=surface('Carlton / parasol covers',0xB32421,61,.573,.017)
brilliant=surface('Carlton / edge-lit crest',0xFFE4A5,65,.427,.174)
def ref():return orient(136480,.595)
def brand(b,p,y,z,size,width):
    star(b,p,y,z,size,width*.419)
    signs('CARLTON',p,y,z-.062,width*.751,size*.957,-width*.081,'serif')
def star(b,p,y,z,size,x=0):
    # Narrow asymmetric facets around a polished gold pivot.
    def edge(a,r,d=0):return p(x+r*size*cos(a),y+r*size*sin(a),z+d)
    for n in range(8):
        t=n*pi*.25
        a=.676 if n%2 else .765
        b.m.polygon(brilliant,edge(t,.125,-.06),edge(t-.314,.233),edge(t,a),edge(t+.124,.31,-.023))
        b.m.polygon(champagne,edge(t,.125,-.06),edge(t+.124,.31,-.023),edge(t+.459,.219))
    b.m.rod(goldLeaf,p(x,y,z),p(x,y,z-.083),size*.126,size*.093,8,True)
def cutEntry(g,p):
    # The last point on the private service spur penetrates the mapped
    # ground-level polygon by about 1.7m. Recess the loading bay below
    # the terrace rather than blocking its entrance with a solid podium.
    target=p(14.51,0,-20.74)[::2]
    # Two collinear spans share a point at the lobby curtain wall.
    g=[q for q in g if distance(q,p(13.41,0,5.06)[::2])>.05]
    k=min(range(len(g)),key=lambda n:distance(g[n],target))
    assert distance(g[k],target)<.04
    toward=p(-15.17,0,-22.23)[::2]
    inset=[(4.113,-21.257),(3.321,-14.418),(14.243,-13.988)]
    if distance(g[k-1],toward)>1:inset.reverse()
    return clean(g[:k]+[p(x,0,z)[::2] for x,z in inset]+g[k+1:])

def bayRibbon(b,p,w,low,high,n,bays):
    k,m,f=b.k,b.m,b.f
    storey=(high-low)/n
    pitch=w/bays
    panes=glazing(mainPane,low,high,n)
    # The folded bay returns end on the slab joints. Faceted glass,
    # steel and warm plaster each show a different silhouette at dusk.
    for i in range(bays):
        def at(u,d):return p((i+u)*pitch-w*.5,0,d)[::2]
        t=[at(0,0),at(.211,-.617),at(.844,-.617),at(1.,0)]
        for j in range(3):
            q,W,_=edgePoint(t[j],t[j+1])
            wall(k,panes,q,W,low,high)
            mullion(m,slate,q,-W*.5,low,high,.094,.083,-.012)
            if j==1:
                mullion(m,rim,q,.044,low,high,.081,.067,-.01)
                for s in [-1,1]:mullion(f,onyx,q,s*.521,low,high,.046,.045,-.028)
        sill(m,concrete,p,pitch-.012,high-.448,.799,.677,-.114,(i+.5)*pitch-w*.5)
    for j in range(n):
        y=low+j*storey
        d=.954 if j%7==0 else .815
        sill(k,concrete,p,w,y+.514,d,1.027,-.012,0,True)
        sill(m,redStone,p,w,y+.967,d+.104,.193,-.014,0,True)
        sill(m,pewter,p,w,y+1.077,d+.083,.073,-.014)
        # Solid lateral closes at the crank, no coplanar outer glazing.
        for s in [-1,1]:
            x=(w-.143)*.5*s
            m.box(creamy,x,y+.506,-.356,.143,.991,.738,p)
    for j in range(bays+1):
        x=(j/bays-.5)*w
        mullion(m,cappuccino,p,x,low,high,.091,.058,-.031)
def heritageTower(b,p):
    k,m,f=b.k,b.m,b.f
    g=ring(136505)
    low=7.486;high=85.63
    for a,w,t in faces(g):
        if w>54:
            bayRibbon(b,a,w,low,high,21,15)
            # A dark eave and narrow brass arris frame the illuminated
            # crest at the upper corner of the long wing.
            wall(k,cappuccino,a,w,high,89.171)
            sill(k,bronzeMullion,a,w,86.084,.893,.276,-.072,0,True)
            sill(k,cappuccino,a,w,88.735,1.152,.894,-.014,0,True)
            sill(m,champagne,a,w,88.347,1.191,.066,-.022)
            q=corner(a,-w*.307,0)
            brand(b,q,87.236,-.126,1.571,12.62)
            for x in [-w*.446,w*.446]:lens(m,a,x,89.179,-.241)
        elif w>5.1:
            b.curtain(a,w,low,high,21,mainPane,creamy,.384,1.317,cappuccino,1.642,.091)
            wall(k,cappuccino,a,w,high,89.172)
            sill(k,cappuccino,a,w,88.735,.772,.891,-.017,0,True)
            brand(b,a,87.237,-.138,.879,w*.88)
        else:
            wall(k,redStone,a,w,low,89.179)
            for j in range(21):
                y=low+(high-low)*j/21
                sill(k,creamy,a,w,y+.521,.211,1.041,-.012)
            mullion(m,concrete,a,-w*.5+.034,low,89.179,.357,.224)
    k.cap(cover,g,89.188)
    volume(g,89.2,7.484)
    # Public plant rooms, cooling chillers and roof access stairs.
    q=corner(p,-25.982,5.861,.051)
    plantRoom(m,q,10.732,10.452,89.182,0,8.146,2.416)
    roofEquipment(b,corner(q,0,-8.627,pi*.5),89.183,20.365,10.373)
    volume(rect(q,10.746,10.416,0,8.146),92.093,89.161)
    for s in (-1,1):
        m.box(cappuccino,s*6.966,89.326,-1.438,.101,.251,50.816,q)
        m.box(alba,s*7.132,89.331,-1.439,.119,.141,50.828,q)
    # Rear executive wing, a rhythm of dark glazing and pale returns.
    g=ring(136493)
    for a,w,t in faces(g):
        if w>27.2:
            b.curtain(a,w,7.478,51.487,12,mainPane,copperStone,.263,1.285,pewter,2.126,.094)
            for j in range(13):sill(k,creamy,a,w,7.621+j*3.642,.524,.364,-.013,0,True)
            for j in range(8):
                x=(j/7-.5)*w
                mullion(m,creamy,a,x,7.476,51.576,.091,.194)
        else:
            wall(k,copperStone,a,w,7.464,51.544)
            if cos(t-.595)>.41:
                b.curtain(corner(a,-2,-.109),9.377,8.641,49.664,12,newPane,warm,.042,.711,brightMetal,1.341,.067)
            for j in range(13):sill(m,redStone,a,w,7.583+j*3.636,.042,.121,-.01)
        sill(k,creamy,a,w,52.446,.531,1.927,-.013,0,True)
    k.cap(cover,g,53.4);volume(g,53.4,7.477)
    plantRoom(m,p,11.64,8.71,53.392,-32.331,-40.773,2.15)
    volume(rect(p,11.64,8.71,-32.331,-40.773),55.874,53.389)


def lounger(q,f,h):
    f.box(teak,0,h+.216,0,.913,.126,1.956,q)
    f.box(alba,0,h+.335,.264,.817,.153,1.458,q)
    for u in [-1,1]:
        for v in [-1,1]:
            f.box(steel,u*.348,h+.102,v*.816,.069,.211,.12,q)
        f.rod(pewter,q(.41*u,h+.291,-.198),q(u*.41,h+.69,-.911),.048)
    # Inclined cushion and a separate rolled bath towel at the head.
    f.polygon(towel,q(-.41,h+.391,-.268),q(.41,h+.391,-.268),
               q(.41,h+.759,-.962),q(-.41,h+.759,-.962))
    f.rod(concrete,q(-.329,h+.746,-.841),q(.329,h+.746,-.841),.088,sides=9,caps=True)
def parasol(q,k,m,h,r=1.614):
    k.rod(cappuccino,q(0,h,0),q(0,h+2.742,0),.039,.025,6)
    m.rod(alba,q(0,h,0),q(0,h+.166,0),.267,.209,8,True)
    for i in range(8):
        a=i*pi/4
        def pt(u,v):return q(cos(u)*r,h+v,sin(u)*r)
        start=pt(a,2.243);end=pt(a+.25*pi,2.243)
        mid=q(cos(a+.125*pi)*r*.952,h+2.197,sin(a+.125*pi)*r*.952)
        k.polygon(vermilion,q(0,h+2.709,0),start,mid)
        k.polygon(vermilion,q(0,h+2.709,0),mid,end)
        m.polygon(ruby,start,pt(a,2.089),pt(a+.25*pi,2.089),end)
        m.rod(cappuccino,q(0,h+2.663,0),start,.019)
def terrace(b,p):
    k,m,f=b.k,b.m,b.f
    y=7.513
    g=shape(p,[(-5.672,-11.727),(5.33,-11.727),(5.33,-9.871),(7.319,-9.871),
                (7.319,-4.934),(5.33,-4.934),(5.33,10.433),(-5.672,10.433)])
    for form in [g,rect(p,6.715,3.627,-.728,-14.286,.18)]:
        k.shaft(blue,form,y+.021,y+.213,water)
        larger=shrink(form,1.071)
        join(k,alba,form,y+.246,larger,y+.273)
        join(k,granite,larger,y+.273,larger,y+.015)
        volume(larger,y+.236,y+.004)
    for j in range(4):
        sill(m,concrete,corner(p,-.084,10.933),11.794,y+.117,.106,.218,1.129+.646*j)
    for s in [-1,1]:
        x=-8.945 if s<0 else 9.033
        for i in range(4):
            z=-7.761+i*4.486
            if s==1 and i==0:continue
            q=corner(p,x,z,-s*pi*.5)
            for j in [-1,1]:lounger(corner(q,j*.827,-.027),f,y)
            if i%2 or s<0:parasol(corner(q,0,-.819),m,f,y,1.536)
        for i in [-8.96,6.807]:
            for v in [-1,1]:
                x=5.323 if s==1 else -5.673
                f.rail(brightMetal,9,.031,
                    lambda t:p(x+s*(.237-.53*t),y+.173+.613*sin(pi*t),i+v*.286),5)
        x=12.063*s
        for j in range(10):
            z=j*2.962-14.117
            plant(p,x,y+.413,z,7 if j%3 else 5,.977,.773)
            if j in (1,5,8):
                plant(p,x,y+.439,z,3,.588,.791)
        m.box(creamy,x,y+.241,-1.592,1.267,.491,29.537,p)
        m.box(grass,x,y+.521,-1.592,1.176,.079,29.411,p)
        volume(rect(p,1.274,29.539,x,-1.592),y+.552,y-.019)
    # End pergola over a raised garden. The orange umbrellas reflect
    # against the dark glazing on the older wing.
    for i in range(5):
        x=(i-2)*3.069
        m.box(creamy,x,y+2.146,14.713,.633,4.293,.714,p)
        m.box(redStone,x,y+4.071,14.713,.743,.383,5.946,p)
        volume(rect(p,.637,.717,x,14.713),y+4.286,y-.013)
    for j in range(13):
        f.box(teak,0,y+4.274,12.183+j*.414,13.591,.143,.134,p)
    for j in range(6):
        x=j*3.651-9.435
        plant(p,x,y+.27,18.524,5,.925,.711)
        plant(p,x,y+.31,18.254,20,.552,.573)
    m.box(copperStone,0,y+.183,18.357,22.218,.371,1.347,p)
    m.box(grass,0,y+.389,18.357,22.086,.047,1.306,p)
    for s in [-1,1]:
        for j in (-1,0,1):
            x=j*3.163
            lounger(corner(p,x,22.774+2.756*s,pi if s==1 else 0.),f,y)
    # Back-of-house service blocks are below the principal rooms.
    plantRoom(m,p,12.318,7.861,y,-9.067,31.112,3.61)
    volume(rect(p,12.361,7.902,-9.067,31.112),y+3.96,y)
    for i in range(8):
        x=6.066*sin(i*.931)+1.896
        z=28.376+i*.931
        plant(p,x,y+.151,z,5,.853,.897)
def hotelLower(b,p):
    k,m,f=b.k,b.m,b.f
    g=ring(136501)
    podium=cutEntry(g,p)
    b.base(podium,-.134,6.075,mainPane,redStone,5.137,True,'',.576)
    volume(podium,6.076)
    k.shaft(redStone,g,6.074,7.493,cover)
    k.cap(sandstone,g,6.067)
    volume(g,7.5,6.062)
    for q,w,a in faces(g):
        sill(k,concrete,q,w,6.428,.431,.361,-.012)
        sill(m,pewter,q,w,7.381,.181,.244,-.028)
        if w>7.1 and sin(a-.595)>.34:rail(m,brightMetal,q,-w*.5,w*.5,7.49,.116)
    # The Victoria Street rotunda, garden tables and colonnaded bar.
    drum0=ring(136504)
    for q,w,a in faces(drum0):
        wall(k,lobby,q,w,-.164,5.138)
        mullion(m,cappuccino,q,w*.5-.05,-.112,5.164,.114,.127)
        sill(m,champagne,q,w,3.824,.147,.173)
    k.shaft(creamy,drum0,5.133,6.589,cover)
    volume(drum0,6.598)
    q=corner(p,-49.866,29.714)
    for r,i in [(6.12,0),(4.41,1)]:
        m.shaft(redStone,circle(q,r),6.584+.491*i,7.077+.491*i,cover)
        join(m,concrete,circle(q,r),7.061+.491*i,circle(q,r+.304),7.109+.491*i)
    volume(circle(q,6.12),7.072,6.585)
    volume(circle(q,4.41),7.575,7.06)
    k.shaft(creamy,ring(136502),3.105,3.493,basalt)
    volume(ring(136502),3.493,3.1)
    upper=ring(136503)
    b.base(upper,-.151,5.952,lobby,copperStone,5.23,False)
    b.skin(upper,5.94,12.869,2,mainPane,creamy,.178,.811,cappuccino,1.771,.093)
    volume(upper,12.903)
    # A short porte-cochère projects over the Bras Basah approach.
    front=corner(p,-5.817,39.758,pi)
    g=rect(front,19.746,4.673)
    k.shaft(cappuccino,g,4.89,5.414,redStone)
    k.cap(lime,g,4.881)
    volume(g,5.414,4.881)
    for s in (-1,1):
        m.rod(redStone,front(s*8.774,0,-.471),front(s*8.774,4.883,-.471),.33,.443,9,True)
        volume(rect(front,.677,.677,s*8.774,-.471),4.883)
        for n in range(9):
            f.box(daylight,(n-4)*2.01,4.818,s*1.399,.613,.056,.194,front)
    brand(b,front,5.158,-2.377,.426,4.731)

def carlton():
    b=Building('Carlton Hotel / main and executive wings',136480,[136493,*range(136501,136506)],far=3640,trim=972,detail=294)
    p=ref()
    hotelLower(b,p)
    terrace(b,p)
    heritageTower(b,p)
    b.end()
    view('carltonTower',world(p,-71.,51.,104.),world(p,-24.,49.,.14),68.)
    view('carltonPool',world(p,7.674,32.77,36.464),world(p,-4.583,10.783,-.488),54.)
    view('poolPlaza',world(p,8.197,9.461,-11.804),world(p,-2.179,11.161,7.649),57.)
    view('hotelSign',world(p,-40.413,86.682,81.718),world(p,-27.12,77.83,19.3),43.)


def sunBoxes(b,q,w,rear=False):
    # Each suite has a recessed seat at the glazing line and a separate
    # projecting metal surround. Larger double-height openings enclose
    # the plant screens at the top of the front elevations.
    k,m,f=b.k,b.m,b.f
    bottom=8.318;top=46.787
    bays=6 if rear else 7
    n=11
    dw=(w-.671)/bays;dy=(top-bottom)/n
    skin=copperStone if rear else pewter
    ledge=redStone if rear else pearled
    depth=.283 if rear else .537
    wall(k,glazing(newPane,bottom,top,n),q,w,bottom,top)
    for i in range(bays+1):
        x=(i-bays*.5)*dw
        width=.601 if i in [0,bays] else .463
        mullion(k,skin,q,x,bottom,top,width,depth-.091)
        if 0<i<bays:mullion(m,onyx,q,x,bottom,top,.038,depth-.156,-.098)
    for j in range(n):
        y=bottom+j*dy
        sill(k,skin,q,w,y+.303,depth-.084,.606,-.011)
        for i in range(bays):
            tower=not rear and i in (1,3,5)
            if tower and j==n-1:continue
            x=(i-(bays-1)*.5)*dw
            aw=dw-.429
            h=dy-.619+(dy if tower and j==n-2 else 0.)
            low=y+.554
            high=low+h
            # Separate corner returns create a deep shadow around each
            # box even with the outer sill seen close to edge-on.
            for s in [-1,1]:
                mullion(m,ledge,q,x+s*(aw*.5-.084),low,high,.166,depth+.101,-.038)
                sill(m,ledge,q,aw,(low+.078 if s<0 else high-.078),depth+.096,.151,-.041,x)
            mullion(m,rim,q,x,low,high,.069,.074,-.076)
            sill(m,steel,q,aw-.25,low+.742,.089,.077,-.038,x)
            if h>4.:
                # Open louvred crown. Coal-coloured shadow-box on the
                # blind side prevents a bright flicker at the slab joint.
                wall(m,slate,q,aw-.278,low+.161,high-.172,-.171,x)
                for l in range(9):
                    u=x+(l-4)*(aw-.338)/9
                    mullion(m,brightMetal,q,u,low+.157,high-.147,.102,.142,-.238)
                for l in range(8):
                    sill(f,pewter,q,aw-.284,low+.489+l*.784,.083,.061,-.182,x)
            else:
                # An inward screen irregularly drawn to one side, the
                # transom and the small lower kick panel remain visible.
                cover=noise(i*251+j*17)
                if cover>.583:
                    span=.332+.457*noise(j+i)
                    off=1 if i%2 else -1
                    for t in range(4):
                        u=x+off*(aw*.5-.192-(t+.5)*span*.25)
                        wall(f,panel if t%2 else pearled,q,span*.252,low+.741,high-.163,-.057-.018*(t%2),u)
                wall(m,shadeGrey,q,aw-.254,low+.173,low+.69,-.039,x)
    sill(k,ledge,q,w,top-.058,depth+.172,.197,-.023,0,True)
    sill(k,ledge,q,w,bottom+.221,depth+.063,.413,-.097,0,True)

def suiteWing(b,i,p):
    k,m,f=b.k,b.m,b.f
    g=ring(i)
    left=i==137901
    for q,w,a in faces(g):
        exterior=w>30
        back=21.<w<27.
        # A lower band of polished bronze behind the ground floor
        # piers lines the retail and lobby approach.
        wall(k,lobby,q,w,-.109,8.351)
        sill(k,copperStone,q,w,7.917,.231,.936,-.018)
        for j in range(round(w/3.614)+1):
            s=w*(j/max(1,round(w/3.614))-.5)
            mullion(m,pewter,q,s,0.,7.657,.276,.227,-.046)
        if exterior or back:
            sunBoxes(b,q,w,back)
            wall(k,smalt,q,w,46.743,49.636,-.041)
            for j in range(max(1,round(w/1.466))):
                x=(j/max(1,round(w/1.466))-.5)*w
                mullion(m,brightMetal,q,x,46.827,49.673,.137,.408)
            for h in [47.401,48.296,49.197]:
                sill(m,rim,q,w,h,.511,.136,-.071,0,True)
        else:
            wall(k,copperStone if w>6.8 else creamy,q,w,8.317,49.712)
            if w>11:
                for j in range(12):
                    h=8.33+(46.78-8.33)*j/11
                    sill(m,redStone,q,w,h,.133,.148,-.017)
                mullion(k,concrete,q,-w*.262,8.351,49.667,.877,.162)
                mullion(k,redStone,q,w*.251,8.351,49.668,.987,.163)
                # A narrow recessed strip by the service riser.
                b.curtain(corner(q,.11,-.139),w*.221,8.397,46.794,11,newPane,redStone,.052,.742,rim,2.341,.083)
        sill(k,pearled,q,w,49.968,.413,.677,-.019,0,True)
        sill(m,brightMetal,q,w,50.222,.546,.109,-.038)
    k.cap(cover,g,50.284)
    volume(g,50.296)
    for q,w,a in faces(g):
        if w>1.5:
            m.box(pearled,0,50.628,.341,w,.698,.131,q)
            m.box(brightMetal,0,50.991,.341,w,.057,.187,q)
    q=corner(p,25.832,15.07,.054) if left else corner(p,49.637,-8.416,-1.499)
    plantRoom(m,q,14.913,6.336,50.281,0,0,1.752)
    volume(rect(q,14.915,6.339),52.391,50.273)
    lens(m,q,5.843,52.418,-2.881)
    for i in (-1,1):
        for j in range(7):
            m.box(steel,(j-3)*2.087,51.49,i*3.798,.064,2.419,.101,q)
        for j in range(8):m.box(rim,0,50.916+j*.213,i*3.791,13.519,.112,.193,q)
    for j in range(2):
        m.box(slate,0,50.507,4.671+j*.556,17.612,.141,.437,q)
        m.box(pewter,.073,50.644,4.681+j*.556,17.6,.126,.389,q)
    plantRoom(m,q,3.009,3.291,50.304,-9.853,.286,1.151)
    volume(rect(q,3.09,3.34,-9.853,.286),52.018,50.28)
def linkCourt(b,p):
    k,m,f=b.k,b.m,b.f
    # Stepped connection between wings. The underside of each corner
    # stays clear over the gently curved entry screen.
    g=shrink(ring(137894),.992)
    b.base(g,-.114,7.275,lobby,copperStone,5.634,False)
    b.roof(g,7.276,redStone,.263)
    volume(g,7.495)
    for x,z,w,d in [(25.1,-3.27,14.13,8.773),(20.313,-15.2,5.27,6.41)]:
        plantRoom(m,p,w,d,7.292,x,z,2.04)
        volume(rect(p,w,d,x,z),9.736,7.284)
    for i in range(12):
        x=15.39+i*2.083
        plant(p,x,7.474,-19.873+.056*x,17,.452,.397)
        if i%3==2:plant(p,x,7.417,-19.694+.055*x,20,.659,.677)
    # Two low pavilions face the streets. The upper levels step back
    # from the arcades, leaving a garden and chairs behind the railings.
    for i in (137897,137898):
        terrace=shrink(ring(i),.992)
        b.base(terrace,-.131,5.953,lobby,copperStone,5.327,True,'',.484)
        b.roof(terrace,5.967,creamy,.648,True)
        volume(terrace,6.612)
        q,w,a=faceAt(terrace,.595+(pi if i==137897 else pi*.5))
        for j in range(5):
            x=(j-2)*w*.184
            m.box(redStone,x,6.373,1.231,4.032,.794,1.431,q)
            m.box(grass,x,6.784,1.231,3.986,.075,1.392,q)
            for l in [-1,0,1]:plant(q,x+1.217*l,6.772,1.239,5,.821,.667)
            if j in [0,2,4]:plant(q,x,6.763,1.324,20,.587,.791)
        sill(k,redStone,q,w,4.717,1.361,.593,-.64,0,True)
        sill(m,pewter,q,w,4.437,1.407,.114,-.692,0,True)
        signs('W A H    L O K' if i==137897 else 'CAFÉ   MOSAIC',q,4.766,-2.087,5.761,.426,0,'serif')
        volume(rect(q,w,1.941,0,-.942),5.055,4.31)
        for j in range(7):
            x=(j-3)*w*.1411
            f.box(daylight,x,4.329,-1.283,.687,.053,.196,q)
    # The glass entrance rotunda is a one-bay lobby. A thin shelter
    # extends along its outer arc. It does not block the pedestrian route.
    center=corner(p,52.276,19.65)
    g=shrink(ring(137899),.987)
    rotunda(b,center,g)
    roof=ring(137896)
    k.shaft(creamy,roof,3.234,3.496,cover)
    k.cap(lime,roof,3.219)
    volume(roof,3.521,3.205)
    for q,w,t in faces(roof):
        if w<3.46:continue
        sill(m,brightMetal,q,w,3.399,.162,.197,-.073,0,True)
        wall(m,daylight,q,w-.19,3.262,3.308,-.198)
    for a in [-.397,.073,.514,.959,1.409,1.887]:
        x=10.237*cos(a);z=10.231*sin(a)
        m.rod(pewter,center(x,.016,z),center(x,3.216,z),.136,.236,8)
        m.rod(rim,center(x,-.117,z),center(x,.541,z),.196,sides=8)
        volume(rect(center,.353,.353,x,z),3.232)
        for d in [-.116,.119]:
            a0=a+d
            f.rod(champagne,center(x,2.361,z),center(10.237*cos(a0),3.214,10.237*sin(a0)),.069)
    for i in range(5):
        a=.127+i*.356
        f.rod(daylight,center(10.989*cos(a),3.186,10.989*sin(a)),center(10.989*cos(a),3.217,10.989*sin(a)),.14,sides=8,caps=True)


def premier(b,p):
    k,m,f=b.k,b.m,b.f
    center=corner(p,52.276,19.65)
    # Re-entrant rounded curtain wall above the circular entrance hall.
    # It curves inwards while the illuminated sign bends outwards.
    R=7.283
    arc=[center(-R*cos(i*pi/32),0,-R*sin(i*pi/32))[::2] for i in range(17)]
    for i in range(16):
        q,w,a=edgePoint(arc[i+1],arc[i])
        wall(k,glazing(newPane,9.718,46.814,11),q,w,9.718,46.814)
        mullion(k,pewter,q,-w*.5,9.763,46.867,.079,.183,-.01)
        for j in range(11):
            y=9.762+j*3.361
            sill(m,navy,q,w,y+.264,.058,.542,-.012)
            sill(m,brightMetal,q,w,y+.622,.093,.082,-.011)
    core=shrink(ring(137893),.972)
    k.shaft(slate,core,0.,50.211,cover)
    volume(core,50.237)
    infill=clean(arc+[p(47.713,0,8.112)[::2],p(40.713,0,13.344)[::2]])
    k.cap(charcoal,infill,46.809)
    volume(infill,46.81,9.717)
    head=ring(137895)
    k.shaft(pearled,head,46.731,50.289,cover)
    k.cap(onyx,head,46.713)
    volume(head,50.3,46.702)
    def at(t,r,h):
        a=.057+t*1.446
        return p(44.891+r*cos(a),h,12.347+r*sin(a))
    k.patch(cappuccino,32,1,lambda u,v:at(u,10.476,47.018+v*2.962))
    for h in (47.154,49.883):
        m.rail(brightMetal,36,.071,lambda u:at(u,10.525,h),5)
        m.rail(daylight,36,.024,lambda u:at(u,10.519,h-.091),4)
    for i,ch in enumerate('CARLTON'):
        f0=.919-.132*i
        u=at(f0,10.658,0)
        angle=.595+pi*.5+.057+f0*1.446
        q=pivot(u[0],0,u[2],angle)
        signs(ch,q,48.465,-.036,1.777,1.822,0,'serif')
    # The arched lamp frame returns to the two wings rather than
    # terminating in a bare floating panel.
    for side in [-1,1]:
        if side==1:a,b0=at(0,10.474,47.016),at(0,10.474,49.983)
        else:a,b0=at(1,10.474,47.016),at(1,10.474,49.983)
        x,z=(53.1,11.457)if side==1 else(44.269,19.766)
        k.polygon(pearled,a,b0,p(x,49.983,z),p(x,47.016,z))
def premierHotel():
    b=Building('Carlton Hotel / Premier Wing',137901,range(137893,137901),far=2870,trim=1024,detail=317)
    p=ref()
    linkCourt(b,p)
    suiteWing(b,137901,p)
    suiteWing(b,137900,p)
    premier(b,p)
    b.end()
    view('carlton',world(p,83.7,21.39,60.45),world(p,31.,36.,8.),63.)
    view('carltonDoors',world(p,71.88,1.853,36.745),world(p,44.13,13.1,12.1),67.)
    view('carltonGuest',world(p,82.261,29.,42.7),world(p,42.491,35.166,16.181),58.)
    view('carltonCity',world(p,88.37,91.1,56.43),world(p,-1.044,34.413,0),59.)
    view('carltonRaffles',(-3123.13277,14.834,-2230.13019),world(p,24.28,24.61,13.321),64.)
def build():
    carlton()
    premierHotel()


# Public entrance lounge. The measured OSM cylinder encloses a two-level
# volume. Reception and the art light are arranged for this smaller,
# playable slice of the larger hotel lobby.
petals=surface('Carlton / rose glass',0xD34E69,65,.126,.544)
travertine=surface('Carlton / polished limestone',0xCBB6A0,34,.214,.087)
def ceiling(b,q):
    f=b.f
    p=corner(q,0,-1.412)
    def bead(u,y,r):return p(r*cos(tau*u),y,r*sin(tau*u))
    # Modelled shadow gaps and light slots run continuously around
    # the stepped well. The dark cap sits above the warm cove.
    for j in range(4):
        r=2.182+j*.577
        y=8.506-j*.273
        f.patch(creamy,48,1,lambda u,v:bead(u,y+.178*v,r))
        f.patch(alba,48,1,lambda u,v:bead(u,y,r+v*.582))
        f.patch(daylight,48,1,lambda u,v:bead(u,y-.112+v*.114,r+.469))
        f.patch(cappuccino,48,1,lambda u,v:bead(u,y-.122,r+.472+.094*v))
    f.cap(paper,circle(p,2.181,48),8.667)
    rng=random.Random(36913)
    def drift(t):return -.133+.711*sin(5.119*t-1.293),-.338+.34*cos(t*6.641)
    # Thin suspension wires and clusters of blown glass petals. Each has
    # a triangular fold so the pale and ruby faces catch different light.
    for j in range(173):
        t=rng.random()
        a=rng.random()*tau
        r=.057+rng.random()**1.6*(.581+.614*t)
        x,z=drift(t)
        x+=r*cos(a);z+=r*sin(a)
        y=2.917+5.372*t
        f.rod(rim,p(x,y,z),p(x,8.679,z),.0033,sides=3)
        for i in range(3):
            aa=a+2.1*i
            h=.072+.097*rng.random()
            w=.033+.071*rng.random()
            a0=p(x,y,z)
            a1=p(x+cos(aa)*h,y+.19*h,z+sin(aa)*h)
            a2=p(x+cos(aa)*h*.847-sin(aa)*w,y+h,z+sin(aa)*h*.847+cos(aa)*w)
            a3=p(x+cos(aa)*h*.752+sin(aa)*w,y+h*.865,z+sin(aa)*h*.752-cos(aa)*w)
            c=rng.choice([felt,petals,brilliant,china,petals,petals])
            f.polygon(c,a0,a1,a2)
            f.polygon(alba if i==2 else c,a0,a3,a1)
            f.polygon(china if i==1 else petals,a2,a1,a3)
    # A fine dark outline in the polished stone below.
    for r,d,c in [(2.631,.027,champagne),(2.725,.071,cappuccino),(2.853,.014,onyx)]:
        f.patch(c,64,1,lambda u,v:bead(u,.157,r+d*v),False)
    volume(oval(corner(p,*drift(.166)),1.104,.944,10),8.677,2.903)
    f.rod(cocoa,p(0,.144,0),p(0,.23,0),.914,.843,18,True)
    f.rod(creamy,p(0,.223,0),p(0,.821,0),.523,.738,18,True)
    f.rod(champagne,p(0,.808,0),p(0,.852,0),.862,sides=24,caps=True)
    f.rod(alba,p(0,.846,0),p(0,.904,0),.94,sides=24,caps=True)
    f.rod(cappuccino,p(0,.897,0),p(0,1.411,0),.206,.313,12,True)
    f.rod(champagne,p(0,1.387,0),p(0,1.427,0),.327,sides=12)
    for i in range(11):
        t=i*tau/11
        x=.526*cos(t);z=.526*sin(t)
        y=1.49+.357*rng.random()
        f.rod(grass,p(.317*x,1.395,.323*z),p(x,y,z),.012,sides=3)
        for j in range(4):
            a=j*tau/4+t
            f.polygon(felt,p(x,y,z),p(x+.092*cos(a),y+.133,z+.063*sin(a)),
                      p(x+.054*cos(a+1.32),y+.073,z+.107*sin(a+1.32)))
    plant(p,0,1.414,0,5,.598,.56)
    volume(circle(p,.901,12),1.624)
def reception(b,q,clear):
    f=b.f
    # Balcony and timber doors above the counter.
    g=shape(q,[(-6.967,1.654),(6.964,1.654),(6.07,3.716),(4.21,5.684),(-4.21,5.684),(-6.07,3.716)])
    f.shaft(creamy,g,3.714,4.412,travertine)
    f.cap(china,g,3.711)
    volume(g,4.418,3.719)
    for i in range(9):
        x=(i-4)*1.512
        f.box(champagne,x,4.961,1.686,.041,1.107,.064,q)
        for z in [2.391,3.371]:
            if abs(x)>5.96:continue
            f.rod(daylight,q(x,3.689,z),q(x,3.712,z),.063,sides=8,caps=True)
    for j in (4.478,5.529):f.box(cocoa,0,j,1.684,12.863,.046,.078,q)
    wall(clear,clarity,q,13.146,4.433,5.505,1.681)
    wall(f,china,q,11.07,4.41,8.672,4.493)
    wall(f,alba,q,11.071,.131,3.734,4.486)
    for s in [-1.,1.]:
        f.box(cocoa,s*3.641,5.644,4.297,1.882,2.452,.39,q)
        for j in [-1.,1.]:
            f.box(copperStone,s*3.641+j*.46,5.614,4.074,.879,2.384,.071,q)
            f.box(brass,s*3.641+j*.076,5.499,4.013,.041,.373,.054,q)
        x=4.572*s
        f.rod(creamy,q(x,.122,2.029),q(x,7.736,2.029),.33,sides=18)
        for y,r,h,c in ((.129,.421,.181,cappuccino),(.305,.372,.063,champagne),(3.47,.369,.234,panel),(7.283,.357,.204,pewter)):
            f.rod(c,q(x,y,2.029),q(x,y+h,2.029),r,sides=14,caps=True)
        volume(circle(corner(q,x,2.029),.373,10),7.733)
        for j in (0,1):
            u=s*(4.823-.729*j)
            f.box(warm,u,2.112,4.433,.701,3.145,.061,q)
            f.rod(bronze,q(u,2.17,4.376),q(u,2.17,4.316),.112,sides=9,caps=True)
            f.rod(daylight,q(u,2.107,4.261),q(u,2.633,4.261),.088,.131,9,True)
    # Recessed lighting behind the lettering, a beveled stone desk fascia.
    f.box(cocoa,0,2.019,4.413,6.9,3.233,.148,q)
    for i in range(42):
        x=(i-20.5)*.159
        f.box(cappuccino,x,2.14,4.27,.128,3.038,.154,q)
    brand(b,q,2.417,4.128,.609,4.264)
    for y in (.493,3.421):f.box(daylight,0,y,4.16,6.952,.039,.051,q)
    for x in (-1.926,1.926):
        f.shaft(cocoa,rect(q,3.617,.875,x,2.213,.068),.126,.346)
        f.shaft(travertine,rect(q,3.692,.957,x,2.213,.084),.337,1.189,alba)
        f.shaft(alba,rect(q,3.783,1.034,x,2.213,.093),1.19,1.277,alba)
        f.box(daylight,x,.353,1.737,3.573,.022,.027,q)
        f.box(champagne,x,1.134,1.73,3.676,.016,.024,q)
        f.box(onyx,x,1.533,2.263,.57,.354,.05,q)
        f.box(slate,x,1.382,2.217,.088,.202,.051,q)
        f.box(cocoa,x-.887,1.412,1.91,.541,.259,.113,q)
        signs('RECEPTION',q,1.412,1.843,.451,.071,x-.887,'way')
    volume(rect(q,7.657,3.142,0,3.234),3.691)
    volume(rect(q,10.881,.131,0,4.459),8.668)
    for s in [-1.,1.]:
        x=3.722*s
        p=corner(q,x,-1.314)
        f.rod(champagne,p(0,.143,0),p(0,.177,0),.379,sides=12,caps=True)
        f.rod(cocoa,p(0,.165,0),p(0,.587,0),.063,sides=6)
        f.rod(champagne,p(0,.572,0),p(0,.613,0),.507,sides=14,caps=True)
        f.rod(alba,p(0,.611,0),p(0,.644,0),.473,sides=14,caps=True)
        volume(circle(p,.468,9),.644)
        for a in (1.531*s,.311*s,2.81*s):
            seat=corner(p,1.124*sin(a),1.124*cos(a),-a)
            armchair(f,seat,.148)
            volume(rect(seat,.759,.771),.928)
        f.rod(creamy,p(0,.649,0),p(0,.936,0),.118,.083,9,True)
        plant(p,0,.922,0,5,.271,.364)
def rotunda(b,center,g):
    k,m,f=b.k,b.m,b.f
    q=corner(center,0,0,pi*.75)
    clear=Kit('Carlton Hotel / lamellae / glazing',492,False)
    b.extra=[clear]
    k.shaft(creamy,g,-.048,.149,travertine)
    volume(g,.149)
    k.shaft(creamy,g,8.723,9.768,cover)
    k.cap(creamy,g,8.718)
    volume(g,9.779,8.722)
    X,Z=q(0,0,0)[::2]; DX,DZ=q(0,0,-1)[::2]
    def front(u,v):return (u-X)*(DX-X)+(v-Z)*(DZ-Z)
    # Split walls on the surveyed grid. A single clear glazing group
    # uses the same shader as the library and is sorted after the stone.
    for r,w,a in faces(g):
        F=front(*r(0,0,0)[::2])
        doorway=F>6.504
        directed=F>2.68
        if directed:
            wall(clear,clarity,r,w,3.226 if doorway else .169,8.712)
        else:
            wall(k,newPane,r,w,.127,8.724)
            wall(f,warm,r,w,.138,8.67,.095)
            for j in [1.264,3.317,5.317,7.314]:f.box(champagne,0,j,.123,w,.024,.027,r)
            f.box(alba,0,4.378,.157,.268,8.486,.197,r)
            f.box(cocoa,0,4.311,.279,.093,8.317,.057,r)
            f.box(brilliant,0,2.321,.322,.187,.724,.212,r)
        low=3.215 if doorway else .172
        post=3.269 if front(*r(-w*.5,0,0)[::2])>6.641 else .131
        m.box(champagne,-w*.5,(8.687+post)*.5,-.009,.083,8.687-post,.151,r)
        for y in [3.283,4.672,8.761]:
            m.box(cappuccino,0,y,-.024,w,.172,.16,r)
        if not doorway:
            m.box(cappuccino,0,.204,-.012,w,.147,.154,r)
            m.box(pearled,0,1.121,-.006,w,.035,.082,r)
        volume(rect(r,w,.146),8.738,low)
    for side in (-1,1):
        r=corner(q,side*2.851,-6.419)
        wall(clear,clarity,r,1.63,.152,3.156)
        f.box(champagne,0,1.202,-.026,1.631,.071,.072,r)
        f.box(cappuccino,0,.211,0,1.634,.126,.119,r)
        for x in [-.803,.803]:f.box(champagne,x,1.672,0,.073,3.029,.119,r)
        f.box(steel,-side*.627,1.311,-.092,.041,.812,.066,r)
        volume(rect(r,1.635,.123),3.133)
    # Front lintel and a pair of recessed, warm door lights.
    f.box(cappuccino,0,3.193,-6.401,7.381,.218,.415,q)
    f.box(brilliant,0,3.072,-6.513,6.901,.022,.032,q)
    volume(rect(q,7.384,.517,0,-6.443),3.489,3.061)
    def brandArc(u,v):
        a=.036+1.49*u
        return center(7.41*cos(a),5.127+2.245*v,7.41*sin(a))
    m.patch(cappuccino,36,1,brandArc)
    for y in [5.164,7.284]:
        m.rail(champagne,32,.062,lambda u:center(7.457*cos(.036+1.49*u),y,7.457*sin(.036+1.49*u)),5)
    for i,ch in enumerate('CARLTON'):
        a=1.168-i*.161
        plane=corner(center,7.545*cos(a),7.545*sin(a),a+pi*.5)
        signs(ch,plane,6.21,-.04,1.126,1.397,0,'serif')
    a=1.379
    star(b,corner(center,7.541*cos(a),7.541*sin(a),a+pi*.5),6.218,-.01,1.043)
    reception(b,q,clear)
    ceiling(b,q)
    arrivalCourt(b,q)
    view('carltonLobby',world(q,-1.162,1.787,-6.035),world(q,.438,3.679,1.172),81.)
    view('carltonLight',world(q,1.328,1.762,-4.666),world(q,-.412,4.153,-1.314),81.)
    view('carltonBell',world(q,1.521,1.841,.916),world(q,-.348,1.942,-5.257),67.)


def arrivalCourt(b,p):
    # Radial drop-off paving stays within the two pedestrian setbacks.
    # The outer, flush gate aligns the centre of the lobby with the
    # junction, leaving a broad vehicle lane in front of the canopy.
    k,m,f=b.k,b.m,b.f
    def arc(a,b,r1,r2,n):
        def turn(u,r):
            a0=mix(a,b,u/n)
            return r*sin(a0),-r*cos(a0)
        return shape(p,[turn(j,r2) for j in range(n+1)]+[turn(j,r1) for j in range(n,-1,-1)])
    def wedge(c,a,z,r,w,h=.127,n=36):
        f.patch(c,n,1,lambda u,v:p((r+w*v)*sin(mix(a,z,u)),h,-(r+w*v)*cos(mix(a,z,u))),False)
    for r,w,c in [(6.917,1.539,granite),(8.456,.103,cappuccino),(8.559,3.353,warm),
                  (11.912,.13,granite),(12.042,.242,alba)]:
        wedge(c,-1.39,1.39,r,w,.143)
    volume(arc(-1.39,1.39,6.914,12.29,36),.143)
    for j in range(16):
        a=(j-7.5)*.179
        f.polygon(cappuccino,p(8.464*sin(a-.004),.151,-8.464*cos(a-.004)),
                  p(8.464*sin(a+.004),.151,-8.464*cos(a+.004)),p(11.92*sin(a+.003),.151,-11.92*cos(a+.003)),
                  p(11.92*sin(a-.003),.151,-11.92*cos(a-.003)))
    wedge(basalt,-1.161,1.161,12.276,5.253,.142)
    volume(arc(-1.161,1.161,12.271,17.534,36),.141)
    for j in range(11):
        a=(j-5)*.199
        wedge(china,a-.059,a+.059,17.048,.117,.151,4)
    for s in [-1.,1.]:
        t0=s*.733;t1=s*1.223
        g=arc(t0,t1,8.419,11.447,10)
        f.shaft(granite,g,.136,.554,grass)
        volume(g,.554)
        f.shaft(warm,arc(t0,t1,11.319,11.476,10),.487,.633,creamy)
        for i in range(7):
            a=mix(t0,t1,(i+.5)/7)
            r=9.32+.756*(i%2)
            plant(p,r*sin(a),.549,-r*cos(a),5,1.059,.716)
            plant(p,(r+.866)*sin(a),.546,-(r+.866)*cos(a),17,.336,.339)
            if i==4:plant(p,r*sin(a),.551,-r*cos(a),3,.629,.612)
        for j in range(4):
            a=s*(.307+j*.127)
            q=corner(p,11.746*sin(a),-11.746*cos(a),a)
            f.rod(steel,q(0,.143,0),q(0,.253,0),.164,.117,8,True)
            f.rod(champagne,q(0,.253,0),q(0,.919,0),.098,.076,8)
            f.rod(daylight,q(0,.919,0),q(0,.989,0),.078,sides=8)
            f.rod(steel,q(0,.989,0),q(0,1.037,0),.081,.064,8,True)
            volume(circle(q,.111,6),1.037)
        q=corner(p,s*6.49,-7.187,s*.38)
        f.box(cocoa,0,.949,0,.871,1.612,.274,q)
        f.box(onyx,0,.194,.012,1.13,.091,.573,q)
        f.box(champagne,0,1.764,0,.881,.046,.294,q)
        signs('HOTEL',q,1.138,-.149,.648,.172,0,'serif')
        signs('ENTRANCE',q,.917,-.151,.771,.114,0,'way')
        star(b,q,1.487,-.149,.182)
        volume(rect(q,.937,.322),1.818)

