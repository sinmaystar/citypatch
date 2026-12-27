"""Central Boulevard and Shenton Way. Towers above shared public decks."""
from finance_marina import *
gilt=surface('One Shenton / gold-coated solar glass',0x897344,55,.133,.541)
giltEdge=surface('One Shenton / gold radiator cover',0xB99A64,62,.339,.552)
def ioi():
    b=Building('IOI Central Boulevard Towers',144493,[144485,144487,144488,144489,144491,144492,145748])
    k,m,f=b.k,b.m,b.f
    p=orient(144493,.571)
    g=ring(144493)
    # Two separate service lobbies, service cores and glazed shopfronts.
    # The covered connection below the garden has its own ceiling.
    for j,(left,right,z,d,key) in enumerate([(-57.2,-17.7,11.,52.,144492),(13.4,89.9,6.32,37.18,144491)]):
        q=rect(p,right-left,d,(left+right)*.5,z,2.08)
        b.base(q,-.268,9.581,lobby,pewter,7.2,True)
        volume(q,9.6)
        c=ring(key)
        k.shaft(smalt,c,23.45,32.39)
        volume(c,32.39,23.45)
        for side in (-1,1):
            q=corner(p,(left+right)*.5,z+side*(d*.5+.063),pi if side>0 else 0)
            signs('IOI  CENTRAL BOULEVARD',q,6.81,-.494,18.938,1.142)
    for i,(q,w,a) in enumerate(faces(g)):
        if w<3.46:continue
        n=max(1,round(w/8.1))
        for j in range(n):
            x=w*((j+.5)/n-.5)
            k.rod(steel,q(x,-.29,1.917),q(x,9.565,1.917),.411,.495,8)
            m.rod(pewter,q(x,.145,1.917),q(x,.42,1.917),.542,.506,8)
            volume(rect(q,.907,.898,x,1.917),9.57)
        b.curtain(q,w,9.388,14.413,1,quartz,pewter,.227,.94,steel,1.724)
        m.box(whiteLed,0,9.236,1.768,w,.09,.143,q)
        if w>12.:sill(k,panel,q,w,14.48,.804,.438)
    plinth(k,g,9.221,9.463,slate)
    # Central procession under a ribbed soffit between two occupied bases.
    flags=rect(p,28.72,38.277,-1.793,6.983)
    m.shaft(cover,flags,-.2,.123,cover)
    volume(flags,.123)
    for j in range(33):
        x=-15.337+j*.879
        m.box(champagne if j%6==0 else pewter,x,9.1,6.32,.199,.248,39.72,p)
        if j%6==0:m.box(daylight,x,8.947,6.32,.153,.062,33.139,p)
    for side in (-1,1):
        x=-1.484+side*10.315
        for j in range(3):
            z=-5.65+12.633*j
            bed=rect(p,2.37,6.745,x,z,.297)
            m.shaft(granite,bed,.069,.627,grass)
            volume(bed,.626)
            plant(p,x,.614,z,3,.432,.461)
            for v in (-2.46,-1.216,.881,2.161):plant(p,x,.624,z+v,5,.814,.741)
            f.box(teak,x-side*1.301,.567,z,.512,.128,5.843,p)
            m.box(basalt,x-side*1.084,.342,z,.317,.322,5.097,p)
    plinth(k,g,14.314,14.592,panel)
    volume(g,14.35,9.31)
    upper=ring(144487)
    for q,w,a in faces(upper):
        louver(b,q,w,14.55,23.45)
        for j in (17.36,20.288,23.263):
            sill(k,pewter,q,w,j,.639,.386)
    plinth(k,upper,23.383,23.838,pewter)
    volume(upper,23.67,14.47)
    # Planting alongside the podium running circuit, east roof and troughs
    # above the low retail slab. Leave the lift cores and the track clear.
    for i,(x,z,w,d,h) in enumerate([(34,39.92,95,3.,14.882),(-2.73,-12.854,24,3.42,24.117),
                               (51.98,-13.353,74,2.846,24.117),(-36.4,39.938,41,2.971,24.116),
                               (46.29,26.136,86,3.147,24.117)]):
        foliage(b,p,x,h,z,w,d,1938+i)
    for i in range(12):
        for x,z in [(i*6.342+18.04,-12.73),(i*6.342+18.04,25.777)]:
            plant(p,x,24.29,z,3,.435+noise(i*29)*.146,.348+noise(i*7)*.079)
    q=corner(p,14.745,6.587)
    track=[(-69.,-8.55),(-68.9,-13.26),(-66.1,-16.24),(-51.24,-16.36),
           (69.5,-16.347),(75.32,-14.19),(76.751,-11.596),(76.752,8.224),
           (74.93,13.136),(69.548,15.441),(-59.748,15.478),(-65.791,14.239),
           (-68.996,9.771)]
    G=shape(q,track)
    join(m,cedar,G,23.882,shrink(G,.929,q(0,0,0)[::2]),23.88)
    for r in (.938,.979):join(f,alba,shrink(G,r,q(0,0,0)[::2]),23.906,shrink(G,r+.003,q(0,0,0)[::2]),23.906)
    # True open sky deck. The office envelopes rise from distinct sets
    # of columns. Wide vertical strips shade the outer edges of each bay.
    for key,x,z,w,d,high,n in [(144489,-36.046,11.567,44.18,60.36,237.9,40),
                                (144488,52.72,6.66,82.44,43.53,80.,9)]:
        g=ring(key)
        t=high-6.417
        q=corner(p,x,z)
        for u,s in [(-.415,-.374),(.415,.374),(-.415,.374),(.415,-.374),(.415,0),(-.415,0)]:
            k.rod(pewter,q(u*w,23.814,s*d),q(u*w,32.31,s*d),.67,.82,8)
            volume(rect(q,1.52,1.52,u*w,s*d),32.41,23.81)
        k.cap(under,g,32.214)
        b.skin(g,32.183,t,n,cobalt,marine,.071,.994,rim,1.625,.081,False,False)
        for r,span,a in faces(g):
            if span>9:
                m.box(whiteLed,0,32.224,.641,span,.132,.274,r)
                nB=round(span/8.16)
                for i in range(nB+1):
                    xx=span*(i/nB-.5)
                    mullion(k,pewter,r,xx,32.196,high,.66,.44,-.123)
                    mullion(m,brightMetal,r,xx-.269,32.196,high,.089,.101,-.571)
                if span>50 or span>40 and key==144489:
                    x0=.5*span-7.64
                    k.box(marine,x0,t+3.168,-.49,12.24,5.637,.19,r)
                    signs('IOI',r,t+3.244,-.726,9.04,4.237,x0)
            wall(k,glassFascia,r,span,t,high)
            sill(k,panel,r,span,high-.342,.487,.557)
            sill(m,whiteLed,r,span,high-.711,.117,.099,-.489)
        volume(g,high,32.217)
        b.roof(shrink(g,.994,q(0,0,0)[::2]),high-4.673,steel,.632)
        roofEquipment(b,q,high-4.672,min(w*.613,43.),min(d*.556,23.))
        if key==144488:
            foliage(b,q,0,high-4.391,d*.363,58.,4.,33)
    b.end()
    view('boulevard',world(p,23.481,217,-51.924),world(p,-34,176,11),72)
    view('boulevardCourt',world(p,-2.936,1.986,-20.141),world(p,-19.6,7.41,11.854),62)

