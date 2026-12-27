"""Two banks of escalators near the north garden entrance.

The same treads and straight, horizontal comb plates are instanced in
Three and Cycles. A blended landing lowers the rise over the first and
last 1.20 m of the incline. Coordinates follow the public floor rings.
"""
from math import tan,radians
from jewel_common import *
from jewel_market import sign,chrome,overpass

cut=layout['escalators']
D=cut['count']*cut['step']
W=cut['breadth']
lane=cut['lane']
H=levels[2]-levels[1]
slope=tan(radians(cut['angle']))
run=H/slope
stop=(D-run)*.5
transition=cut['transition']
start,end=cut['lowerEnd'],cut['upperEnd']
assert abs(end-start-D)<1e-6
assert abs(H-levels[1]+levels[0])<1e-5
def positive(t):
    a=transition*.5
    return 0. if t<=-a else t if t>=a else (t+a)**2/(2*transition)
def grade(u):
    return slope*(positive(u-stop)-positive(u-stop-run))
housing=Kit('Jewel / stainless escalator channels',173)
detail=Kit('Jewel / comb plates and balustrades',123,False)
motion=Kit('Tread / linked escalator step',0,False)
comb=surface('Step / grooved aluminium',0x535459,36,.469,.297)
yellow=surface('Step / caution insert',0xD6AD39,0,.541,.141)
rubber=surface('Step / black moving handrail',0x202328,0,.496,.064)
gunmetal=surface('Step / skirt',0x525457,2,.252,.526)
green=surface('Step / forward indicator',0x8CE59F,7,.131,.217)
stopRed=surface('Step / return indicator',0xDA3F29,7,.216,.226)
def offset(f,x,y,z,a):
    X,Y,Z=f(x,y,z)
    u,_,v=f(x+cos(a),0,z+sin(a))
    return pivot(X,Y,Z,atan2(v-Z,u-X))

def step():
    # Geometric yellow nosing, flanking anti-entrapment strips and
    # a deep vertical riser. Narrow tines use a filtered material in
    # the game and a brushed metallic shader on the Blender duplicate.
    w=1.181;d=cut['step']
    motion.box(comb,0,-.108,0,w,.216,d-.006)
    motion.box(yellow,0,.005,-d*.5+.024,w-.113,.01,.021)
    for j in [-1,1]:
        motion.box(yellow,.524*j,.005,0,.021,.01,d-.011)
        motion.box(gunmetal,.568*j,-.019,0,.021,.054,d-.013)
    motion.box(charcoal,0,-.093,-d*.5+.003,w-.17,.124,.011)

