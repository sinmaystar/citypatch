# L1 promenade and mall, with recessed glazed bays and a real ground-floor
# passage. All coordinates are based on the surveyed eaves and court.
shops=Kit('Esplanade Mall / merchants and galleries',207)
food=Kit('Esplanade Mall / counter fittings',52,False)
silver=Kit('Esplanade Mall / porcelain and tableware',28,False)
ink=surface('Green enamel',0x173E37,2)
cigar=surface('Ebonised teak',0x403128,3)
chilli=surface('Chilli canvas',0xB84428)
stripe=surface('Biscuit canvas',0xDDD0B8)
bluecloth=surface('Peacock awning',0x31565A)
jade=surface('Kopi stall tile',0x43786C,52)
cream=surface('Salt glazed tile',0xDBD6B9,52)
ale=surface('Green glass bottle',0x3C512B)
tint=surface('Preserves',0xB67B39)
clay=surface('Terracotta pot',0xA15837)
coffee=surface('Kopi',0x482F17)
trim=surface('Bottle label',0xDBCEAB)
prune=surface('Aubergine linen',0x4B2D35)
def storeBay(i,primary,title=None,door=False,distance=1.714):
    # Local +Z faces outward. Shop windows stop well above the plinth.
    a,b=P[i:i+2];p,L,r=segment(a,b)
    K=shops
    if door:
        doorWidth=min(3.2,L-1.072)
    else:doorWidth=0
    face=ink if primary==bluecloth else cigar if primary==chilli else prune
    K.box(face,0,3.36,.011,L+.041,.837,.471,p)
    K.box(brass,0,3.823,.051,L+.018,.074,.55,p)
    K.box(bronze,0,2.982,.021,L+.061,.074,.539,p)
    for side in [-1,1]:
        start=.5*L-.191
        w=start-doorWidth/2
        x=side*(start-w/2)
        K.box(jamb,side*start,1.62,-.083,.095,2.942,.196,p)
        K.box(face,x,.251,-.041,w,.253,.133,p)
        K.box(brass,x,.393,-.038,w,.036,.144,p)
        K.box(jamb,side*doorWidth/2,1.647,-.066,.079,2.9,.164,p)
        guards.sheet(frost,min(x+w/2,x-w/2),max(x+w/2,x-w/2),.38,2.928,-.064,p)
        hard(ring(p,x,-.063,w,.115),G,3.06)
        if w>1.94:K.box(jamb,x,1.683,-.067,.051,2.679,.138,p)
        if door:
            X=side*(doorWidth/2+.134)
            det.box(brass,X,1.286,.016,.037,.688,.051,p)
            for y in (.992,1.576):det.box(brass,X,y,-.016,.033,.052,.095,p)
    if title:
        sign(title,p,3.397,.27,L-.419,.551,r+pi,style='coffee' if primary==bluecloth else 'bar')
    # Extend the slope in front of the doorway, solid steel folding arms
    # underneath it. Alternating fabric panels meet edge-to-edge at seams.
    count=max(3,2*int(round(L*.967))+1)
    for j in range(count):
        c=primary if j%2==0 or primary!=chilli else stripe
        l,h=[L*((j+k)/count-.5) for k in (0,1)]
        Y=2.59
        def point(x,u):return p(x,mix(2.983,Y,u)+.046*sin(u*pi),mix(.065,distance,u))
        K.patch(c,1,3,lambda u,v:point(mix(l,h,u),v),False)
        K.sheet(c,l,h,Y-.121,Y,distance,p)
        if j%2:det.rod(pale,point(l,0),point(l,1),.007)
    K.box(edge,0,2.549,distance-.039,L,.036,.068,p)
    det.box(warm,0,2.852,.307,L-.29,.025,.082,p)
    for j in (-1,1):
        x=j*(L*.5-.113)
        det.rod(edge,p(x,2.504,.062),p(x,2.716,.743),.035)
        det.rod(jamb,p(x,2.716,.743),p(x,2.545,distance),.03)

