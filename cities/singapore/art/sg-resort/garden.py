"""Cooled conservatories, arrival plaza and canopies at Gardens by the Bay.

Model origin is 1,900 m west and 1,000 m north of the atlas origin. The
loops in garden-survey.json are baked from the same OSM records used by
the streets. The two ends of a rib land on opposite sides of a loft,
so the shell, the sloping arches, the cables and the panels all coincide.
"""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *
plan=json.loads((folder/'garden-survey.json').read_text())
pane=[surface('Horticultural glazing • %d'%i,c,20,.204,.485) for i,c in enumerate([
    0x47615E,0x395657,0x4B6561,0x4B6261,0x415A5C,0x435E5C,0x455957,0x4E625E])]
aluminium=surface('Thermally broken glass frame',0xA7B1B1,2,.34,.42)
cable=surface('Stainless suspension cable',0x7B8B8B,2,.24,.61)
porcelain=surface('Arched box section',0xECEEE5,0,.31,.13)
fabric=surface('Retractable sail',0xF2ECDD,0,.612,.022)
perforated=surface('Rib wind baffle',0xBEBBAE,2,.38,.27)
panel=surface('Pavilion substrate',0x374747,16,.16,.29)
sign=surface('Wayfinding enamel',0x263E3C,2,.27,.156)
corten=surface('Canopy underside',0xA16C40,3)
turf=surface('Grass verge',0x53733C,5)
def walk(loop):
    table=[0]
    for a,b in zip(loop,loop[1:]):
        table.append(table[-1]+hypot(a[0]-b[0],a[1]-b[1]))
    def pos(u):
        f=clamp(u)*table[-1]
        j=0
        while f>table[j+1] and j<len(loop)-2:j+=1
        t=(f-table[j])/(table[j+1]-table[j])
        v=(j+t)/(len(loop)-1)
        return spline(loop,v)
    return pos
def volume(bot,top,ring):
    barriers.append([round(bot,3),round(top,3),[[round(x,3),round(z,3)] for x,y,z in ring]])
def circle(center,r,n=8):
    x,y,z=center
    return [(x+r*cos(tau*j/n),0,z+r*sin(tau*j/n)) for j in range(n)]
def pier(batch,a,b,d):
    batch.rod(slate,a,(a[0],.33,a[2]),d*1.37,d*1.33,9,True)
    batch.rod(cool,(a[0],.321,a[2]),b,d,d*.897,9)
    volume(-.1,b[1],circle(a,d))
