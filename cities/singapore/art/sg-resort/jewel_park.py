"""The folding railing on a circular lookout, four planted bowls and a
walk-through hedge maze. Boundary cells, stair rises, roof coordinates
and bowl profiles are also read by the walk controller.
"""
from jewel_common import *
from jewel_market import sign,ash,pooled,chrome,darkOak,claret
from jewel_forest import plant
from random import Random

site=json.loads((folder/'jewel-attractions.json').read_text())
maze=site['maze'];fog=site['fog']
L=levels[6]
u,v=maze['center'];theta=maze['rotation'];pitch=maze['step']
p=pivot(u,L,v,theta)
X,Z=fog['center'];psi=fog['rotation']
lawn=pivot(X,L,Z,psi)
def corner(f,x,z,a=0.):
    x0,y0,z0=f(x,0,z);a0,_,b0=f(x+cos(a),0,z+sin(a))
    return pivot(x0,y0,z0,atan2(b0-z0,a0-x0))
def base(f,x,z):
    a,h,b=f(x,0,z)
    return a,b
def smooth(t):return clamp(t)**2*(3-2*clamp(t))
def cell(x,z):return (x-5.5)*pitch,(z-3.5)*pitch
backbone=Kit('Jewel / circular canopy lookout and hedge paving',235)
treadsKit=Kit('Jewel / lacquered balusters and railings',158)
leaves=Kit('Hedge / sheared foliage masses',227)
leaflets=Kit('Hedge / lanceolate leaves',113,False)
park=Kit('Hedge / lightly mown terraces',221)
sod=Kit('Hedge / tufts at the fog emitters',123,False)
bronze=surface('Maze / oil rubbed bronze',0x554D44,2,.451,.561)
cedar=surface('Maze / weathered balau',0xA26D4B,14,.549,.127)
concrete=surface('Maze / dressed and flamed concrete',0x918A79,32,.718,.09)
eucalyptus=surface('Maze / patinated brass',0x6C9980,2,.318,.405)
cut=surface('Hedge / dark clippings',0x516B2B,33,.645,.027)
upper=surface('Hedge / new shoots',0x789333,33,.499,.064)
grass=surface('Lawn / moist green',0x648943,34,.75,.071)
tips=[surface('Hedge / myrtle '+str(j),c,31,.478,.041) for j,c in enumerate([0x263A19,0x3A571C,0x436829,0x617B2E,0x517C34,0x77923C,0x839F4E,0x9BAE53])]
frosted=surface('Maze / printed cream',0xDBD3BE,0,.55,.115)