def promenade():
    names={17:'B A Y   /   B A R',18:'SUPPLY & DEMAND',20:'TERRAZZA',28:'GALLERY    /    ESPLANADE',
           32:'Toast Box',34:'土司工坊',36:'Toast Box',42:'CANTINA',44:'TOMATILLO',45:'TOMATILLO',46:'TACOS  •  BAR'}
    for i in [*range(16,21),28,*range(30,37),*range(42,48)]:
        storeBay(i,bluecloth if i<37 and i>=30 else chilli if i>=42 else prune,names.get(i),i in [18,28,32,36,45],1.473 if 30<=i<=47 else 1.852)
    # East promenade through-way and the three recessed shop windows.
    i=49;p,L,r=segment(*P[i:i+2])
    for j in range(4):
        w=L/4;x=w*(j-1.5)
        if j in (1,2):continue
        shops.box(jamb,x,1.533,-.14,w,2.926,.155,p)
        shops.box(cedar,x,1.834,-.059,w-.168,2.073,.149,p)
        for k in range(3):
            X=x+(k-1)*1.67
            sign(['Tide','Form','Light'][k],p,1.841,.047,1.384,1.886,pi+r,X,'poster' if k%2 else 'posterB')
    for x in [-.5*L+.154,-L/4,L/4,.5*L-.154]:
        pad(shops,oxide,x,0,.461,.753,G,3.93,p)
    for x in [-.375*L,.375*L]:hard(ring(p,x,-.098,L/4,.181),G,3.31)
    shops.box(way,0,3.464,0,L,.777,.523,p)
    sign('Esplanade Mall    /    Theatre Studio',p,3.484,.291,9.113,.621,pi+r,style='guide')
    sign('→   Outdoor Theatre',p,3.484,-.288,8.723,.608,r,style='guide')
promenade()

def bottle(p,x,y,z,c,b=1,still=False):
    def pt(h):return p(x,y+b*h,z)
    silver.rod(c,pt(0),pt(.18),.043*b,.04*b,sides=7)
    silver.rod(trim,pt(.056),pt(.121),.044*b,sides=7)
    silver.rod(c,pt(.18),pt(.225),.04*b,.016*b,sides=7)
    silver.rod(c,pt(.225),pt(.282),.016*b,sides=6)
    silver.rod(brass if still else ruby,pt(.275),pt(.293),.017*b,sides=5,caps=True)
def kopitiam(p,x,y,z,c=ecru):
    silver.rod(c,p(x,y,z),p(x,y+.019,z),.055,.094,sides=9,caps=True)
    silver.rod(c,p(x,y+.02,z),p(x,y+.11,z),.036,.053,sides=9)
    silver.rod(coffee,p(x,y+.095,z),p(x,y+.103,z),.048,sides=9,caps=True)
    A=p(x+.036,y+.029,z);B=p(x+.079,y+.048,z);C=p(x+.074,y+.088,z);D=p(x+.045,y+.095,z)
    for a,b in ((A,B),(B,C),(C,D)):silver.rod(c,a,b,.007)
def lamps(p,x,z,height,top=3.867,c=bronze):
    det.rod(jamb,p(x,height+.18,z),p(x,top,z),.014)
    food.rod(c,p(x,height,z),p(x,height+.167,z),.167,.047,sides=10)
    food.rod(c,p(x,height+.167,z),p(x,height+.237,z),.063,.052,sides=7,caps=True)
    food.rod(warm,p(x,height-.031,z),p(x,height+.01,z),.119,.15,sides=10,caps=True)
