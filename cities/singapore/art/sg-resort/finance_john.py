"""Raffles Place MRT. Street elevation inspired by John Little's gable."""
from finance_common import *
stucco=surface('Lime stucco',0xE4E2D7,61,.76,.029)
coving=surface('Painted cornice',0xF3F1E8,61,.588,.054)
reveal=surface('Sandstone frieze',0xB7B6A8,61,.617,.073)
greenRail=surface('Station enamel',0x1D6A53,62,.36,.39)
castIron=surface('Victorian lamp post',0x294340,62,.329,.29)
def build():
    b=Building('Raffles Place / John Little',143020,far=2050,trim=548,detail=174)
    k,m,f=b.k,b.m,b.f
    # The game uses the real EW14/NS26 A transfer. Its gate and tactile
    # path stay clear of the portico, aligned to the centre arch.
    angle=pi-1.5045
    P=pivot(-3393.1-X,0,-989.75-Z,angle)
    center=corner(P,0,6.46)
    apron=rect(center,25.77,15.648,bevel=1.599)
    k.shaft(cover,apron,-.476,.099,cover)
    volume(apron,.099)
    k.box(reveal,0,2.747,6.667,21.89,5.458,1.77,P)
    volume(rect(P,21.89,1.77,0,6.667),5.512)
    for side in [-1,1]:
        # Solid service rooms and display windows flank the passage.
        q=corner(center,0,0,0 if side<0 else pi)
        for s in (-1,1):
            k.box(stucco,s*6.873,2.862,-2.735,7.946,5.695,3.123,q)
            volume(rect(q,7.981,3.128,s*6.873,-2.735),5.712)
            u=s*6.916
            m.box(reveal,u,2.782,-4.343,6.917,4.489,.181,q)
            m.box(lobby,u,2.781,-4.491,5.876,3.862,.17,q)
            for j in range(-3,4):
                m.box(castIron,u+j*.831,2.781,-4.609,.081,3.886,.086,q)
            for h in [.823,1.976,3.348,4.741]:m.box(castIron,u,h,-4.611,5.936,.077,.099,q)
            m.box(coving,u,.663,-4.624,6.217,.287,.658,q)
            m.box(reveal,u,.341,-4.523,5.997,.43,.459,q)
        # Four principal piers; ornamental capitals and return mouldings
        # project well beyond the limewashed wall behind.
        for x in [-10.385,-3.329,3.329,10.385]:
            z=-5.123
            k.box(stucco,x,2.779,z,1.092,5.436,1.434,q)
            volume(rect(q,1.236,1.638,x,z),5.613)
            for u in (-.409,.409):
                m.rod(coving,q(x+u,.617,z-.674),q(x+u,4.48,z-.674),.182,.164,10)
            m.box(reveal,x,2.761,z-.717,.413,3.198,.109,q)
            m.box(coving,x,2.769,z-.785,.256,3.056,.057,q)
            for y,w,h,d,c in [(.318,1.433,.488,1.802,reveal),(.659,1.494,.196,1.841,coving),(.829,1.212,.151,1.527,reveal),
                   (.977,1.181,.108,1.496,coving),(4.376,1.249,.173,1.617,coving),(4.542,1.327,.149,1.663,reveal),
                   (4.831,1.194,.465,1.547,stucco),(5.046,1.509,.172,1.958,coving),(5.17,1.371,.081,1.764,reveal)]:
                m.box(c,x,y,z,w,h,d,q)
            for j in [-1,0,1]:
                f.rod(coving,q(x+j*.335,4.816,z-.765),q(x+j*.335,4.816,z-.944),.133,.073,8,True)
        k.box(stucco,0,5.796,-4.938,21.975,1.529,2.014,q)
        for h,w,l,d,c in [(5.259,22.31,.221,2.414,coving),(5.424,22.31,.094,2.447,reveal),
           (6.077,22.454,.176,2.421,reveal),(6.251,22.725,.193,2.768,coving),
           (6.46,22.96,.207,2.879,coving)]:
            k.box(c,0,h,-4.929,w,l,d,q)
        for i in range(-24,25):
            m.box(coving,i*.45,6.024,-6.151,.222,.261,.313,q)
        for s in [-1,1]:
            k.box(stucco,s*8.63,6.847,-5.384,4.706,.669,1.632,q)
            m.box(coving,s*8.63,7.203,-5.42,4.835,.192,1.778,q)
            for i in range(7):
                u=s*(6.613+i*.61)
                m.box(reveal,u,6.866,-6.232,.407,.431,.102,q)
                m.box(stucco,u,6.858,-6.304,.289,.289,.098,q)
        # Relief spandrels over the side arches; retain the full width
        # and height over the central gate.
        for s in [-1,1]:
            u=s*6.867
            R=2.958
            def arch(t,r):return q(u+r*cos(pi*t),2.874+r*.692*sin(pi*t),-5.622)
            k.patch(stucco,24,1,lambda t,v:blend(arch(t,R),q(u+R*cos(pi*t),5.241,-5.622),v))
            for h,r,c in [(.14,R+.065,coving),(.091,R+.277,reveal)]:
                m.rail(c,24,h,lambda t:arch(t,r),6)
            m.box(coving,u,4.954,-5.727,.451,.574,.358,q)
        # Pediment, drum, recess, rosettes, flanking urns and scrollwork.
        k.polygon(stucco,q(-7.926,6.372,-6.07),q(0,9.273,-6.07),q(7.926,6.372,-6.07))
        k.polygon(stucco,q(7.926,6.372,-4.746),q(0,9.273,-4.746),q(-7.926,6.372,-4.746))
        for s in [-1,1]:
            k.polygon(stucco,q(s*7.926,6.372,-6.07),q(0,9.273,-6.07),q(0,9.273,-4.746),q(s*7.926,6.372,-4.746))
            for y,r,d,c in [(6.558,.186,-6.126,coving),(6.338,.123,-6.086,reveal),(6.747,.081,-6.041,coving)]:
                k.rod(c,q(s*7.968,y,d),q(0,y+2.906,d),r,r,6,True)
            for j in range(3):
                x=s*(2.029+j*1.075)
                m.rod(reveal,q(x,7.026,-6.04),q(x,7.026,-6.141),.281,.292,12,True)
                m.rod(coving,q(x,7.026,-6.152),q(x,7.026,-6.285),.182,.119,9,True)
            for x,y in [(s*10.342,7.23),(s*3.683,8.362)]:
                k.box(stucco,x,y+.196,-5.671,.723,.451,.814,q)
                m.box(coving,x,y+.403,-5.671,.832,.154,.936,q)
                m.rod(stucco,q(x,y+.479,-5.671),q(x,y+.979,-5.671),.168,.319,10,True)
                m.rod(coving,q(x,y+.975,-5.671),q(x,y+1.263,-5.671),.336,.035,10,True)
        m.rod(reveal,q(0,7.643,-6.063),q(0,7.643,-6.249),.903,.88,24,True)
        m.rod(stucco,q(0,7.643,-6.252),q(0,7.643,-6.353),.747,.682,24,True)
        for i in range(8):
            a=tau*i/8
            m.rod(coving,q(.118*cos(a),7.643+.118*sin(a),-6.355),q(.621*cos(a),7.643+.621*sin(a),-6.38),.082,.127,5)
        k.box(stucco,0,4.697,-5.293,5.543,.731,.657,q)
        m.box(coving,0,4.284,-5.297,5.554,.139,.685,q)
        m.rod(castIron,q(0,4.703,-5.601),q(0,4.703,-5.669),.409,.403,16,True)
        signs('A',q,4.704,-5.708,.616,.662)
        for j in (-1,1):
            m.box(coving,j*1.564,4.766,-5.652,1.821,.194,.132,q)
        for s in [-1,1]:
            u=s*8.827
            # Historic lampposts and low planting at each corner.
            v=-7.07
            k.rod(castIron,q(u,.083,v),q(u,3.404,v),.127,.06,8)
            m.rod(castIron,q(u,.08,v),q(u,.711,v),.214,.162,8,True)
            m.rod(castIron,q(u,3.382,v),q(u,3.651,v),.094,.31,8,True)
            m.rod(daylight,q(u,3.673,v),q(u,4.247,v),.196,.29,6,True)
            m.rod(castIron,q(u,4.247,v),q(u,4.494,v),.392,.093,8,True)
            f.rod(castIron,q(u,4.487,v),q(u,4.762,v),.073,.023,6)
            k.box(reveal,s*6.311,.283,v-.036,3.381,.471,1.123,q)
            volume(rect(q,3.381,1.123,s*6.311,v-.036),.539)
            for j in range(4):plant(q,s*(5.201+j*.734),.462,v-.036,5,.682,.837)
    k.box(slate,0,5.605,0,21.985,1.126,10.571,center)
    volume(rect(center,22.02,11.824),6.571,5.032)
    volume(rect(center,14.162,1.261,0,-5.34),8.221,6.481)
    volume(rect(center,14.162,1.261,0,5.34),8.221,6.481)
    for s in [-1,1]:
        q=corner(center,0,0,s*pi*.5)
        k.box(stucco,0,2.994,-10.697,9.263,5.936,.414,q)
        for h in [.454,5.416,5.969,6.172]:k.box(coving,0,h,-10.739,9.182,.251,.724,q)
        for j in range(-2,3):
            m.box(reveal,j*1.712,3.18,-10.923,1.308,3.265,.13,q)
            m.box(rim,j*1.712,3.182,-11.001,1.124,3.034,.048,q)
            for i in range(12):f.box(coving,j*1.712,1.771+i*.257,-11.062,1.138,.086,.156,q)
    for j in range(-1,2):
        m.box(daylight,j*1.134,4.989,0,.201,.137,9.725,center)
    b.end()
    view('rafflesGate',(-3372.46,3.976,-994.47),(-3399.24,5.195,-990.75),49.)

