"""Two fictional twin jets, drawn from public manufacturer dimensions.
+Z runs aft from the tip of the radome, Y=0 is the contact patch.
"""
from airside_common import *
from bisect import bisect
paints=[0x13345A,0x1E6B73,0x803D43,0x18698B,0x1B395F,0x17466B,0xCB6335]
# length, span, height, body radius and centre, cabin door station,
# engine radius / off-axis distance / inlet, wing root and truck position
bodies={'longhaul':(66.8,64.75,17.05,2.98,5.725,6.21,1.93,10.9,22.315,21.7,32.987),
        'regional':(37.57,35.81,11.76,1.975,3.765,5.281,1.287,5.943,11.381,11.728,17.875)}
fanBlade=surface('Fan blade titanium',0x414F59,47,.324,.753)
fanEdge=surface('Fan blade anti-ice lip',0x57626F,47,.257,.633)
shots=[]
crafts={}
def at(ref):
    for gate,variant,(x,z),a,n,L in site['aircraft']:
        if ref==gate:return pivot(x,ground(x,z),z,a)

def profile(sections,n):
    dense=[spline(sections,j/(n*(len(sections)-1))) for j in range(n*(len(sections)-1)+1)]
    last=-1;rows=[]
    for q in dense:
        if q[0]>last:
            rows.append(q);last=q[0]
    ax=[p[0] for p in rows]
    def point(z):
        j=min(len(rows)-2,max(0,bisect(ax,z)-1))
        return blend(rows[j],rows[j+1],clamp((z-ax[j])/(ax[j+1]-ax[j])))
    return rows,point