def cube(b,p):
    # Sky-lit internal street, raised timber islands and individual
    # table settings. Keep 7 m free through its centre in both axes.
    k,m,f=b.k,b.m,b.f
    floor=rect(p,109.,43.82,.38,0)
    k.shaft(cover,floor,-.042,.143,cover)
    volume(floor,.143)
    for z in (-16.9,-6.72,6.72,16.9):
        m.box(basalt,0,.157,z,108.4,.032,.791,p)
    for j in range(8):
        x=(j-3.5)*12.53
        m.box(granite,x,.154,0,.709,.037,43.5,p)
        for side in (-1,1):
            z=side*12.15
            if (j+side)%3==0:
                # Solid stone base and undercut timber seat band.
                base=rect(p,4.713,2.685,x,z,.322)
                k.shaft(basalt,base,.127,.547)
                volume(base,.748)
                for i in range(4):
                    f.box(teak,x,.58,z+side*(.817+.168*i),4.771,.089,.151,p)
                planter=rect(p,3.701,1.66,x,z,.201)
                k.shaft(granite,planter,.547,.742,grass)
                plant(p,x,.72,z,16,.32+.057*noise(j+side),.29+.071*noise(j))
                for n in (-1,1):plant(p,x+n,.708,z,5,.665,.538)
                continue
            for d in (-1,1):
                u=x+d*2.272
                f.box(rim,u,.517,z,.232,.76,1.693,p)
                m.box(slate,u,.861,z,1.01,.102,2.856,p)
                for i in range(6):f.box(teak,u+.154*(i-2.5),.935,z,.146,.05,2.791,p)
                volume(rect(p,2.471,2.867,u,z),.91)
                for h in (-1,1):
                    xx=u+h*.974
                    for t in (-1,1):m.box(steel,xx,.373,z+t*1.125,.431,.413,.208,p)
                    m.box(brass,xx,.545,z,.452,.054,2.741,p)
                    for n in range(3):
                        f.box(cedar,xx+.157*(n-1),.598,z,.143,.078,2.821,p)
        for side in (-1,1):
            m.box(slate,x,6.334,side*21.54,10.044,2.115,.274,p)
            f.box(daylight,x,5.258,side*21.519,9.953,.067,.181,p)
            signs(('T H E  C U B E','Pâtisserie','BISTRO','ASIA SQUARE','COFFEE','GRILL','T H E  C U B E','GALLERY')[j],
                   corner(p,x,side*21.26,pi if side<0 else 0),6.37,-.014,7.91,.721)
    m.box(lantern,0,14.081,0,91.453,.06,32.871,p)
    for j in range(13):
        z=2.718*(j-6)
        m.box(steel,0,13.911,z,92.43,.191,.151,p)
    for j in range(13):
        x=(j-6)*7.295
        for side in (-1,1):
            m.rod(brightMetal,p(x-3.646,13.753,side*16.41),p(x+3.647,13.753,side*.023),.075)
            m.rod(rim,p(x+3.646,13.753,side*16.41),p(x-3.647,13.753,side*.023),.068)