def bank(record):
    x=record['x'];j=record['level'];direction=record['dir']
    B=levels[j];T=levels[j+1]
    angle=pi if direction<0 else 0.
    p=pivot(x,B,end if direction<0 else start,angle)
    # The lower girder is fully clad down to the supporting slab.
    # Per-flight obstacle volumes keep the undercroft closed without
    # trapping a visitor who is riding either of the two lanes above.
    for k in range(30):
        a=k*D/30;b=(k+1)*D/30
        ya,yb=grade(a),grade(b)
        if ya>.45:solid(p,0,(a+b)/2,3.122,b-a,B,B+ya-.283)
        for s in [-1,1]:
            xx=s*1.561
            if yb>.376:
                housing.polygon(precast,p(xx,0,a),p(xx,0,b),
                     p(xx,max(.06,yb-.271),b),p(xx,max(.04,ya-.271),a))
                detail.rod(stainless,p(xx+s*.018,.09,a),p(xx+s*.018,ya-.12,a),.014)
                detail.rod(steel,p(xx+s*.013,ya-.128,a),p(xx+s*.013,yb-.128,b),.219,sides=6)
                # A recessed service vent in each full-height skirt
                # panel, with the warm safety strip below the sill.
                if ya>1.113:
                    x0=xx+s*.019
                    h=(a+b)*.5
                    detail.box(gunmetal,x0,.376,h,.044,.217,(b-a)*.741,p)
                    for n in range(4):
                        detail.box(silicone,x0+s*.025,.317+.042*n,h,.017,.022,(b-a)*.625,p)
                    detail.box(anodised,x0,.118,h,.047,.194,b-a,p)
                    light.box(glow,x0+s*.026,.197,h,.019,.023,(b-a)*.987,p)
    # Finish the solid high end. Air does not connect below the cheek.
    housing.box(precast,0,(H-.207)*.5,D-.047,W*2-.064,H-.213,.101,p)
    solid(p,0,D-.07,W*2,.132,B,T-.223)
    detail.box(steel,0,.176,D+.028,W*2-.071,.351,.063,p)
    detail.box(rings,0,H-.497,D+.028,W*2-.073,.462,.055,p)
    for s in [-1,1]:
        detail.box(steel,s*(W-.124),H*.471,D+.041,.122,H-.344,.067,p)
        light.box(glow,s*(W-.124),H*.471,D+.084,.029,H-.963,.026,p)
    for i in range(2):
        z=(D+.18 if i else -.18)
        y=i*H
        housing.box(gunmetal,0,y+.012,z,W*2,.034,.398,p)
        for j0 in [-1,1]:
            xx=j0*lane
            housing.box(stainless,xx,y+.039,z,1.211,.026,.325,p)
            for h in range(16):
                detail.box(dark,xx+(h-7.5)*.071,y+.052,z,.008,.013,.316,p)
            detail.box(yellow,xx,y+.043,i*D,.995,.021,.039,p)
            # A compact backlit arrow and a horizontal red bar point
            # riders to the correct lane at the two landing plates.
            asc=j0>0
            good=bool(i)!=asc
            q=offset(p,xx+j0*.616,y,i*D+(.42 if i else -.42),i*pi)
            housing.box(steel,0,.484,0,.157,.97,.156,q)
            housing.box(rubber,0,.868,-.084,.145,.213,.022,q)
            if good:
                for s in [-1,1]:
                    light.rod(green,q(s*.051,.844,-.099),q(0,.917,-.099),.013,sides=5)
            else:light.box(stopRed,0,.874,-.103,.107,.033,.014,q)
            detail.box(stainless,0,.517,-.086,.122,.198,.023,q)
            detail.rod(stopRed,q(0,.523,-.094),q(0,.523,-.131),.031,sides=7,caps=True)
    # Wide structural glass follows three separate carriage rails.
    # A pair of closely spaced centre handrails move in opposite directions.
    for s in (-1,0,1):
        X=s*1.487
        for i in range(24):
            a=i*D/24;b=(i+1)*D/24
            ya,yb=grade(a),grade(b)
            def panel(col,k,A,F,r=X):
                k.polygon(col,p(r,ya+A,a),p(r,yb+A,b),p(r,yb+F,b),p(r,ya+F,a))
            panel(gunmetal,housing,-.211,.201)
            panel(clear,guard,.161,.948)
            for y,c,r in [(.189,polished,.048),(.217,gunmetal,.033),(.935,stainless,.027)]:
                housing.rod(c,p(X,ya+y,a),p(X,yb+y,b),r,sides=5)
            bands=[X] if s else [-.066,.066]
            for u in bands:
                housing.rod(rubber,p(u,ya+1.005,a),p(u,yb+1.005,b),.057,sides=7)
                for side in ([-s] if s else [-1 if u<0 else 1]):
                    detail.rod(steel,p(u+side*.073,ya+.097,a),p(u+side*.073,yb+.097,b),.074,sides=5)
                    light.rod(glow,p(u+side*.056,ya+.176,a),p(u+side*.056,yb+.176,b),.011)
            if i%3==0:detail.rod(stainless,p(X,ya+.196,a),p(X,ya+.946,a),.008)
            barrier(p(X,0,a)[::2],p(X,0,b)[::2],B+ya-.392,B+yb+1.011,.094)
        for S in (-1,1):
            u=0 if S<0 else D;y=0 if S<0 else H
            for xx in ([X] if s else [-.066,.066]):
                detail.rail(rubber,17,.057,lambda t:p(xx,y+.538+.464*cos(pi*t),u+S*.47*sin(pi*t)),6)
            for i in range(12):
                def edge(t):
                    return p(X,y+.534+.421*cos(pi*t),u+S*.421*sin(pi*t))
                guard.polygon(clear,p(X,y+.534,u),edge(i/12),edge((i+1)/12))
            barrier(p(X,0,u)[::2],p(X,0,u+.479*S)[::2],B+y-.18,B+y+1.014,.098)
    # The high-side return stops at the open comb plate, leaving the
    # entire lower landing free even when the passenger walks backwards.
    for s in [-1,1]:
        arail(p(W*s,0,0)[::2],p(W*s,0,D-1.116)[::2],T)
    arail(p(-W,0,0)[::2],p(W,0,0)[::2],T)
    # Level-specific destinations. The hanging sign is clear of the cut
    # in the floor slab and its lower edge is above a standing player.
    destination='B1    ↓   Dining' if j==1 else 'B2    ↓   Food Hall'
    X,Y,Z=p(0,H+2.912,D+1.61)
    heading=angle+pi
    overpass(X,Z,heading,Y,T+4.553,destination,3.537,'way','T1   ↑   Arrivals' if j==1 else '↑   Rain Vortex')
    if j==1:
        # The north aisle is under the open volume of the glass shell.
        # Use a crossbar for the sign here rather than a ceiling hanger.
        housing.box(steel,X,T+4.545,Z,3.674,.103,.132)
        for s in [-1,1]:
            cyl(housing,stainless,X+s*1.772,Z,.063,T,T+4.543,7)
            solid(identity,X+s*1.772,Z,.118,.118,T,T+4.543)
    X,Y,Z=p(0,2.973,-1.997)
    overpass(X,Z,angle,Y,T-.422,'L1   ↑   Rain Vortex' if j==1 else 'B1   ↑   Dining',
             3.537,'transit','B1   •   Dining' if j==1 else 'B2   •   Food Hall')
def build():
    step()
    for item in cut['banks']:bank(item)

def freeze():
    # A single linked step, no per-placement geometry copies.
    base=motion.ob
    group=bpy.data.collections.new('Conveyors / at rest')
    scene.collection.children.link(group)
    for i,row in enumerate(cut['banks']):
        direction=row['dir']
        for s in (-1,1):
            for j in range(cut['count']):
                d=(j+.5)*cut['step']
                ob=base.copy()
                group.objects.link(ob)
                ob.name='Escalator • '+str(i+1)+' • '+('up' if s>0 else 'down')+' '+str(j+1)
                x=row['x']+s*lane*direction
                z=(start if direction>0 else end)+d*direction
                ob.location=(x,-z,levels[row['level']]+grade(d))
                ob.rotation_euler.z=pi if direction<0 else 0.
    base.hide_render=True;base.hide_viewport=True

