"""Buildings between Cavenagh Bridge and the southern end of Collyer Quay."""
from finance_harbour import *

def plinth(k,g,base,top,col=cover):
    k.shaft(col,g,base,top,cover)
    k.cap(under,g,base)
    volume(g,top,base)
def drum(p,r,n=32):
    return shape(p,[(cos(tau*i/n)*r,sin(tau*i/n)*r) for i in range(n)])
def collar(b,p,r,y,depth,h,col,ringCount=32):
    q=drum(p,r+depth,ringCount)
    for s,w,a in faces(q):wall(b.k,col,s,w+.009,y,y+h)
    for t in [y,y+h]:
        join(b.k,col,q,t,drum(p,r-.04,ringCount),t)
def oueType(b,p,x,y,z,scale):
    # Continuous rounded lettering, cast with the same corner radius on
    # the sheltered podium and the crown. Separate trim gives side depth.
    def point2(x0,h):return p(x-x0*scale,y+h*scale,z)
    def line(x,h,u,v):b.k.rod(whiteLed,point2(x,h),point2(u,v),.209*scale,sides=7)
    def arc(x,h,a1,a2):
        b.k.rail(whiteLed,6,.209*scale,
                 lambda u:point2(x+1.123*cos(mix(a1,a2,u)),h+1.123*sin(mix(a1,a2,u))),6)
    for j in [-1,1]:
        line(-4.189+j*1.735,-.824,-4.189+j*1.735,.824)
        line(-4.801,j*1.947,-3.577,j*1.947)
        line(j*1.735,-.824,j*1.735,1.917)
        for i in [-1,1]:
            arc(-4.189+j*.612,i*.824,(1-j)*pi*.5,(1-j)*pi*.5+i*j*pi*.5)
        arc(j*.612,-.824,(1-j)*pi*.5,(1-j)*pi*.5-j*pi*.5)
        arc(3.601,j*.824,pi,pi-j*pi*.5)
        line(3.601,j*1.947,5.911,j*1.947)
    line(-.612,-1.947,.612,-1.947)
    line(2.478,-.824,2.478,.824)
    line(2.478,0.,5.793,0.)

