"""Marina Bay • The Helix. All dimensions in metres.
Six outer and five inner duplex steel chords follow a curved plan. Each
2.71 m station shares one compression hoop and a transverse deck beam.
The viewing platforms occupy the four transverse OpenStreetMap spurs.
"""
from pathlib import Path
import sys,bisect,functools
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *
info=json.loads((folder/'helix-survey.json').read_text())
axis=info['axis']
frame=surface('Duplex steel 1.4462',0xCBD1CD,2,.287,.565)
hard=surface('Brushed steel bands',0xA4AEAF,2,.267,.606)
trim=surface('Polished steel bolt',0xD8DEDB,2,.217,.568)
web=surface('Steel tension links',0x717D80,2,.338,.462)
bank=surface('Marine concrete',0x9E998F,12,.746,.022)
base=surface('Weathered granite',0x756F66,25,.698,.021)
tile=surface('Sandblasted concrete deck',0xB8B1A9,26,.719,.015)
pale=surface('Precast slab',0xBEB9AF,26,.677,.017)
fillet=surface('Movement joint',0x474747,2,.548,.169)
steelBlue=surface('Curved fritted glass',0x77AAB7,2,.186,.223)
veil=surface('Stainless shade mesh',0x91A5AD,2,.361,.437)
pane=surface('Stainless balustrade mesh',0x889495,2,.493,.329)
teak=surface('Sealed hardwood trim',0x8F7053,14,.419,.042)
circle=surface('Recessed shade',0x323835,2,.312,.354)
adenine=surface('Adenine • Thymine',0xD65D3D,2,.253,.098)
cytosine=surface('Cytosine • Guanine',0x65B77D,2,.267,.126)
tau=pi*2
deckY=8.2
chain=[0]
for a,b in zip(axis,axis[1:]):chain.append(chain[-1]+hypot(a[0]-b[0],a[1]-b[1]))
length=chain[-1]
# A Hermite spine removes sudden kinks at the source line vertices.
@functools.lru_cache(None)
def plan(s):
    i=max(0,min(len(axis)-2,bisect.bisect(chain,s)-1))
    a,b=axis[i:i+2]
    p=axis[max(0,i-1)];q=axis[min(len(axis)-1,i+2)]
    ds=chain[i+1]-chain[i];t=(s-chain[i])/ds
    u=ds/(chain[i+1]-chain[max(0,i-1)])
    v=ds/(chain[min(len(chain)-1,i+2)]-chain[i])
    return tuple(mix(A,B,t*t*(3-2*t))+(B-P)*u*t*(1-t)**2-(Q-A)*v*(t*t)*(1-t)
                 for P,A,B,Q in zip(p,a,b,q))
@functools.lru_cache(None)
def tangent(s):
    x,z=plan(s-.074);a,b=plan(s+.074)
    d=hypot(x-a,z-b)
    return ((b-z)/d,(x-a)/d)
def elevation(z):
    a=clamp((z+147.125)/30)
    b=clamp((144.875-z)/28.3)
    t=min(a,b)
    # Filleted grade transitions at the approaches. At the south end the
    # last level section is prolonged to clear the fourth observation bay.
    e=.097
    if t<e:w=t*t/(2*e)
    elif t>1-e:w=1-e-(1-t)**2/(2*e)
    else:w=t-e*.5
    return 2.065+6.135*w/(1-e)
def at(s,x=0,y=0):
    X,Z=plan(s);a,b=tangent(s)
    return X+x*a,elevation(Z+x*b)+y,Z+x*b
def pivotAt(s):
    x,z=plan(s);a,b=tangent(s)
    return pivot(x,deckY,z,atan2(b,a))
def distanceTo(s,pt):
    x,z=plan(s)
    return hypot(pt[0]-x,pt[1]-z)