def greenhouse(cloud):
    name='Cloud Forest' if cloud else 'Flower Dome'
    base=Kit(name+' / solar glazing and conical compression ribs')
    frames=Kit(name+' / high-tensile connections and shade supports',766,False)
    slender=Kit(name+' / aluminium glazing bars',542,False)
    near=Kit(name+' / ball joints, bolts and fins',183,False)
    low=Kit(name+' / sand-coloured plinth and access portals',440)
    outline=plan['cloud' if cloud else 'flower']
    # Surveyed feet of the ribs. Neither footprint is an ellipse. Both
    # turn towards the entrance. The arcs on the north face are much
    # longer and shallower than the sectors behind the ticket concourse.
    if cloud:
        water=walk([outline[0],*outline[25:10:-1]])
        land=walk(outline[:12])
        bays=13;panels=44;rise=54.0;bias=.179
    else:
        water=walk([outline[0],*outline[19:10:-1]])
        land=walk([outline[0],*outline[1:8],outline[9],outline[10],outline[11]])
        bays=17;panels=49;rise=35.0;bias=.136
    n=bays*4
    def size(u):return max(0,sin(pi*u))**.547
    def axis(u):
        a,b=water(u),land(u)
        ax,az=a[0]-b[0],a[1]-b[1]
        length=hypot(ax,az)
        return (ax/length,0,az/length) if length>.01 else (.423,0,-.906)
    def point(u,v,plus=0):
        a,b=water(u),land(u)
        t=pi*v
        e=sin(t)
        # The oblique toroidal section leans back from the reservoir.
        # Use a shallower slope on the waterfront side and return over
        # the box piers before passing through the rear line of bearings.
        f=.5-.5*cos(t)+bias*e
        x,z=blend(a,b,f)
        r=size(u)
        h=3.49+e*r*(rise-3.49)
        if plus:
            l=cos(t)*(1.31 if cloud else .849)
            m=(.5*e+bias*cos(t))*2
            d=max(.0001,hypot(l,m))
            ax,_,az=axis(u)
            x+=plus*l*ax/d;z+=plus*l*az/d;h+=plus*m/d
        return (x,h,z)
    def tint(u,v):
        i=int(u*n);j=int(v*panels)
        return pane[min(7,int(7.95*noise(73*i+89*j+(29 if cloud else 43))))]
    # Flower Dome uses 17 bays of four panes by 49 rows, giving the
    # published total of 3,332 glazing panels. The exact panel families
    # and the seam locations are an architectural reconstruction.
    base.patch(tint,n,panels,point)
    # Splayed steel box sections have a broad reflective extrados and a
    # shadowed liner. The glass stays physically separate from each arch.
    for j in range(bays):
        u=(j+.5)/bays
        growth=size(u)
        ax=Vector(axis(u))
        cross=Vector((-ax.z,0,ax.x))
        def midline(v):
            pad=(.311+(4.165 if cloud else 4.38)*growth)*sin(pi*v)**.91
            return Vector(point(u,v,pad+.466))
        def frame(v):
            p=midline(v)
            tangent=(midline(min(1,v+.002))-midline(max(0,v-.002))).normalized()
            outward=tangent.cross(cross).normalized()
            return p,outward
        def profile(v,s,h):
            p,outward=frame(v)
            return tuple(p+cross*(s*.549)+outward*(h*.744))
        for (s,h),(w,k),c in [
            ((-1.,1.),(1.,1.),porcelain),((1.,1.),(.496,-1.),bright),
            ((.496,-1.),(-.496,-1.),zinc),((-.496,-1.),(-1.,1.),porcelain)]:
            base.patch(c,36,1,lambda v,a:profile(v,mix(s,w,a),mix(h,k,a)))
        for s in [-1,1]:
            frames.rail(pearl,36,.072,lambda v:profile(v,s,.947))
        for v in [0,1]:
            foot=midline(v)
            x,y,z=foot
            p=pivot(x,0,z,atan2(cross.z,cross.x))
            base.box(porcelain,0,1.131,0,1.442,4.931,1.651,p)
            frames.box(steel,0,2.324,0,1.569,.213,1.72,p)
            low.box(slate,0,.381,0,2.179,1.243,2.312,p)
            near.box(zinc,0,.963,0,1.978,.171,2.142,p)
            for s in [-1,1]:
                low.rod(cool,p(s*.817,.981,.465),p(s*.489,3.56,.296),.111,.084,6)
                for a in [-1,1]:
                    near.rod(steel,p(s*.853,1.02,a*.926),p(s*.853,1.137,a*.926),.067,.076,6,True)
            volume(-.13,3.554,[p(-.806,0,-.827),p(.806,0,-.827),p(.806,0,.827),p(-.806,0,.827)])
        count=12 if cloud else 11
        for k in range(count):
            v=(k+.5)/count
            a=profile(v,0,-.91)
            frames.rod(perforated,a,point(u,v,.031),.081,.076,4)
            for s in [-1,1]:
                frames.rod(cable,a,point(u,(k+.5+.5*s)/count,.086),.045,.043,3)
                near.rod(cool,profile(v,s*.448,-.666),point(u+s*.55/n,v,.053),.041,.034,3)
            near.rod(jamb,profile(v,-.51,-.843),profile(v,.51,-.843),.138,.135,7,True)
        # A subset of the triangular sunshades is deployed. They sit on
        # their own guide cables and are slightly dished between supports.
        if j in ((2,3,5,7,8,9,10) if cloud else (2,3,4,5,8,9,11,12,13,14)):
            v0=.405+.171*noise(j+11)
            v1=v0+.196+.127*noise(j+7)
            for s in [-1,1]:
                def sail(u0,v):
                    delta=(1-v)*.079+(.037+.125*(1-v))*(1-u0)
                    u1=u+s*(.466-.402*v)*u0/bays
                    return point(u1,mix(v0,v1,v),.328+delta)
                frames.patch(fabric,3,9,sail)
                slender.rail(steel,9,.051,lambda v:sail(.978,v))
    # Physical glazing splines follow every vertex of the corresponding
    # curved pane. Metal reveals therefore keep depth at grazing angles.
    for i in range(1,n):
        u=i/n
        w=.00044+.00012*(i%4==2)
        slender.patch(aluminium,1,panels,lambda a,v:point(u+(a-.5)*w,v,.047))
    for j in range(1,panels):
        v=j/panels
        slender.patch(cool,n,1,lambda u,a:point(u,v+(a-.5)*.000627,.051))
    for side in [0,1]:
        def wall(u,h):
            x,y,z=point(u,side)
            return (x,h,z)
        base.patch(panel,n,1,lambda u,k:wall(u,-.81+4.363*k))
        base.patch(steel,n,1,lambda u,k:wall(u,-.716+1.288*k))
        for k,h in enumerate([.572,3.178,3.47]):
            frames.rail(sand if k==0 else aluminium,n,.135,lambda u:wall(u,h))
        for i in range(1,n):
            u=i/n
            frames.rod(cool,wall(u,-.163),wall(u,3.58),.087,.081,4)
        for i in range(bays):
            if i%4 not in (1,2) or side==1:continue
            def duct(u,h,d):
                f=(i+.643+u*.661)/bays
                x,y,z=wall(f,h)
                ax,_,az=axis(f)
                return x+d*ax,y,z+d*az
            low.patch(grate,4,1,lambda u,v:duct(u,.385+2.747*v,.123))
            for row in range(14):
                near.patch(steel,4,1,lambda u,v:duct(u,.478+.192*row+.11*v,.251-.087*v))
            for row in range(5):
                low.rod(cool,duct(row*.25,.381,.213),duct(row*.25,3.19,.213),.083)
        # Low planting between the reinforced concrete footings.
        for j in range(bays*2):
            u=(.112+j*.473)/bays
            x,_,z=point(u,side,1.276)
            if side and ((cloud and u<.28) or (not cloud and u>.64)):continue
            if not side and j%4!=0 and .08<u<.94:
                palms.append([round(x,2),-.083,round(z,2),5,1.41+.362*noise(j),1.31+.649*noise(j+97)])
    # Stacked roof profiles sample the structural section in six bands.
    # The footpath at the perimeter remains usable beneath the eaves.
    volume(-.23,3.483,[(x,0,z) for x,z in outline])
    for j in range(13):
        a,b=j/13,(j+1)/13
        for i in range(6):
            l,r=i/6,(i+1)/6
            f=(a+b)*.5;g=(l+r)*.5
            border=[point(a,l),point(f,l),point(b,l),point(b,r),point(f,r),point(a,r)]
            peak=max(p[1] for p in border+[point(f,g)])
            volume(3.465,peak,border)