class Aircraft:
 def __init__(self,variant,lod):
    self.variant=variant
    self.lod=lod
    self.large=variant=='longhaul'
    self.high=lod==2
    self.med=lod>=1
    (self.L,self.S,self.H,self.R,self.Y,self.door,self.E,self.gap,self.inlet,self.root,self.truck)=bodies[variant]
    self.k=Kit('Jet / '+variant+' / '+str(lod),0,lod!=0)
    self.gear=Kit('Axles / '+variant+' / '+str(lod),0,lod!=0)
    self.fuselage()
    for side in [-1,1]:
        self.wings(side)
        self.nacelle(side)
    self.fin()
    self.wheels()
    self.k.finish();self.gear.finish()

 def fuselage(self):
    k,L,Y,R=self.k,self.L,self.Y,self.R
    # The nose has a low centreline. A convex radome transitions first
    # into the low nose deck, then into the flatter cockpit crown.
    nose=R*(3.385 if self.large else 3.739)
    shape=[(0,.008,-.371,.012),(.012,.127,-.376,.103),(.042,.254,-.373,.216),
       (.134,.449,-.369,.364),(.234,.596,-.346,.498),(.291,.673,-.306,.562),
       (.357,.752,-.239,.649),(.432,.812,-.115,.793),(.531,.873,-.056,.865),
       (.628,.923,-.025,.928),(.739,.969,-.009,.973),(.863,.993,0,.993),(1,1,0,1)]
    tail=[(0.,1,0.,1.),(.121,.996,.012,.991),(.237,.978,.046,.956),(.383,.93,.113,.888),
       (.556,.821,.254,.739),(.691,.674,.381,.574),(.775,.523,.454,.451),
       (.867,.334,.539,.301),(.934,.183,.616,.178),(.982,.073,.659,.072),(1,.052,.668,.055)]
    if not self.med:shape=shape[::3];tail=[tail[j] for j in (0,3,5,7,10)]
    steps=2 if self.high else 1
    a,p=profile([(z*nose,w*R,Y+cy*R,h*R) for z,w,cy,h in shape],steps)
    b,q=profile([((.713+.287*z)*L,w*R,Y+cy*R,h*R) for z,w,cy,h in tail],steps)
    rows=a+[mixRow for mixRow in [blend(a[-1],b[0],j/11) for j in range(1,11)]]+b if self.high else a+b
    def cross(z):
        if z<=nose:return p(z)
        return q(z)
    def skin(sign,z,y,dist=0):
        _,w,cy,h=cross(z)
        return ((w*sqrt(max(.006,1-((y-cy)/h)**2))+dist)*sign,y,z)
    self.skin=skin
    def shell(u,v):
        z,w,y,h=rows[round(v*(len(rows)-1))]
        return w*sin(-u*tau),y+h*cos(-u*tau),z
    # smooth outward normals at the upper seam, brighter ivory crown
    def shade(u,v):
        f=cos(u*tau)
        return enamel if f>-.743 else pearl
    k.patch(shade,(10,18,36)[self.lod],len(rows)-1,shell)
    k.rod(carbon,(0,Y+.667*R,L-.033),(0,Y+.671*R,L+.02),R*.048,sides=8,caps=True)
    win=Y+R*.208
    for side in [-1,1]:
        def glaze(u,v,d=.079):
            # Inset trapezoids around the nose. A narrow bridge between
            # the two halves keeps the reflected windshield legible.
            edge=.628 if self.large else .653
            t=mix(.055,edge,u)*pi*.5
            z=((.319+.136*u**1.53)+(.083+.002*u)*v)*nose
            _,w,cy,h=cross(z)
            return (side*(w+d)*sin(t),cy+(h+d)*cos(t),z)
        panel=lambda u,v:glaze(u,v,.076)
        k.patch(windshield,15 if self.high else 7,6 if self.med else 2,panel)
        if self.med:
            for u in (.0,.54,.769,1.):
                k.rail(dark,4 if self.high else 1,.027 if self.large else .021,lambda v:glaze(u,v,.091))
            for v in (0,1):
                k.rail(dark if self.large else nickel,11 if self.high else 4,.026,lambda u:glaze(u,v,.091))
        # Long tapered colour sweep between glazing and lower cargo belly.
        def swash(u,v,f=.03,start=.009,end=.147):
            z=mix(self.door-.356,L*.924,u)
            y=Y+R*(-.081+.723*u**6+mix(start,end,v)*(.788+.34*sin(pi*u)))
            return skin(side,z,y,f)
        k.patch(livery,(8,16,44)[self.lod],1,swash)
        if self.med:k.patch(flash,30 if self.high else 14,1,lambda u,v:swash(u,v,.039,-.049,-.012))
        stations=[self.door,L*.276,L*.613,L*.815] if self.large else [self.door,L*.467,L*.496,L*.823]
        # Passenger panes are wrapped around the section, including at
        # the start of the tail cone. Fine outlines appear at close range.
        def hole(z,y,w,h,r,mat,d=.043):
            ring=[]
            for i in range(4):
                a=i*pi*.5
                u=1 if i in (0,3) else -1;v=1 if i in (0,1) else -1
                for t in range(3):
                    q=a+t*pi*.25
                    ring.append(skin(side,z+(w*.5-r)*u+r*cos(q),y+(h*.5-r)*v+r*sin(q),d))
            k.polygon(mat,*ring[::side])
        left=self.door+.986;right=L*.808
        count=round((right-left)/(.606 if self.large else .633))
        if self.med:
            for j in range(count+1):
                z=mix(left,right,j/count)
                if min(abs(z-pt) for pt in stations)<.836:continue
                if self.high:
                    hole(z,win,.316,.437,.141,aluminium,.031)
                    hole(z,win,.268,.382,.112,cabin,.046)
                    if (j*11)%29==6:hole(z,win+.115,.221,.126,.052,pearl,.062)
                else:
                    k.polygon(cabin,*[skin(side,z+a,win+b,.039) for a,b in [(-.134,-.195),(-.134,.195),(.134,.195),(.134,-.195)]])
        else:
            k.patch(cabin,4,1,lambda u,v:skin(side,mix(left,right,u),win+mix(-.105,.109,v),.068))
        if not self.high:continue
        for j,z in enumerate(stations):
            over=not self.large and j in (1,2)
            h=1.12 if over else 1.925
            w=.76 if over else 1.135
            y=win-(.094 if over else .375)
            # True curved doors, inset frames and a raised grab handle.
            for j0,(col,d,w0,h0) in enumerate([(dark,.059,w,h),(enamel,.082,w-.077,h-.079)]):
                k.patch(col,2,7,lambda u,v:skin(side,z+w0*(u-.5),y+h0*(v-.5),d))
            hole(z,win,.198,.292,.082,cabin,.113)
            k.rod(nickel,skin(side,z+.241,win-.191,.124),skin(side,z+.413,win-.191,.124),.039,sides=6)
            k.rod(orange,skin(side,z-.144,y+h*.368,.112),skin(side,z+.149,y+h*.368,.112),.028)
        # Original relief lettering follows the cylinder, including
        # the narrower regional hull. Readable from either side.
        glyphs={
          'S':[(.9,1),(.1,1),(0,.9),(0,.6),(.1,.5),(.9,.5),(1,.4),(1,.1),(.9,0),(0,0)],
          'T':[(0,1),(1,1),(.5,1),(.5,0)],
          'R':[(0,0),(0,1),(.8,1),(1,.87),(1,.65),(.8,.5),(0,.5),(.4,.5),(1,0)],
          'A':[(0,0),(.472,1),(.533,1),(1,0),(.849,.319),(.16,.319)],
          'I':[(.5,0),(.5,1)]}
        s=.539 if self.large else .396
        title='STRAIT';step=s*.961
        for j,ch in enumerate(title):
            z=self.door+.969+((len(title)-1-j) if side>0 else j)*step
            line=[skin(side,z+(1-u if side>0 else u)*s*.673,win+.451+h*s,.047) for u,h in glyphs[ch]]
            pipe(k,livery,line,.029 if self.large else .023)
    if self.high:
        _,w,y,h=cross(nose*.163)
        k.rail(aluminium,48,.019,lambda u: (w*sin(u*tau),y+h*cos(u*tau),nose*.163))
        for z in (.246,.632):
            k.polygon(titanium,(-.033,Y+R,L*z),(-.033,Y+R+.498,L*z+.248),(-.033,Y+R+.506,L*z+.308),(-.033,Y+R,L*z+.387))
        # Fairings above the upper fuselage.
        k.patch(pearl,14,8,lambda u,v:(.517*cos(tau*u)*sin(v*pi),Y+R-.024+.284*sin(tau*u)*sin(v*pi),.679*L+1.312*cos(v*pi)))
    if self.med:
        signal(k,warn,(0,Y+R,L*.372),.102,.102)
        signal(k,warn,(0,Y-R-.078,L*.586),.09,.082)
        signal(k,ice,(0,Y+.802*R,L-.344),.091,.13)

 def wings(self,side):
    k,L,S,Y,R=self.k,self.L,self.S,self.Y,self.R
    # Span stations define leading/trailing sweep and the twist of the
    # trailing edge. The tip returns upward with a continuous curvature.
    top=[(.054,.309,.591,-.463,.24),(.166,.344,.589,-.371,.206),
       (.318,.392,.584,-.244,.141),(.523,.452,.589,-.064,.108),
       (.716,.511,.609,.141,.082),(.851,.553,.621,.296,.064),
       (.926,.578,.63,.422,.05),(.963,.589,.632,.599,.038),
       (.987,.602,.634,.901,.021),(1.,.614,.636,1.301,.012)]
    if not self.large:
        top=[(.071,.298,.599,-.452,.224),(.231,.338,.589,-.394,.182),
           (.416,.408,.563,-.242,.143),(.651,.481,.581,-.067,.101),(.89,.553,.607,.172,.069),
           (.955,.571,.611,.296,.047),(.977,.581,.612,.538,.042),(.993,.598,.621,1.053,.024),(1.,.607,.625,1.375,.013)]
    if not self.med:top=[top[j] for j in (0,2,4,-3,-1)]
    def wing(j,u,v):
        r,a,b,y,h=top[j]
        # Rounded leading edge and a thin trailing flap.
        camber=.269*h*cos(pi*u)+.33*h*sin(pi*u)
        thickness=h*sqrt(max(.0001,u))*(1-u)*2.597
        return side*S*.5*r,Y+R*(y+camber+v*thickness),L*mix(a,b,u)
    N=len(top)-1
    for v in [-1,1]:
        n=14 if self.high else 5 if self.med else 2
        def sample(u,q):return wing(round(q*N),u if side==v else 1-u,v)
        k.patch(lambda u,t:livery if t*N>N-2.001 else (pearl if v>0 else aluminium),n,N,sample)
        if self.med:
            # Leading-edge slats and sweep of the upturned tips.
            for j in range(N):
                for a,b,col in [(0,.044,titanium),(.702,.768,aluminium)]:
                    h=.012*v
                    def W(i,t):
                        x,y,z=wing(i,t,v);return (x,y+h,z)
                    k.polygon(col,W(j,a),W(j,b),W(j+1,b),W(j+1,a))
        if self.high:
            for j in range(N-1):
                for a in [.137,.728,.811]:
                    p=wing(j,a,v);q=wing(j+1,a,v)
                    k.rod(nickel,p,q,.013)
                k.rod(nickel,wing(j,.723,v),wing(j,1.,v),.021)
    if self.med:
        signal(k,lampRed if side<0 else lampGreen,wing(N,.29,1),.085,.093)
        for j in range(1,N-2,2):
            x,y,z=wing(j,.794,-1)
            end=wing(j,1.,-1)
            w=.137 if self.large else .084
            k.rod(pearl,(x,y-w*.28,z-.218),(x,end[1]-w*.446,end[2]+w*6.54),w,w*.396,7,True)
    # The swept horizontal stabiliser narrows in thickness towards
    # its tip. The elevator hinge is a recessed silver line.
    def stab(t,u,v):
        return (side*mix(R*.26,S*.151,t),Y+R*(.497+.51*t+.09*v*(1-.51*t)*sin(pi*u)),L*mix(.818+.125*t,.962+.034*t,u))
    for v in [-1,1]:
        k.patch(pearl if v>0 else aluminium,6 if self.high else 2,2,
            lambda u,t:stab(t,u if v==side else 1-u,v))
        k.patch(aluminium,5 if self.high else 2,1,lambda u,t:stab(1.,u,t*2.-1))
    if self.med:k.rod(nickel,stab(0,.712,1),stab(1,.712,1),.024)

 def fin(self):
    k,L,S,Y,R=self.k,self.L,self.S,self.Y,self.R
    def finpt(side,u,v):
        front=.766+.154*v
        back=.963+.017*v
        r=mix(.147,.039,v)
        return (side*(.009+r*sin(u*pi)**.563)*R,Y+.484*R+v*(self.H-Y-.484*R),mix(front,back,u)*L)
    for side in [-1,1]:
        k.patch(livery,8 if self.med else 3,5 if self.high else 2,
                lambda u,v:finpt(side,1-u if side>0 else u,v))
        def mark(u,v):
            x,y,z=finpt(side,u,v)
            return x+.032*side,y,z
        # An original striated tail flash with a pair of small chevrons.
        for a,b,col in [(.341,.424,flash),(.473,.536,enamel)]:
            k.patch(col,9 if self.med else 3,2,
                    lambda u,v:mark(.111+.721*u,mix(a,b,v)+.347*u**2-.191*u))
        if self.med:k.rod(nickel,mark(.743,.13),mark(.751,1),.017)
    k.patch(livery,6,1,lambda u,v:finpt(v*2-1,u,1))
    k.patch(livery,3,1,lambda u,v:finpt(v*2-1,1,u))
    if self.high:
        k.rod(titanium,(0,Y+R*.756,.699*L),(0,Y+R*1.305,L*.805),.071,.304,8)
        k.rod(enamel,(0,Y+R*.756,.699*L),(0,Y+R*1.555,L*.811),.121,.084,9)

 def nacelle(self,side):
    k,E,R,Y,t=self.k,self.E,self.R,self.Y,self.inlet
    x=side*self.gap;bottom=.833 if self.large else .561
    y=bottom+E
    # Full intake lip, fan throat, tapered bypass duct and the separate
    # central exhaust plug. Lips are rolled sections, not filled disks.
    ring=[(-.025,.858),(-.047,.901),(-.025,.941),(.05,.979),(.22,.992),
       (.633,1.),(1.46,.947),(2.019,.877),(2.211,.828),(2.23,.799),
       (1.875,.654),(1.861,.247),(.469,.187),(.478,.785),(.291,.839)]
    if not self.high:ring=[ring[j] for j in (0,3,5,8,10,11,12,13)]
    def barrel(a,r,s):
        return x+E*r*cos(a),y+E*r*sin(a)+E*s*.021,t+E*s
    n=(8,14,28)[self.lod]
    def nacellePt(u,v):
        s,r=ring[round(v*len(ring))%len(ring)]
        return barrel(u*tau,r,s)
    def plating(u,v):
        idx=int(v*len(ring))
        if self.high:return (titanium,titanium,bright,bright,enamel,enamel,pearl,livery,titanium,dark,carbon,carbon,seal,carbon,seal)[idx]
        return (titanium,enamel,pearl,dark,carbon,carbon,seal,carbon)[idx]
    k.patch(plating,n,len(ring),nacellePt)
    k.rod(carbon,barrel(0,0,.499),barrel(0,0,.643),E*.825,E*.822,n,True)
    k.rod(dark,barrel(0,0,.104),barrel(0,0,.512),E*.066,E*.181,n,True)
    k.rod(nickel,barrel(0,0,1.964),barrel(0,0,2.713),E*.536,E*.376,n,True)
    k.rod(seal,barrel(0,0,2.708),barrel(0,0,2.729),E*.334,E*.317,n,True)
    k.rod(titanium,barrel(0,0,2.719),barrel(0,0,3.061),E*.208,E*.092,n,True)
    # The upper pylon extends beneath the wing and steps into the pod.
    for f in [-1,1]:
        pts=[(.441,.845),(.81,1.151),(1.816,1.343),(3.46,1.329),(2.891,.846),(2.1,.617)]
        k.polygon(pearl,*[(x+.119*f*E,y+h*E,t+z*E) for z,h in pts])
    for j in range(len(pts)):
        k.polygon(aluminium,*[(x+.119*f*E,y+pts[i][1]*E,t+pts[i][0]*E) for i,f in ((j-1,-1),(j-1,1),(j,1),(j,-1))])
    if self.high:
        for j in range(21):
            a=tau*j/21
            def blade(u,v):
                return barrel(a+.217*v+.132*u-.437*v*v,.14+.652*v,.465-.112*u-.048*v)
            k.patch(fanBlade if j%2 else fanEdge,1,5,blade)
        k.rail(pearl,11,.018,lambda u:barrel(u*7.82,.024+.112*u,.095+.261*u))
        for z,r in [(.22,.994),(1.46,.948),(2.207,.833)]:
            k.rail(nickel,n,.012,lambda u:barrel(u*tau,r,z))

 def wheels(self):
    k,L,Y,R=self.gear,self.L,self.Y,self.R
    for line in [0,1,-1]:
        nose=not line
        r=(.51 if nose else .697) if self.large else (.383 if nose else .591)
        y=Y-R*.777
        x=(5.294 if self.large else 3.798)*line
        z=(5.027 if self.large else 4.762) if nose else self.truck
        n=(6,9,18)[self.lod]
        w=(.168 if nose else .224) if self.large else (.124 if nose else .165)
        k.rod(titanium,(x,r,z),(x,y+.368,z),w*.72,w*.929,n,True)
        k.rod(nickel,(x,r*1.341,z),(x-line*R*.815,y+.345,z+1.251),w*.48,w*.497,5)
        if self.med:
            k.rod(dark,(x,r*2.231,z),(x,y+.226,z),w*.992,w*1.16,n,True)
            k.box(pearl,x+w*line*2,y*.814,z-.114,.119 if line else .44,y*.418,1.02)
        for row in ([0] if nose or not self.large else [-.844,.844]):
            for side in [-1,1]:
                a=x+side*w*.427;b=x+side*w*2.4
                k.rod(tread,(a,r,z+row),(b,r,z+row),r,r,n,True)
                if not self.med:continue
                c=b+side*.061
                k.rod(nickel,(b,r,z+row),(c,r,z+row),r*.593,r*.512,n,True)
                if self.high:
                    k.rod(dark,(c,r,z+row),(c+side*.016,r,z+row),r*.325,r*.334,n,True)
                    k.rod(bright,(c,r,z+row),(c+side*.088,r,z+row),r*.151,r*.158,12,True)
        if nose:signal(k,ice,(0,y-.33,z-.298),.142,.136)