closest=[min((.1*q for q in range(int(length*10))),key=lambda s:distanceTo(s,pt)) for pt in info['bays']]
# Best-fit repeating bays hold the two opposed spirals at equal phase
# where a portal is needed through them. Unequal pitch by strand count.
pitch=(closest[3]-closest[0]+.32)/3
first=sum(closest)/4-pitch*1.5-.181
stops=[first+pitch*k for k in range(4)]
coils=pitch/6
interval=coils/4
origin=first-17.5*interval
stop=origin+103*interval
print('The Helix',closest,'pitch',pitch,'stations',stops,'length',stop-origin)
outer=Kit('The Helix / six major and five minor tubes')
bracing=Kit('The Helix / compression hoops and transverse girders',1160)
joints=Kit('The Helix / tension links and gussets',561,False)
shades=Kit('The Helix / laminated glass visors',1260,False)
mesh=Kit('The Helix / overhead stainless mesh',1150,False)
clamps=Kit('The Helix / canopy structural glazing rails',618,False)
panel=Kit('The Helix / precast deck and steel stringers')
rails=Kit('The Helix / handrails, brackets and nosings',764,False)
perforated=Kit('The Helix / rail infill',536,False)
pucks=Kit('The Helix / paired nucleotide inlays',289,False)
pods=Kit('The Helix / viewing bays and eastern link')
feet=Kit('The Helix / tripod supports and pile caps')
minute=Kit('The Helix / drainage, deck seams and steel shoes',313,False)
def volume(low,high,p):
    barriers.append([round(low,3),round(high,3),[[round(x,3),round(z,3)] for x,y,z in p]])
def sweep(kit,c,n,r,fn,sides=6):
    # Parallel-transport rings through the full length. There are no
    # open elbows or duplicated end caps in the continuous tubes.
    centres=[Vector(fn(j/n)) for j in range(n+1)]
    a=Vector((1,0,0));frames=[]
    for j,o in enumerate(centres):
        t=(centres[min(n,j+1)]-centres[max(0,j-1)]).normalized()
        b=t.cross(a)
        if b.length<.0001:b=t.cross(Vector((0,1,0)))
        b.normalize()
        a=b.cross(t).normalized()
        frames.append((o,a,b))
    def ring(u,v):
        o,a,b=frames[round(n*v)];t=u*tau
        return tuple(o+r*(cos(t)*a+sin(t)*b))
    kit.patch(c,sides,n,ring)

def spiral(s,q,a,r=None):
    major=q==6
    R=5.4 if major else 4.7
    if r is None:r=R
    x,z=plan(s);nx,nz=tangent(s)
    # Both circles are tangent below the walkway. Keep them circular
    # on the inclined approaches while the deck follows its own grade.
    return (x+nx*r*sin(a),elevation(z)+R-1.312-r*cos(a),z+nz*r*sin(a))
def phase(s,q,k):
    return tau*(k+.5+(s-first)/coils*(1 if q==6 else -1))/q
def hoop(s,a):
    x,y,z=spiral(s,6,a,5.06)
    return (x,y-.34,z)
def skeleton():
    for q in (6,5):
        for k in range(q):
            def point(u):
                s=mix(origin,stop,u)
                return spiral(s,q,phase(s,q,k))
            sweep(outer,frame,206,.1365,point,7)
            for u in (0,1):
                outer.rod(trim,point(u),point(mix(u,1-u,.00028)),.143,.143,7,True)
    for j in range(104):
        s=origin+j*interval
        # Polygonal hoops and diagonal ties sit in the annular space
        # between the counter-wound chords.
        pts=[]
        for q in (6,5):
            for k in range(q):pts.append((phase(s,q,k)%tau,q))
        pts.sort()
        ring=[hoop(s,a) for a,q in pts]
        for k,(a,q) in enumerate(pts):
            r=ring[k];v=spiral(s,q,a)
            previous=pts[k-1][0]-(tau if k==0 else 0)
            if a-previous>.679:
                mid=hoop(s,(previous+a)*.5)
                bracing.rod(hard,r,mid,.068,.068,4)
                bracing.rod(hard,mid,ring[k-1],.068,.068,4)
            else:
                bracing.rod(frame,r,ring[k-1],.068,.068,4)
            joints.rod(web,r,v,.052,.049,4)
            if q==5 and j%2==0 and a-previous<.676:
                joints.rod(web,v,spiral(s,pts[k-1][1],previous),.036,.036,3)
        for side in [-1,1]:
            a=at(s,side*3.53,-.367);b=at(s,side*.018,-.414)
            bracing.rod(web,a,b,.287,.297,4)
            joints.rod(frame,at(s,side*3.317,-.464),at(s,side*2.268,-.841),.125,.177,5)
            if j%2==0:
                joints.rod(hard,at(s,side*.081,-.819),at(s,side*2.727,-.842),.097,.084,4)