def bank():
    bed=Kit('Waterside / terraced planting beds and ground cover',523,False)
    for k,(x,z) in enumerate(plan['bank']):
        if k%13==0:continue
        broad=noise(k*29)>.451
        w=.431+.427*noise(k+53)
        h=.451+.463*noise(k+25)
        palms.append([x,.035,z,1 if broad else 3,w,h])
        radius=(.504 if broad else .272)*w
        volume(-.1,6.787*h,circle((x,0,z),radius))
        bed.rod(shade,(x,-.133,z),(x,.066,z),1.562,1.332,9,True)
        for i in range(6):
            a=k+i*2.39
            r=.72+.71*noise(k*7+i)
            palms.append([round(x+cos(a)*r,3),.02,round(z+sin(a)*r,3),5,
                          .851+.521*noise(k+i),.57+.783*noise(k+4*i)])


def trellis():
    ring=plan['trellis']
    main=Kit('The Canopy / covered garden concourse and projecting bays')
    beams=Kit('The Canopy / radial framing and timber soffits',502)
    details=Kit('The Canopy / counters and door furniture',203,False)
    def height(x,z):
        return 9.438-.032*z+.591*cos((x+.42*z-53)*.109)
    def on(x,z,d=0):return x,height(x,z)+d,z
    def canopy(c,d):
        edges=[Vector((x,-z,0)) for x,z in ring]
        for tri in tessellate_polygon([edges]):
            q=[ring[i] if isinstance(i,int) else (i.x,-i.y) for i in tri]
            def subdivide(a,b,c,steps):
                if not steps:
                    main.polygon(mat,on(*a,d),on(*b,d),on(*c,d))
                    return
                ab,ac,bc=blend(a,b,.5),blend(a,c,.5),blend(b,c,.5)
                for t in [(a,ab,ac),(ab,b,bc),(ac,bc,c),(ab,bc,ac)]:
                    subdivide(*t,steps-1)
            mat=c;subdivide(*q,2)
    canopy(zinc,0);canopy(corten,-.52)
    for j,b in enumerate(ring):
        a=ring[j-1]
        def edgepoint(u,v):
            x,z=blend(a,b,u)
            return on(x,z,-.52*v)
        main.patch(bright,4,1,edgepoint)
        beams.rail(pearl,4,.142,lambda u:edgepoint(u,.184),5)
        beams.rail(steel,4,.119,lambda u:edgepoint(u,.882),5)
    volume(7.003,10.522,[(x,0,z) for x,z in ring])
    def sliceAt(z):
        hits=[]
        for j,(x,r) in enumerate(ring):
            w,t=ring[j-1]
            if (z<r)!=(z<t):hits.append(x+(w-x)*(z-r)/(t-r))
        return sorted(hits)
    for j in range(58):
        z=-41.99+j*2.103
        hits=sliceAt(z)
        for a,b in zip(hits[::2],hits[1::2]):
            if b-a<.47:continue
            beams.rail(cool,4,.088,lambda u:on(mix(a,b,u),z,.058))
            beams.rail(pearl,4,.166,lambda u:on(mix(a,b,u),z,-.588))
            if j%3==0:
                for k in range(round((b-a)/2.95)):
                    p=on(a+1.041+2.95*k,z,-.791)
                    details.rod(lamp,p,(p[0],p[1]-.049,p[2]),.178,.161,7,True)
    for j,(x,z) in enumerate([
        (51.7,73.7),(55.62,58.23),(56.12,42.74),(48.19,27.52),(63.04,16.71),
        (45.32,6.52),(63.37,-1.36),(50.45,-13.34),(63.29,-24.96),(66.58,-36.14),
        (78.12,55.93),(71.65,46.136),(64.154,33.21),(30.66,-5.344),
        (22.77,15.39),(7.341,20.114),(.126,8.907),(-7.661,30.854)]):
        h=height(x,z)
        a=(x,-.387,z);b=(x,h*.742,z)
        pier(main,a,b,.229)
        for k in range(4):
            t=k*pi*.5+.785
            r=3.011 if j not in (10,11,16,17) else 2.395
            end=on(x+r*cos(t),z+r*sin(t),-.311)
            main.rod(bright,(x,h*.626,z),end,.154,.111,5)
            beams.rod(cool,(x,h*.509,z),blend(b,end,.661),.084,.058,5)
    # A continuous threshold keeps the covered concourse off the grass.
    main.shaft(slate,ring,-.261,.137,tile)
    volume(0,.137,[(x,0,z) for x,z in ring])
    apron=[(-8,38),(7,14),(49,3),(67,14),(87,51),(93,67),(83,76),(67,73),
           (58,84),(49,84),(39,77),(39,65),(33,58),(21,50),(12,49),(-5,51)]
    main.shaft(slate,apron,-.16,.099,tile)
    volume(0,.099,[(x,0,z) for x,z in apron])
    for i in [8,9,10,11,12,13,14,15]:
        a=apron[i];b=apron[i-1]
        beams.rod(slate,(a[0],.058,a[1]),(b[0],.058,b[1]),.077)
    for k,shop in enumerate(plan['kiosks']):
        main.shaft(steel,shop,-.253,7.591,pebble)
        main.shaft(edge,shop,6.335,7.129,pebble)
        for i,(x,z) in enumerate(shop):
            a,b=shop[i-1]
            L=hypot(x-a,z-b)
            t=atan2(z-b,x-a)
            p=pivot(a,0,b,t)
            inside=sum((v-b)*cos(t)-(u-a)*sin(t) for u,v in shop)
            offset=-.076 if inside>0 else .076
            main.sheet(panel,0,L,.212,6.349,offset,p)
            beams.box(sand,L*.5,4.629,offset,L,.154,.224,p)
            beams.box(sand,L*.5,.341,offset,L,.118,.216,p)
            n=max(1,round(L/1.527))
            for m in range(n):
                beams.box(zinc,m*L/n,3.472,offset,.124,6.133,.241,p)
                if L>9 and m%4==1:
                    details.box(brass,(m+.064)*L/n,1.814,offset*3,.041,1.034,.122,p)
            if L>7:
                main.box(bright,L*.5,3.764,offset*6,L+.141,.254,1.256,p)
                for k0 in range(1,n,2):
                    details.rod(steel,p(L*k0/n,3.821,offset*11),p(L*k0/n,4.693,offset*2),.037)
        volume(-.122,7.65,[(x,0,z) for x,z in shop])
    for x,z,theta,label,w in [(55.364,51.123,.093,'GARDENS BY THE BAY',9.334),(33.214,1.539,-.659,'FLOWER DOME',7.514),
                               (62.022,1.631,.521,'CLOUD FOREST',8.412)]:
        t=theta+pi
        p=pivot(x,0,z,t)
        main.box(sign,0,4.344,0,w+1.182,1.297,.297,p)
        for s in [-1,1]:
            a=p(s*w*.391,4.965,0)
            beams.rod(cool,a,on(a[0],a[2],-.38),.043)
        lettering.append([label,list(p(0,4.322,-.179)),t,w,.668])
        details.box(brass,0,3.778,-.16,w+.896,.047,.045,p)
    for x,z in [(-12.33,45.13),(-2.55,48.43),(9.23,43.741),(26.03,40.133),
                (31.865,57.441),(44.137,64.364),(70.902,63.372),(79.112,71.267),
                (9.893,1.59),(35.234,-11.824),(72.621,10.418),(76.228,37.718)]:
        main.rod(slate,(x,-.319,z),(x,.764,z),1.288,1.571,15,True)
        main.rod(vines,(x,.761,z),(x,.831,z),1.532,1.51,15,True)
        main.rod(bronze,(x,.712,z),(x,.797,z),1.641,1.631,15)
        palms.append([x,.773,z,3,.531,.641+.141*noise(z)])
        for i in range(6):
            a=i*tau/6
            palms.append([x+.933*sin(a),.788,z+.933*cos(a),5,.856,1.02+.34*noise(x+i)])
        volume(0,.825,circle((x,0,z),1.584,12))
