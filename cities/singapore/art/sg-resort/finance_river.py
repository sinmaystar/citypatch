"""Boat Quay and the north entrance to Raffles Place."""
from finance_common import *
def octagon(P,r,b):return rect(P,2*r,2*r,bevel=r-b)
def octaframe(P,r):
    # UOB Plaza's two overlapping floor grids. The projecting corner
    # piers change from rectangles to diagonals below the circular head.
    g=[]
    for i in range(4):
        p=corner(P,0,0,i*pi/2)
        for x,z in [(-r,-r),(-.518*r,-r),(-.654*r,-1.16*r),(-.517*r,-1.302*r),
                  (.517*r,-1.302*r),(.654*r,-1.16*r),(.518*r,-r)]:
            g.append(p(x,0,z)[::2])
    return clean(g)
def squareStar(P,r,spike):
    g=[]
    for i in range(4):
        p=corner(P,0,0,i*pi/2)
        for x,z in [(-r,-r),(-spike,-r),(0,-r-spike),(spike,-r)]:g.append(p(x,0,z)[::2])
    return clean(g)
def uobName(b,P,x,h,w,d):
    p=corner(P,x,d)
    t=w/12
    # Raised bank lettering and a ribbed, vermilion sign panel.
    b.k.box(panel,0,h,-.156,w*1.12,t*4.15,.303,p)
    signs('UOB',p,h,-.369,w*.736,t*3.18,-1.782*t,'bank')
    for j in range(5):b.k.box(signRed,t*3.981,h+t*(j-2)*.514,-.364,3.113*t,.268*t,.176,p)
    b.k.box(signRed,t*3.981,h,-.382,.214*t,2.849*t,.157,p)