def visors():
    # Two interleaved layers. Each five-strand bay carries a subtly
    # sloping fan of laminated glass with a finer steel sun screen above.
    def skin(u,v,r):
        return spiral(u,5,pi+v,r)
    for j in range(26):
        s0=origin+coils*j
        for half in range(2):
            a=s0+coils*.5*half
            if a>stop-.18:break
            b=min(a+coils*.5,stop)
            def tilePoint(u,v,r=4.553):
                s=mix(a,b,u)
                edge=sin(pi*(s-s0)/coils)
                centre=.132+.395*sin((s-s0)/coils*tau+.59)
                spread=.467+.307*edge
                angle=centre+(2*v-1)*spread
                return skin(s,angle,r)
            shades.patch(steelBlue,3,6,tilePoint)
            for t in (0,1):
                clamps.rail(steel,3,.048,lambda u:tilePoint(u,t),4)
            for t in (0,.5):
                clamps.rail(trim,6,.041,lambda v:tilePoint(t,v),4)
            def fret(u,v):
                s=mix(a,b,u)
                edge=sin(pi*(s-s0)/coils)
                width=.275+.253*edge
                shift=-.558+.194*cos((s-s0)/coils*tau+.467)
                return skin(s,shift+width*(2*v-1),4.628)
            mesh.patch(veil,3,5,fret)
            clamps.rail(hard,3,.039,lambda u:fret(u,0),4)
            clamps.rail(hard,3,.039,lambda u:fret(u,1),4)
            for q in (0,.5):
                s=mix(a,b,q)
                for v in (0,1):
                    pt=tilePoint(q,v)
                    x,z=plan(s)
                    nx,nz=tangent(s)
                    theta=atan2(nx*(pt[0]-x)+nz*(pt[2]-z),elevation(z)+3.388-pt[1])
                    clamps.rod(hard,pt,hoop(s,theta),.047,.066,4)

WIDTH=3.042
WALK=2.873
throat=1.322
def balustrade(fn,n,brace=1):
    # Individual posts, a rolled stainless handrail, infill screen,
    # lower rub rail, kerb and a continuous physical edge for the player.
    for r,y,c,k in [(.057,1.144,trim,6),(.034,1.031,hard,4),(.039,.264,frame,4)]:
        sweep(rails,c,n,r,lambda t:fn(t,y,0),k)
    perforated.patch(pane,n,1,lambda u,v:fn(u,.287+.709*v,0))
    panel.patch(hard,n,1,lambda u,v:fn(u,.141-.219*v,0),False)
    panel.patch(web,n,1,lambda u,v:fn(u,.141,.108*v),False)
    for j in range(n+1):
        t=j/n
        rails.rod(web,fn(t,-.042,0),fn(t,1.146,0),.043,.04,4)
        if j%brace==0:
            minute.rod(hard,fn(t,.074,.215),fn(t,1.015,.034),.043,.035,4)
            minute.rod(trim,fn(t,.108,0),fn(t,.195,0),.081,.076,5)
        if j:
            a,b=(j-1)/n,t
            p=[fn(a,0,-.069),fn(b,0,-.069),fn(b,0,.069),fn(a,0,.069)]
            volume(min(q[1] for q in p)-.055,max(q[1] for q in p)+1.143,p)