def asia():
    b=Building('Asia Square',145740,[*range(145723,145740),145741,145743,145749])
    k,m,f=b.k,b.m,b.f
    p=orient(145740,.571)
    g=ring(145740)
    cube(b,p)
    # The Cube is a sheltered public passage across the whole block.
    # Hold the solid part of the shared podium above the ground lobbies.
    for side in (-1,1):
        l=side*55.012
        q=rect(p,99.94,66.04,.83,l,4.761)
        b.base(q,-.329,14.565,lobby,brightMetal,8.19,True)
        volume(q,14.71)
        wall0=corner(p,.83,l-side*33.02,pi if side<0 else 0)
        signs('A S I A   S Q U A R E',wall0,7.749,-.93,20.06,1.061)
        signs('TOWER  '+('ONE' if side<0 else 'TWO'),wall0,6.346,-.93,8.94,.735)
        for x in (-52.2,-28.7,26.89,52.353):
            z=side*17.884
            k.rod(panel,p(x,-.226,z),p(x,14.84,z),.917,.846,12)
            m.rod(steel,p(x,-.136,z),p(x,.79,z),.961,.94,12)
            volume(rect(p,1.784,1.784,x,z),14.91)
        for r in (1,-1):
            for j in range(7):
                v=r*51.781;z=l+8.62*(j-3)
                k.rod(pewter,p(v,-.122,z),p(v,14.561,z),.721,.79,8)
                volume(rect(p,1.52,1.52,v,z),14.632)
    k.cap(under,g,14.241)
    for q,w,a in faces(g):
        b.curtain(q,w,14.206,19.752,1,smalt,pewter,.084,1.369,steel,1.561)
        sill(k,brightMetal,q,w,19.667,.432,.487)
    k.cap(cover,g,19.74);volume(g,19.761,14.21)
    for j in range(14):
        u=(j-6.5)*7.295
        m.box(rim,u,13.88,0,.459,.764,43.,p)
        m.box(whiteLed,u,13.478,0,.294,.053,39.643,p)
        for q in (2.,4.17):
            f.box(steel,u+q,14.084,0,.132,.218,43.984,p)
    # Nine distinct curtain wall prisms. Only the exposed portion of
    # each party wall is drawn. The stair-step parapets follow the OSM
    # part order, normalised to the measured height of the tallest bay.
    cells=[[[145728,145725,145736],[145732,145726,145731],[145723,145730,145734]],
           [[145724,145737,145738],[145727,145749,145729],[145733,145743,145735]]]
    for idx,grid in enumerate(cells):
        peak=(229.,221.5)[idx]
        scale=peak/(221.,228.)[idx]
        heights=[[round(data[i]['top']*scale,2) for i in row] for row in grid]
        centre=orient(145739 if idx==0 else 145741,.5594)
        w,d=21.48,18.953
        module=(peak-27.372)/(42 if idx==0 else 41)
        finish=glazing(dock if idx==0 else cobalt,19.745,19.745+module*46,46)
        for row,triplet in enumerate(grid):
            for column,id in enumerate(triplet):
                q=corner(centre,w*(column-1),d*(row-1))
                g=rect(q,w,d)
                y=heights[row][column]
                volume(g,y,19.727)
                for side,(i,j) in enumerate([(column,row-1),(column+1,row),(column,row+1),(column-1,row)]):
                    r,span,a=list(faces(g))[side]
                    free=min(i,j)<0 or max(i,j)>2
                    low=19.721 if free else heights[j][i]
                    if low>=y-.022:continue
                    wall(k,finish,r,span,low if free else low-.916,y)
                    outer=low<20.
                    # Blade supply-air grilles on the mechanical floors.
                    for f0 in range(max(0,int((low-19.72)/module)),45):
                        at=19.748+f0*module
                        if at<low-.018:continue
                        if at>y-4.36:break
                        if f0 in [13,27]:
                            louver(b,r,span,at+.041,at+2.71)
                            sill(k,pewter,r,span,at+2.741,.343,.156)
                        else:
                            sill(k,pewter,r,span,at+.359,.262,.682)
                            sill(m,brightMetal,r,span,at+1.481,.127,.183)
                    for j in range(1,max(1,round(span/1.482))):
                        u=span*(j/round(span/1.482)-.5)
                        mullion(m,rim,r,u,low,y-.291,.089,.157)
                    if outer:
                        mullion(k,brightMetal,r,-span*.5+.194,low,y,.389,.413,-.116)
                        mullion(k,pewter,r,span*.5-.122,low,y,.238,.382,-.118)
                    sill(k,panel,r,span,y-.317,.446,.632)
                    if free and (id in (145736,145732,145735,145733)):
                        name={145736:'citi',145732:'citi',145735:'MIZUHO',145733:'WESTIN'}[id]
                        m.box(marine,0,y-4.09,-.425,span*.918,6.483,.133,r)
                        signs(name,r,y-3.979,-.628,span*.748,4.571 if name=='citi' else 2.731)
                        if name=='citi':
                            m.rail(signRed,14,.178,lambda u:r(6.12*(u-.5),y-3.114+1.847*sin(pi*u),-.746),5)
                        elif name=='MIZUHO':sill(m,signRed,r,span*.643,y-5.43,.113,.193,-.519)
                k.cap(charcoal,g,y-.915)
                equipment=corner(q,0,0,pi*.5 if id%3 else 0.)
                for h in (-1,1):
                    size=7.6+noise(id+h*97)*5.44
                    depth=3.94+noise(id-h*36)*1.15
                    plantRoom(m,equipment,size,depth,y-.905,h*1.62,h*3.716,1.29+.53*noise(id+h))
                m.box(pewter,-6.4,y-.164,.07,2.321,1.49,5.13,equipment)
                m.box(rim,1.514,y-.567,.002,14.01,.69,.81,equipment)
                if y>peak-.15:
                    b.antenna(q,7.65,y-.91,-7.65,5.74)
                elif (row+column)%2==0:
                    rooftopCradle(f,q,6.07,5.7,y-.91,pi*.85)
        for s in (-1,1):
            plantRoom(m,centre,11.,4.32,19.74,41.*s,-6.,2.57)
            plantRoom(m,centre,11.,4.32,19.74,41.*s,5.,2.57)
    b.end()
    view('asiaSquare',world(p,197,152,151),world(p,0,133,0),54)
    view('asiaCrown',world(p,-151,335,85),world(p,-3,192,4),46)
    view('asiaCube',world(p,-39.34,1.824,-5.428),world(p,-11.,6.21,6.71),55)