def pair():
    a=141744
    one=Building('UOB Plaza One',a,nearby(a,31.5))
    P=orient(141752,.0868)
    outer=octaframe(P,16.565)
    inner=squareStar(P,16.565,6.419)
    crown=squareStar(P,14.123,8.723)
    # Open double-height lobby behind dressed granite piers.
    one.base(shrink(outer,.796),-.316,14.161,piers=alba,step=5.5,doors=False)
    volume(shrink(outer,.807),14.)
    for i in range(4):
        q=corner(P,0,0,pi*.5*i)
        for s in [-1,1]:
            one.k.box(alba,7.24*s,7.183,-18.57,2.053,14.491,4.561,q)
            one.m.box(granite,7.24*s,1.256,-18.57,2.156,2.671,4.641,q)
            volume(rect(q,2.049,4.52,7.24*s,-18.57),14.)
        one.m.box(alba,0,5.392,-20.363,12.83,.718,7.951,q)
        one.m.box(rim,0,5.182,-24.311,12.947,.312,.216,q)
        signs('U O B    P L A Z A    1',q,6.28,-17.6,10.56,.932,style='bank')
        for j in range(6):
            one.f.box(daylight,(j-2.5)*1.961,5.014,-21.239,.268,.054,4.632,q)
        one.m.box(steel,0,13.849,-20.994,17.42,.638,.866,q)
    def tier(g,b,t,n,shade,glass):
        H=(t-b)/n
        for i,(p,w,a) in enumerate(faces(g)):
            width=min(1.541,w*.217)
            if w<4.71:
                wall(one.k,alba,p,w,b,t)
                for j in range(n):
                    wall(one.m,rim,p,w,b+j*H,b+j*H+.068,-.021)
            else:
                one.curtain(p,w,b,t,n,glass,shade,.116,.834,brightMetal,1.66,.132,False)
                for side in [-1,1]:
                    mullion(one.k,alba,p,side*(w*.5-width*.5),b,t,width,.394)
                    mullion(one.m,rim,p,side*(w*.5-width-.025),b,t,.108,.381)
                if w>12.:
                    mullion(one.k,alba,p,0,b,t,.724,.381)
                    if b<23.:
                        for k in range(4):
                            top=min(t,b+(k+1)*H*9.)
                            if top<=b+k*9*H:break
                            # External diagonal panels span between the
                            # paired granite columns at the mechanical band.
                            if not k%2 and top<t-1.:
                                for side in [-1,1]:
                                    one.k.rod(panel,p(0,top-2.913*H,-.327),p(side*w*.413,top,-.327),.379,.456,4)
                                    one.m.rod(alba,p(0,top-2.913*H,-.628),p(side*w*.413,top,-.628),.229)
        one.k.cap(cover,g,t);volume(g,t,b)
    tier(outer,14.,190.,41,alba,smalt)
    tier(inner,190.,226.,8,panel,smalt)
    tier(crown,226.,259.951,8,alba,smalt)
    for g,h in [(outer,78.24),(outer,137.931),(outer,187.991),(inner,223.84),(crown,253.119)]:
        for p,w,a in faces(g):
            sill(one.k,rim,p,w,h,.412,1.348)
            sill(one.k,alba,p,w,h+.994,.403,.617)
            if w>5.:
                for j in [-1,0,1]:wall(one.m,deep,p,w,h+j*.297,h+j*.297+.084,-.439)
    for i in range(4):
        q=corner(P,0,0,i*pi*.5)
        # Triangular set-backs leave a small terrace beside each stair.
        for y,r,d in [(190.,16.61,21.61),(226.,14.18,16.52),(259.98,12.46,14.21)]:
            for side in [-1,1]:
                one.m.box(rim,side*(r-2.198),y+.193,-d+.097,4.413,.388,.267,q)
                one.m.box(steel,side*(r-.134),y+.213,-.5*(r+d),.19,.431,d-r,q)
        one.k.box(alba,0,269.763,-14.04,5.647,20.914,2.289,q)
        one.m.box(rim,0,268.391,-15.219,2.75,17.319,.131,q)
        lens(one.k,q,0,280.271,-14.6,.276)
        for j in [-1,1]:
            one.m.box(whiteLed,j*2.703,269.726,-15.203,.099,19.79,.083,q)
    # Distinctive open rib crown around a circular recessed plant room.
    r=14.839
    circle=lambda a,h,rad:P(cos(a)*rad,h,sin(a)*rad)
    one.k.patch(steel,60,1,lambda u,v:circle(-u*tau,259.68+v*18.4,12.21))
    for i in range(56):
        a=i*tau/56
        f=corner(P,r*cos(a),r*sin(a),a+pi*.5)
        h=278.933 if i%14 else 280.166
        one.k.box(panel,0,(260+h)*.5,0,.634,h-260.,.913,f)
        if i%7 in [0,1,6]:one.m.box(alba,0,269.724,-.493,.697,19.431,.254,f)
        if i%14==7:uobName(one,f,0,268.133,10.587,-.572)
    for y in [259.8,262.7,272.93,278.69]:
        one.k.rail(panel,56,.371,lambda u:circle(u*tau,y,r),4)
    roof=[circle(i*tau/32,0,12.36)[::2] for i in range(32)]
    one.roof(roof,277.821,basalt,.583)
    volume([circle(i*tau/28,0,15.18)[::2] for i in range(28)],280.,259.)
    for i in (-1,1):plantRoom(one.m,P,7.,3.,277.86,0,i*4.5,1.04)
    one.antenna(P,3.8,278.,-1.6,4.441)
    one.end()
    # The lower, older tower is offset along the quay. Its faceted
    # corners step back twice and finish in an octagonal lantern.
    two=Building('UOB Plaza Two',141701,nearby(141701,24.))
    Q=orient(141701,.104)
    base=octagon(Q,17.94,7.676)
    two.base(shrink(base,.88),-.317,9.88,piers=alba,doors=False)
    volume(shrink(base,.88),9.886)
    for g,b,t,n in [(base,9.84,100.,22),(octagon(Q,16.72,7.1),100.,128.,7),
          (octagon(Q,14.52,6.01),128.,140.,3),(octagon(Q,12.43,5.463),140.,156.,4)]:
        two.skin(g,b,t,n,smalt,alba,.111,1.034,brightMetal,1.761,.133)
        volume(g,t,b)
        for p,w,a in faces(g):
            for s in [-1,1]:
                mullion(two.k,alba,p,s*(w*.5-.563),b,t,1.153,.37)
            sill(two.m,alba,p,w,t-.392,.48,.784)
    head=octagon(Q,11.65,4.7)
    two.k.shaft(slate,head,156.,161.55,cover);volume(head,161.87,156.)
    for p,w,a in faces(head):
        for j in range(8):mullion(two.m,panel,p,(j/7-.5)*w,156.,161.76,.332,.206)
        sill(two.k,alba,p,w,161.671,.345,.658)
    for j in range(4):
        p=corner(Q,0,0,j*pi*.5)
        uobName(two,p,0,146.213,8.4,-12.56)
        lens(two.m,p,0,162.01,-11.53)
    plantRoom(two.m,Q,9.3,3.848,161.551,2.211,1.16,1.517)
    two.end()
    link=Building('UOB Plaza / atrium',141696,[141749])
    walk=ring(141696)
    link.k.shaft(smalt,walk,16.85,32.61,cover)
    link.k.cap(alba,walk,16.85)
    volume(walk,32.61,16.85)
    for p,w,a in faces(walk):
        if w<9.:continue
        for y in (17.136,20.893,24.758,28.64,32.274):sill(link.k,alba,p,w,y,.381,.77)
        for j in range(1,round(w/2.56)):mullion(link.m,panel,p,w*(j/round(w/2.56)-.5),16.98,32.675,.194,.138)
    # Generous covered passage from the quayside toward Chulia Street.
    start,end=location(141752),location(141701)
    L,_,theta=edgePoint(start,end)
    for j in [-1,1]:
        for s in (-1,1):
            x,z=j*23.8,16.542*s
            link.k.rod(alba,L(x,0,z),L(x,17.,z),1.124,1.667,12,True)
            volume(rect(L,2.642,2.642,x,z),16.944)
        link.k.box(basalt,j*26.,8.4,.132,3.753,16.92,19.482,L)
        volume(rect(L,3.753,19.482,j*26.,.132),16.861)
        for i in range(3):link.f.box(daylight,j*(11+i*3.271),16.791,0,.123,.152,27.,L)
    link.end()
    view('uobCrown',(-3347.11,277.913,-1328.344),(-3538.,240.,-1158.),32)
    view('boatQuay',(-3381.6,38.16,-1487.53),(-3504.12,129.25,-1127.8),51)
    view('uobWalk',(-3476.,3.73,-1181.),(-3483.,7.34,-1131.),58)

