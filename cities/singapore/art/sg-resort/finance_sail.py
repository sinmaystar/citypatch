"""The Sail. NBBJ's bowed tower, the companion blade and pool deck."""
from finance_harbour import *
court=surface('Blue court lining',0x386A72,63,.737,.06)
courtSide=surface('Green runback',0x3F6253,63,.828,.03)
water=surface('Pool water',0x397F91,70,.118,.29)
def hull(first):
    key,n,h,a=(144510,70,245.,.578) if first else (144509,63,215.,-.935)
    b=Building('The Sail / '+('Marina Bay' if first else 'Central Park'),key,trim=786)
    k,m,f=b.k,b.m,b.f
    p=orient(key,a)
    # 22 m and 21 m wide typical floor plates from the project paper.
    # The lead corner projects further at mid-height. Keep projections
    # within the surveyed envelope on the waterfront side.
    section=[(-37.613,-5.662),(-32.71,1.631),(-29.316,7.948),(-23.54,8.138),
        (-21.65,8.884),(9.783,8.926),(18.648,8.243),(26.621,7.209),(29.174,.721),
        (31.533,1.11),(35.921,-6.991),(20.074,-11.811),(8.01,-12.947),(-4.644,-13.209),
        (-16.803,-12.565),(-26.236,-10.358)] if first else [
        (-9.934,-8.398),(-9.991,-5.791),(-15.12,-5.803),(-20.219,4.701),(-15.218,5.815),
        (-15.804,9.539),(-2.763,10.701),(4.537,10.614),(15.619,9.727),(23.912,8.777),
        (22.503,-8.941),(16.374,-9.964),(8.106,-10.269),(-5.171,-9.674)]
    def outline(y):
        u=clamp(y/h)
        def project(x,z):
            f=clamp((-x-17.)/20.) if first else clamp((x-10.)/14.)
            d=sin(pi*clamp(.078+.919*u))**.81
            drift=(1.-d)*(6.463 if first else -2.077)
            return x+f*drift,z*(.959+.041*d)
        return shape(p,[project(x,z) for x,z in section])
    start=7.071;end=h-(11.736 if first else 8.937)
    g=outline(start)
    b.base(shrink(g,.733),-.436,start+.056,lobby,rim,7.133,True,'T H E    S A I L')
    volume(shrink(g,.736),start+.09)
    k.cap(slate,g,start)
    for q,w,B in faces(g):
        if w<4.327:continue
        for j in range(max(1,round(w/7.341))):
            x=((j+.5)/max(1,round(w/7.341))-.5)*w
            k.rod(rim,q(x,-.337,1.961),q(x,start+.117,1.961),.424,.606,8)
            volume(rect(q,1.057,1.057,x,1.961),start+.032)
    low=start
    for idx,count in enumerate([16,17,17,17] if first else [15,15,15,15]):
        high=mix(start,end,(idx+1)/4)
        base=outline(low);roof=outline(high)
        volume(outline((low+high)*.5),high,low)
        # Separate plan sections carry the bowed edge from one mechanical
        # floor to the next without applying an image-space deformation.
        for i,(q,w,B) in enumerate(faces(base)):
            t,v,A=edgePoint(roof[i],roof[(i+1)%len(roof)])
            if w<3.4:
                col=steel
                bars=1
            else:
                col=glazing(smalt if first else quartz,low,high,count)
                bars=max(2,round(w/1.281))
            def pt(u,y,z):
                mix0=clamp((y-low)/(high-low))
                return blend(q(w*(u-.5),y,z),t(v*(u-.5),y,z),mix0)
            k.polygon(col,pt(0,low,0),pt(0,high,0),pt(1,high,0),pt(1,low,0))
            if w<3.4:continue
            for j in range(count):
                y=mix(low,high,j/count)
                depth=.179 if i%3==2 else .117
                y1=y+(.872 if j else 1.646)
                k.polygon(marine if i%4 else slate,pt(0,y,-depth),pt(0,y1,-depth),pt(1,y1,-depth),pt(1,y,-depth))
                m.polygon(pewter,pt(0,y1,-depth-.127),pt(0,y1,0),pt(1,y1,0),pt(1,y1,-depth-.127))
                if w>16. and j%4==1:
                    k.rod(glassFascia,pt(.05,y+.31,-.418),pt(.951,y+.31,-.418),.144)
            for j in range(bars):
                u=j/bars
                w0=.146 if j%4==0 else .054
                u1=u+w0/w
                m.polygon(pewter,pt(u,low,-.132),pt(u,high,-.132),pt(u1,high,-.132),pt(u1,low,-.132))
            k.rod(steel,pt(0,low,-.162),pt(0,high,-.162),.214)
            if w>10.:
                for j in range(1,round(w/7.263)):
                    u=j/round(w/7.263)
                    k.rod(pewter,pt(u,low,-.122),pt(u,high,-.122),.114)
            k.polygon(slate,pt(0,high-1.134,-.248),pt(0,high,-.248),pt(1,high,-.248),pt(1,high-1.134,-.248))
            for j in range(3):
                y=high-.929+j*.338
                m.rod(pewter,pt(0,y,-.371),pt(1,y,-.371),.074)
        low=high
    g=outline(end)
    k.cap(cover,g,end)
    # Set-back steel truss and tilted glass parapet over the penthouse.
    axis=lambda x,z:((x-p(0,0,0)[0])*cos(a)+(z-p(0,0,0)[2])*sin(a))
    projection=[axis(x,z) for x,z in g]
    lo=min(projection);hi=max(projection)
    def head(t):
        r=(t-lo)/(hi-lo)
        return h-(8.533*r**1.27 if first else 5.496*(1.-r)**1.257)
    rimRing=shrink(g,.975)
    for i,((x,z),(u,v)) in enumerate(pairs(rimRing)):
        a0=head(axis(x,z));a1=head(axis(u,v))
        k.polygon(glassFascia,(x,end,z),(x,a0,z),(u,a1,v),(u,end,v))
        k.rod(pewter,(x,a0,z),(u,a1,v),.183)
        m.rod(whiteLed,(x,a0-.317,z),(u,a1-.317,v),.072)
        if a0>h-1.:lens(m,identity,x,a0,z,.174)
        sub=max(1,round(hypot(x-u,z-v)/1.646))
        for j in range(sub):
            w=j/sub;A=mix(x,u,w);B=mix(z,v,w);t=mix(a0,a1,w)
            m.rod(steel,(A,end,B),(A,t,B),.106)
            if j%3==0:
                c=mean(g)
                f.rod(steel,(mix(A,c[0],.21),end,B*.8+c[1]*.2),(A,t-.329,B),.119)
    for q,w,theta in faces(rimRing):
        x,z=q(0,0,0)[::2]
        volume(rect(q,w,.48,0,.171),head(axis(x,z)),end)
    plantRoom(m,p,22.211 if first else 12.146,6.041,end+.016,-2.669 if first else 1.61,-2.237,2.162)
    b.end()