def topiary():
    # Cell sides and corners are separate patches that meet at shared
    # edges. Build only the exposed boundary. This avoids co-planar
    # caps, in particular around three-way junctions.
    area=maze['plan']
    rand=Random(319)
    randf=rand.random
    d=maze['width']*.5
    def interval(i,n):
        c=(i-n)*pitch*.5
        r=d if i%2==0 else pitch*.5-d
        return c-r,c+r
    def wall(i,j):
        return 0<=i<25 and 0<=j<17 and area[j][i]=='#'
    def height(u,v):
        return 1.776+.022*sin(u*4.331+v*.931)+.018*cos(v*3.16-u*.441)+.012*sin(28*u-17*v)
    def leaf(fn,x0,y0,buds=False):
        # A woody sprig terminates in two to four angled, folded blades.
        # Use two triangles per blade in most positions. Silhouette
        # leaves are denser along the cut surface and in upper sunlight.
        a=randf()*tau
        yShade=min(1.,y0*.538) if not buds else .917
        for j in range(2 if not buds else 3):
            t=a+2.376*j
            r=.046+.056*randf()
            x=r*cos(t);y=r*sin(t)
            D=.027+.038*randf()
            xx=r*.293*sin(t);yy=-r*.293*cos(t)
            c=tips[int(.52+randf()*4.17+2.47*yShade)]
            f=fn(x0,y0,-.009)
            b=fn(x0+x*.372-xx*.862,y0+y*.372-yy*.862,D*.671)
            g=fn(x0+x*.39+xx*.935,y0+y*.39+yy*.935,D*.672)
            b2=fn(x0+x*.683-xx*.789,y0+y*.683-yy*.789,D*.937)
            g2=fn(x0+x*.697+xx*.691,y0+y*.697+yy*.691,D*.772)
            tip=fn(x0+x,y0+y,D)
            leaflets.polygon(c,f,b,b2,tip)
            leaflets.polygon(c,f,tip,g2,g)
    def pane(x,z,u,v):
        w=hypot(u-x,v-z)
        def surface(h,y,off):
            t=h/w
            X=mix(x,u,t);Z=mix(z,v,t)
            s=smooth((y-1.58)/.203)
            rough=.0065*sin(23.258*X+9.73*Z-21.137*y)+.0091*cos(8.57*Z-11.61*X-y*17)
            e=off+(rough-.019*s)*(1-smooth((y-1.76)/.042))-.048*(1.-smooth((y-.113)/.487))
            # Shared endpoints line up even when neighbouring hedges
            # grow in different directions.
            edge=smooth(min(h,w-h)/.136)
            return p(X+(v-z)/w*e*edge,mix(.178,height(X,Z),(y-.178)/1.624),Z-(u-x)/w*e*edge)
        n=ceil(w/.203)
        leaves.patch(cut,n,7,lambda t,r:surface(t*w,.178+r*1.624,0.),True)
        q=corner(p,(x+u)*.5,(z+v)*.5,atan2(v-z,u-x))
        backbone.box(ash,0,.129,.05,w,.22,.105,q)
        backbone.box(charcoal,0,.209,.042,w,.038,.113,q)
        for _ in range(max(1,round(24*w))):
            U=randf()*w;Y=.234+randf()*1.509
            if .31<Y<.576 and randf()<.64:continue
            leaf(surface,U,Y)
    for j,row in enumerate(area):
        z,v=interval(j,8)
        for i,ch in enumerate(row):
            if ch!='#':continue
            x,u=interval(i,12)
            def crest(a,b,c):
                return p(a,height(a,b)+c,b)
            leaves.patch(upper,ceil((u-x)/.209),ceil((v-z)/.209),lambda t,r:crest(mix(x,u,t),mix(z,v,r),0.))
            for _ in range(max(1,round(20*(u-x)*(v-z)))):
                leaf(crest,mix(x,u,randf()),mix(z,v,randf()),True)
            if not wall(i,j-1):pane(x,z,u,z)
            if not wall(i+1,j):pane(u,z,u,v)
            if not wall(i,j+1):pane(u,v,x,v)
            if not wall(i-1,j):pane(x,v,x,z)
    # Long merged rectangles make crossings smooth when the player's
    # shoulder slides along a long row. Include isolated corner posts.
    used=set()
    def piece(x,z,U,V):
        a=interval(x,12)[0];b=interval(U,12)[1]
        low=interval(z,8)[0];high=interval(V,8)[1]
        solid(p,(a+b)*.5,(low+high)*.5,b-a,high-low,L-.002,L+1.8)
        used.update((i,j) for j in range(z,V+1) for i in range(x,U+1))
    for j in range(17):
        for i in range(25):
            if not wall(i,j):continue
            if j%2==0 and not wall(i-1,j) and wall(i+1,j):
                n=i
                while wall(n+1,j):n+=1
                piece(i,j,n,j)
            if i%2==0 and not wall(i,j-1) and wall(i,j+1):
                n=j
                while wall(i,n+1):n+=1
                piece(i,j,i,n)
    for j,row in enumerate(area):
        for i,ch in enumerate(row):
            if ch=='#' and (i,j) not in used:piece(i,j,i,j)
    backbone.box(concrete,0,-.016,0,25.68,.077,17.38,p)