def marker(s,q,letter):
    colour=adenine if letter in 'AT' else cytosine
    x=2.315*q
    r=.189
    def lens(t,y,r):return at(s+sin(t)*r,x+r*cos(t),y)
    pucks.patch(hard,16,1,lambda u,v:lens(tau*u,.018,r-.028*v))
    pucks.polygon(circle,*[lens((1-j/16)*tau,.019,r-.021) for j in range(16)])
    def strike(a,b):
        ax,az=a;bx,bz=b
        d=.013/hypot(ax-bx,az-bz)
        px=(az-bz)*d;pz=(bx-ax)*d
        pucks.polygon(colour,at(s-az-pz,x+ax+px,.034),at(s-bz-pz,x+bx+px,.034),
            at(s-bz+pz,x+bx-px,.034),at(s-az+pz,x+ax-px,.034))
    if letter=='T':
        strike((0,-.105),(0,.091));strike((-.072,.09),(.072,.09))
    if letter=='A':
        strike((-.069,-.09),(0,.104));strike((.069,-.09),(0,.104))
        strike((-.051,-.029),(.051,-.029))
    if letter in 'GC':
        def c(t):
            a=.604+t*(tau-1.208)
            return .083*cos(a),.103*sin(a)
        for j in range(10):strike(c(j/10),c((j+1)/10))
        if letter=='G':
            strike(c(1),(.077,0));strike((.077,0),(.014,0))
def deck():
    # Keep the whole concrete deck under the steel treads. With the OSM
    # centre line retained for routing, its original two-metre path is
    # replaced by the physical six-metre bridge on both approaches.
    section=[0,origin]+[origin+i*interval for i in range(1,104) if origin+i*interval<length]+[length]
    section=sorted(set(section+[j*2.59 for j in range(1,int(origin/2.59)+1)]))
    for j,(a,b) in enumerate(zip(section,section[1:])):
        n=max(1,ceil((b-a)/1.45))
        panel.patch(tile if j%3 else pale,n,2,lambda u,v:at(mix(a,b,u),WIDTH*(2*v-1),.004),False)
        panel.patch(bank,n,1,lambda u,v:at(mix(a,b,u),WIDTH*(1-2*v),-.482),False)
        delta=.016 if j%6 else .032
        minute.patch(fillet,1,1,lambda u,v:at(a+u*delta,WIDTH*(1-2*v),.018),False)
        for side in (-1,1):
            panel.patch(base,n,1,lambda u,v:at(mix(a,b,u),WIDTH*side,-.512*v),False)
            panel.patch(hard,n,1,lambda u,v:at(mix(a,b,u),WIDTH*side,-.092-.123*v),False)
            rails.patch(base,n,1,lambda u,v:at(mix(a,b,u),side*(2.513+.34*v),.017),False)
            minute.patch(web,n,1,lambda u,v:at(mix(a,b,u),side*(2.516+.029*v),.028),False)
            minute.patch(steel,n,1,lambda u,v:at(mix(a,b,u),side*(1.614+.022*v),.021),False)
            for u in [.16,.37,.58,.79]:
                minute.patch(fillet,1,1,lambda m,v:at(mix(a,b,u)+m*.051,side*(2.607+.138*v),.031),False)
        if j%2==1 and a>origin:
            pair=['AT','GC','TA','CG','AT','TA','GC'][j%7]
            for side,char in zip((-1,1),pair):marker(a+.539,side,char)
        if min(at(a)[1],at(b)[1])>deckY-.01:
            volume(deckY-.503,deckY,[at(a,-WIDTH),at(b,-WIDTH),at(b,WIDTH),at(a,WIDTH)])
    for side in (-1,1):
        prev=0
        for portal in (stops if side<0 else [stops[2]])+[length+throat]:
            end=portal-throat
            count=max(2,round((end-prev)/1.422))
            balustrade(lambda t,y,d:at(mix(prev,end,t),(WALK+d)*side,y),count,2)
            prev=portal+throat
    for s in [0,length]:
        for side in [-1,1]:
            a=at(s,side*WALK,-.066);b=at(s,side*WALK,1.227)
            panel.rod(trim,a,b,.107,.079,8,True)
            rails.rod(fillet,at(s,side*WALK,1.042),at(s,side*WALK,1.117),.083,.083,8)