def oue():
    # An 18-storey office building. Horizontal sunshades face the bay.
    # At the top, the roof projects over deeply recessed glazing and trees.
    b=Building('OUE Bayfront',143095)
    g=ring(143095);k,m,f=b.k,b.m,b.f
    p=orient(143095,.407)
    slab=shrink(g,.823,mean(g))
    b.base(slab,-.163,9.71,lobby,alba,6.711,True,'OUE  BAYFRONT')
    volume(slab,9.712)
    k.cap(under,g,9.705)
    for q,w,a in faces(g):
        n=max(1,round(w/7.642))
        for i in range(n):
            u=w*(i/n-.5)
            k.rod(alba,q(u,-.119,.913),q(u,9.733,.913),.591,sides=9)
            m.rod(granite,q(u,-.119,.913),q(u,1.013,.913),.639,sides=9,caps=True)
            volume(rect(q,1.037,1.046,u,.913),9.731)
        b.curtain(q,w,9.71,88.231,15,quartz,marine,.172,1.531,pewter,1.438,.074)
        if w<8.:continue
        # Pairs of independent blades in front of the sealed units.
        if sin(a)>.45:
            for i in range(15):
                y=9.71+(88.231-9.71)*i/15
                for t in [.164,1.442]:
                    sill(m,brightMetal,q,w+.048,y+t,.493,.134,-.213)
        else:
            for j in range(n*5):
                u=w*(j/(n*5)-.5)
                mullion(m,panel,q,u,9.862,88.218,.106,.548)
        for t in [9.727,88.158]:
            sill(k,brightMetal,q,w+.166,t,.805,.481)
    volume(g,88.87,9.71)
    k.cap(cover,g,88.725)
    upper=shape(p,[(-20.23,-38.89),(-9.46,-38.89),(-9.36,-30.18),
        (1.86,-30.11),(12.732,9.5),(5.88,11.38),(4.56,19.02),(-20.85,19.01)])
    b.skin(upper,88.712,97.412,1,smalt,pewter,0,.338,panel,1.285,.143,False)
    volume(upper,97.631,88.70)
    for q,w,a in faces(g):
        n=max(1,round(w/6.627))
        for i in range(n):
            u=w*(i/n-.5)
            k.rod(panel,q(u,88.496,.463),q(u,97.781,.463),.329,sides=8)
            volume(rect(q,.638,.641,u,.463),97.898,88.483)
        wall(k,quartz,q,w,97.53,100.04)
        sill(k,marine,q,w,88.234,.361,.944)
        sill(k,brightMetal,q,w+.073,99.979,.192,.143)
        sill(m,whiteLed,q,w,97.561,.117,.095)
        if w>2.4:rail(m,brightMetal,q,-w*.5,w*.5,88.741,.134,.063,2.111)
        if sin(a)>.75 and w>25.:
            k.box(navy,-w*.305,93.143,-.046,w*.363,8.765,.24,q)
            for j in range(10):
                mullion(m,rim,q,w*(-.46+j*.036),88.418,97.64,.118,.221,-.158)
            oueType(b,q,-w*.305,93.203,-.70,1.183)
            for z in [0,11.2,19.15]:
                foliage(b,q,z,89.312,2.214,6.183,1.843,731+int(z))
                plant(q,z,89.421,2.641,17,1.017,.934)
        if w>17. and cos(a)<-.91:oueType(b,q,0.,93.31,-.792,1.049)
    k.cap(under,g,97.552);k.cap(cover,g,99.998)
    volume(g,100.,97.528)
    roofEquipment(b,corner(p,-3.774,-5.197),100.,19.,11.45)
    b.end()
    view('oueDeck',(-3109.38,116.34,-998.128),(-3228.561,84.314,-879.837),27.4)

    # The conserved revolving restaurant. Two offset sheets of fins
    # surround the narrow core. The radial soffit is visible from the quay.
    b=Building('OUE Tower',143097,[143089,143079],far=3117,trim=727,detail=252)
    k,m,f=b.k,b.m,b.f;p=orient(143097,.335)
    # The curved paving at the foot stops before the Collyer Quay kerb.
    ramp=drum(p,11.954,48)
    k.shaft(cover,ramp,-.292,.092,cover)
    volume(ramp,.092)
    for r in [6.841,9.176,11.231]:
        m.rail(basalt,48,.063,lambda u:p(r*cos(tau*u),.084,r*sin(tau*u)))
    for i in range(18):
        a=i*tau/18
        q=corner(p,0,0,a)
        m.box(granite,0,.096,-8.907,.063,.014,5.978,q)
        if i in [1,3,10,12]:
            foliage(b,q,0,.761,-9.931,2.916,1.73,22+i)
            plant(q,0,.948,-9.934,3,.422,.518)
            volume(rect(q,2.923,1.713,0,-9.931),.97)
            m.box(cedar,0,.547,-8.87,2.937,.117,.487,q)
    g=drum(p,5.487,32)
    k.shaft(lobby,g,-.213,22.918)
    volume(g,30.397)
    for i in range(8):
        q=corner(p,0,0,tau*i/8)
        if i%2==0:
            k.box(alba,0,10.482,-5.533,1.236,21.517,1.642,q)
            m.box(granite,0,1.295,-5.622,1.337,2.971,1.694,q)
            volume(rect(q,1.24,1.676,0,-5.53),21.48)
        else:
            q=corner(q,0,-5.635)
            for j in range(-3,4):
                x=.637*j
                d=.241*x*x
                m.box(panel,x,11.766,d*.357,.132,20.723,.212,q)
            for j in range(11):
                m.box(alba,0,1.874*j+1.489,.191,3.698,.116,.14,q)
    # Split into annuli; the core cannot be seen through the curved shell.
    bands=[(6.09,18.78),(10.01,19.331),(13.712,20.261),(14.213,20.378),
           (14.226,20.997),(15.886,21.656),(15.926,22.179)]
    for i,((r,y),(d,t)) in enumerate(zip(bands,bands[1:])):
        join(k,panel if i<4 else brightMetal,drum(p,r,48),y,drum(p,d,48),t)
        if i in [2,3]:continue
        for j in range(48):
            a=tau*j/48;u=cos(a);v=sin(a)
            f.rod(slate,p(r*u,y-.023,r*v),p(d*u,t-.023,d*v),.02)
    g=drum(p,15.754,48)
    for q,w,a in faces(g):
        wall(k,lobby,q,w,22.146,27.946)
        m.box(alba,0,25.119,.007,.153,5.783,.194,q)
    for y,h,c in [(22.07,.852,rim),(23.04,.267,brightMetal),(26.782,.213,panel),(27.231,.89,alba)]:
        collar(b,p,15.644,y,.374,h,c,48)
    k.cap(cover,g,28.119)
    k.rod(panel,p(0,28.09,0),p(0,30.421,0),6.091,sides=24,caps=True)
    collar(b,p,5.964,29.935,.239,.395,slate,24)
    collar(b,p,14.905,21.225,.459,.178,daylight,48)
    volume(drum(p,10.),20.093,18.81);volume(drum(p,14.313),22.342,20.08)
    volume(g,28.188,21.381)
    for a in [-.758,2.383]:
        q=corner(p,0,0,a)
        k.box(alba,0,4.641,-5.843,6.864,.452,4.927,q)
        m.box(daylight,0,4.43,-8.311,6.943,.076,.137,q)
        m.box(slate,0,3.731,-5.778,5.534,1.156,.296,q)
        signs('OUE   TOWER',q,3.794,-5.969,4.846,.68)
        for x in [-1.08,0,1.08]:
            f.box(smalt,x,1.636,-5.748,1.092,3.2,.164,q)
            m.box(pewter,x-.532,1.687,-5.869,.082,3.184,.087,q)
            f.box(champagne,x+.427,1.323,-5.91,.032,1.177,.081,q)
    b.end()
    view('revolving',(-3199.34,4.174,-967.441),(-3222.812,17.94,-936.125),66.)

    # The overhead retail bridge on the Collyer Quay road alignment.
    b=Building('OUE Link',143092,far=2168,trim=563,detail=216)
    g=ring(143092);k,m,f=b.k,b.m,b.f
    plinth(k,g,10.,10.768,granite)
    for q,w,a in faces(g):
        wall(k,lobby,q,w,10.724,14.69)
        n=max(1,round(w/1.642))
        for j in range(n):
            x=w*(j/n-.5)
            m.box(brightMetal,x,12.837,-.123,.106,4.326,.316,q)
        if w>32.:
            m.box(slate,0,13.674,-.326,7.768,1.622,.34,q)
            signs('OUE   LINK',q,13.673,-.518,6.28,1.127)
    plinth(k,g,14.597,15.302,alba)
    volume(g,14.76,10.62)
    p=orient(143092,.318)
    for x in (-26.554,24.516):
        for v in (-3.482,3.482):
            k.rod(alba,p(x,-.232,v),p(x,10.026,v),.734,sides=9)
            volume(rect(p,1.373,1.37,x,v),10.014)
    b.end()