def lookout():
    # The circular cap has a flat cut where the last tread meets it.
    x,z,r,h=maze['tower'];A,B,V,n,W=maze['steps']
    t0=acos((B-x)/r)
    def point(t,y,R=r):
        return p(x+R*cos(t),y,z+R*sin(t))
    k=backbone;m=treadsKit
    arc=[mix(-t0,t0,j/48) for j in range(49)]
    ring=[point(t,0)[::2] for t in arc]
    obstacle(ring,L-.026,L+h)
    k.shaft(bronze,ring,L,L+h,cedar)
    # White oak vertical battens are carried from the base to the
    # handrail. Each has a short steel shoe and a rounded top cap.
    for i in range(96):
        t=mix(-t0,t0,(i+.5)/96)
        q=corner(p,x+r*cos(t),z+r*sin(t),t+pi*.5)
        k.box(cedar if i%6 else honey,0,.5*(h+.1),-.014,.075,h-.147,.094,q)
        m.box(stainless,0,.113,-.045,.085,.152,.089,q)
        if i%5==0:
            m.box(steel,0,h*.479,-.051,.046,h*.771,.073,q)
    for j,a in enumerate(arc[:-1]):
        b=arc[j+1]
        barrier(point(a,0)[::2],point(b,0)[::2],L+h-.43,L+h+1.147)
        for y,R,size,col in [(h+.062,r,.049,stainless),(h+1.07,r,.032,steel),(h+1.117,r,.068,honey),(h-.116,r+.074,.026,pooled)]:
            m.rod(col,point(a,y,R),point(b,y,R),size,sides=6)
        if j%6==0:k.rod(stainless,point(a,h-.144),point(a,h+1.094),.043,sides=6)
        for i in range(2):
            t=mix(a,b,(i+.5)*.5)
            m.rod(stainless,point(t,h+.061),point(t,h+1.073),.014)
    # A fine brass compass rose and curved stainless strips inset in
    # the timber deck. Needle points north in the world frame.
    north=-pi*.5-theta-layout['yaw']
    for i in range(16):
        a=north+i*pi/8
        R=.873 if i%4==0 else .624 if i%2==0 else .342
        m.polygon(chrome,point(a-.176,h+.012,.167),point(a,h+.012,R),point(a+.176,h+.012,.167))
    for R in [.16,.918,1.019]:
        m.rail(chrome,56,.011,lambda u:point(tau*u,h+.014,R),4)
    # Stair ends are full island vertices. Walkable treads follow the
    # same rise and run on both feet.
    D=(B-A)/n;H=h/n
    for i in range(n):
        xx=A+D*(i+.5);y=H*(i+1)
        k.box(honey,xx,y-.041,V,D+.004,.082,W,p)
        k.box(cedar,xx,y-.093,V,D-.021,.173,W-.025,p)
        m.box(stainless,xx-D*.394,y+.007,V,.032,.013,W-.011,p)
        if i%2==0:light.box(glow,xx-D*.463,y-.086,V,.031,.028,W-.229,p)
        for s in [-1,1]:
            j=V+s*W/2
            barrier(base(p,xx-.51*D,j),base(p,xx+.51*D,j),L-.017,L+y+1.128,.038)
            m.rod(stainless,p(xx,y-.233,j),p(xx,y+1.011,j),.026,sides=5)
    for s in [-1,1]:
        j=V+s*W/2
        l=p(A,1.116,j);q=p(B,h+1.116,j)
        k.rod(rail,l,q,.067,sides=7,caps=True)
        m.rod(stainless,p(A,.153,j),p(B,h+.153,j),.037,sides=5)
        k.polygon(bronze,p(A,.07,j),p(B,h+.073,j),p(B,0,j),p(A,0,j))
        m.rod(cedar,q,point(s*t0,h+1.115),.076,sides=7,caps=True)
        m.rod(steel,p(A,.01,j),l,.044,sides=6)
        m.rod(steel,p(B,h-.173,j),q,.044,sides=6)
        # End post at the cut.
        m.rod(steel,point(s*t0,h),point(s*t0,h+1.095),.043,sides=6)
    for x0 in (-4.92,-5.271,-5.622):
        m.box(chrome,x0,.032,z,.049,.014,1.322,p)

def panel(q,a,title,secondary):
    # A fan of laser-cut veins in the gate's bronze leaves. The first
    # and last gate have different lettering to assist wayfinding.
    k=backbone;m=treadsKit
    for s in [-1,1]:
        x=s*.985
        k.box(steel,x,1.339,0,.174,2.674,.22,q)
        k.box(cedar,x,1.231,-.107,.137,2.141,.056,q)
        k.box(stainless,x,.177,-.024,.206,.349,.267,q)
        for j in range(5):
            t=(j-2)*.271
            def vein(u):
                return q(x+s*(.387+t*.327)*u,1.776+u*(.631+t*.448),-.072-.017*sin(pi*u))
            m.rail(eucalyptus,3,.02,vein)
    k.box(bronze,0,2.679,0,2.782,.667,.259,q)
    k.box(honey,0,3.022,0,2.874,.064,.357,q)
    m.box(chrome,0,2.377,-.153,2.737,.034,.06,q)
    m.box(chrome,0,2.963,-.153,2.737,.034,.061,q)
    light.box(glow,0,2.336,-.096,2.533,.028,.044,q)
    for s in [-1,1]:
        angle=a+(pi if s>0 else 0.)
        sign(title if s<0 else secondary,q(0,2.736,s*.155),angle,2.35,.262,'way')
        sign('CANOPY  PARK   •   05',q(0,2.519,s*.158),angle,1.654,.084,'transit')
