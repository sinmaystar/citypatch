"""The suspension walk from Palawan Beach to the two towers.
Horizontal datum is the first anchor, not the coast at low tide.
"""
from civic import *
from random import Random
span=89.37639859
anchor=-6673.625,2913.125,-.8041892253380666
steel='6056562'
pewter='8c86802'
iron='3b35312'
cable='352f2f2'
chalk='e6e2d65'
rope='9674553'
braid='85654b3'
planks=['896a523','8567533','785c4c3','906f573','88695d3','896f623','9779653','765c4c3']
grit='aa9e8c8'
def bind(h,P):
    x,z,t=P
    return Edge(h,(x-h.x,h.z-z),(x-h.x+cos(t),h.z-z+sin(t)))

def level(b):
    if b<13:return 3.968+.318*b/13
    if b>76:return 3.379-1.294*(b-76)/(span-76)
    s=(b-13)/63
    return 4.286-.907*s-4.648*s*(1-s)
def chord(b,inner):
    if b<13:return 3.88+5.959*b/13
    if b>76:return 9.026-6.79*(b-76)/(span-76)
    t=(b-13)/63
    return 9.839-.813*t-16.05*t*(1-t)+(.033 if inner else -.016)
def path(a,c,pts,r,n=6):
    for p,q in zip(pts,pts[1:]):a.rod(c,p,q,r,n)
def lashing(f,pts,r,k,n=6):
    # Parallel-transport a single cross-section around the tight knot.
    # Consecutive closed cylinders would leave open, jagged joints.
    path=[Vector(f.p(*p)) for p in pts]
    V=[];F=[]
    axis=Vector((f.dx*k,f.dy*k,0))
    if abs(axis.dot((path[1]-path[0]).normalized()))>.82:axis=Vector((0,0,1))
    for j,v in enumerate(path):
        t=(path[min(j+1,len(path)-1)]-path[max(j-1,0)]).normalized()
        axis=(axis-t*axis.dot(t)).normalized()
        normal=t.cross(axis)
        R=r*(1-.237*max(0,1-(len(path)-j-1)/3.33))
        for i in range(n):
            a=tau*i/n
            V.append(tuple(v+R*(cos(a)*axis+sin(a)*normal)))
        if j:
            for i in range(n):
                a,b=n*(j-1)+i,n*(j-1)+(i+1)%n
                F.append((a,b,b+n,a+n))
    F.extend([tuple(reversed(range(n))),tuple(range(len(V)-n,len(V)))])
    f.part.piece(V,F,'96704e3')
def ropeheight(b,y):
    r=(b/2.625)%1
    return level(b)+.083+y*(1.134-.276*r*(1-r))
def shackle(a,start,end,colr,r=.015):
    # Real interlocked ovals. Alternate the plane of each eye. For the long
    # runs use 10-sided paths and four vertices around the bar.
    v0=Vector(a.p(*start));v1=Vector(a.p(*end))
    D=v1-v0
    count=max(1,round(D.length/.109));length=D.length/count
    d=D.normalized()
    i=Vector((a.dx,a.dy,0));j=d.cross(i).normalized();i=j.cross(d)
    N=10
    for k in range(count):
        C=v0+D*((k+.5)/count)
        verts=[];faces=[]
        A,B=(i,j) if k%2 else (j,-i)
        for t in range(N):
            c=cos(tau*t/N);s=sin(tau*t/N)
            axis=(A*c*1.34+d*s).normalized()
            center=C+A*.034*c+d*((length+.064)*.5*s)
            for radial in (axis,B,-axis,-B):verts.append(tuple(center+r*radial))
        for t in range(N):
            k2=(t+1)%N
            for m in range(4):faces.append((4*t+m,4*t+(m+1)%4,4*k2+(m+1)%4,4*k2+m))
        a.part.piece(verts,faces,colr)

def posts(f,b):
    y=level(b)
    top=chord(b,True)
    f.use(0,'Masts')
    for s in (-1,1):
        f.box(grit,1.157*s,y-1.77,b,1.141,4.991,1.741,.15)
        f.taper('a596858',1.157*s,y+.641,b,.977,top-y-1.015,1.37,.683,1.041)
        f.box('bfb4a48',1.157*s,top-.366,b,.872,.34,1.368,.046)
        f.use(1,'Bearings and brackets')
        f.box(iron,1.157*s,top-.141,b,.75,.171,1.143)
        for i in [-1,1]:
            x=1.157*s+i*.184
            f.rod(pewter,(x-.078,b,top-.082),(x+.078,b,top-.082),.17,12)
            for k in (-1,1):
                f.box(steel,x,top-.091,b+k*.271,.166,.177,.09)
                f.rod('d2c9ba2',(x,b+k*.271,top-.154),(x,b+k*.271,top+.053),.022,8)
        f.use(0,'Masts')
    f.box('afa08b8',0,top-.771,b,2.472,.552,1.013,.032)
    f.box('9c91858',0,y-.318,b,2.213,.431,1.441,.062)
    for s in [-1,1]:
        f.rod('b6ac9a8',(.994*s,b,top-1.71),(.391*s,b,top-.96),.182,6)