def build():
    oue()
    labour()
    battery()
    land()
    straits()
    china()
    collyer()


def labour():
    # One Marina Boulevard. Retain the asymmetric slot for the offset
    # circulation core. Long vertical stone frames support a glazed box.
    b=Building('One Marina Boulevard / NTUC Centre',143080,[143093,143094])
    p=orient(143094,.568)
    k,m,f=b.k,b.m,b.f
    support=shape(p,[(-27.9,-12.7),(-6.3,-12.8),(-6.3,-5.4),(11.5,-5.4),
        (11.5,-20.8),(33.81,-20.8),(33.77,20.62),(-28.41,20.62)])
    lobbyRing=shrink(support,.78,p(1.8,0.,4.4)[::2])
    lobbyRing[0]=(lobbyRing[0][0]+.26,lobbyRing[0][1])
    b.base(lobbyRing,-.371,8.983,lobby,alba,6.,True,'ONE  MARINA  BOULEVARD')
    volume(lobbyRing,8.99)
    k.cap(under,support,8.885)
    for x,z in [(31.94,-19.),(31.94,-2.17),(31.94,18.784),(9.783,18.),(-8.,18.),(-26.842,18.746),(-26.842,-11.033)]:
        k.box(alba,x,4.638,z,1.541,9.91,1.541,p)
        volume(rect(p,1.55,1.55,x,z),9.197)
    b.skin(support,8.865,25.381,3,bottle,granite,.163,1.096,rim,1.569,.151,False)
    podium=ring(143093)
    k.shaft(alba,podium,-.221,25.39,cover)
    volume(podium,25.397)
    volume(support,25.384,8.9)
    k.cap(cover,support,25.394)
    # Recessed terrace above the assembly hall. A row of freestanding
    # granite piers visually connects it to the offices above.
    planter=shrink(support,.691,(.6,3.91))
    b.skin(planter,25.386,33.464,1,smalt,pewter,.116,.89,panel,2.343,.138)
    volume(planter,33.479,25.32)
    g=shape(p,[(-28.46,-12.82),(-6.321,-12.91),(-6.296,-5.104),(11.53,-5.093),
               (11.67,-20.86),(33.712,-20.861),(33.611,20.64),(12.19,20.59),
               (12.208,18.014),(-6.267,18.006),(-6.284,20.66),(-28.39,20.671)])
    k.cap(under,g,33.463)
    for i,(q,w,a) in enumerate(faces(g)):
        if w<3.:
            wall(k,slate,q,w,33.464,158.763)
            continue
        if w>19.:
            foliage(b,q,0,26.122,1.71,w-.326,2.437,i+158)
            for j in range(round(w/7.351)):
                x=w*((j+.5)/round(w/7.351)-.5)
                plant(q,x,26.33,1.616,17,1.032,1.016)
                k.box(panel,x,29.43,1.956,.66,8.317,1.167,q)
                volume(rect(q,.707,1.173,x,1.977),33.616,25.396)
            rail(m,brightMetal,q,-.5*w,.5*w,25.977,.239)
        b.curtain(q,w,33.448,158.763,26,bottle,slate,.086,1.004,pewter,1.382,.109)
        if i in (0,4,6,10):
            for j in [-1,1]:
                mullion(k,alba,q,j*(w*.5-.59),24.792,162.181,1.396,.398)
                mullion(m,granite,q,j*(w*.5-1.39),33.54,161.213,.16,.464)
        elif i in (2,8):
            wall(k,granite,q,w,33.486,158.743,-.134)
            for j in [-1,0,1]:
                mullion(k,onyx,q,j*4.943,36.,155.673,1.892,.181,-.139)
                for s in [-1,1]:mullion(m,alba,q,j*4.943+s*1.174,33.388,158.677,.426,.493,-.254)
        if i in (5,11):
            for j in range(8):
                x=w*(j/8-.5)
                mullion(m,rim,q,x,35.776,161.18,.225,.369)
        sill(k,pewter,q,w,33.69,.719,.852)
        sill(k,panel,q,w,158.35,.653,1.157)
        wall(k,slate,q,w,158.71,162.14)
        sill(k,brightMetal,q,w,162.233,.423,.321)
    volume(g,163.12,33.403)
    b.roof(g,162.376,rim,.621)
    for i in [4,5]:
        q,w,a=list(faces(g))[i]
        # The mark is centred across a small backlit crown panel.
        k.box(alba,0,158.335,-.756,17.392,5.096,.477,q)
        signs('NTUC',q,158.21,-1.068,13.621,4.709,0,'logoRed')
    roofEquipment(b,corner(p,17.41,1.627),163.,21.71,13.112)
    plantRoom(m,p,13.19,9.671,162.613,-14.441,4.895,3.021)
    b.end()
    view('ntucBay',(-3083.972,42.233,-892.76),(-3255.871,94.267,-800.327),53.6)