def bays():
    for j,s in enumerate(stops):
        p=pivotAt(s)
        # Oval balcony with two tangential approaches to the main path.
        def oval(t,y=0,d=0):
            a=mix(.239,tau-.239,t)
            return p(-8.39+(3.619+d)*cos(a),y,(5.594+d)*sin(a))
        def neck(t,q,y=0,d=0):
            return blend(at(s+q*(throat+d),-WALK,y),oval(0 if q==1 else 1,y,d),t)
        def across(u,v,h):return blend(neck(u,-1,h),neck(u,1,h),v)
        for c,y in [(pale,.009),(base,-.519)]:
            pods.patch(c,3,1,lambda u,v:across(u,v if y>0 else 1-v,y),False)
        volume(deckY-.471,deckY,[across(0,0,0),across(0,1,0),across(1,1,0),across(1,0,0)])
        for side in [-1,1]:
            pods.patch(hard,1,1,lambda u,v:neck(u,side,-.519*v),False)
            balustrade(lambda t,y,d:neck(t,side,y,d),2)
        # The podium rests on radial projecting floor beams.
        for k in range(42):
            a,b=k/42,(k+1)/42
            pods.polygon(pale if k%3 else tile,p(-8.39,.009,0),oval(b,.009),oval(a,.009))
            pods.polygon(base,p(-8.39,-.508,0),oval(a,-.508),oval(b,-.508))
            pods.polygon(hard,oval(a,-.511),oval(a),oval(b),oval(b,-.511))
            if k%3==0:
                pods.rod(frame,p(-7.65,-.999,0),oval(a,-.463),.327,.086,5)
                minute.rod(hard,p(-8.39,.018,0),oval(a,.018),.017)
        # Cap the short chord between the neck and the ellipse.
        pods.polygon(pale,p(-8.39,.009,0),oval(0,.009),oval(1,.009))
        pods.polygon(base,p(-8.39,-.508,0),oval(1,-.508),oval(0,-.508))
        volume(deckY-.535,deckY,[oval(k/42) for k in range(43)])
        balustrade(oval,26)
        for r,c in [(1.725,web),(1.783,hard),(2.626,hard)]:
            minute.patch(c,36,1,lambda u,v:p(-8.39+(r+.029*v)*cos(tau*u),.022,(r+.029*v)*sin(tau*u)))
        # Two concrete plinths and six inclined stainless legs.
        for q in [-1,1]:
            x=-6.881 if q<0 else 3.185
            foot=p(x,-deckY,0)
            def drum(t,h,r):return p(x+r*cos(t),h-deckY,1.29*r*sin(t))
            for c,low,high,r,r2 in [(bank,-13.64,.633,1.528,1.472),(base,.632,.838,1.511,1.511),(bank,.838,.948,1.517,1.384)]:
                feet.patch(c,13,1,lambda u,v:drum(tau*u,mix(low,high,v),mix(r,r2,v)))
            feet.polygon(bank,*[drum(tau*k/13,.948,1.384) for k in range(13)])
            volume(-13.6,.951,[drum(tau*k/10,.01,1.515) for k in range(10)])
            for dx,dz in [(-1.74*q,0),(.506*q,3.724),(.506*q,-3.724)]:
                # The third leg of either tripod reaches towards the bay.
                bottom=p(x+dx*.147,.849-deckY,dz*.14)
                top=p(x+dx,-.754,dz)
                feet.rod(frame,bottom,top,.391,.294,8)
                minute.rod(web,bottom,blend(bottom,top,.19),.423,.412,8)
                minute.rod(steel,blend(bottom,top,.184),blend(bottom,top,.25),.438,.414,8)
                bracing.rod(hard,blend(bottom,top,.932),top,.422,.417,6,True)
                feet.rod(web,top,p(dx*.8,-.646,dz*.26),.298,.389,6)
                # Narrow collision segments preserve boat clearance.
                for k in range(2):
                    a,b=k/2,(k+1)/2
                    C=blend(bottom,top,(a+b)/2)
                    ab=atan2(top[2]-bottom[2],top[0]-bottom[0])
                    L=hypot(top[0]-bottom[0],top[2]-bottom[2])*.254+.35
                    P=pivot(*C,ab)
                    volume(mix(bottom[1],top[1],a),mix(bottom[1],top[1],b),
                        [P(-L,0,-.351),P(L,0,-.351),P(L,0,.351),P(-L,0,.351)])

