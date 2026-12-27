"""The former OUB Centre, its younger neighbour and Republic Plaza."""
from finance_common import *
def oneRafflesPlace():
    one=Building('One Raffles Place / I',141712,[141711])
    tall=ring(141712);short=ring(141711)
    # The cutaway below the diagonal of the triangular tower forms
    # an eight-storey portal above the sheltered pedestrian entrance.
    inner=shrink(tall,.653)
    one.base(inner,-.35,33.544,lobby,alba,5.836,False)
    one.base(shrink(short,.879),-.35,19.041,lobby,panel,5.836,False)
    volume(shrink(short,.879),19.043)
    volume(inner,33.544)
    volume(tall,280.,33.5);volume(short,215.,19.)
    for p,w,a in faces(tall):
        if w>32.:
            for s in [-1,1]:
                x=s*(w*.5-2.193)
                one.k.box(panel,x,16.682,1.676,3.896,33.717,3.513,p)
                volume(rect(p,3.896,3.513,x,1.676),33.54)
                one.m.box(granite,x,1.16,1.66,4.09,2.742,3.611,p)
                one.k.rod(panel,p(x,13.557,1.526),p(x*.326,33.48,1.526),1.315,1.272)
                one.m.rod(brightMetal,p(x,13.557,.633),p(x*.326,33.48,.633),.41,.453)
            one.m.box(panel,0,5.46,.154,w*.798,.424,7.145,p)
            one.m.box(steel,0,5.448,-3.51,w*.807,.316,.3,p)
            signs('ONE RAFFLES PLACE',p,6.248,-1.052,w*.539,1.29)
            for i in range(8):one.f.box(daylight,(i-3.5)*3.523,5.212,.117,.102,.084,6.407,p)
        elif w>16.:
            one.k.box(alba,0,16.811,1.77,1.913,33.641,3.546,p)
    one.k.cap(slate,tall,33.496)
    for g,l,h,n,top,shared in [(tall,33.5,269.,51,280.,None),(short,19.,209.5,42,215.,40.)]:
        pitch=(h-l)/n
        for p,w,a in faces(g):
            if shared and w>shared:continue
            bottom=max(l,215.) if g is tall and 40.<w<40.794 else l
            one.curtain(p,w,bottom,h,max(1,round((h-bottom)/pitch)),silver,panel,.16,1.313,brightMetal,1.331,.113,False)
            # Silver vertical service strips are much wider than the
            # repeating pressure plates of each individual lite.
            for s in [-1,1]:
                mullion(one.k,panel,p,s*(.5*w-.788),bottom,top,1.573,.427)
                mullion(one.m,rim,p,s*(.5*w-1.546),bottom,top,.139,.438)
            if w>17.:
                for j in range(1,4):
                    x=(j/4-.5)*w
                    mullion(one.m,brightMetal,p,x,bottom,h,.252,.299)
            for i in range(1,n):
                y=l+i*pitch
                if y<bottom:continue
                if i%10==0:
                    sill(one.k,steel,p,w,y-.531,.311,1.113)
                    for f in [-.774,-.524,-.298,-.133]:sill(one.m,brightMetal,p,w,y+f,.346,.087)
                sill(one.m,smoke,p,w,y+.148,.157,.117,-.12)
            wall(one.k,panel,p,w,h,top)
            for j in range(1,round(w/1.83)):
                u=(j/round(w/1.83)-.5)*w
                mullion(one.m,rim,p,u,h,top,.082,.14)
            for j in range(6):sill(one.k,slate if j%2 else smoke,p,w,h+1.486+j*.37,.18,.216)
            sill(one.k,brightMetal,p,w,top-.148,.416,.35)
            sill(one.m,whiteLed,p,w,top-.539,.362,.157)
            if w>18. and top>230.:
                signs('1    R A F F L E S    P L A C E',p,276.603,-.62,min(w*.891,21.753),1.273,style='ink')
                lens(one.m,p,0,top,.312,.132)
        one.k.cap(cover,g,top)
        r=shrink(g,.61)
        one.m.shaft(charcoal,r,top,top+.337,slate)
        for p,w,a in faces(g):
            one.m.box(steel,0,top+.537,.151,w,.394,.243,p)
            if w>5.:rail(one.f,rim,p,-w*.469,w*.469,top+.587,.151,.035,2.641)
    plantRoom(one.m,orient(141712,.09),11.,5.78,280.341,-3.77,-2.161,2.38)
    one.antenna(orient(141712,.09),-4.83,281.,1.743,5.47)
    one.end()
    two=Building('One Raffles Place / II',141748,[141747,141750])
    # Two split triangular prisms have different reflection angles,
    # and the corner braces continue past the top occupied floor.
    for id,top,n in [(141747,179.,33),(141748,209.,38)]:
        g=ring(id);near=shrink(g,.89)
        volume(near,10.453);volume(g,top,10.38)
        two.base(near,-.381,10.452,lobby,rim,7.1,False)
        two.k.cap(basalt,g,10.42)
        cap=top-7.3
        for p,w,a in faces(g):
            if w>54. and id==141747:continue
            low=179. if w>54. else 10.424
            two.curtain(p,w,low,cap,n if low<12. else 5,navy,glassFascia,.087,.878,steel,1.541,.099)
            wall(two.k,glassFascia,p,w,cap,top)
            for s in [-1,1]:
                mullion(two.k,brightMetal,p,s*(w*.5-.324),low,top,.729,.364)
                mullion(two.m,whiteLed,p,s*(w*.5-.224),low,top,.121,.371,-.057)
            if w<54.:
                lower=10.432
                for j in range(3):
                    upper=mix(10.432,top,(j+1)/3.)
                    x=.48*w*(1 if (id+j)%2 else -1)
                    two.k.rod(brightMetal,p(x,lower,-.374),p(-x,upper,-.374),.319)
                    two.m.rod(whiteLed,p(x,lower,-.631),p(-x,upper,-.631),.085)
                    lower=upper
                for j in range(1,12):sill(two.m,steel,p,w,cap+.58*j,.23,.196)
            sill(two.k,panel,p,w,top-.443,.4,.68)
            lens(two.m,p,-.39*w,top,.143)
        two.roof(g,top-.22,rim,.448)
        plantRoom(two.m,orient(id,.085),13.42,5.627,top-.164,-1.036,-.04,2.131)
    two.end()
    mall=Building('One Raffles Place / Galleria',141702,[141746])
    g=ring(141746)
    base=shrink(g,.976)
    mall.base(base,-.394,5.726,lobby,steel,5.023,True)
    volume(base,5.733);volume(g,21.739,5.597)
    mall.k.cap(under,g,5.636)
    for p,w,a in faces(g):
        mall.curtain(p,w,5.632,21.256,4,bottle,onyx,.356,1.427,brightMetal,1.58,.128)
        if w<13.:continue
        n=max(1,round(w/16.47))
        h=15.436
        for i in range(n):
            x=(i/n-.5)*w;r=x+w/n
            lo,hi=[5.746,21.234][::1 if i%2 else -1]
            mall.k.rod(panel,p(x,lo,-.761),p(r,hi,-.761),.622,.756)
            mall.m.rod(rim,p(x,lo,-1.146),p(r,hi,-1.146),.161)
            if i%3!=1:
                mall.k.polygon(signRed if i%3 else glassFascia,p(x,hi,-.527),p(r,hi,-.527),p(x,hi+(lo-hi)*.754,-.527))
            mall.m.box(whiteLed,(x+r)*.5,5.581,-.75,r-x-.568,.14,.228,p)
        signs('ONE RAFFLES PLACE',p,7.788,-1.284,min(17.984,w*.7),1.428)
        for y in [11.082,15.232]:sill(mall.m,steel,p,w,y,.72,.413)
    mall.roof(g,21.218,brightMetal,.691,True)
    for j in range(3):plantRoom(mall.m,orient(141746,.085),11.968,6.641,21.236,j*1.67,-7+j*12.564,1.761)
    mall.end()
    view('oneRaffles',(-3297.4,282.12,-958.7),(-3468.9,212.42,-1071.6),49.)
    view('orpShops',(-3391.9,4.329,-1024.28),(-3431.,10.14,-1003.41),62.)