def battery():
    # The through-block link runs beside the original hexagonal tower.
    # Separate ground and floating volumes let a player walk the passage.
    b=Building('Six Battery Road',141709,[141695])
    k,m,f=b.k,b.m,b.f
    p=orient(141695,-.43)
    shell=ring(141709)
    western=shape(p,[(-58.21,23.418),(-59.424,19.72),(-37.18,-22.772),
                      (-35.271,-22.778),(-35.267,23.416)])
    tower=ring(141695)
    podium=shape(p,[(-25.64,21.91),(-25.64,-22.547),(21.976,-22.568),(22.38,22.112)])
    for g in [western,podium]:
        b.base(g,-.246,8.769,lobby,champagne,5.926,True,'SIX    BATTERY   ROAD')
        volume(g,8.876)
    paving=rect(p,10.227,49.834,-30.469,-.189)
    k.shaft(cover,paving,-.239,.101,cover)
    volume(paving,.103)
    for j in range(19):
        m.box(granite,-30.438,.105,-24.061+2.61*j,9.542,.015,.151,p)
    for sign in [-1,1]:
        for j in range(4):
            x=-30.474+sign*4.356
            z=(j-1.5)*11.36
            m.box(alba,x,.423,z,1.37,.718,5.622,p)
            m.box(grass,x,.824,z,1.223,.152,5.368,p)
            volume(rect(p,1.361,5.689,x,z),.927)
            for d in [-1,0,1]:plant(p,x,.923,z+d*1.361,5,.921,1.143)
            plant(p,x,.916,z,17,.782,1.026)
    for j in range(17):
        z=(j-8)*2.981
        m.box(champagne,-30.411,8.562,z,9.548,.327,.348,p)
        m.box(daylight,-30.411,8.37,z,8.691,.076,.102,p)
        for u in [-1,1]:
            m.box(steel,-30.452+2.08*u,8.233,z,.637,.352,.841,p)
            f.box(whiteLed,-30.452+2.08*u,8.023,z,.373,.082,.326,p)
    plinth(k,shell,8.734,9.258,champagne)
    k.shaft(bottle,shell,9.246,13.342,cover)
    volume(shell,13.357,9.177)
    for q,w,a in faces(shell):
        n=1+round(w/2.647)
        for i in range(n):
            x=w*(i/n-.5)
            # Alternating folds catch the early afternoon sun separately.
            k.polygon(warm,q(x,9.19,-.18),q(x,13.5,-.244),q(x+w/n,12.67,-.847))
            k.polygon(champagne,q(x,9.19,-.18),q(x+w/n,12.67,-.847),q(x+w/n,9.188,-.632))
            m.rod(pewter,q(x,9.19,-.362),q(x+w/n,12.688,-.939),.061)
        sill(k,champagne,q,w,13.377,.787,.315)
        sill(m,daylight,q,w,8.787,.656,.091)
    # Continuous pink granite fins and a deeply recessed line of green
    # strip windows give the older tower its narrow, vertical proportions.
    b.skin(tower,13.368,169.636,39,bottle,warm,.214,1.031,champagne,2.011,.143,False)
    for i,(q,w,a) in enumerate(faces(tower)):
        n=max(2,round(w/2.882))
        for j in range(n):
            x=w*(j/n-.5)
            mullion(k,warm,q,x,13.414,173.958,.863 if j==0 else .474,.596)
            mullion(m,sandstone,q,x+.249,13.648,173.61,.104,.437,-.183)
        for h in [45.411,93.563,137.59]:
            sill(k,warm,q,w+.391,h,.671,1.742)
            sill(m,granite,q,w+.425,h+.932,.697,.116)
        wall(k,warm,q,w,169.604,173.998)
        sill(k,granite,q,w,170.799,.321,.597)
        sill(m,brightMetal,q,w,174.011,.581,.179)
        if w>33.2:
            m.box(warm,0,171.331,-.703,15.248,4.668,.263,q)
            signs('SIX   BATTERY   ROAD',q,171.59,-.862,14.113,1.263,0,'ink')
    volume(tower,174.09,12.87)
    k.cap(cover,tower,173.941)
    roofEquipment(b,corner(p,0,0,-1.047),174.024,23.512,13.171)
    b.end()
    view('sixLink',(-3385.561,3.897,-1172.664),(-3364.201,4.654,-1124.863),65.9)


