"""Front moulding in full door space, measured from the seated hip.

The pull has a cylindrical contact band. Its axis and centre are shared with
the player's reaching arm. A lower padded rail leaves the knuckles enough
room to turn, while the upper ends curl outwards towards the door card.
"""
from skin import *

def panels(h,leather,rim,panel,dash,thread,console):
    m,k=h.m,h.k
    _,seat,z=m.coord('driverSeat')
    y=m.atBelt(z)
    start=m.hinge-z+.046
    end=m.latch-z-.046
    span=end-start
    gap=y-m.floor
    luxury=m.van or 'lux' in m.option or 'cognac' in m.option
    sports=m.sport
    electric=m.ev
    trim=obsidian if sports else machine if electric else panel
    padded=shade(leather,.888 if luxury else .976)
    base=shade(dash,.733)
    stitch=shade(thread,1.163 if sports else .838) if luxury or sports else shade(leather,1.412)
    # Keep a path for the driver's elbow when the wheel is at full
    # lock. A low two-door seat puts the forearm much closer to the
    # rear end of the rail, so its mounting moves towards the cowl.
    inset=.211 if m.narrow<.87 else .216
    pullZ=-.232 if sports else -.189
    pull=(m.narrow-inset,y-.145,z+pullZ)
    slope=unit((0.,-.76,.65))
    m.spec['pull']=(pull[0],pull[1],pull[2]-m.z0)
    m.spec['pullAxis']=slope
    # No protruding cup holder ahead of the sill when the forward and
    # rear axle geometry leave a particularly short door.
    padLen=min(.508,-start-.033)
    tail=min(.218,end-.033)
    drop=.242 if sports else .228 if m.van else .233
    for s in (-1,1):
        inward=(-s,0,0)
        def place(x,a,b):
            # x is inset, a is height below the local belt, b is distance
            # aft of the hip, so offside and nearside details mirror exactly.
            return (s*(m.narrow-x),y-a,z+b)
        def clip(x,a,b):
            return (s*min(m.narrow-x,h.side(z+b,y-a)-.022),y-a,z+b)
        def strip(c,points,w=.0018,n=4):
            for a,b in zip(points,points[1:]):
                k.pipe(c,a,b,w,n=n)
        k.pivot=4
        k.use(('Right' if s>0 else 'Left')+' • floating rail and door release')
        # A broad padded band flows out of the dash and along the sill
        # line. Mark the double return where it meets the belt moulding.
        u=combine([0,.043,.121,.276,.39,.51,.625,.798,.881,.964,1],
                  [(b-z-start)/span for b,v in m.shoulder if start+.01<b-z<end-.01])
        def seam(t):
            return .036+.012*cos(t*pi)+(.108 if sports else .031)*bell(t-.531,.267 if sports else .289)
        def top(t,r):
            b=start+span*t
            # Keep the painted cap and glass channel exposed.
            a=y-m.atBelt(z+b)+seam(t)
            cross=[(.094,-.012),(.134,.004),(.143,.009),(.149,.013),(.145,.02),(.134,.026),(.109,.064)]
            x,d=cross[r]
            return clip(x-.017*abs(t*2-1)**8,a+d,b)
        k.grid(lambda t,r:trim if 2<r<4 else dash if r<2 else padded,u,range(7),top,inward)
        for t,n in [(0,FRONT),(1,BACK)]:k.face(dash,[top(t,i)for i in range(7)],n)
        # Recessed bright release in a dark escutcheon near the A post.
        latch=-min(.404,padLen-.114)
        height=.137 if sports else .109 if luxury else .102
        def oval(cx,cy,w,d):
            e=.19 if sports else .27
            return [(cx-w+e*w,cy-d),(cx+w,cy-d*.846),(cx+w,cy+d*.604),
                (cx+.68*w,cy+d),(cx-.856*w,cy+d),(cx-w,cy+.643*d),
                (cx-w,cy-.573*d),(cx-w+e*w,cy-d)]
        cut=oval(latch,height,.107,.043)
        def bezel(i,j):
            b,a=cut[i]
            e,x=[(1.117,.128),(1,.154),(.902,.162),(.794,.154)][j]
            return clip(x,mix(height,a,e),mix(latch,b,e))
        k.grid(lambda i,j:trim if 1<j<2 else graphite if j<1 else void,range(len(cut)),range(4),bezel,inward)
        k.face(base,[bezel(i,3)for i in range(7)],inward)
        def lever(t,i):
            x,d=[(.153,-.013),(.175,-.008),(.178,.002),(.171,.009),(.158,.012)][i]
            return clip(x+.009*sin(pi*t)-.004*abs(2*t-1)**3,height+.008-.019*t+d,latch-.076+.151*t)
        k.grid(lambda t,i:bright if i<2 else silver,[0,.22,.78,1],range(5),lever,inward)
        for t,n in [(0,FRONT),(1,BACK)]:k.face(silver,[lever(t,i)for i in range(5)],n)
        k.box(graphite,place(.158,height+.011,latch+.053),.026,.018,.037,mask=59)
        k.box(lacquer,place(.171,height+.013,latch+.053),.006,.006,.018,mask=1 if s>0 else 2)
        # Rail section flares towards the window switches. It narrows at
        # the shoulders so the body reads as a moulded part, including in
        # the first person view along the glass.
        R=[0,.052,.148,.307,.513,.768,.902,.967,1]
        sections=[(.111,.029),(.124,.003),(.135,-.001),(.194,-.001),(.204,.001),
            (.216,.014),(.218,.026),(.214,.039),(.198,.059),(.168,.091),(.126,.116),(.112,.123)]
        def rail(t,j):
            b=mix(-padLen,tail,t)
            x,d=sections[j]
            taper=1-.37*abs(t*2-1)**8
            depth=.111+(x-.111)*taper+.016*bell(t-.159,.29)
            a=drop+d+(.046 if sports else .033)*abs(2*t-1)**4-.024*(1-step(.205,.385,t))-.012*step(.65,.898,1-t)
            return clip(depth,a,b)
        k.grid(lambda t,j:padded if j<6 else rim if j<8 else base if j<9 else dash,R,range(len(sections)),rail,inward)
        for t,n in [(0,FRONT),(1,BACK)]:
            k.face(base,[rail(t,i)for i in range(12)],n)
        strip(stitch,[add(rail(t,5),(-s*.0017,-.002,0))for t in R[3:]],.00144)
        k.use(('Right' if s>0 else 'Left')+' • pull and switch cluster')
        # A continuous rolled pull with room for a 95 mm hand and its
        # thumb. Take care not to put a metal strip under the fingertips.
        stations=[-.145,-.137,-.126,-.112,-.102,-.089,-.078,-.065,.063,.079,.087,.101,.118,.134,.14]
        def axis(t):
            turn=step(.068,.159,abs(t))
            return place(inset-(inset-.103)*turn,.145-t*slope[1],pullZ+t*slope[2])
        def loop(a,t):
            p=axis(t)
            tangent=unit(sub(axis(t+.0002),axis(t-.0002)))
            transverse=(0,slope[2],-slope[1])
            side=mul(cross(transverse,tangent),-s)
            r=.0154+.006*step(.068,.111,abs(t))
            return add(p,add(mul(side,cos(a)*r),mul(transverse,sin(a)*r)))
        k.grid(lambda a,t:machine if a<.69 and not sports else graphite if abs(t)>.119 else piano if sports else padded,
            linspace(0,tau,10),stations,loop,lambda p:unit(sub(p,axis(clamp(dot(sub(p,axis(0)),slope),-.145,.137)))))
        for t in (stations[0],stations[-1]):
            k.face(base,[loop(a,t)for a in linspace(0,tau,10)[:-1]],mul(slope,sign(t)))
        # The switch bank is a recessed rubber pod riding on a tilted
        # armrest. Only the right door has four rocker switches.
        switchZ=-padLen+.118
        def rocker(t,v):
            b=switchZ+.172*(t-.5)
            a=drop-.039+.035*(t-.5)**4
            depth=.174+.037*v*(1-.19*abs(t*2-1)**5)
            return clip(depth,a,b)
        bank=[0,.126,.616,.868,1]
        k.grid(lambda t,v:silver if abs(v)>.91 else piano,bank,[-1,-.9,.9,1],rocker,UP)
        for v,aim in [(-1,(-inward[0],0,0)),(1,inward)]:
            k.grid(lambda t,j:silver if j<.13 else graphite,bank,[0,.099,1],lambda t,j:add(rocker(t,v),(s*.009*j,-.052*j,.009*j*(1-t))),aim)
        for t,aim in [(0,FRONT),(1,BACK)]:
            k.grid(lambda v,j:silver if j<.13 else graphite,[-1,1],[0,.099,1],lambda v,j:add(rocker(t,v),(s*.009*j,-.052*j,.009*j*(1-t))),aim)
        for j in range(4 if s>0 and m.dual else 2 if s>0 else 1):
            b=switchZ+.014+(j//2)*.034
            depth=.175+(-.015 if j%2 else .015) if s>0 else .18
            # The lip tilts upwards as on a sprung rocker. The tiny white
            # hatch is the power window symbol, not a raised cube.
            e=clip(depth,drop-.043,b)
            basis=((1,0,0),(0,.994,-.11),(0,.11,.994))
            k.box(graphite,e,.021,.009,.029,basis,59)
            k.box(bright,add(e,(0,.00188,-.01225)),.019,.0034,.003,basis,8)
            def cap(u,v):return add(e,(u*.001,.0051+.00011*v,v*.001))
            for icon in [
               [(-5,-4),(5,-4),(5,-2),(-4,-2)],
               [(3,-2),(5,-2),(5,6),(3,6)],
               [(-5,1),(-3,1),(-3,6),(-5,6)],
               [(-3,4),(3,4),(3,6),(-3,6)],
               [(-5,-4),(-3,-2),(-3,1),(-5,1)]]:
               k.face(chalk,[cap(*v)for v in icon],UP)
        if s>0:
            k.pipe(detail,clip(.18,drop-.041,switchZ-.039),clip(.18,drop-.059,switchZ-.039),.018,.016,n=10,caps=True)
            k.box(chalk,clip(.18,drop-.0598,switchZ-.048),.002,.001,.007,mask=8)
            # Mark the left and right mirror detents in the surround.
            for i in (-1,1):
                k.box(chalk,clip(.18+i*.022,drop-.0393,switchZ-.043),.0039,.00065,.0016,mask=8)
                k.box(chalk,clip(.18+i*.022,drop-.0393,switchZ-.043),.0016,.00065,.0042,mask=8)
        # Recess the loudspeaker under the leading edge of the rail.
        k.use(('Right' if s>0 else 'Left')+' • moulded pocket and speaker')
        radius=min(.091,(gap-drop-.141)*.365)
        sp=start+.113
        centre=gap-.167
        def speaker(a,j):
            x,t=[(.118,1.05),(.14,1),(.148,.911),(.149,.84),(.146,.744)][j]
            return clip(x,centre+radius*t*sin(a),sp+radius*t*cos(a))
        angles=linspace(0,tau,12)
        k.grid(lambda a,j:trim if 1<j<2 else graphite,angles,range(5),speaker,inward)
        k.face(base,[speaker(a,4)for a in angles[:-1]],inward)
        for j in range(-4,5):
            a=centre+j*.142*radius
            d=sqrt(.741**2-(.142*j)**2)*radius
            k.face(detail,[clip(.147,a+.003*t,sp+d*r)for r,t in [(-1,-1),(1,-1),(1,1),(-1,1)]],inward)
        # The black bottom, both lips and the lower return are parts of
        # the same continuous map pocket. The lip curves down at its ends.
        front=sp+radius+.024
        def pocket(t,j):
            a=gap-.164
            d=1-abs(t*2-1)**3
            lift=(.03+.058*bell(t-.158,.26))*d
            x,dy=[(.112,.107),(.135,.113),(.183,.092),(.19,-lift),(.186,-lift-.007),
                (.177,-lift-.007),(.174,-lift),(.169,.089),(.112,.094)][j]
            return clip(.126+(x-.126)*(.22+.78*d),a+dy,mix(front,tail,t))
        k.grid(lambda t,j:dash if j<3 else graphite if j<6 else void,[0,.079,.175,.279,.667,.891,1],range(9),pocket,inward)
        k.pivot=0