def oneShenton():
    b=Building('One Shenton',145719,[145721,145722])
    k,m,f=b.k,b.m,b.f
    p=orient(145719,.571)
    g=ring(145719)
    lobby0=shrink(g,.879)
    b.base(lobby0,-.21,7.614,lobby,pewter,6.4,True,'ONE  SHENTON')
    k.cap(under,g,7.463)
    volume(lobby0,7.55)
    volume(g,28.456,7.43)
    for q,w,a in faces(g):
        wall(k,smalt,q,w,7.457,27.82)
        for i in range(6):
            sill(k,panel,q,w,7.931+3.426*i,.668,.881)
            for j in range(4):sill(m,pewter,q,w,8.839+3.426*i+.48*j,.32,.254)
    b.roof(g,27.766,brightMetal,.79)
    # Swim and garden terraces in the void between the two cores.
    k.box(cover,-1.128,27.899,-11.14,22.176,.308,16.95,p)
    k.box(water,0,28.067,-11.14,19.711,.083,9.454,p)
    foliage(b,p,0,28.112,39.3,22.4,6.,97)
    for j in range(5):plant(p,-10.+j*4.746,28.23,39.5,3,.4,.42)
    for key,L,T,ceiling,s in [(145721,42,192.091,214.,-1),(145722,35,164.797,178.,1)]:
        col=gilt if s<0 else silver
        trim=giltEdge if s<0 else panel
        g=ring(key)
        mid=mean(g)
        q=pivot(mid[0],0,mid[1],.571)
        b.skin(g,27.721,T,L,col,trim,.211,.653,rim,1.863,.076,False,False)
        volume(g,T)
        for r,w,a in faces(g):
            if w<4.83:continue
            if w>8.:
                # Alternating deeper ends along the residential suites.
                for j in range(L):
                    h=mix(27.72,T,j/L)
                    length=w*.842
                    dx=w*(.043 if (j//4)%2 else -.054)
                    depth=1.589+.459*sin(.974*(j//3))
                    sill(m,brightMetal,r,length,h+.211,depth,.28,-.085,dx,True)
                    wall(m,glassFascia,r,length,h+.34,h+1.253,-depth,dx)
                    wall(m,trim,r,length,h+1.246,h+1.388,-depth-.097,dx)
            mullion(k,brightMetal,r,-.474*w,27.83,T,.22,.324)
        k.cap(slate,g,T)
        plantRoom(m,q,10.,6.,T+.01,0.,.013,2.639)
        # The two crowns are independent faceted petals, with a reveal
        # along one side, hollow backs and a pointed upper arris.
        rz=(9.15 if s<0 else 15.517)
        for l in (-1,1):
            high=ceiling-(4.579 if l<0 else 0.)
            def petal(u,v):
                t=pi*(u-.5)
                x=11.075*sin(t)
                z=(l*rz*(1.-.523*abs(sin(t))**2)-.871)+v*v*4.982*s
                base=T-.84
                y=mix(base,high-(high-T)*(.124*abs(2.*u-1)+.731*((1.-u) if l>0 else u)**1.42),v)
                return q(x*(1.-.038*v),y,z)
            k.patch(trim if l<0 else col,10,4,petal,True)
            k.rail(brightMetal,12,.243,lambda t:petal(t,1.),5)
            for j in range(11):m.rail(rim,4,.122,lambda t:petal(j*.1,t))
            for j in range(1,5):m.rail(trim,10,.104,lambda u:petal(u,.2*j))
        volume(shrink(g,.746),ceiling,T-.04)
    for floor in [16,26,33]:
        base=27.722+(floor-9)*3.903
        q=rect(p,10.98,22.411,.343,-11.51)
        volume(q,base+7.813,base)
        k.cap(under,q,base)
        b.skin(q,base,base+7.81,2,gilt,giltEdge,.419,.877,champagne)
        for h in [base+.077,base+7.811]:
            k.box(giltEdge,.343,h,-11.51,11.88,.322,22.445,p)
    b.end()
    view('oneShenton',world(p,-55.94,131.743,-24.64),world(p,-5.934,129.,-1.671),66)
    view('shentonCrown',world(p,-82.62,242.415,-83.511),world(p,.611,173.737,-13.647),42)
def build():
    ioi()
    asia()
    oneShenton()