def envelope(pts):
    # The four tapered corners have three surveyed levels of set-back.
    # Merge the abutting cadastral pieces before building the wall runs.
    def side(P):
        line=[]
        for p in P:
            while len(line)>1:
                a,b=line[-2:]
                if (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>.37:break
                line.pop()
            line.append(p)
        return line[:-1]
    pts=sorted(set(pts))
    hull=side(pts)+side(pts[::-1])
    # Suppress cadastral sub-centimetre kinks on the same curtain.
    changed=True
    while changed:
        changed=False
        for i,b in enumerate(hull):
            a,c=hull[i-1],hull[(i+1)%len(hull)]
            if distance(a,b)+distance(b,c)-distance(a,c)<.0143:
                del hull[i];changed=True;break
    return clean(hull)
def republic():
    towers=Building('Republic Plaza / I',143024,[*range(143046,143059),143063,143064,143065])
    p=orient(143058,-.0035)
    podium=ring(143024)
    base=shrink(podium,.923)
    towers.base(base,-.313,10.118,lobby,warm,7.521,True)
    volume(base,10.116)
    podium=shrink(podium,.989)
    volume(podium,42.965,10.094)
    towers.k.cap(under,podium,10.103)
    for q,w,a in faces(podium):
        towers.curtain(q,w,10.11,42.277,8,shadow,warm,.341,1.786,rim,2.06,.113)
        for j in range(1,round(w/8.02)):
            x=(j/round(w/8.02)-.5)*w
            mullion(towers.m,sandstone,q,x,10.167,42.325,.561,.58)
        if w>24.:
            sill(towers.k,granite,q,w,11.193,.889,1.021)
            sill(towers.f,daylight,q,w,10.587,.849,.087)
            signs('R E P U B L I C    P L A Z A',q,11.187,-.97,13.975,.884)
    towers.roof(podium,42.232,warm,.741,True)
    for j in range(3):plantRoom(towers.m,p,9.543,5.013,42.249,9.5-j*12.,-41.312,2.17)
    for low,high,n in [(42.926,83.,10),(83.,181.,23),(181.,263.,19),(263.,272.,2)]:
        g=envelope([a for k in range(143046,143059) if data[k]['top']>=high for a in ring(k)])
        volume(g,high,low)
        for q,w,a in faces(g):
            width=min(w*.358,2.279)
            towers.curtain(q,w,low,high,n,quartz,warm,.078,1.201,smoke,1.623,.094,False)
            for sign in (-1,1):
                u=sign*(w-width)/2
                mullion(towers.k,warm,q,u,low,high,width,.386)
                mullion(towers.m,panel,q,u-sign*width*.47,low,high,.13,.391,-.037)
            if w>20.:
                for j in [-1,0,1]:
                    mullion(towers.m,rim,q,j*w*.247,low,high,.226,.233)
            sill(towers.k,granite,q,w,high-.647,.324,1.222)
            sill(towers.k,warm,q,w,high-.211,.436,.373)
            for j in range(3):sill(towers.m,steel,q,w,high-.497-j*.297,.393,.145)
            if high>259.:sill(towers.m,whiteLed,q,w,high-.029,.438,.077)
        towers.k.cap(slate,g,high)
    # Blue-glass ziggurat. The top finishes at 280 m as documented by
    # the BCA, with taper applied to each surveyed terrace independently.
    for k,b,t in [(143058,271.91,274.07),(143065,274.07,276.14),
                  (143064,276.14,278.06),(143063,278.06,279.96)]:
        g=ring(k)
        towers.k.shaft(navy,g,b,t,steel);volume(g,t,b)
        for q,w,a in faces(g):
            sill(towers.k,glassFascia,q,w,t-.174,.256,.31)
            sill(towers.m,whiteLed,q,w,t-.042,.291,.087)
            for j in range(max(1,round(w/1.761))):
                x=w*(j/max(1,round(w/1.761))-.5)
                mullion(towers.m,steel,q,x,b,t,.096,.125)
        if k==143063:
            for j,(x,z) in enumerate(g):
                if j%2==0:lens(towers.m,identity,x,280.,z,.161)
    plantRoom(towers.m,p,8.133,4.371,279.972,0,.236,1.073)
    towers.antenna(p,-2.854,280.,-4.076,7.753)
    towers.end()
    two=Building('Republic Plaza / II',143068)
    g=shrink(ring(143068),.99)
    two.skin(g,42.829,94.455,12,quartz,warm,.16,1.539,brightMetal,1.727,.102,False)
    for q,w,a in faces(g):
        for s in [-1,1]:
            mullion(two.k,warm,q,s*(w*.5-1.239),42.85,95.11,2.416,.39)
        for y in (69.03,93.439):sill(two.k,granite,q,w,y,.431,1.15)
    two.roof(g,94.389,warm,1.328)
    plantRoom(two.m,orient(143068,.076),16.,6.586,94.372,-.12,1.541,2.77)
    volume(g,95.761,42.7)
    two.end()
    view('republicPlaza',(-3322.56,269.87,-753.14),(-3466.,199.76,-880.),53.)
def build():
    oneRafflesPlace()
    republic()