def puzzle(number,cellX,cellZ,angle):
    x,z=cell(cellX,cellZ)
    # Face the arriving player. The board is deliberately recessed
    # into its hedge; its pencil and route sit proud of the surface.
    a=theta+angle+pi
    q=corner(p,x+.702*sin(angle),z-.702*cos(angle),angle+pi)
    k=Kit('Jewel / lacquered balusters • finger board '+str(number+1),86)
    k.units=4096
    k.box(bronze,0,1.317,.032,.716,.806,.08,q)
    k.box(cedar,0,1.317,-.011,.687,.777,.031,q)
    k.box(frosted,0,1.317,-.036,.643,.722,.018,q)
    k.box(clad,0,1.584,-.053,.643,.179,.018,q)
    sign('0'+str(number+1)+'    '+('THE SEED','THE LEAF','THE FLOWER')[number],q(0,1.584,-.081),a,.548,.081)
    # A different finger labyrinth for each stage. Randomized DFS
    # leaves a continuous finger-width trail from the two brass dots.
    from finger_paths import passages, NX as nx, NY as ny
    doors=passages(number)

    for i in range(nx+1):
        for j in range(ny+1):
            xx=(i-3.5)*.071;yy=1.218+(j-3)*.072
            if i<nx and (2*i,2*j-1) not in doors:
                k.box(claret,xx+.0355,yy,-.058,.075,.013,.026,q)
            if j<ny and (2*i-1,2*j) not in doors:
                k.box(claret,xx,yy+.036,-.058,.013,.074,.026,q)
    # A thin edge of brass, corner fasteners and tiny screwdriver slots.
    for s in (-1,1):
        k.box(honey,.329*s,1.317,-.042,.004,.753,.006,q)
        for t in (-1,1):
            xx=.294*s;yy=1.215+.236*t
            k.rod(bronze,q(xx,yy,-.044),q(xx,yy,-.050),.008,sides=12,caps=True)
            k.rod(honey,q(xx,yy,-.050),q(xx,yy,-.052),.006,sides=12,caps=True)
            k.box(claret,xx,yy,-.0524,.009,.0016,.0016,q)
    for i in [-1,1]:
        k.rod(chrome if i<0 else eucalyptus,q(i*.213,1.218+i*.18,-.046),q(i*.213,1.218+i*.18,-.074),.021,sides=10,caps=True)
    k.box(glow,0,1.496,-.076,.597,.01,.02,q)