def render():
    from render import photography,camera,planting
    planting()
    ctx=Kit('Context / waterfront planting bed',export=False)
    ctx.box(mist,0,-2.012,0,7800,.249,7800)
    ctx.shaft(slate,[(-370,-201),(-81,-142),(-28,-129),(58,-86),(113,-57),(171,-14),(194,12),(216,57),(260,144),(365,603),(-515,617)],-2.569,-.044,turf)
    ctx.finish();photography()
    points=[('glasshouses',(140,74,-264),(40,18,-29),40),('orchid',(14,5,-158),(-30,15,-55),40),
            ('shells',(71,266,145),(37,15,-18),50),('forest',(249,17,-70),(128,22,21),40),
            ('trellis',(35,2.2,99),(52,9,0),47)]
    cams=[(name,camera(name,a,b,f)) for name,a,b,f in points]
    scene.camera=cams[0][1]
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Cooled Conservatories.blend'),compress=True)
    names=next((s.split('=')[1].split(',') for s in sys.argv if s.startswith('--views=')),['glasshouses','forest','shells','trellis'])
    for name,cam in cams:
        if name not in names:continue
        scene.camera=cam;scene.render.filepath=str(out/('cycles-'+name+'.png'))
        bpy.ops.render.render(write_still=True)
greenhouse(False);greenhouse(True);trellis();bank()
export('garden')
if '--preview' in sys.argv or '--final' in sys.argv:render()