def walkway(h):
    f=bind(h,anchor)
    rng=Random(79242)
    for b in [13,76]:posts(f,b)
    for s in [-1,1]:
        for b in [0,span]:
            f.use(0,'Anchor blocks')
            y=level(b)
            f.box('afa4978',1.041*s,y-.051,b,.858,1.792,1.792,.091)
            f.box('918c848',1.041*s,y+.817,b,.896,.139,1.876,.103)
            f.box(steel,1.041*s,y+.891,b,.393,.039,.63)
        f.use(0,'Tension cables')
        for inner in [True,False]:
            x=(1.157+(-.184 if inner else .184))*s
            axis=lambda b:(x,b,chord(b,inner))
            pp=[axis(0)]+[axis(13+j*63/60) for j in range(61)]+[axis(span)]
            path(f,cable,pp,.048,8)
            for b in [3,8,82,87]:
                q=axis(b)
                f.rod(steel,axis(b-.16),axis(b+.16),.072,8)
        f.use(0,'Longitudinal sleepers')
        path(f,iron,[(.4*s,j*span/72,level(j*span/72)-.135) for j in range(73)],.076,5)
    f.use(1,'Merbau deck')
    count=427
    step=span/count
    for j in range(count):
        v=(j+.5)*step
        z=level(v)
        f.box(rng.choice(planks),0,z-.047,v,1.146,.091,step-.011,.009)
        if j%2==1:
            f.use(3,'Nail heads')
            for x in [-.428,.428]:f.lathe(steel,x,v,[(z-.003,.016),(z+.009,.016)],7)
            f.use(1,'Merbau deck')
    for k in [-1,1]:
        U=lambda r:(.563+r*.182)*k
        for j in range(1,34):
            b=2.625*j
            m=chord(b,True)
            inner=(j%2==0)
            x=(.973 if inner else 1.341)*k
            below=(.532*k,b,level(b)-.099)
            hand=(U(1),b,ropeheight(b,1))
            hook=(x,b,m-.026)
            f.use(2,'White chain pendants')
            shackle(f,below,hand,chalk,.016)
            shackle(f,hand,hook,chalk,.016)
            f.use(1,'Clevis plates')
            f.rod(steel,(-.67,b,level(b)-.096),(.67,b,level(b)-.096),.061,8) if k==1 else None
            f.rod(pewter,(x,b-.114,m),(x,b+.112,m),.077,9)
            f.rod(steel,(U(1)-.11,b,hand[2]),(U(1)+.11,b,hand[2]),.044,7)
            for q in [-1,1]:
                f.rod(chalk,(x+.049*q,b,m+.039),(x+.049*q,b,m-.126),.018,6)
            f.rod(steel,(x-.09,b,m-.119),(x+.09,b,m-.119),.03,6)
        # Six smaller ropes and a hand line tied off at every vertical.
        for j in range(6):
            f.use(1 if j in [0,6] else 2,'Net lines')
            y=j/6
            path(f,rope if j==6 else braid,[(U(y),v,ropeheight(v,y)) for v in [i*2.625/6 for i in range(205)]+[span]],.034 if j==6 else .016,5)
        f.use(2,'Knotted side ropes')
        for j in range(1,340):
            b=j*.2625
            a=U(1)
            z=ropeheight(b,1)
            f.rod(braid,(U(0),b,level(b)-.032),(a,b,z+.031),.02 if j%2 else .021,6)
            if j%2==0:
                # A single turned hitch at the intermediate pickets.
                pts=[(a+k*.048*sin(i*pi/6),b-.021+i*.00271,z-.048*cos(i*pi/6)) for i in range(15)]
                pts.extend([(a+k*.043,b+.024,z-.054),(a+k*.021,b+.029,z-.078),(a,b+.029,z-.138)])
                lashing(f,pts,.014,k,5)
            if j%4==1:
                f.rod(col(rope,.931),(a,b,z),(a+.012*k,b+.054,z-.166),.017,5,.011)
        # Three laid strands. The concave cross-section is twisted along
        # the catenary; the strands share an axis so there are no loose
        # strips floating across the trough between two chain pendants.
        for j in range(34):
            b0=j*2.625
            f.use(4 if 7<=j<=29 else 3,'Spliced hawser')
            V=[];F=[];F2=[]
            n=125
            for i in range(n+1):
                b=b0+2.625*i/n
                t=11*tau*i/n
                for m in range(12):
                    a=t+m*tau/12
                    r=[.041,.038,.027,.038][m%4]
                    V.append(f.p(U(1)+r*cos(a),b,ropeheight(b,1)+r*sin(a)))
                if i:
                    for m in range(12):
                        p=12*(i-1);q=12*i;l=(m+1)%12
                        (F if m%4!=2 else F2).append((p+m,p+l,q+l,q+m))
            f.part.piece(V,F+F2,'9374583')
            f.part.keys[-len(F2):]=['73563d3']*len(F2)
        # Two wraps of the lashing over the hand line, then a return
        # through the bight, with the short end tucked into the mesh.
        for j in range(1,340,2):
            b=j*.2625
            f.use(4 if 69<j<298 else 3,'Sailmakers knots')
            x=U(1);y=ropeheight(b,1)
            pts=[(x+k*.052*cos(i*pi/6),b-.044+i*.0032,y+.052*sin(i*pi/6)) for i in range(25)]
            pts.extend([(x+.059*k,b+.043,y+.018),(x+.044*k,b+.049,y+.042),
                        (x+.014*k,b+.056,y+.057),(x-.018*k,b+.061,y+.052),
                        (x-.045*k,b+.061,y+.032),(x-.052*k,b+.06,y+.004),
                        (x-.049*k,b+.055,y-.027),(x-.037*k,b+.048,y-.055),
                        (x-.022*k,b+.04,y-.092),(x-.042*k,b+.041,y-.157)])
            lashing(f,pts,.015,k)
    return f