def build():
    for kind in bodies:
        for lod in (0,1,2):
            crafts[kind,lod]=Aircraft(kind,lod)
    for ref,variant,(x,z),a,n,L in site['aircraft']:
        _,S,H,R,Y,door,E,gap,inlet,root,truck=bodies[variant]
        g=ground(x,z);P=pivot(x,0,z,a)
        def contour(stations):
            return [P(i*u,0,q)[::2] for i in [1,-1] for u,q in stations[::i]]
        volume(contour([(.05,0.),(R*.721,door*.53),(R,door*1.47),(R,L*.764),(R*.637,L*.916),(.111,L)]),g+Y-R,g+Y+R)
        volume(contour([(R,L*.324),(S*.491,L*.601),(S*.491,L*.636),(S*.217,L*.579),(R,L*.587)]),g+Y-.473*R,g+Y+.471*R)
        volume(contour([(.111,L*.764),(.238*R,L*.869),(.071,L*.968)]),g+Y+R*.65,g+H)
        for j in [-1,1]:
            pathBox(P,j*gap,inlet+E*1.093,2*E,2.225*E,g+Y*.146,g+Y*.146+2*E)
            pathBox(P,j*(5.294 if variant=='longhaul' else 3.798),truck,1.13,2.87 if variant=='longhaul' else 1.23,g-.311,g+Y-.44*R)
        pathBox(P,0,5.027 if variant=='longhaul' else 4.762,.932,.947,g-.17,g+Y-R+.276)
    P=at('B9');Q=at('A20')
    shots.extend([('airborne',(-686.232,9.43,-363.14),(-774.93,16.31,-279.945),28),
                  ('flareJet',(928.31,5.27,2858.48),(874.324,9.39,2949.44),34),
                  ('taxiJet',(-515.773,12.083,608.94),(-573.05,9.13,536.28),37),
                  ('jetNose' ,P(18.714,4.148,-11.833),P(-1.042,5.996,12.417),43),
                  ('jetBridge',P(-31.17,15.712,-6.311),P(5.35,5.198,28.74),42),
                  ('jetDetail',P(11.495,1.876,13.132),P(10.082,2.472,22.434),46),
                  ('regionalJet',Q(24.766,5.668,-13.877),Q(-.217,3.925,12.418),43)])