def deck():
    b=Building('The Sail / recreation deck',144506,far=2910,trim=871)
    k,m,f=b.k,b.m,b.f
    p=orient(144506,.58)
    g=clean([p for p in ring(144506) if p[1]+Z>-684.])
    lower=shrink(g,.942)
    b.base(lower,-.394,5.258,lobby,rim,7.182,False)
    volume(lower,5.329)
    k.cap(under,g,5.26)
    for q,w,a in faces(g):
        if w>8.:
            b.curtain(q,w,5.247,25.353,6,shadow,steel,.173,1.528,rim,2.707,.109,False)
            for s in (-1,1):mullion(k,pewter,q,.461*w*s,5.26,25.514,.316,.556)
        else:wall(k,slate,q,w,5.247,25.353)
    b.roof(g,25.353,rim,.72,True)
    volume(g,25.38,5.23)
    # A narrow surveyed neck at the north side is the tower link rather
    # than a wall dividing the footway below.
    link=clean([point(x,z) for x,z in [(-3259.25,-669.7),(-3253.38,-686.62),
                     (-3256.12,-688.50),(-3261.75,-671.84)]])
    k.shaft(rim,link,24.651,25.381,cover);k.cap(under,link,24.644)
    volume(link,25.391,24.673)
    for q,w,a in faces(link):
        if w>6.:rail(m,pewter,q,-w*.5,w*.5,25.36,.118)
    Q=corner(p,-21.315,4.672)
    k.box(courtSide,0,25.417,0,34.766,.131,16.35,Q)
    k.box(court,0,25.506,0,23.821,.063,10.991,Q)
    for z in (-5.477,-4.119,4.119,5.477):m.box(bone,0,25.581,z,23.823,.043,.064,Q)
    for x in (-11.884,-6.413,6.413,11.884):m.box(bone,x,25.577,0,.071,.037,10.991 if abs(x)>10 else 8.237,Q)
    m.box(bone,0,25.581,0,12.834,.041,.073,Q)
    for x in (-16.714,16.714):
        for z in (-7.053,7.053):
            m.rod(steel,Q(x,25.362,z),Q(x,31.282,z),.072,.069,7)
            m.box(lamp,x,31.291,z,.746,.418,.538,Q)
    for z in (-5.827,5.827):m.rod(steel,Q(0,25.535,z),Q(0,26.673,z),.073)
    m.rod(bone,Q(0,26.672,-5.818),Q(0,26.672,5.818),.064)
    for j in range(35):f.rod(slate,Q(0,25.691,(j-17)*.337),Q(0,26.64,(j-17)*.337),.011)
    P=corner(p,-18.828,-14.221)
    k.box(panel,0,25.59,0,34.119,.48,10.742,P)
    k.box(water,0,25.834,0,32.557,.132,9.169,P)
    for i in range(9):
        m.box(bone,(i-4)*3.167,25.781,6.472,1.139,.446,2.318,P)
    for j in range(6):
        x=11.41+j*.616
        foliage(b,p,x,25.771,4.16*j-8.,5.781,3.317,813+j)
        plant(p,x,26.05,4.16*j-8.,16 if j%2 else 3,.417,.379+noise(473+j)*.235)
    for j in range(11):
        x=-27.17+j*4.688
        foliage(b,p,x,25.971,26.14,4.392,5.581,315+33*j)
        plant(p,x,26.11,25.336,3,.569,.663+noise(j+441)*.247)
    b.end()
def build():
    deck()
    hull(True);hull(False)
    view('theSail',(-2987.397,147.067,-787.165),(-3248.423,131.204,-666.157),49.)
    view('sailPool',(-3299.21,70.58,-643.48),(-3278.18,26.,-657.41),53.)