def land():
    # 2025 retrofit. A convex canopy projects into the old podium
    # footprint but leaves the plaza at grade and open at both ends.
    b=Building('Singapore Land Tower',141694,[141751])
    p=orient(141694,-.666)
    k,m,f=b.k,b.m,b.f
    g=ring(141694)
    base=shrink(g,.819)
    b.base(base,-.214,12.362,lobby,brightMetal,5.29,True,'SINGAPORE   LAND   TOWER')
    volume(base,12.433)
    k.cap(under,g,12.371)
    platform=shrink(ring(141751),.992)
    plinth(k,platform,-.449,.105,granite)
    for j in range(4):
        q=corner(p,0,0,j*pi*.5)
        for x in [-18.761,-9.35,9.35]:
            k.rod(panel,q(x,-.166,-18.762),q(x,12.412,-18.762),.718,sides=9)
            m.rod(steel,q(x,-.166,-18.762),q(x,.802,-18.762),.772,sides=9,caps=True)
            volume(rect(q,1.442,1.442,x,-18.762),12.383)
    # Tapered ribs span from the corner columns to the white perimeter
    # blade. The canopy bends along the south and east faces.
    for side in [1,2]:
        q=corner(p,0,0,side*pi*.5)
        def awning(u,v,D=0):
            x=(u-.5)*40.
            w=11.7+6.472*sin(pi*u)
            return q(x,8.621+v*1.64+v*v*.46+D,-16.116-w*v)
        k.patch(silver,20,1,lambda u,v:awning(u,v))
        m.patch(panel,20,1,lambda u,v:awning(u,1.,v*.452-.399))
        volume(shape(q,[(-20.,-16.1),(-20.,-27.91),(0,-34.37),(20.,-27.91),(20.,-16.1)]),10.61,8.347)
        for j in range(21):
            k.rod(panel,awning(j/20,0,-.109),awning(j/20,1,-.156),.179)
            if j%2==1:m.rod(daylight,awning(j/20,0,-.244),awning(j/20,1,-.296),.056)
        for j in range(8):m.rail(pewter,16,.08,lambda u:awning(u,(j+1)*.125,-.062))
        for x in [-13.9,13.9]:
            planter=rect(q,5.42,1.51,x,-23.88,.281)
            k.shaft(granite,planter,.068,.693,grass)
            volume(planter,.731)
            for j in range(5):
                plant(q,x+1.01*(j-2),.721,-23.89,5,.893,.86)
            plant(q,x,.734,-23.92,17,.838,.944)
            m.box(cedar,x,.602,-24.785,5.29,.14,.455,q)
            f.box(daylight,x,.445,-24.71,5.152,.055,.138,q)
        for j in [-2,-1,1,2]:
            m.box(granite,5.697*j,.109,-23.916,.153,.017,14.219,q)
    # L49 rooftop gallery and a re-skinned double-glazed office tower.
    b.skin(g,12.344,179.743,44,silver,pewter,.083,.913,pewter,1.591,.082,False)
    volume(g,179.84,12.289)
    for i,(q,w,a) in enumerate(faces(g)):
        for j in range(26):
            x=w*(j/26-.5)
            mullion(k,brightMetal,q,x,12.298,181.274,.291 if j%2 else .201,.481)
            mullion(m,whiteLed if j%13==0 else panel,q,x-.107,12.41,180.411,.051,.061,-.463)
        for h in [12.912,59.821,116.941,179.463]:
            sill(k,panel,q,w+.249,h,.718,.71)
            sill(m,pewter,q,w+.299,h+.316,.781,.113)
    k.cap(cover,g,179.714)
    interior=shrink(g,.684)
    b.skin(interior,179.711,189.514,1,bottle,granite,.112,.513,panel,1.66,.143)
    volume(interior,189.713,179.692)
    for i,(q,w,a) in enumerate(faces(g)):
        for j in range(7):
            x=w*(j/7-.5)
            k.box(brightMetal,x,184.619,.23,.243,9.644,.536,q)
        rail(m,rim,q,-w*.5,w*.5,180.128,.41,.064)
        foliage(b,q,0,180.36,2.018,24.,2.101,930+i)
        for j in [-2,-1,1,2]:plant(q,5.931*j,180.514,2.419,17,1.29,1.304)
        sill(k,whiteLed,q,w,189.21,.792,.109)
    plinth(k,shrink(g,1.043),189.229,190.15,panel)
    roofEquipment(b,p,190.16,23.71,12.466)
    b.end()
    view('landGallery',(-3250.5,222.48,-1134.218),(-3337.739,184.64,-1073.3),34.)
    view('landPlaza',(-3314.55,3.713,-1043.76),(-3336.645,10.027,-1074.184),52.)