def outfit(p,a,cafe=True):
    # Coordinate system centred on the long edge of the server's counter.
    K=shops;wall=cream if cafe else chilli;wood=cedar if cafe else cigar
    K.box(under,0,4.02,.973,13.229,.294,8.722,p)
    pad(K,wall,0,-2.258,11.133,.264,G,4.038,p)
    pad(K,wood,0,-.24,6.881,.887,G,1.064,p)
    K.box(cream if cafe else black,0,1.108,-.215,7.052,.099,.983,p)
    K.box(cigar,0,.184,.181,6.891,.102,.117,p)
    K.box(jade if cafe else ochre,0,.626,.195,6.914,.767,.126,p)
    K.box(brass,0,.929,.27,6.878,.036,.049,p)
    K.box(warm,0,1.061,.261,6.801,.021,.054,p)
    K.box(wood,0,.479,-1.914,9.534,.799,.523,p)
    K.box(cool,0,.942,-1.883,9.541,.134,.59,p)
    for i in range(7):
        X=i*1.521-4.563
        K.box(cigar,X,1.748,-2.088,.083,3.257,.341,p)
        if i==6 or cafe and i in (2,3):continue
        for j in range(3):
            y=1.319+j*.482
            K.box(wood,X+.76,y,-1.991,1.52,.052,.332,p)
            food.box(warm,X+.76,y-.029,-1.948,1.448,.021,.098,p)
            for k in range(5):
                x=X+.232+.238*k
                idx=i*123+j*43+k*7
                if cafe:
                    c=[stripe,tint,jade,pearl][(idx//3)%4]
                    H=.165+.167*noise(idx)
                    food.rod(c,p(x,y+.027,-1.919),p(x,y+H,-1.919),.081,sides=7)
                    food.rod(bronze,p(x,y+H,-1.919),p(x,y+H+.031,-1.919),.085,sides=7,caps=True)
                    silver.sheet(trim,x-.05,x+.05,y+.07,y+H-.034,-1.836,p)
                else:bottle(p,x,y,-1.896,[ale,coffee,tint,ink][(idx//4)%4],.867+noise(idx)*.49,k%2)
    K.box(cigar if cafe else ink,0,3.143,-1.979,9.334,.831,.36,p)
    sign('Toast Box' if cafe else 'TOMATILLO   /   BAR',p,3.163,-1.763,4.096 if cafe else 5.469,.603,a+pi,style='coffee' if cafe else 'bar')
    if cafe:
        for x in [-.744,.744]:
            K.box(cigar,x,1.934,-2.049,1.285,1.817,.261,p)
            sign('Kopi & Toast' if x<0 else 'Tea & Toast',p,1.935,-1.874,1.189,1.716,a+pi,x,'menu')
        # Stacked glass pastry case. Shelves and a layer of exposed breads
        # behind the glass give close walk-bys completely different parallax.
        for j in range(3):
            y=1.186+.166*j
            food.box(cool,-1.951,y,-.183,1.943,.028,.651,p)
            for i in range(6):
                X=-2.689+i*.291+.03*noise(i+j*27)
                c=[blond,dust,tint][(j+i//3)%3]
                silver.rod(c,p(X,y+.022,-.218),p(X,y+.079,-.218),.115,.113,sides=7,caps=True)
                silver.rod(c,p(X,y+.07,-.218),p(X,y+.117,-.218),.113,.052,sides=8,caps=True)
                if (i+j)%3:
                    for s in [-1,1]:
                        silver.box(cream if (i+j)%2 else coffee,X+.027*s,y+.12,-.223,.014,.016,.071,p)
                else:silver.rod(ruby,p(X,y+.118,-.218),p(X,y+.144,-.218),.026,.013,sides=6,caps=True)
        for x in [-2.919,-.981]:
            for z in [-.506,.132]:food.box(steel,x,1.43,z,.03,.482,.024,p)
        guards.sheet(frost,-2.929,-.984,1.164,1.683,.137,p)
        food.box(edge,-1.947,1.672,-.182,1.994,.046,.693,p)
        # Polished coffee urn and porcelain stacks.
        for x in [1.673,2.213]:
            food.rod(edge,p(x,1.168,-.276),p(x,1.715,-.276),.191,sides=14,caps=True)
            food.rod(brass,p(x,1.681,-.276),p(x,1.762,-.276),.204,.079,sides=12,caps=True)
            food.rod(bronze,p(x,1.29,-.127),p(x,1.29,.058),.022,sides=7)
            food.rod(steel,p(x,1.29,.057),p(x,1.253,.057),.021,sides=6)
        for j in range(4):
            for i in range(3):
                x=2.554+j*.133;y=1.163+i*.069
                food.rod(bone,p(x,y,-.277),p(x,y+.097,-.277),.043,.059,sides=7,caps=True)
    else:
        food.box(black,0,1.443,-1.957,2.88,.891,.127,p)
        for j in range(5):
            food.rod(brass,p(j*.24+.808,1.178,-.34),p(j*.24+.808,1.541,-.34),.045,sides=7)
            food.rod(brass,p(j*.24+.808,1.483,-.34),p(j*.24+.808,1.483,-.143),.034,sides=7)
            bottle(p,-2.72+j*.217,1.161,-.238,[ale,tint,coffee][j%3],1.21)
        for i in range(20):
            x=-3.23+.335*i
            food.box(teak,x,.62,.251,.061,.783,.047,p)
    food.box(dark,-.151,1.352,-.238,.415,.277,.076,p)
    food.box(blue,-.151,1.362,-.188,.372,.233,.052,p)
    food.box(steel,-.151,1.231,-.239,.048,.188,.084,p)
    food.box(steel,-.151,1.188,-.239,.273,.054,.201,p)
    for i in range(4):lamps(p,(i-1.5)*1.614,.291,2.419+.052*(i%2))
    for i in range(4):lamps(p,(i-1.5)*2.621,2.443,2.859,3.922,ink if cafe else ochre)
    visitor(p,0,G,-1.079,a+pi,0 if cafe else 3,'host')
outfit(pivot(13.49,0,14.131,-pi/2),-pi/2)
outfit(pivot(46.88,0,14.515,pi/2),pi/2,False)

# The unobstructed rectangle between the two wings is the public route.
# Seats, tabletops and stems are dimensioned for the half-metre sit rig.
def table(x,y,z,theta,company=(),canopy=False):
    p=pivot(x,y,z,theta)
    K=det
    K.rod(jamb,p(0,0,0),p(0,.041,0),.258,.17,sides=8,caps=True)
    K.rod(steel,p(0,.022,0),p(0,.734,0),.056,.048,sides=7)
    K.rod(bronze,p(0,.697,0),p(0,.738,0),.438,sides=12)
    K.rod(teak if canopy else cream,p(0,.734,0),p(0,.774,0),.43,sides=12,caps=True)
    hard(oval(x,z,.417,.417,9),y,y+.77)
    if canopy:
        # Eight stretch panels on a splayed hardwood hub. The spread and
        # hardware are high enough for the camera to pass under the rim.
        K=shops
        K.rod(cigar,p(0,.752,0),p(0,2.928,0),.047,sides=8,caps=True)
        for i in range(8):
            def pt(u,v):
                a=tau*i/8
                h=mix(2.878,2.301,v)-.036*sin(pi*u)*v-.041*sin(pi*v)
                return p(v*1.643*mix(cos(a),cos(a+pi/4),u),h,v*1.643*mix(sin(a),sin(a+pi/4),u))
            K.patch(canopy,2,2,pt,True)
            det.rod(brass,p(0,2.814,0),pt(0,1),.012)
            det.rod(cedar,p(0,2.307,0),pt(0,.456),.016)
            for j in range(2):
                a=pt(.5*j,1);b=pt(.5*(j+1),1)
                K.polygon(canopy,a,b,(b[0],b[1]-.096,b[2]),(a[0],a[1]-.096,a[2]))
        K.rod(brass,p(0,2.879,0),p(0,2.996,0),.081,.038,sides=7,caps=True)
    for j in (0,1):
        a=theta+j*pi+.076*noise(x+z+j)
        X,_,Z=p(.037*(j-.5),0,.65*(1-2*j))
        q=pivot(X,y,Z,a)
        K=det
        K.box(blond,0,.434,0,.462,.056,.437,q)
        for s in (-1,1):
            K.rod(jamb,q(.196*s,.003,-.206),q(.187*s,.431,-.156),.019,sides=5)
            K.rod(jamb,q(.197*s,.004,.228),q(.189*s,.447,.18),.022,sides=5)
            K.rod(jamb,q(.189*s,.447,.178),q(.184*s,.887,.253),.019,sides=5)
        for k in range(3):
            K.box(teak if k==1 else blond,0,.704+k*.074,.225+.015*k,.417,.069,.048,q)
        hard(ring(q,0,0,.446,.457),y,y+.867)
        if len(company)>j:
            visitor(q,0,0,-.018,a,company[j],'meal',.463)
            kopitiam(q,.211,.779,-.496)
            silver.rod(ecru,q(0,.782,-.429),q(0,.813,-.429),.125,.141,sides=9,caps=True)
            silver.box(blond,0,.826,-.43,.171,.026,.141,q)
            silver.box(cream,0,.844,-.43,.157,.016,.133,q)
            silver.box(tint,0,.868,-.43,.167,.019,.141,q)
    if not canopy:
        silver.box(cigar,0,.825,.05,.154,.114,.081,p)
        for i in range(3):silver.box(towel,0,.901,.032+i*.019,.146,.06-i*.008,.01,p)
def pot(x,y,z,d=.58,h=.623,c=clay):
    p=pivot(x,y,z)
    det.rod(c,p(0,0,0),p(0,h,0),d*.377,d*.512,sides=10,caps=True)
    det.rod(bronze,p(0,h-.085,0),p(0,h-.037,0),d*.529,sides=10)
    det.rod(mulch,p(0,h,0),p(0,h+.018,0),d*.459,sides=10,caps=True)
    hard(oval(x,z,d*.483,d*.483,7),y,y+h+.231)
    # Form a small rosette with different lengths and pronounced midrib.
    for i in range(18):
        a=2.397*i
        H=d*(.733+.686*noise(x+i))
        L=d*(.248+.661*noise(i*25+z))
        q=pivot(x,y,z,a)
        def frond(u,v):
            V=sin(pi*v)
            return q(u*.121*V*d,L*.414*V+v*H+h-abs(u)*V*.037,v*L+.064)
        c=[leaf,vines,sage,sprig,shade][i%5]
        food.patch(c,2,3,lambda u,v:frond(2*u-1,v),True)
def easel(x,y,z,a,title,style):
    p=pivot(x,y,z,a)
    for c in (-1,1):
        det.box(cigar,.36*c,.58,0,.051,1.143,.055,p)
        det.rod(cedar,p(.333*c,1.08,0),p(.333*c,0,.492),.035)
        det.rod(edge,p(.333*c,.43,0),p(.333*c,.43,.284),.011)
    det.box(teak,0,.663,0,.731,.998,.061,p)
    sign(title,p,.668,-.043,.656,.926,a,style=style)
    sign(title,p,.668,.043,.656,.926,a+pi,style=style)
    hard(ring(p,0,.21,.753,.491),y,y+1.159)
def terraceDining():
    for X,Z,A,company,c in [
        (22.016,12.261,.049,[16,1],bluecloth),(22.531,15.931,.242,[0],stripe),
        (36.31,9.994,-.563,[20,2],stripe),(38.194,12.044,-.154,[],False),
        (36.542,18.076,.407,[3,0],chilli),(34.965,20.424,.473,[2],False),
        (24.07,20.862,-.696,[16,21],False)]:
        table(X,.12,Z,A,company,c)
    for x,z in [(23.91,11.172),(24.13,14.421),(35.012,13.239),(35.162,16.267),(22.198,18.458),(37.442,20.544),
                (21.448,6.559),(38.948,7.544)]:
        pot(x,.12,z,.651,.612,jamb)
    easel(21.483,.12,10.067,-1.42,'Kopi & Toast','menu')
    easel(39.284,.12,13.939,1.665,'Supper','posterB')
    for x,z in [(15.618,10.825),(15.997,18.244),(43.86,10.236),(43.009,18.693)]:
        table(x,G,z,.07,[1,3] if z>16 else [])
    for x,z in [(18.066,12.281),(17.683,16.251),(42.674,12.815),(42.363,17.151)]:
        pot(x,G,z,.478,.623,jade)
    # Ceramic walls turn out from the server's return. Each cantilever
    # terminates inside the surveyed lines of the horseshoe eaves.
    for x,z,a,back in [(13.49,14.131,-pi/2,cream),(46.88,14.515,pi/2,jade)]:
        p=pivot(x,0,z,a)
        for s in (-1,1):
            pad(shops,back,s*5.539,-.721,.21,3.264,G,3.933,p)
            pad(shops,cedar,s*5.538,1.767,.119,1.761,G,1.053,p)
            for k in range(5):
                shops.box(cigar,s*5.539,2.471,1.019+.36*k,.125,2.798,.074,p)
            X,Y,Z=p(5.228*s,G,2.921)
            pot(X,Y,Z,.413,.592,steel)
    visitor(identity,16.346,G,14.793,-1.719,3,'look')
    visitor(identity,44.453,G,13.837,1.72,0,'look')
    visitor(identity,34.456,.12,6.619,1.57,20,'chat')
    visitor(identity,26.74,.12,18.764,1.855,19,'camera')
terraceDining()


# A two-level gallery bridges the two dining wings. The eastern runway
# returns around the stair opening, preserving a continuous route to L4.
def gallery():
    # A raised circular well frames the foyer, rather than glazing the
    # entire room. The balcony has separate soffit, edge and balustrade.
    levels=[[(16.82,1.83),(16.82,-24.1),(15.351,-36.386),(14.67,-49.55),(9.63,-77.388),(19.641,-80.851),(24.42,-68.877),
             (27.1,-66.333),(27.1,-44.801),(25.34,-39.661),(24.451,-8.26),(21.92,-3.73),(21.92,1.83)],
            [(39.84,1.89),(39.84,-6.72),(38.07,-11.046),(38.07,-37.71),(34.932,-44.873),(34.932,-64.3),(42.118,-62.637),(46.773,-57.311),
             (48.01,-34.32),(47.518,-8.937),(45.61,-1.47),(45.49,1.89)],
            [(24.435,-45.33),(19.36,-51.91),(19.02,-65.535),(41.6,-62.656),(42.561,-51.996),(35.746,-45.33)],
            [(-14.041,5.611),(-15.581,20.443),(-17.771,29.81),(-23.055,34.55),(-36.396,40.534),(-33.61,44.21),
             (-16.814,39.36),(-10.643,30.673),(-8.181,16.927),(-7.89,5.619)]]
    for Y in [4.267,8.536]:
        for pts in levels:
            slab(shops,oxide,pts,Y-.397,Y,teak)
            for a,b in zip(pts,pts[1:]+pts[:1]):
                p,L,t=segment(a,b)
                railing(a,b,Y,1.084,2.756,False,det)
                shops.box(warm,0,Y-.336,.014,L+.016,.027,.047,p)
                shops.box(bronze,0,Y-.058,.024,L+.045,.088,.134,p)
        for x,z,w,d in [(16.06,-19.659,.519,32.049),(46.298,-20.416,.45,39.607),
                        (29.327,-54.7,16.081,.334),(-13.358,16.314,.3,14.365)]:
            pad(shops,arcadePane,x,z,w,d,Y,Y+3.863)
    # Ground level doors, stone fins and the low gallery on the back wall.
    for x,z,w,d in [(16.06,-24.311,.525,22.21),(46.298,-20.416,.45,39.607),(29.327,-54.7,16.081,.334),
                    (-13.358,16.314,.334,14.365)]:
        pad(shops,arcadePane,x,z,w,d,G,3.932)
    for x,turn in [(16.341,-pi/2),(46.021,pi/2)]:
        p=pivot(x,0,-25.287,turn)
        for j in range(-4,5):
            shops.box(steel,j*2.31,6.377,.039,.107,12.437,.467,p)
        for j,y in enumerate((3.427,7.693,11.96)):
            shops.box(teak,0,y,.129,18.423,.601,.267,p)
            sign(['Library    /    Performing Arts','Visual Arts    ·    Exhibition','Rehearsal   Studio'][j],p,y,.284,7.681,.537,turn+pi,style='guide')
    for y in (3.447,7.724,11.966):
        shops.box(cigar,29.341,y,-54.442,15.967,.694,.421)
        sign('THEATRE STUDIO' if y<8 else 'GALLERY',identity,y,-54.194,6.87,.52,pi,29.442,'studio')
    for j in range(13):
        x=8.173+j*4.046
        if 23<x<39:continue
        inside.box(teak,x,11.026,-12.427,.557,3.32,.169)
        inside.box(brass,x,9.329,-12.427,.66,.104,.231)
    # Secondary auditorium and retail volumes avoid leaving a warehouse
    # void visible behind the merchants, but the real entrance lines and
    # the central concourse remain physically continuous.
    for x,z,w,d,c in [(4.775,10.508,11.792,12.597,arcadePane),(55.922,15.439,12.58,28.983,arcadePane),
                      (61.781,-12.171,8.831,19.73,bronzeGlass),(8.913,-23.371,9.92,8.168,arcadePane),
                      (-23.221,44.122,16.938,8.33,arcadePane),(0.532,24.896,15.166,8.236,arcadePane)]:
        pad(shops,c,x,z,w,d,G,T-.417)
        for y in (4.06,8.428,12.431):
            shops.box(oxide,x,y,z,w+.624,.695,d+.619)
            shops.box(warm,x,y-.383,z,w+.337,.058,d+.323)
            shops.box(brass,x,y+.348,z,w+.717,.066,d+.672)
        for i in [-1,1]:
            for j in [-1,1]:shops.box(wine,x+i*w*.5,6.396,z+j*d*.5,.412,12.661,.421)
    # Concourse exhibition. Tall photographs and hanging original print
    # designs alternate; plinths, reading rails, low lamps and staff to scale.
    for i,(X,Z,a) in enumerate([(-10.839,-4.851,.484),(-1.741,-12.637,.271),(5.637,-1.643,-.433),(9.183,-14.622,-.34),
                                (35.617,-6.463,-1.411),(23.446,-3.186,.25),(-27.15,-11.223,.59),(-64.873,-42.17,.683)]):
        p=pivot(X,0,Z,a)
        guide=i in (4,5)
        w=1.376 if guide else 3.326
        pad(shops,way,0,0,w,.281,G,2.653,p)
        shops.box(cigar,0,.218,0,w+.179,.212,.661,p)
        shops.box(brass,0,2.676,0,w+.179,.066,.342,p)
        for face in (-1,1):
            if guide:
                sign('L4Roof Terrace|L3Rehearsal Studio|L2Theatre Studio|L1Outdoor Theatre|L1Concert Hall',p,1.451,.16*face,w-.137,2.14,a+(pi if face>0 else 0),style='directory')
            else:
                for j in (-1,1):
                    label=['Tide','Light','Pulse','Motion','Lines','Field'][(i*37+(j+1)//2)%6]
                    sign(label,p,1.525,.159*face,1.423,2.064,a+(pi if face>0 else 0),x=j*.799,style='poster' if (i+j)%3 else 'posterB')
            det.box(warm,0,2.611,.176*face,w-.099,.034,.038,p)
    for x,z,a in [(-8.526,-15.14,.313),(4.077,.99,pi),(12.78,-1.544,pi+.114),(-72.784,-27.549,1.211),
                  (14.671,-4.614,.239),(37.819,-18.763,-1.527),(24.816,-18.146,1.558)]:
        chair(x,G,z,a,2.839)
        visitor(identity,x,G,z,a,[16,2,3][int(abs(z))%3],'seat')
    for x,z in [(20.56,-2.537),(37.915,-4.767),(18.39,-11.94),(42.024,-12.09),(-7.65,-3.414),
               (-13.531,-6.761),(-2.924,-1.967),(5.26,-12.774),(-52.147,-28.729),(-64.98,-29.063),
               (-34.199,-14.347),(47.028,2.07),(-20.593,-12.049)]:
        pot(x,G,z,1.069,.765,bronze)
    for k,(x,z,a) in enumerate([(-50.24,-31.917,-1.862),(-60.067,-29.717,-.65),(-8.941,-6.169,2.581),
                              (6.487,-7.74,1.314),(16.49,-9.81,-2.39),(23.832,1.283,-2.847),(38.937,-2.439,.097),
                              (40.161,-12.915,.783),(-36.885,-24.961,.152)]):
        visitor(identity,x,G,z,a,3 if k%2 else 0,'look' if k%3==0 else 'chat')
    p=pivot(-53.21,0,-24.8,.485)
    for i in (-2,0,1):
        visitor(p,i*2.1,G,1.126,.485,3 if i==1 else 0,'host')
        if i!=1:visitor(p,i*2.1-.218,G,-1.677,.485+pi,2 if i else 3,'look')
    for i in range(-2,3):
        fine.box(blue,i*2.1,1.684,-.141,.567,.367,.028,p)
        fine.box(edge,i*2.1,1.349,-.26,.553,.07,.346,p)
        fine.box(warm,i*2.1,2.857,.079,1.626,.047,.162,p)
        fine.box(cigar,i*2.1,2.913,.079,1.787,.087,.211,p)
        for s in [-1,1]:
            det.rod(steel,p(i*2.1+s*.643,3.29,.079),p(i*2.1+s*.643,2.918,.079),.011)
    # Visitors looking out over the bay and seated in the little garden.
    for x,z,a,i in [(-8.32,10.448,pi*.5,2),(-19.81,52.133,pi+.161,16),(37.576,-27.111,-1.56,1),(54.973,24.74,1.573,0)]:
        visitor(identity,x,T,z,a,i,'seat')
    for x,z,a,i in [(-24.323,57.63,2.689,19),(-13.645,55.439,-2.248,18),(-5.177,45.186,.121,2),
                     (6.537,29.714,2.541,1),(14.14,-10.66,-1.741,19),(54.68,34.759,2.684,18),
                     (32.861,-47.953,3.026,3)]:
        visitor(identity,x,T,z,a,i,'camera' if i>=18 else 'chat')
gallery()


def shoreBar():
    # Sea-facing opening below the roof belvedere.
    p=pivot(-23.161,0,52.473,-.074)
    pad(shops,cigar,0,-2.134,15.734,.41,.119,4.411,p)
    shops.box(under,0,4.07,.719,13.382,.27,7.519,p)
    pad(shops,teak,0,-.027,10.374,1.047,G,1.093,p)
    shops.box(brass,0,1.132,-.039,10.61,.086,1.183,p)
    shops.box(cigar,0,.204,.485,10.451,.148,.161,p)
    shops.box(warm,0,1.032,.491,10.261,.031,.037,p)
    for j in range(4):
        z=-1.737
        y=1.013+j*.444
        shops.box(cedar,0,y,z,12.611,.067,.432,p)
        shops.box(warm,0,y-.049,z+.078,12.228,.014,.081,p)
        for i in range(22):
            x=(i-10.5)*.516
            c=[coffee,tint,ale,ink][(i+j)%4]
            height=.171+.172*noise(61*i+j)
            food.rod(c,p(x,y+.041,z),p(x,y+height,z),.064,.049,sides=5)
            food.rod(brass,p(x,y+height,z),p(x,y+.066+height,z),.029,.019,sides=5,caps=True)
    for j in range(7):lamps(p,(j-3)*1.456,.332,2.541,3.989,prune)
    sign('SUPPLY & DEMAND',p,3.166,-1.91,6.024,.73,pi-.074,style='bar')
    for i in [-1,1]:
        visitor(p,2.811*i,G,-.977,pi-.074,0 if i==1 else 3,'host')
    for i,(x,z) in enumerate([(-30.572,55.698),(-27.471,56.348),(-18.117,55.754),(-15.478,54.983),
                                (-34.635,59.766),(-31.148,61.358),(-27.603,62.121),(-19.381,61.107),(-15.953,60.424)]):
        table(x,G if i<4 else .078,z,pi/2-.046,[(i+1)%4,i%4] if i%3 else [],False if i<4 else prune if i%2 else stripe)
    for x,z in [(-33.589,57.948),(-25.728,60.537),(-20.546,60.063),(-13.983,59.496)]:
        pot(x,.078,z,.608,.669,cigar)
    visitor(identity,-21.678,G,54.693,.452,2,'look')
shoreBar()