def spur():
    s=stops[2];X,Z=info['link']
    right=X-1.01
    left=at(s,WALK)[0]
    def point(t,u,h=0):
        x0,_,z0=at(s+u,WALK)
        x=mix(x0,right,t)
        y=deckY+1.165*clamp((x-left)/(right-left))
        return x,y+h,mix(z0,Z+u,t)
    for c,y in [(tile,.008),(hard,-.411)]:
        pods.patch(c,6,2,lambda u,v:point(u,(1-v*2)*throat*(1 if y>0 else -1),y))
    for q in [-1,1]:
        balustrade(lambda t,y,d:point(t,q*(throat+d),y),5)
        pods.patch(hard,5,1,lambda u,v:point(u,q*throat,-.411*v))
    for t in [.14,.28,.42,.56,.70,.84]:
        rails.rod(web,point(t,-throat,.021),point(t,throat,.021),.016)
    return [left,right]
def render():
    from render import photography,camera
    for c,opacity in ((pane,.214),(steelBlue,.478),(veil,.619)):
        materials[c].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=opacity
    water=surface('Context / Marina reservoir',0x536D71,0,.226,.236)
    quays=Kit('Context / water and embankment',export=False)
    quays.box(water,0,-.387,0,3200,.774,3200)
    quays.box(bank,-29,.627,156,102,2.745,69)
    quays.box(bank,-31,.627,-163,108,2.745,77)
    quays.finish();photography()
    points=[]
    for name,a,b,f in shots:points.append((name,camera(name,a,b,f)))
    scene.camera=points[0][1]
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'The Helix.blend'),compress=True)
    names=next((s.split('=')[1].split(',') for s in sys.argv if s.startswith('--views=')),[p[0] for p in points])
    for name,cam in points:
        if name not in names:continue
        scene.camera=cam;scene.render.filepath=str(out/('cycles-'+name+'.png'))
        bpy.ops.render.render(write_still=True)
shots=[
 ('helix',(-189.1,43.6,67.1),(-13.4,9.8,17.6),51),
 ('tube',at(126,.71,1.68),at(147,-.63,3.216),68),
 ('helixBay',at(stops[1]-3.92,-10.486,1.68),at(stops[1]+3.47,-3.019,2.476),65),
 ('helixBoat',(-19,2.98,32),(9.83,9.667,-7),54),
 ('helixNorth',at(15,.305,1.683),at(39,-.71,2.844),62),
 ('helixSouth',at(length-8,.117,1.721),at(length-29,.441,2.431),59),
 ('helixLink',at(stops[2],-.332,1.682),(18.625,10.38,50.375),69)]
skeleton();visors();deck();bays();link=spur()
export('helix',extra={'piers':[[*plan(s),*tangent(s)] for s in stops],'link':link,'photos':shots})
if '--preview' in sys.argv or '--final' in sys.argv:render()