def straits():
    # The former Straits Trading Building is a tapered shard stepping
    # back at two separate open terraces. The building:part data has
    # missing storeys and intersecting envelopes; clip at each joint.
    b=Building('MYP Centre / Straits Trading Building',141777,[141781,*range(141795,141801)])
    p=orient(141781,.023);k,m,f=b.k,b.m,b.f
    platform=shrink(ring(141797),.976)
    lobby0=shrink(platform,.837,(-3301.-X,-1106.-Z))
    b.base(lobby0,-.371,7.145,lobby,panel,6.278,True,'MYP  CENTRE')
    volume(lobby0,7.141)
    k.cap(under,platform,7.117)
    for q,w,a in faces(platform):
        if w>7.:
            n=round(w/7.328)
            for j in range(n):
                x=w*((j+.5)/n-.5)
                k.box(alba,x,3.441,.236,.948,7.943,.875,q)
                volume(rect(q,.951,.879,x,.236),7.068)
        wall(k,slate,q,w,7.111,21.792)
        for j in range(4):
            sill(k,pewter,q,w,7.657+3.574*j,.335,.951)
            if w>5.:
                for i in range(4):sill(m,panel,q,w,8.583+3.574*j+.573*i,.227,.144)
    b.roof(platform,21.811,panel,.45)
    volume(platform,21.887,7.055)
    # Nineteen office courses in three bands with separate plant floors.
    for j,(id,y,t,n) in enumerate([(141796,22.,43.19,4),(141798,51.,69.,4),
                (141799,76.988,86.,2),(141800,86.,92.,1),(141781,92.,141.562,8)]):
        g=ring(id)
        b.skin(g,y,t,n,navy,glassFascia,.147,1.273,pewter,1.46,.11,False)
        volume(g,t,y)
        k.cap(cover,g,t)
        k.cap(under,g,y+.016)
        for q,w,a in faces(g):
            if w>1.:
                mullion(k,brightMetal,q,-w*.5,y,t,.344,.297)
                for u in range(n):
                    h=y+(t-y)*(u+.231)/n
                    sill(k,brightMetal,q,w+.023,h,.364,.203)
                if j in (0,1):
                    sill(k,pewter,q,w,t-.082,.529,.487)
            if j in (0,1) and w>10.964 and (sin(a)>.63 or cos(a)>.672):
                foliage(b,q,0,t+.566,1.379,w-.86,2.413,j+int(w))
                for u in range(round(w/6.381)):
                    x=w*((u+.5)/round(w/6.381)-.5)
                    plant(q,x,t+.721,1.282,17,.911,.921)
                    k.box(pewter,x,t+3.781,2.317,.511,8.55,.683,q)
            if j in (0,1):rail(m,pewter,q,-w*.5,w*.5,t+.334,.191,.052,2.534)
    for y,g in [(43.19,shrink(ring(141796),.627)),(69.,ring(141795))]:
        k.shaft(smalt,g,y-.024,y+8.05,under)
        volume(g,y+8.104,y-.04)
        for q,w,a in faces(g):sill(m,brightMetal,q,w,y+3.89,.426,.257)
    g=ring(141781);roof=shrink(g,.896)
    for q,w,a in faces(g):
        louver(b,q,w,141.548,147.859)
        sill(k,brightMetal,q,w,147.844,.495,.348)
        if w>19.06 and (sin(a)>.781 or cos(a)>.421):
            k.box(navy,0,144.671,-.63,13.661,6.251,.13,q)
            signs('MYP',q,144.81,-.768,10.715,4.683)
    k.cap(cover,g,147.931)
    volume(g,147.951,141.432)
    roofEquipment(b,corner(p,2.313,1.104),147.99,19.873,8.862)
    b.end()
    view('batteryCrowns',(-3150.82,194.74,-1283.12),(-3316.581,103.194,-1134.35),52.)