def pose():
    root=bpy.data.collections.new('Passenger aircraft at Changi')
    scene.collection.children.link(root)
    live_flights(root)
    graph=materials[livery].node_tree
    info=graph.nodes.new('ShaderNodeObjectInfo')
    graph.links.new(info.outputs['Color'],graph.nodes['Principled BSDF'].inputs['Base Color'])
    for plane in crafts.values():
        for body in [plane.k,plane.gear]:
            body.ob.hide_render=True;body.ob.hide_set(True)
    for gate,variant,(x,z),a,n,L in site['aircraft']:
        plane=crafts[variant,2]
        for frame in [plane.k,plane.gear]:
            ob=frame.ob.copy();root.objects.link(ob)
            ob.name=gate+' / '+frame.name
            ob.color=(*color(paints[n]),1.)
            ob.hide_render=False;ob.hide_set(False)
            ob.location=to_blender((x,ground(x,z),z));ob.rotation_euler.z=-a

def live_flights(root):
    """First 35 seconds of the same simulated movement as the game."""
    import math
    motion=json.loads((folder/'airside-motion.json').read_text())
    fps=30
    scene.frame_start=1;scene.frame_end=fps*35+1
    scene.render.fps=fps
    for j,track in enumerate(motion):
        events=track['events'];frames=np.array(track['frames'])
        length=events['duration']
        count=5 if j else 4
        def sample(time):
            q=(time%length)/length*(len(frames)-1)
            i=math.floor(q)
            u=q-i
            a,b,c,d=frames[[max(i-1,0),i,min(i+1,len(frames)-1),min(i+2,len(frames)-1)]]
            return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
        for n in range(count):
            ref='Simulation %d • %d'%(j+1,n+1)
            variant='longhaul' if n in (0,2,3) else 'regional'
            axis=32.987 if variant=='longhaul' else 17.875
            Y=3.48 if variant=='longhaul' else 2.26
            paint=[0,3,6,1,2][n]
            t0=(events['arrival']+1.78 if j else events['depart']+1.68)+length*n/count
            turn=bpy.data.objects.new(ref,None)
            root.objects.link(turn)
            turn.rotation_mode='ZXY'
            turn.empty_display_type='ARROWS';turn.empty_display_size=1.
            craft=crafts[variant,2]
            ob=craft.k.ob.copy();axles=craft.gear.ob.copy()
            for m in (ob,axles):
                root.objects.link(m)
                m.parent=turn
                m.color=(*color(paints[paint]),1.)
                m.location.y=axis
                m.name=ref+' / '+m.name
                m.hide_render=False;m.hide_set(False)
            for t in range(0,35*fps+1,6):
                x,y,z,a,pitch,bank,gear=sample(t0+t/fps)
                turn.location=to_blender((x,y,z))
                turn.rotation_euler=(pitch,-bank,-a)
                turn.keyframe_insert(data_path='location',frame=1+t)
                turn.keyframe_insert(data_path='rotation_euler',frame=1+t)
                axles.scale.z=max(.0001,gear)
                axles.location.z=(1-gear)*Y
                axles.keyframe_insert(data_path='scale',frame=1+t)
                axles.keyframe_insert(data_path='location',frame=1+t)
    scene.frame_set(1)