def foggy():
    # Four distinct dips in a rounded field. A sloped, flush edge
    # connects the grass to the pedestrian floor around it.
    w,d=fog['width']*.5,fog['depth']*.5
    radius=2.464
    def side(x,z):
        a=max(0.,abs(x)-w+radius)
        b=max(0.,abs(z)-d+radius)
        return radius-hypot(a,b)
    def rise(x,z):
        y=.686
        for a,b,r,h in fog['bowls']:
            y-=h*smooth(1.-hypot(x-a,z-b)/r)
        return .026+smooth(side(x,z)/2.36)*y
    def extent(z):
        return w-radius+sqrt(max(0.,radius**2-max(0.,abs(z)-d+radius)**2))
    def plan(u,t):
        z=d*(2.*t-1.)
        x=extent(z)*(2.*u-1.)
        return lawn(x,rise(x,z),z)
    park.patch(grass,112,58,plan,True)
    seed=Random(7216)
    for j in range(4557):
        z=(seed.random()*2.-1.)*d
        x=(seed.random()*2.-1.)*extent(z)
        for j1 in range(2):
            h=.009+.018*seed.random()
            r=.0054
            a=tau*seed.random()
            dx=r*cos(a);dz=r*sin(a)
            y=rise(x,z)
            col=tips[seed.randrange(5,8)]
            sod.polygon(col,lawn(x+dx,y-.011,z+dz),lawn(x-dx,y-.011,z-dz),lawn(x+dz*.312,y+h,z+dx))
    for s in (-1,1):
        def rim(t):
            z=d*(2*t-1)
            return lawn(s*extent(z),.031,z)
        backbone.rail(stainless,96,.024,rim,4)
        backbone.rod(stainless,lawn(-(w-radius),.031,d*s),lawn(w-radius,.031,d*s),.024)
    for x,z,r,h in fog['bowls']:
        # Flush grilles are also the origin of the moving water vapour
        # in the real-time renderer.
        y=rise(x,z)
        treadsKit.rod(stainless,lawn(x,y-.071,z),lawn(x,y+.009,z),.045,sides=12,caps=True)
        treadsKit.rod(charcoal,lawn(x,y+.009,z),lawn(x,y+.011,z),.032,sides=10,caps=True)
        for j in range(-2,3):
            backbone.box(chrome,x+j*.011,y+.012,z,.003,.003,.05-.007*abs(j),lawn)
    for x,z,angle in [(11.842,-2.147,.579),(-11.62,2.343,pi+.767)]:
        q=corner(lawn,x,z,angle)
        backbone.box(bronze,0,.577,0,1.013,1.096,.213,q)
        backbone.box(honey,0,.689,-.101,1.067,.855,.051,q)
        backbone.box(steel,0,1.123,0,1.167,.058,.317,q)
        solid(q,0,0,1.097,.249,L,L+1.124)
        sign('FOGGY BOWLS',q(0,.943,-.145),angle+psi,.921,.122)
        sign('CANOPY PARK',q(0,.831,-.141),angle+psi,.721,.061,'transit')
        for j in range(3):
            def pattern(t):
                return q((t-.5)*.674,.664+.033*cos(t*4*pi)-.084*j,-.144)
            treadsKit.rail(frosted,24,.009,pattern,4)
    fogBorder(rise)