def bankMark(b,p,y,x,d,scale=1.):
    def at(a,v):return p(x+scale*a,y+scale*v,d)
    b.k.rail(signRed,32,.236*scale,lambda u:at(2.191*cos(tau*u),2.191*sin(tau*u)),5)
    for i in [-1,1]:
        b.m.rod(signRed,at(0,.927*i),at(0,2.191*i),.228*scale)
        b.m.rod(signRed,at(.961*i,-1.033),at(.961*i,1.033),.236*scale)
        b.m.rod(signRed,at(-1.062,.992*i),at(1.062,.992*i),.236*scale)

def china():
    # 1953 Art Deco street facade and the much taller, later white
    # spire. The earlier tower is kept to the south of the 1999 tower.
    b=Building('Bank of China / Battery Road',141776,[141778,141801,141802,141803,141804,141805])
    p=orient(141778,-.454)
    k,m,f=b.k,b.m,b.f
    g=shrink(ring(141776),.992)
    b.base(shrink(g,.908),-.277,6.534,smalt,alba,4.93,True,'BANK  OF  CHINA')
    volume(shrink(g,.908),6.552)
    k.cap(under,g,6.532)
    b.skin(g,6.542,10.236,1,silver,alba,.181,.721,slate,1.433,.144)
    volume(g,10.244,6.39)
    for id in [141804,141805,141802]:
        g0=shrink(ring(id),.968)
        b.skin(g0,10.246,data[id]['top'],3,shadow,alba,.191,.92,granite,1.416,.087)
        volume(g0,data[id]['top'],10.24)
    w=shape(p,[(-2.7,8.47),(-2.228,27.69),(10.92,27.682),(15.78,21.537),(15.753,8.614)])
    b.skin(w,10.229,49.753,14,shadow,alba,.146,.649,pewter,1.574,.128,False)
    for q,L,a in faces(w):
        n=max(3,round(L/2.023))
        for j in range(n):
            x=L*(j/n-.5)
            mullion(k,alba,q,x,9.251,50.228,.782 if j==0 else .476,.434)
        for t in [11.013,12.31,47.934,48.913,49.971]:
            sill(k,alba,q,L+.246,t,.657,.591)
        if L>11.2 and (sin(a)>.641 or cos(a)<-.8):
            k.box(alba,0,48.974,-.671,L+.819,3.543,.321,q)
            bankMark(b,q,49.091,4.111,-.931,.537)
            signs('BANK OF CHINA',q,49.119,-.895,7.712,1.258,-1.168,'ink')
    b.roof(w,50.091,alba,.711)
    volume(w,50.811,10.226)
    # Projected stepped core, split architraves and setbacks. Follows
    # the prominent north face and its vertical corner fins.
    body=shape(p,[(-15.,-6.382),(-11.937,-6.367),(-4.169,-13.32),(1.679,-13.327),
                  (11.263,-5.818),(15.717,-5.751),(15.846,8.584),(11.944,12.869),
                  (8.139,12.921),(6.841,8.34),(-5.946,8.197),
                  (-7.627,12.629),(-11.414,12.608),(-15.213,8.067)])
    for q,w,a in faces(body):
        if w<5.31:
            wall(k,alba,q,w,10.223,161.604)
            if w>3.7:mullion(m,granite,q,0,19.722,157.32,.314,.181)
            continue
        b.curtain(q,w,10.171,157.031,34,smalt,alba,.179,1.047,rim,1.693,.115,False)
        n=max(1,round(w/2.672))
        for j in range(n):
            mullion(k,alba,q,w*(j/n-.5),10.251,162.932,.84,.731)
        for t in [50.734,83.581,119.017,156.968]:
            sill(k,alba,q,w+.101,t,.742,.841)
        wall(k,alba,q,w,157.011,161.614)
        if w>11. and sin(a)>.78:
            k.box(alba,0,155.298,-.462,w+.348,8.978,1.027,q)
            bankMark(b,q,155.196,4.386,-1.193,.981)
            signs('BANK OF CHINA',q,155.424,-1.013,8.673,1.538,-1.93,'ink')
    k.cap(cover,body,161.61)
    volume(body,161.684,10.08)
    for x,z,width,depth,h in [(16.421,.084,1.918,6.013,164.73),(-15.731,-.068,1.739,6.111,164.723),(-1.244,-15.223,5.931,3.91,168.)]:
        k.box(alba,x,(h+9.973)*.5,z,width,h-9.973,depth,p)
        volume(rect(p,width,depth,x,z),h,9.965)
        q=corner(p,x,z,.5*pi*(1 if x>0 else -1) if z> -5 else 0.)
        span=depth if z> -5 else width
        rise=width if z> -5 else depth
        mullion(k,alba,q,0,20.32,h-3.18,span*.72,.27,-rise*.5)
        for j in [-1,1]:
            mullion(m,granite,q,j*span*.382,20.139,h-2.973,.093,.111,-rise*.5-.226)
        if z< -5:
            bankMark(b,q,h-5.906,0,-rise*.5-.54,.851)
            for j,text in enumerate('中国银行'):
                signs(text,q,h-12.214-3.713*j,-rise*.5-.326,3.271,3.221,0,'ink')
        lens(k,p,x,h+.093,z,.188)
    plantRoom(m,p,11.29,6.745,161.71,-.862,-.412,3.992)
    b.end()
    view('bankWhite',(-3330.74,168.514,-1232.555),(-3312.673,149.71,-1192.674),51.)
    view('riverBanks',(-3370.3,112.419,-1264.671),(-3311.7,117.3,-1187.7),58.)

