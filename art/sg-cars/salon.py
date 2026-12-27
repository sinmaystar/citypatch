"""Low cowl, bolstered seats, instruments and a right-hand driving station.
The dashboard and steering rim have separate local frames. Only moving
members on the column carry pivot 3."""
from skin import *
from coat import Hull
from cockpit import controls,wheelGear
from doorcard import panels
from wells import cutCabin
cream=ink(0xC6B9A4,0,'Stitched aniline',.57)
fawn=ink(0x977560,0,'Warm leather',.518)
charcoal=ink(0x303138,0,'Charcoal leather',.58)
stone=ink(0x626164,0,'Light charcoal leather',.618)
indigo=ink(0x363B47,0,'Cool leather',.588)
cloth=ink(0x252729,0,'Tricot',.722)
thread=ink(0xB6AD98,0,'Topstitch',.689)
console=ink(0x191E23,0,'Padded binnacle',.691)
dash=ink(0x22282D,0,'Dashboard',.58)
tft=ink(0x0E1924,8,'Instrument display',.234)
cool=ink(0x589AAA,0,'Vent LED',.303)
maple=ink(0x785346,0,'Open pore eucalyptus',.426)
arm=ink(0x313337,0,'Perforated rim',.531)
def capsule(k,c,origin,axes,w,d,l,roundness=.381,segments=12,thick=.18):
    X,Y,Z=axes
    def sample(a,v):
       angle=cos(a);b=sin(a)
       u=sign(angle)*abs(angle)**roundness
       r=sign(b)*abs(b)**roundness
       b=1-.163*step(.65,1,abs(v))
       return add(origin,add(add(mul(X,w*u*b),mul(Z,d*r*b)),mul(Y,v*l)))
    pts=linspace(0,tau,segments)
    k.grid(c,pts,[-1,-1+thick,1-thick,1],sample,lambda q:sub(q,origin))
    for s in (-1,1):k.face(c,[sample(a,s) for a in pts[:-1]],mul(Y,s))