def fogBorder(rise):
    # Oiled ash benches are an arc of independent staves around the
    # fourth bowl. Their backs merge into a planted crescent, taller at
    # the ends so the lawn opens towards the centre of the building.
    k=backbone;m=treadsKit
    oakSides=surface('Lawn / steamed ash',0xA57851,14,.562,.104)
    oakSeat=surface('Lawn / figured seat',0xB78E64,14,.443,.149)
    bark=surface('Lawn / watering ring',0x454139,0,.63,.061)
    aloes=[surface('Lawn / green lance '+str(i),c,31,.61,.032)
           for i,c in enumerate([0x476846,0x92A376,0x5D8659,0x729059,0xA9B785])]
    seed=Random(35624)
    def point(t):
        # Axis along the long edge, curved ends.
        x=19.274*(t-.5)
        return x,5.519-.00931*x*x,atan2(-.01862*x,1)
    N=29
    for i in range(N):
        x,z,a=point((i+.5)/N)
        q=corner(lawn,x,z,a)
        def edge(j,y,D):
            # Eight narrow grooves on each face of the rounded block.
            t=j*tau/32
            u=cos(t);v=sin(t)
            r=D/(u**4+v**4)**.25
            return q(u*r,y,v*r)
        k.box(bronze,0,.211,0,.539,.358,.543,q)
        for j in range(32):
            # A flared lower skirt meets the narrower upper cap.
            c=oakSides if j%5!=3 else cedar
            k.polygon(c,edge(j,.082,.291),edge(j+.864,.082,.291),
                      edge(j+.864,.424,.268),edge(j,.424,.268))
            k.polygon(darkOak,edge(j+.864,.082,.291),edge(j+1,.082,.291),
                      edge(j+1,.424,.268),edge(j+.864,.424,.268))
            m.polygon(oakSides,edge(j,.424,.268),edge(j+1,.424,.268),
                      edge(j+1,.453,.248),edge(j,.453,.248))
            m.polygon(oakSeat,edge(j,.453,.248),edge(j+1,.453,.248),q(0,.453,0))
        for b in [-1,0,1]:
            m.box(cedar,0,.456,.131*b,.472,.003,.004,q)
        light.box(glow,0,.084,-.235,.427,.015,.051,q)
        solid(q,0,0,.552,.549,L,L+.453)
        # Dark inner service kerb. Its height is above the seat back
        # but below the arching tips of the pandan and agave.
        k.box(ash,0,.272,.993,.678,.552,1.271,q)
        k.box(bark,0,.537,.999,.681,.114,1.16,q)
        solid(q,0,.99,.667,1.261,L,L+.584)
        for b in range(2):
            u=(-.184 if b==0 else .221);v=.619+.512*b
            X,Z=base(q,u,v)
            Y=L+.565
            if b==1:
                plant(X,Y,Z,5,.647,.537+noise(i)*.33)
                if i%7==2:
                    plant(X,Y,Z,1 if i%2 else 16,.183+seed.random()*.105,.291+seed.random()*.097)
                if i in (4,14,24):
                    cyl(k,charcoal,X,Z,.073,Y,Y+2.651,7)
                    cyl(k,bronze,X,Z,.107,Y+2.374,Y+2.667,7)
                    cyl(light,led,X,Z,.094,Y+2.403,Y+2.502,7)
                    cyl(k,bronze,X,Z,.127,Y+2.655,Y+2.724,8)
                continue
            for j in range(25):
                a=j*2.399963+2.646*seed.random()
                height=.354+.83*seed.random()-.19*j/25
                reach=.148+j*.632/25
                spread=.241+.27*seed.random()
                def blade(t,k):
                    d=reach*(t*.25+.75*t*t)-(.01*abs(k))
                    width=(.03+.013*sin(pi*t))*(1.-t**6)*k
                    x=d*cos(a)-width*sin(a)
                    z=d*sin(a)+width*cos(a)
                    y=(t-spread*t**4)*height-.011*abs(k)
                    return X+x,Y+y,Z+z
                color=aloes[seed.choice([0,0,1,2,3,2,2,4])]
                for n in (-1,1):
                    m.polygon(color,blade(0,n),blade(.69,n),blade(.69,0),blade(0,0))
                    m.polygon(color,blade(.69,n),blade(1,0),blade(.69,0))
    # Slender, high canopies allow sightlines across the hollows.
    for u,v in ((-8.442,3.18),(-5.411,-3.118),(5.845,-3.044),(8.941,3.137)):
        x,z=base(lawn,u,v)
        h=L+rise(u,v)
        cyl(m,bark,x,z,.227,h-.056,h+.022)
        plant(x,h-.047,z,16 if u*v<0 else 1,.175+seed.random()*.066,.277+seed.random()*.061)
        solid(lawn,u,v,.172,.172,h-.247,h+2.883)
def privacyLattice(i,j,a,pair):
    # At the ends of blind corridors flat bronze ribbons fold into a
    # pair of ferns. Each gate is recessed against a dense clipped wall.
    u,v=cell(i,j)
    q=corner(p,u+.684*sin(a),v-.684*cos(a),a+pi)
    k=treadsKit
    for s in [-1,1]:
        x=s*.647
        backbone.box(charcoal,x,1.007,.027,.065,1.988,.112,q)
        k.box(chrome,x,.936,-.026,.027,1.447,.012,q)
        k.rod(bronze,q(x,1.933,0),q(x,2.011,0),.058,.037,8,True)
        k.rod(honey,q(x,2.006,0),q(x,2.119,0),.055,.004,8,True)
    for y in [.133,.194]:k.box(charcoal,0,y,0,1.291,.042,.053,q)
    for y in [1.837,1.911]:
        k.rail(charcoal,24,.026,lambda t:q(1.299*(t-.5),y+.174*sin(pi*t),0))
    # Several two-colour cast leaves at different stages of growth.
    for index in range(-4,5):
        x=.131*index
        k.rod(bronze,q(x,.161,0),q(x,1.833+.174*cos(2.401*x),0),.011)
    def frond(s,t,dx=0):
        return q(s*(.127+.118*t+.18*sin(5.251*t+1.18*pair)+dx),
                 .196+t*1.634,-.033)
    for s in (-1,1):
        k.rail(charcoal,31,.026,lambda t:frond(s,t))
        for j in range(8):
            t=.064+.093*j;d=1 if j%2 else -1
            tip=frond(s,t+.116,.164*d)
            a=frond(s,t)
            k.polygon(eucalyptus,a,frond(s,t+.082,.048*d),tip)
            k.polygon(honey,a,frond(s,t+.039,.131*d),tip)