def collyer():
    # The former HSBC Building, now 21 Collyer Quay. Round its north-
    # eastern return with a continuous arc through the survey chords.
    b=Building('21 Collyer Quay',141771,[141792,141794])
    p=orient(141771,.277)
    k,m,f=b.k,b.m,b.f
    base=ring(141771)
    w=[(-30.41,7.96),(-22.84,19.719),(17.44,19.123),(19.05,2.79)]
    w+=[(5.133+13.917*cos(k*pi/16),2.79-15.651*sin(k*pi/16)) for k in range(1,9)]
    w+=[(-30.38,-13.236)]
    g=shape(p,w)
    lobbyRing=shrink(g,.836,(-3249-X,-1113-Z))
    b.base(lobbyRing,-.326,8.521,lobby,alba,6.34,True,'21   COLLYER    QUAY')
    volume(lobbyRing,8.553)
    k.cap(under,g,8.479)
    for q,L,a in faces(g):
        if L>7.:
            for j in [-1,1]:
                x=L*.39*j
                k.rod(panel,q(x,-.12,1.32),q(x,8.536,1.32),.538,sides=8)
                volume(rect(q,1.01,1.01,x,1.32),8.492)
        b.curtain(q,L,8.507,92.304,20,bottle,glassFascia,.127,1.34,pewter,1.691,.093,False)
        for i in range(20):
            y=8.507+i*(92.304-8.507)/20
            sill(m,pewter,q,L+.031,y+1.31,.26,.179)
        louver(b,q,L,92.189,94.824)
        sill(k,panel,q,L+.2,94.891,.321,.339)
    k.cap(cover,g,94.739)
    volume(g,95.12,8.501)
    roofEquipment(b,corner(p,-5.762,2.241),94.777,24.76,11.716)
    b.end()
    view('collyerBend',(-3142.637,46.019,-1143.541),(-3246.014,65.836,-1116.317),54.)