def cabin(m,k):
    coup=m.sport;ev=m.ev;plush=m.van or 'lux' in m.option
    hi=m.high
    leather=cream if plush else stone if ev else fawn if 'cognac' in m.option else charcoal
    rim=shade(leather,.811)
    panel=maple if plush or 'cognac' in m.option else silver if ev else detail
    x,seat,z=m.coord('driverSeat')
    wx,wy,wz=m.coord('wheel')
    floor=m.floor
    h=Hull(m,k)
    seat2=min(m.d-.437,z+(.921 if hi else .829))
    width=.249 if hi else .239
    rear=m.stop-.191
    Z,Y,X=BACK,UP,RIGHT
    f=m.a-.095;depth=rear-f
    k.use('Carpets / parcel shelf')
    k.box(cloth,(0,floor-.013,(f+rear)/2),m.W-.292,.024,depth)
    k.box(graphite,(0,(floor+seat)*.5,f+.011),m.W-.198,seat-floor+.046,.097)
    rearBelt=m.atBelt(rear)
    k.box(cloth,(0,(floor+rearBelt)/2-.02,rear+.012),m.W-.309,rearBelt-floor,.067)
    if not m.estate:
       length=max(.085,rear-seat2-.147)
       k.box(console,(0,m.atBelt(m.d)-.066,rear-length*.5),m.W-.271,.083,length)
    def chair(s,a,b,sy,seats=1,light=False):
       # Paired side bolsters, an independent articulated head restraint and
       # a sloping, recessed squab rather than two intersecting slabs.
       angle=.141 if not coup else .22
       ry=(0,cos(angle),sin(angle));rz=(0,-sin(angle),cos(angle))
       k.box(bead,(a,(sy+floor-.093)*.5,b),.402,max(.09,sy-floor-.093),.432)
       W=width if seats==1 else .689
       c=(a,sy-.07,b-.039)
       capsule(k,rim,c,(X,Y,Z),W,.263,.064,segments=8 if light else 12)
       capsule(k,leather,(a,sy-.019,b-.067),(X,Y,Z),W*.791,.231,.023,segments=8 if light else 12)
       height=.55 if not coup else .52
       centre=add((a,sy-.011,b+.158),mul(ry,height*.5))
       capsule(k,rim,centre,(X,ry,rz),W*.983,.074,height*.5,segments=8 if light else 12)
       capsule(k,leather,add(centre,mul(rz,-.063)),(X,ry,rz),W*.801,.035,height*.443,segments=8 if light else 12)
       if not light:
          for t in (-1,1):
             a0=add(add(centre,mul(rz,-.087)),mul(X,t*(W-.039)))
             capsule(k,leather,a0,(X,ry,rz),.048,.066,height*.435,roundness=.646,segments=8)
             capsule(k,leather,(a+t*(W-.032),sy+.004,b-.076),(X,Y,Z),.036,.219,.047,roundness=.573,segments=8)
             stitch=add(a0,(-t*.029,0,-.061))
             k.pipe(rim,add(stitch,mul(ry,-.195)),add(stitch,mul(ry,.204)),.003,n=4)
          for j in range(4):
             q=add(add(centre,mul(ry,.076*j-.127)),mul(rz,-.098))
             k.box(rim,q,.333,.003,.002,(X,ry,rz))
       for dx in ([0] if seats==1 else [-.409,0,.409]):
          head=add((dx+a,sy,b+.143),mul(ry,height+.111))
          for side in (-1,1):
             v=add(head,(side*.062,0,0))
             k.pipe(machine,add(v,mul(ry,-.154)),add(v,mul(ry,-.068)),.006,n=5)
          capsule(k,leather,head,(X,ry,rz),.132,.079,.109,roundness=.529,segments=8 if light else 12)
    k.use('Driver and passenger seats')
    for s in (-1,1):chair(s,s*x,z,seat)
    if 'two' not in m.option:
       k.use('Rear seating')
       sy=seat+.021 if m.high else seat+.013
       if m.van and 'five' not in m.option:
          for s in (-1,1):chair(s,s*x,seat2,sy,light=True)
          chair(0,0,seat2+.859,sy-.018,3,True)
       elif not coup:chair(0,0,seat2,sy,3,True)
       else:
          for s in (-1,1):chair(s,s*.359,seat2,sy-.061,light=True)
    k.use('Door cards / handles / pulls')
    for s in (-1,1):
       def inset(z,v):
          y=m.atBelt(z)
          a=m.W*.5-mix(.111,.086,v)-(.017+.019*sin(pi*v))
          d=mix(mix(m.y0,y,m.drop)+.008,y-.015,v)
          return (s*min(a,h.side(z,d)-.037),d,z)
       k.grid(lambda z,v:rim if v<.37 else (leather if v<.852 else dash) if m.hinge<z<m.latch else leather if v<.786 else panel if v<.87 else dash,
         combine(linspace(f,rear,10),[m.hinge,m.latch]),[0,.26,.56,.683,.801,.933,1],inset,(-s,0,0),panel=lambda z,v:m.hinge<z<m.latch)
       if m.dual and 'two' not in m.option:
          a=max(seat2-.343,m.latch+.021);b=min(seat2+.083,rear-.107)
          if b>a+.11:
             y=m.atBelt(seat2)
             ax=s*(m.narrow-.171)
             capsule(k,rim,(ax,y-.253,(a+b)*.5),(X,Y,Z),.058,(b-a)*.5,.048,.467,8)
             capsule(k,leather,(ax,y-.207,(a+b)*.5),(X,Y,Z),.054,(b-a)*.504,.019,.493,8)
             k.box(bead,(ax+s*.022,y-.137,a+.097),.047,.059,.167)
             k.pipe(bright,(ax-s*.006,y-.144,a+.03),(ax-s*.013,y-.126,a+.166),.009,.012,n=6)
       for q in ([m.b+.059,m.d-.219] if m.dual else [m.d-.14]):
          k.box(console,(s*(m.narrow-.184),.5*(m.atBelt(q)+floor)-.023,q),.082,m.atBelt(q)-floor-.049,.097)
    panels(h,leather,rim,panel,dash,thread,console)
    k.use('Right hand drive / instrument panel')
    top=min(wy+.117,m.atBelt(m.a)+.021);bottom=seat+.014
    ztip=wz-.169
    width=m.narrow-.073
    def inboard(p):
       x,y,z=p
       base,up,a,b=h.edges(z)
       if y<base-.149:return p
       edge=h.side(z,min(base,y))
       if up>base+.001 and y>=base:edge=h.window(1,z,lin(base,up,y))[0]
       x=sign(x)*min(abs(x),edge-.016)
       if z<m.u:
          # A shallow dashboard corner must drop behind the true outer
          # edge of a highly swept glass (especially Civic and Swift).
          lo=m.a;hi=m.u
          for j in range(9):
             mid=(lo+hi)*.5
             if h.hood(mid,x/h.edges(mid)[3])[2]<z:lo=mid
             else:hi=mid
          y=min(y,h.hood(lo,x/h.edges(lo)[3])[1]-.009)
       return (x,y,z)
    def cowl(u,v):
       # Height and depth both fall away toward the windscreen.
       points=[(f-.081,bottom-.017),(f-.041,top-.083),(f+.033,top-.015),
          (ztip-.132,top),(ztip-.011,top-.024),(ztip+.017,top-.079),
          (ztip-.023,top-.21),(ztip-.063,bottom+.026),(ztip-.107,bottom-.017)]
       d,y=points[v]
       bulge=.021*bell(u*width-x,.192)
       return inboard((width*u,y+bulge*min(1,v/2),d-.055*(1-u*u)))
    k.use('Cowl')
    k.grid(lambda a,b:console if b<3.7 else panel if b<4.87 else dash,
       linspace(-1,1,18),range(9),cowl,lambda q:(0,q[1]-(top-.222),q[2]-ztip+.261))
    # The lower edge of this curved windscreen sits up to a third of
    # a metre beyond the A pillars. Bridge it to the padded instrument
    # panel and close the ends beside the front doors.
    def tray(u,v):
       a,b,d=h.hood(m.a+.013,.987*u)
       c=cowl(u,3)
       p=interp((a,b-.003,d+.003),c,v)
       return inboard(add(p,(0,-.003+.0045*sin(pi*v),0)))
    k.use('Demister tray')
    us=linspace(-1,1,34)
    k.grid(lambda u,v: bead if v<.07 else dash if v<.243 else console,us,[0,.058,.131,.234,.535,.801,1],tray,UP)
    for s in (-1,1):
       short=linspace(0,1,8)
       k.grid(console,short,[0,1],lambda v,t:add(tray(s,v),(-s*.014*t,-.214*t,0)),(-s,0,0))
       k.use('A pillar liner')
       k.grid(graphite,linspace(m.a,m.u,14),[.908,.945,.988],lambda z,v:inboard(add(h.hood(z,s*v),(-s*.012,-.01,.008))),(0,-.7,.6))
       k.use('Demister diffuser')
       for i in range(19):
          a=s*(.272+.027*i)
          k.grid(bead,[a,a+s*.014],[.109,.191],lambda u,v:add(tray(u,v),(0,.002,0)),UP)
    controls(m,k,top,ztip,x,wy,wz,tft)
    k.use('Centre console / drive selector')
    span=z+.15-ztip
    k.box(dash,(0,(floor+seat)*.5,(ztip+z+.146)*.5),.245,seat-floor+.082,span)
    k.box(panel,(0,seat+.067,(ztip+z+.146)*.5),.23,.019,span-.018)
    capsule(k,leather,(0,seat+.147,z+.016),(X,Y,Z),.116,.167,.081,segments=12)
    k.box(piano,(0,seat+.094,ztip+.217),.147,.03,.231)
    k.pipe(machine,(0,seat+.082,ztip+.232),(0,seat+.188,ztip+.255),.027,.017,n=9)
    k.ellipsoid(obsidian,(0,seat+.201,ztip+.255),.038,.024,.052)
    for q in (-1,1):
       p=(q*.053,seat+.072,z-.253)
       k.pipe(machine,p,add(p,(0,.012,0)),.042,n=12,caps=True)
       k.pipe(void,p,add(p,(0,.013,0)),.037,n=12,caps=True)
    k.use('Electrochromic rear view mirror')
    # Find an anchor on the bowed screen, rather than the straight A-pillar
    # profile. The stalk follows the changing angle of the glass.
    ex,ey,ez=m.coord('eye')
    def available(q):
       return h.hood(q,0)[1]-ey
    # Find the most forward point providing clearance for the glass and
    # case, even in a low fastback. Move back where the windscreen falls.
    lo=m.a;up=min(m.b,m.u+.151)
    for i in range(14):
       station=(lo+up)*.5
       if available(station)<.118:lo=station
       else:up=station
    station=up
    px,py,pz=h.hood(station,0)
    angle=.319
    frame=((cos(angle),0,-sin(angle)),UP,(sin(angle),0,cos(angle)))
    pivot=(.055,min(ey+.061,py-.057),max(pz+.093,ez-.579))
    lo=m.a;up=m.u
    for i in range(13):
       station=(lo+up)*.5
       if h.hood(station,0)[2]<pivot[2]-.075:lo=station
       else:up=station
    px,py,pz=h.hood(up,0)
    # Bond the sensor housing to the actual glass. The old axis-aligned
    # sphere on a raked windscreen protruded into the blade's swept path.
    T=unit(sub(h.hood(up,0),h.hood(up-.017,0)))
    N=(0,-T[2],T[1])
    def mount(a,v):
       radius,depth=[(.938,.003),(1,.005),(1,.012),(.805,.022),(.01,.022)][v]
       center=add((px,py,pz),mul(N,depth))
       return add(center,add(mul(X,.039*radius*cos(a)),mul(T,.043*radius*sin(a))))
    k.grid(black,linspace(0,tau,16),range(5),mount,lambda p:sub(p,(px,py,pz)))
    k.face(graphite,[mount(a,0) for a in linspace(0,tau,16)[:-1]],mul(N,-1))
    mate=add((px,py,pz),mul(N,.019))
    k.pipe(black,mate,add(pivot,(-.018,.021,-.027)),.014,n=8,caps=True)
    capsule(k,console,pivot,(frame[0],frame[2],frame[1]),.137,.048,.022,roundness=.271,segments=16)
    def plane(a,r):
       return (.5+.5*sign(cos(a))*abs(cos(a))**.298*r,.5+.5*sign(sin(a))*abs(sin(a))**.292*r)
    def glass(a,r):
       u,v=plane(a,r)
       return add(pivot,add(mul(frame[0],(u-.5)*.244),add(mul(frame[1],(v-.5)*.084),mul(frame[2],.0234))))
    k.grid(enclosed,linspace(0,tau,24),[0,1],glass,BACK,uv=plane)
    m.spec['mirror']=[pivot[0],pivot[1],pivot[2]-m.z0]
    k.use('Pedals and steering column')
    for q in (-1,1):k.box(graphite,(wx+q*.082,floor+.091,wz-.212),.068,.112,.026)
    C=m.coord('wheel');r=m.spec['wheelRadius'];tilt=m.spec['wheelTilt']
    Y=(0,cos(tilt),-sin(tilt));Z=(0,sin(tilt),cos(tilt))
    def loc(x,y,z):return add(C,add(mul(X,x),add(mul(Y,y),mul(Z,z))))
    k.pipe(console,loc(0,0,-.319),loc(0,0,-.032),.069,.041,14,True)
    for s in (-1,1):
        k.pipe(graphite,loc(.033*s,.013,-.097),loc(.175*s,.03,-.101),.012,.008,7)
        k.pipe(black,loc(.127*s,.024,-.096),loc(.178*s,.029,-.099),.017,.014,8,True)
    wheelGear(k,m,loc,X,Y,Z,C,r)
    cutCabin(k,h)