def build():
    topiary()
    for j,(x,z,facing) in enumerate([(10,2,0),(0,3,2),(2,4,0),(11,4,2),(9,5,1),(8,6,2),(0,7,2)]):
        privacyLattice(x,z,facing*pi/2,j)
    lookout()
    pockets()
    objectives=json.loads((folder/'canopy-puzzle.json').read_text())
    for j,(x,z,a) in enumerate(objectives['plaques']):puzzle(j,x,z,a)
    panel(corner(p,-9.3375,8.349,pi),theta+pi,'HEDGE  MAZE','WAY  OUT')
    panel(corner(p,12.465,5.1875,-pi/2),theta-pi/2,'WAY  OUT','HEDGE  MAZE')
    foggy()

def views():
    return [
     ('hedgeGate',p(-9.41,1.692,11.63),p(-9.27,1.943,7.93),61),
     ('hedgeSteps',p(-5.385,1.667,-1.311),p(.687,2.518,-.434),68),
     ('hedgeLeaf',p(-11.47,1.645,-5.388),p(-10.739,1.36,-7.84),69),
     ('hedgeMaze',p(1.076,4.128,-1.081),p(-8.133,1.443,5.57),65),
     ('hedgeCard',p(-9.397,1.57,-2.748),p(-9.337,1.303,-3.88),60),
     ('mazeLoft',p(-6.737,10.131,6.416),p(.012,1.372,.391),82),
     ('bowls',lawn(11.26,1.892,-3.19),lawn(.641,.943,.161),47),
     ('foggy',lawn(-4.827,2.182,1.983),lawn(-1.336,.787,.634),61),
     ('haze',lawn(1.941,2.214,-4.85),lawn(-1.921,1.121,1.235),57)]

def pockets():
    # Palm, flowering shrub and fern mixes have different canopy heights.
    # The inner border is low, so riders can look back across the maze
    # from the top of the flight. Outside the maze a wheelchair route
    # remains open between the beds and the inner atrium balustrade.
    def bed(x,z,w,d,r,seed,cap=False,seat=False):
        q=corner(p,x,z,r)
        backbone.box(bronze,0,.193,0,w,.385,d,q)
        backbone.box(ash,0,.373,0,w+.066,.097,d+.071,q)
        backbone.box(ground,0,.414,0,w-.126,.082,d-.151,q)
        solid(q,0,0,w+.066,d+.061,L,L+.437)
        for j in range(round(w*2)):
            u=((j+.5)/round(w*2)-.5)*w
            v=(noise(seed+j)-.5)*d*.467
            xx,zz=base(q,u,v)
            plant(xx,L+.321,zz,5,.623+noise(j+.7)*.411,.623+noise(seed-j)*.549)
            if j%4==1:plant(xx,L+.366,zz,7,.61,.716)
            if j%5==0:plant(xx,L+.333,zz,17,.268,.467)
        if cap:
            xx,zz=base(q,.351,0)
            k=3 if seed%3 else 15
            plant(xx,L+.382,zz,k,.42+noise(seed)*.094,.27+noise(seed+.561)*.08)
        if seat:
            backbone.box(ash,0,.435,d*.5+.236,w*.678,.092,.531,q)
            backbone.box(steel,0,.203,d*.5+.177,w*.539,.413,.286,q)
            light.box(glow,0,.38,d*.5+.461,w*.661,.034,.036,q)
    for i in range(5):
        bed(10.16-5.12*i,-10.414,5.033,2.844,0.,i+21,i in (1,2,4))
    for side in (-1,1):
        for j in range(3):
            if side==1 and j==2:continue
            bed(side*14.218,-5.578+5.703*j,5.623,2.14,-side*pi*.5,7+j+side,side<0 or j==1)
    bed(2.,10.121,12.111,1.516,0,31,False,True)
    bed(-5.82,10.121,3.162,1.516,0,54)
    bed(-1.41,3.161,4.797,1.182,0,43)
    bed(2.69,3.161,3.313,1.347,0,48)
    bed(.689,-3.634,5.814,.91,0.,71)
    bed(-2.46,-2.839,2.628,.662,0.,45)