def ocbcCentre():
    # Arup Journal 1976 no.3, pages 3–11: two semi-circular service
    # cores of 20 m diameter stand 35 m apart. The equipment decks
    # are 20 m wide, the 42 office floors are 31 m wide.
    bank=Building('OCBC Centre',141681,[141678,141682,141687,141688,141689,141690])
    x,z=location(141681)
    P=pivot(x+1.202,0,z+.442,.4631)
    def arc(s,u,r=10.,h=0):return P(s*(17.5+r*cos(u)),h,s*r*sin(u))
    hull=[arc(s,(i/18-.5)*pi)[::2] for s in (1,-1) for i in range(19)]
    volume(hull,198.)
    for s in (-1,1):
        bank.k.patch(sandstone,28,1,lambda u,v:arc(s,(.5-u)*pi,10.,-.441+198.441*v))
        for j in range(1,25):
            a=(j/25-.5)*pi
            bank.m.rod(granite,arc(s,a,10.,.12),arc(s,a,10.,197.911),.027)
        for j in range(1,50):
            if j%4:continue
            bank.m.rail(granite,24,.034,lambda u:arc(s,(u-.5)*pi,10.01,j*3.915))
        for v in (-1,1):
            bank.k.box(granite,17.488*s,98.541,v*9.963,.312,197.973,.165,P)
    bank.k.box(shadow,0,98.03,0,34.966,196.21,20.,P)
    bank.base(rect(P,34.913,29.82),-.36,15.912,lobby,sandstone,6.9,False)
    volume(rect(P,34.92,29.82),16.)
    for b,t in [(21.26,74.02),(80.14,132.86),(138.923,191.644)]:
        g=rect(P,35.,31.)
        volume(g,t,b-.451)
        step=(t-b)/14
        bank.k.cap(sandstone,g,t)
        bank.k.cap(granite,g,b-.436)
        bank.k.box(basalt,0,b-.137,0,34.967,.613,30.983,P)
        for j,(p,w,a) in enumerate(faces(g)):
            if abs(w-31)<.02:
                for sign in [-1,1]:
                    bank.k.box(sandstone,(w*.5-2.898)*sign,(t+b)*.5,.089,5.842,t-b,.237,p)
                continue
            wall(bank.k,glazing(shadow,b,t,14),p,w,b,t,.131)
            units=16
            for i in range(14):
                y=b+i*step
                sill(bank.k,sandstone,p,w,y+.627,.138,1.273,.017)
                sill(bank.m,granite,p,w,y+1.284,.077,.086,-.131)
                for q in range(1,units):
                    X=w*(q/units-.5)
                    wall(bank.m,granite,p,.033,y+.041,y+1.269,-.142,X)
            for q in range(units+1):
                u=(q/units-.5)*w
                mullion(bank.k,sandstone,p,u,b,t,.543,.681,.117)
                mullion(bank.m,granite,p,u+.264,b,t,.044,.623,.097)
            for u in (-1,1):
                bank.k.box(sandstone,u*17.21,(t+b)*.5,-.109,.791,t-b,1.078,p)
            sill(bank.k,sandstone,p,w,t-.313,.552,.651)
        for s in (-1,1):
            for i in range(7):
                bank.m.box(basalt,0,b-5.318+i*.652,s*10.194,34.88,.184,.5,P)
    bank.roof(hull,197.347,granite,.663)
    for f in (-1,1):
        q=corner(P,0,10.05*f,pi if f==1 else 0.)
        wall(bank.k,sandstone,q,35.042,191.645,197.978,-.117)
        signs('OCBC',q,194.637,-.223,12.034,4.143,-2.182,'logoRed')
        # Stepped red fins over the rim of the roof-mounted roundel.
        centre=5.75
        for j in range(11):
            t=(j-5)*.34;w=sqrt(max(.002,1.814**2-t*t))*2
            bank.k.box(signRed,centre,194.658+t,-.251,w,.232,.194,q)
        bank.k.rail(signRed,32,.129,lambda u:q(centre+1.914*cos(u*tau),194.658+1.914*sin(u*tau),-.271))
        bank.m.box(daylight,0,191.843,-.271,32.881,.076,.051,q)
        plantRoom(bank.m,P,10.8,4.711,197.437,-6.341,f*4.338,2.173)
        lens(bank.m,P,f*25.961,198.178,.281,.151)
    bank.antenna(P,11.45,198.,-4.44,6.14)
    bank.end()
    view('ocbcHead',(-3590.23,94.371,-1362.631),(-3641.6,106.14,-1132.3),55)

def maybank():
    tower=Building('Maybank Tower',141775,[141780,141806,141807,141808])
    P=orient(141775)
    envelope=ring(141807)
    podium=ring(141806)
    rear=ring(141780)
    blade=ring(141808)
    tower.base(envelope,-.66,8.681,piers=brightMetal,step=4.8,doors=True,label='M A Y B A N K')
    tower.skin(envelope,8.58,18.188,3,navy,panel,.165,1.109,steel,1.639,.151)
    volume(envelope,18.2)
    tower.skin(podium,18.181,42.61,6,navy,panel,.213,.931,brightMetal,1.547,.171)
    volume(podium,42.62,18.)
    tower.skin(rear,42.604,159.881,27,navy,glassFascia,.046,.917,brightMetal,1.74,.094)
    # The front prism breaks the plane of the back blade. Solid,
    # silver knife edges continue above the highest occupied floor.
    tower.skin(blade,42.604,156.641,27,cobalt,glassFascia,.076,.913,brightMetal,1.61,.153)
    volume(rear,175.,42.61);volume(blade,159.78,42.61)
    for g in (rear,blade):
        for p,w,a in faces(g):
            mullion(tower.k,panel,p,-w*.5+.231,42.613,158.912 if g is blade else 165.618,.562,.415)
            for h in (79.,122.3,152.777):
                sill(tower.k,panel,p,w,h,.253,.423)
            if w>25.:
                for x in [-11.,11.]:
                    mullion(tower.k,panel,p,x,41.14,158.949 if g is blade else 165.62,.442,.316)
    for p,w,a in faces(blade):
        if w>26.:continue
        wall(tower.k,slate,p,w,156.628,159.11)
        for h in [156.985,157.944,158.803]:sill(tower.m,brightMetal,p,w,h,.18,.184)
    f=corner(pivot(-3288.88-X,0,-1224.75-Z,1.1182),18.702,5.735)
    for p,w,a in faces(rear):
        wall(tower.k,slate,p,w,159.829,174.768)
        for j in range(24):sill(tower.m,steel,p,w,160.25+j*.586,.141,.132)
        for s in (-1,1):mullion(tower.k,brightMetal,p,s*(w/2-.19),159.84,175.17,.393,.382)
        sill(tower.k,brightMetal,p,w,174.933,.374,.419)
    for n in [0,1]:
        q=corner(f,0,0,n*pi)
        # Yellow end caps frame the high sign frieze visible over
        # the Fullerton Hotel.
        tower.k.box(goldLeaf,0,170.28,-5.963,37.487,5.871,.816,q)
        signs('Maybank',q,170.31,-6.427,25.681,4.882,-2.443,'dark')
        tower.k.rail(onyx,24,.128,lambda t:q(13.86+2.207*cos(t*tau),170.31+2.192*sin(t*tau),-6.448))
        tower.k.rod(onyx,q(12.771,170.04,-6.449),q(14.966,171.79,-6.449),.229)
        tower.k.rod(onyx,q(12.854,169.34,-6.449),q(14.344,170.32,-6.449),.251)
        for s in [-1,1]:
            for j in range(4):
                tower.m.box(brightMetal,17.037*s,172.19+j*.795,-6.057,2.97,.443,.584,q)
    tower.k.cap(charcoal,rear,174.606)
    plantRoom(tower.m,f,9.2,3.95,174.68,3.55,.23,1.372)
    tower.antenna(f,-16.734,175.,-3.582,3.16)
    tower.end()
    view('maybankBay',(-3043.12,15.4,-1379.85),(-3274.54,98.714,-1181.24),47)

def build():
    pair();ocbcCentre();maybank()

