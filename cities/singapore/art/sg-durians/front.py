# East waterfront. Dimensions taken along the surveyed long side, so the
# canopy across the lawn joins the annexe in spite of the rotation.
annex=Kit('Waterfront Theatre / massing')
clad=Kit('Waterfront Theatre / louvre screen',491)
ironEast=Kit('Waterfront Theatre / facade hardware',135,False)
wall=surface('Fibre cement',0xC4BFB6,53)
ribbed=surface('Fluted white aluminium',0xCECCC2,54,.311,.47)
web=surface('Perforated bronze',0x706756,55,.309,.53)
amber=surface('Rehearsal glazing',0x6D6C63,56)
def east():
    a=atan2(4.875,69.125)
    p=pivot(159.5938,0,48.25,a)
    # A recessed assembly. From the west there is a ribbed wall to the
    # left, split metal roof above and the veiled bay to the right.
    pad(annex,dust,-.122,.023,70.215,29.714,-.112,.156,p)
    pad(annex,wall,-29.173,-9.187,10.894,11.01,.156,15.923,p)
    pad(annex,wall,4.999,-.561,58.978,27.911,4.357,15.916,p)
    pad(annex,ribbed,-29.145,-9.264,11.277,11.48,4.539,15.537,p)
    pad(annex,ribbed,8.342,-.342,37.62,26.401,15.917,19.938,p)
    pad(annex,smoke,8.342,-.342,37.881,26.721,19.898,20.157,p)
    pad(annex,steel,-.221,.512,71.075,32.7,15.845,16.078,p)
    annex.box(smoke,-.221,16.089,.512,71.213,.056,32.904,p)
    # Black box, public depth behind a glazed vestibule and the service end.
    pad(annex,arcadePane,9.39,-.153,49.6,27.02,.135,4.436,p)
    pad(clad,amber,-19.833,-9.478,8.771,10.624,.155,4.456,p)
    pad(clad,brushed,-22.41,13.107,6.751,1.13,.155,4.411,p)
    for i in range(36):
        X=-34.999+(i+.5)*1.94
        clad.box(smoke,X,15.818,1.274,.024,.061,29.75,p)
        if X< -24.7:continue
        clad.box(under,X,3.076,13.713,.086,6.113,.263,p)
        clad.box(black,X,8.904,13.857,.053,13.446,.483,p)
    for i in range(10):clad.box(jamb,-29.54,15.818,-3.551+i*2.136,12.337,.051,.038,p)
    for j in range(6):
        x=-24.509
        z=-3.53+(j+.5)*2.631
        clad.box(under,x,10.052,z-1.309,.058,11.348,.031,p)
        clad.box(steel,x,4.123,z,.108,.471,2.671,p)
        if j not in (2,3):
            guards.sheet(frost,-1.321,1.321,.15,4.14,.0,pivot(*p(x,0,z),a+pi/2))
            hard(ring(p,x,z,.093,2.634),.149,4.17)
        for h in [1.53,3.19]:
            if j not in (2,3):clad.box(edge,x,h,z,.12,.049,2.659,p)
        clad.box(sand,x,2.134,z-1.304,.111,3.979,.093,p)
    for z in [-2.354,4.52,11.471]:
        clad.rod(bone,p(-23.643,.151,z),p(-23.643,4.415,z),.327,.331,sides=10)
        hard(oval(*XZ(p(-23.644,0,z)),.357,.357,7),.16,4.43)
    for y in (4.403,10.095,15.802):
        clad.box(under,-24.523,y,4.175,.029,.051,15.46,p)
    # A bank of real lamp heads, with a warm gradient tied to the same axes
    # in the runtime material and to the common time of night.
    for i in range(5):
        z=-2.408+i*3.264
        clad.box(black,-27.745,15.597,z,.312,.078,2.309,p)
        for j in range(4):
            Z=z+(j-1.5)*.494
            ironEast.rod(black,p(-27.74,15.641,Z),p(-27.611,15.149,Z),.094,sides=6)
            ironEast.rod(warm,p(-27.611,15.151,Z),p(-27.582,15.077,Z),.092,sides=6,caps=True)
    # Southern solar screen, fifteen register lines of punched mesh with
    # occasional tilted panels and open strip windows. The central datum is
    # an independent projecting shelter along the pedestrian way.
    for j in range(34):
        x=-34.418+j*2.023
        clad.box(jamb,x,7.971,14.43,.09,15.679,.601,p)
        if j%3==2:
            for Y in [5.233,10.556]:clad.box(warm,x+.946,Y,13.902,1.693,.038,.087,p)
        for k in range(15):
            y=.204+1.033*k
            if (j*7+k*3)%5==1 or j>26 and k<4:continue
            h=y+.819
            raised=.136+.472*noise(j*32+k*274)
            A=x+.043;B=x+1.992
            c=web if (j+k*7)%4 else bronze
            clad.polygon(c,p(A,y,14.412+raised),p(B,y,14.412+raised),p(B,h,14.436),p(A,h,14.436))
            ironEast.rod(bronze,p(A,y,14.416+raised),p(B,y,14.416+raised),.032)
    for j in range(16):
        y=.169+j*1.031
        clad.box(steel,.065,y,14.421,69.119,.101,.547,p)
    clad.box(steel,3.185,4.047,15.191,61.823,.208,5.113,p)
    clad.box(bright,3.185,4.156,15.191,61.914,.064,5.177,p)
    hard(ring(p,0,14.49,69.031,.537),.094,15.88)
    # The projecting roof continues to the outdoor food-stall seating.
    pad(clad,steel,-50.676,-2.418,52.584,3.986,3.931,4.142,p)
    clad.box(zinc,-50.676,4.159,-2.418,52.632,.096,4.032,p)
    for j in range(6):
        x=-72.243+j*6.261
        clad.rod(bright,p(x,.087,-2.02),p(x,3.949,-2.02),.126,.148,sides=8)
        hard(oval(*XZ(p(x,0,-2.02)),.134,.134,7),.099,3.99)
        for z in (-4.38,-.449):ironEast.box(warm,x+1.597,3.897,z,1.978,.048,.049,p)
    # Sign on the flank belongs to the west plane, facing the lawn.
    q=pivot(*p(-34.835,0,-9.267),a+pi*.5)
    sign('SINGTEL',q,13.361,.047,4.518,.987,a-pi/2,-1.009,'venue')
    sign('WATERFRONT',q,12.278,.047,7.549,1.07,a-pi*.5,.271,'venue')
    sign('THEATRE',q,11.161,.047,4.949,1.037,a-pi*.5,1.496,'venue')
    for j in range(3):
        x=-31.359+j*2.533
        clad.box(jamb,x,1.886,-3.659,1.292,1.877,.129,p)
        sign(['Line','Live','Today'][j],p,1.879,-3.562,1.191,1.787,a+pi,x,'poster' if j!=1 else 'posterB')
    pad(clad,grass,-46.089,5.979,15.333,10.908,.078,.153,p)
    for j in range(2):
        chair(114.359,.099,57.71+j*2.992,-1.513,2.177)
        visitor(identity,114.359,.099,57.71+j*2.992,-1.513,1 if j else 2,'seat')
    for i in range(6):
        clad.box(warm,-18.628,4.301,-2.452+i*2.652,4.479,.091,.082,p)
    for x in [-21.839,-16.118]:
        for z in (-2.312,11.127):
            X,Y,Z=p(x,.157,z)
            pot(X,Y,Z,.741,.813,jamb)
    for s in [-1,1]:
        pad(clad,cedar,-17.149,s*4.117+4.486,1.29,5.117,.156,1.121,p)
        clad.box(warm,-17.791,1.123,s*4.117+4.486,.051,.043,4.81,p)
        visitor(p,-16.172,.156,s*4.117+4.486,-pi/2+a,0 if s==1 else 3,'host')
    for x,z,st in [(123.248,50.93,20),(129.345,53.129,0),(117.723,63.473,18)]:
        visitor(identity,x,.099 if x<124 else .156,z,1.586,st,'chat' if st==20 else 'camera' if st==18 else 'look')
east()


# Annexe Studio, curved waterfront facade and small food centre. The
# east-west cross passage corresponds to the OSM covered path on Level 1.
stalls=Kit('Annexe / hawker kitchens',135)
detailEast=Kit('Annexe / shelter details',64,False)
brick=surface('Brick footpath',0x995936,57)
ochre2=surface('Spice counter',0x9C321B,58)
cream2=surface('Glowing silk',0xFFF0B9,44)
def sideStage():
    A=plan[8]
    slab(annex,wall,A,-.052,G,plaza)
    slab(annex,arcadePane,A,4.173,9.639,canopy)
    pad(annex,slate,81.161,11.999,26.068,64.931,-.116,.091,pivot(1.455,0,-4.658,.059))
    for i in range(len(A)):
        a,b=A[i],A[(i+1)%len(A)]
        q,L,t=segment(a,b)
        clad.box(bronze,0,9.561,0,L+.099,.45,.694,q)
        clad.box(warm,0,9.327,.134,L,.051,.371,q)
        clad.box(marble,0,4.414,0,L+.119,.766,.892,q)
        clad.box(steel,0,4.817,0,L+.093,.121,1.029,q)
        n=round(L/1.973)
        for k in range(n):clad.box(bronze,-L/2+k*L/n,6.922,0,.087,4.337,.199,q)
        if i in (3,10,11,16):continue
        if i in (13,15):
            # Retain a broad cut-through at the pedestrian crossing.
            split=18.71 if i==13 else 16.962
            h=(split-a[1])/(b[1]-a[1])
            l=blend(a,b,h-.05);r=blend(a,b,h+.05)
            for c,d in [(a,l),(r,b)]:
                pane(annex,bronzeGlass,c,d,.123,4.133)
                q2,L2,t2=segment(c,d)
                hard(ring(q2,0,0,L2,.176),G,4.23)
            continue
        pad(annex,arcadePane,0,0,L,.235,G,3.943,q)
        for j in range(max(n,1)):clad.box(jamb,-L/2+j*L/max(n,1),2.046,0,.067,3.892,.257,q)
        clad.box(wine,0,3.676,0,L+.063,.564,.421,q)
        if i in (1,2,4,5,6):
            title={1:'STUDIO',2:'Esplanade Annexe',4:'ANNEXE STUDIO',5:'The Studio',6:'→  Singtel Waterfront Theatre'}[i]
            sign(title,q,3.664,.228,L-.63,.461,t+pi,style='guide')
    # Smaller pavilion visible over the annexe's metal coping.
    p=pivot(101.12,0,14.483,.071)
    pad(annex,ribbed,0,0,20.995,39.662,9.632,12.546,p)
    annex.box(zinc,0,12.561,0,21.561,.281,40.179,p)
    for i in range(6):
        clad.box(steel,0,12.823,6.19*i-15.43,20.144,.217,.574,p)
    for x in (77.666,86.214):
        chair(x,.099,54.721,pi+.056,2.808)
        visitor(identity,x+.182,.099,54.721,pi+.056,16 if x<80 else 0,'seat')
    for x,z,a in [(75.284,56.831,1.262),(91.715,51.627,2.51),(97.248,46.531,.203)]:
        visitor(identity,x,.099,z,a,3,'chat')
    for x,z in [(68.461,45.663),(80.673,53.951),(84.283,54.088),(96.356,45.228)]:
        pot(x,.099,z,.887,.738,jamb)
    # Route between the crossed walk to the mall and the rear service lane.
    p=pivot(118.082,0,17.011,.073)
    pad(annex,brick,0,0,12.287,39.694,-.104,.132,p)
    # Local +X is towards the east. Stalls run along the western edge,
    # leaving the signed footway at X=122 uninterrupted.
    offset=.073-pi/2
    q=pivot(*p(-3.46,0,0),offset)
    for j,title in enumerate(('SAMBAL   /   BBQ','SATAY','HOKKIEN MEE','SEAFOOD','ROJAK','DRINKS')):
        x=j*4.913-12.081
        c=[chilli,bluecloth,teak,prune,ink,cigar][j]
        pad(stalls,c,x,.173,4.856,.836,.132,1.045,q)
        stalls.box(bright,x,1.056,.173,4.893,.114,.918,q)
        stalls.box(bronze,x,2.848,-1.041,4.921,.845,4.053,q)
        stalls.box(black,x,3.367,-1.103,4.976,.343,4.183,q)
        stalls.box(c,x,2.864,1.026,4.921,.827,.254,q)
        stalls.box(cream2,x,2.436,.939,4.565,.028,.044,q)
        stalls.box(cigar,x,.172,.633,4.87,.109,.123,q)
        stalls.box(brass,x,.924,.627,4.87,.051,.107,q)
        stalls.box(bronze,x,1.25,-1.569,4.887,2.442,.173,q)
        stalls.box(jamb,x,1.827,-1.466,4.132,.412,.097,q)
        sign(['Grilled squid  ·  Stingray','Chicken  ·  Mutton','Prawn noodles','Chilli crab  ·  Rice','Fruit  ·  Peanuts','Lime juice  ·  Teh'][j],q,1.843,-1.386,3.89,.33,offset+pi,x,style='guide')
        for side in [-1,1]:
            detailEast.box(steel,x+side*1.957,1.466,.312,.042,.781,.051,q)
            for n in range(4):
                detailEast.box(jamb,x+side*(.316+n*.571),.582,.612,.041,.61,.047,q)
        detailEast.box(steel,x,1.884,.091,4.293,.036,.732,q)
        for i in range(4):
            y=1.145+i*.051
            detailEast.rod(pearl,q(x+.123,y,.152),q(x+.123,y+.072,.152),.083,.114,sides=8,caps=True)
        sign(title,q,2.854,1.175,4.266,.591,offset+pi,x,style='shop')
        visitor(q,x+.164,.132,-.785,offset+pi,3 if j%2 else 0,'host')
        # Recessed wok burners, racks, trays, stacks of bowls.
        for k in [-1,1]:
            X=x+k*2.384
            stalls.box(steel,X,1.326,-.114,.072,2.452,.071,q)
            detailEast.box(cool,X-k*.531,1.464,-.003,.822,.055,.743,q)
            detailEast.box(bronze,X-k*.531,1.843,-.003,.822,.051,.782,q)
            for n in range(3):
                b=X-k*(.233+n*.262)
                detailEast.rod(tint if n%2 else jade,q(b,1.505,-.121),q(b,1.745,-.121),.081,sides=6,caps=True)
            detailEast.rod(steel,q(x+k*.809,1.146,.146),q(x+k*.809,1.22,.146),.211,.296,sides=8,caps=True)
            detailEast.rod(chilli if j%2 else blond,q(x+k*.809,1.227,.146),q(x+k*.809,1.257,.146),.247,.203,sides=8,caps=True)
            for i in range(9):
                t=i*2.397;r=.064+.09*noise(i+j*53+k)
                X=x+k*.809+sin(t)*r;Z=.146+r*cos(t)
                detailEast.rod([leaf,ochre,blond,ecru][(i+j)%4],q(X,1.236,Z),q(X,1.315+.041*noise(i+2*j),Z),.063,.054,sides=5,caps=True)
    for i in range(5):
        Z=-12.669+i*6.527
        # Square white canvas tents on the market side, cross-lashed peaks.
        for k in range(4):
            a=k*pi*.5+.25*pi
            def point(u,v):
                dx=mix(cos(a),cos(a+pi/2),u)
                dz=mix(sin(a),sin(a+pi/2),u)
                return p(1.181+v*3.713*dx,4.452-1.536*v-.08*sin(pi*u)*v-.193*sin(v*pi),Z+4.396*v*dz)
            stalls.patch(stripe,3,3,point)
            X,Y,Z1=point(0,1)
            stalls.rod(cool,(X,.13,Z1),(X,Y,Z1),.042)
            hard(oval(X,Z1,.056,.056,6),.129,Y)
            for j in range(3):
                A=point(j/3,1);B=point((j+1)/3,1)
                stalls.polygon(ecru,A,B,(B[0],B[1]-.225,B[2]),(A[0],A[1]-.225,A[2]))
        for j in range(8):
            t=j/8
            X,Y,Z1=p(-1.445,2.729-.42*sin(t*pi),Z+(t-.5)*6.5)
            detailEast.rod(warm,(X,Y-.138,Z1),(X,Y-.055,Z1),.057,.042,sides=6,caps=True)
            detailEast.rod(jamb,(X,Y-.062,Z1),(X,Y+.031,Z1),.024)
            t=(j+1)/8
            detailEast.rod(jamb,(X,Y,Z1),p(-1.445,2.729-.42*sin(t*pi),Z+(t-.5)*6.5),.009)
        for k in (-1,1):
            X,Y,V=p(1.221,.13,Z+k*1.333)
            # Lighter chairs hand cut with a slot below the back.
            r=pivot(X,.132,V,.073)
            stalls.box(towel,0,.772,0,1.524,.047,.827,r)
            hard(ring(r,0,0,1.536,.831),.128,.913)
            for s in [-1,1]:
                for side in [-1,1]:
                    stalls.box(steel,s*.645,.376,side*.327,.044,.753,.044,r)
                v=pivot(*r(s*.896,0,-.056),.073-s*pi/2)
                stalls.box(towel,0,.427,0,.423,.074,.437,v)
                stalls.box(towel,0,.777,.195,.416,.232,.071,v)
                hard(ring(v,0,0,.443,.434),.127,1.013)
                for side in (-1,1):
                    stalls.box(bone,.173*side,.227,0,.041,.416,.393,v)
                    stalls.box(bone,.177*side,.613,.171,.039,.423,.051,v)
                if (3*i+s+k)%5 in (0,4):
                    visitor(v,0,0,0,.073-s*pi/2,(i+s+k)%4,'meal',.462)
                    detailEast.rod(ecru,v(0,.797,-.622),v(0,.877,-.622),.099,.166,sides=8,caps=True)
                    detailEast.rod(tint,v(0,.878,-.622),v(0,.896,-.622),.147,.116,sides=8,caps=True)
    for j in range(2):
        r=pivot(*p(-1.43,0,(j-.5)*33.4),.073)
        stalls.box(black,0,3.073,0,7.71,1.113,.233,r)
        for u in [-3.631,3.631]:
            pad(stalls,steel,u,0,.142,.144,.124,3.191,r)
        sign('MAKANSUTRA   /   GLUTTONS BAY',r,3.053,.133 if j else -.133,7.147,.651,.073+j*pi,style='guide')
sideStage()


# The low Forecourt Garden. The public paths pass at grade between the
# black-stone water tables. Pool depth is deliberately negligible here.
southcourt=Kit('Forecourt / promenade garden',484)
gardenSeat=Kit('Forecourt / benches and guides',153)
flame=Kit('Forecourt / illuminated nozzles',103,False)
previewWater=Kit('Forecourt / jet paths',0,False,False)
nozzles=[]
groundPlants=Kit('Forecourt / tufted grasses',84,False)
stonePool=surface('Black submerged basalt',0x253739,59,.084,.477)
pondLight=surface('Dichroic green iris',0xA2D8C1,60,.138,.241)
flume=surface('Pump veil',0xCCDEDF,61,.159,.04)
spring=surface('Fountain return',0xB7D4D7,62,.193,.04)
poolSkirt=surface('Bluestone edging',0x546265,26)
ferns=[surface('Forecourt brush %02d'%i,c,63) for i,c in enumerate([0x618644,0x4F7133,0x88A456,0x687834,0x819348,0x667451,0x718649,0xC2B78E])]
def spray():
    angle=2.036
    p=pivot(-97.216,0,-51.419,angle)
    # The water table is wider at the garden end where the ring of
    # jumping jets terminates. A thin seam around the perimeter drains it.
    strip=[(-3.862,-4.728),(3.814,-4.728),(3.647,5.749),(-.462,11.641),(-4.019,11.894)]
    pts=[XZ(p(x,0,z)) for x,z in strip]
    slab(southcourt,poolSkirt,pts,.039,.156,stonePool)
    for a,b in zip(pts,pts[1:]+pts[:1]):
        f,L,r=segment(a,b)
        southcourt.box(black,0,.162,0,L,.023,.087,f)
    for i in range(11):
        x=-3.676;z=.46+i*.94
        gardenSeat.rod(brass,p(x,.149,z),p(x,.181,z),.073,sides=7,caps=True)
        gardenSeat.rod(lamp,p(x,.174,z),p(x,.192,z),.052,sides=7,caps=True)
    for j in range(3):
        n=[12,20,29][j]
        for i in range(n):
            a=i*tau/n+.073*j
            R=[.844,1.678,2.46][j]+.137*sin(a*3)
            x=cos(a)*R;z=sin(a)*R-1.092
            h=[1.169,.357,.219][j]*(.854+.339*noise(i+j*7.993))
            q=pivot(*p(x,.169,z),a+angle)
            nozzles.append([round(x,5),round(z,5),round(a,6),round(h,5),j])
            flame.rod(jamb,q(0,-.014,0),q(0,.017,0),.062,.047,sides=6,caps=True)
            flame.rod(pondLight,q(0,.018,0),q(0,.028,0),.043,.031,sides=7,caps=True)
            if j:
                previewWater.rod(flume,q(0,.027,0),q(0,.493*h,0),.042,.024,sides=5)
                previewWater.rod(spring,q(0,.493*h,0),q(.014,h,0),.021,.011,sides=5,caps=True)
            else:
                # The water rises in a ballistic arc before falling back
                # on the same local plane. Width varies down the length.
                def jet(t):return q(-.756*t,.029+h*4*t*(1-t),.074*t)
                for k in range(24):
                    previewWater.rod(flume,jet(k/24),jet((k+1)/24),.014,.011,sides=4)
                previewWater.rod(pondLight,jet(1),q(-.756,.039,.074),.059,.046,sides=6,caps=True)
spray()
def grasses(p,w,d,h,amount):
    # Most of the grass is the batched terrain shader. Small cubic leaf
    # clumps and seed heads catch side light along the edge of the beds.
    for i in range(amount):
        x=w*(noise(i*11.743)-.5)
        z=d*(noise(i*4.307)-.5)
        for j in range(5):
            k=i*7.84+j*73.55
            r=noise(k*2.45)
            H=h*(.316+.663*noise(i+j*.219))
            angle=j*2.397+k
            L=.18+.341*r
            q=pivot(*p(x,-.029,z),angle)
            c=ferns[(j+int(r*31))%7]
            a=q(0,0,-.019);b=q(0,0,.021)
            l=q(.257*L,H*.893,-.024);u=q(.257*L,H*.893,.022)
            tip=q(L,H*(.571+.71*r),.028)
            groundPlants.polygon(c,a,b,u,l)
            groundPlants.polygon(c,l,u,tip)
            if j==1 and i%4==1:groundPlants.rod(ferns[7],tip,q(L+.054,H*(.761+.78*r),.036),.016,.008,sides=3)
def wild(X,Z,a,w,d,trees=1,bench=True):
    p=pivot(X,0,Z,a)
    pad(southcourt,poolSkirt,0,0,w,d,.028,.556,p)
    southcourt.box(mulch,0,.574,0,w-.09,.048,d-.127,p)
    for j in range(int(w*1.133)+1):
        x=(j/max(1,int(w*1.133))-.5)*(w-.66)
        z=noise(j*31+X)-.5
        xx,y,zz=p(x,.556,z*d*.657)
        tree(xx,zz,.891+.321*noise(j+X),.75+.341*noise(j+Z),y,5)
    for i in range(trees):
        x=w*((i+.515)/trees-.5);z=(-1)**i*.143
        xx,y,zz=p(x,.544,z)
        tree(xx,zz,.303+.184*noise(i+X),.419+.287*noise(i+Z),y,0)
        for j in (-1,1):gardenSeat.rod(cedar,p(x+j*.813,.495,z),p(x,1.663,z),.034)
    grasses(pivot(X,.579,Z,a),w-.221,d-.235,.666,int(w*d*2.641))
    if bench:
        z=-d*.5-.337
        W=min(4.87,w-.19)
        pad(gardenSeat,bronze,0,z,W-.194,.531,.111,.523,p)
        gardenSeat.box(warm,0,.217,z-.281,W-.271,.062,.047,p)
        n=max(8,int(W/.144))
        for i in range(n):
            x=W*((i+.5)/n-.5)
            gardenSeat.box(teak if i%3 else cedar,x,.556,z,W/n-.014,.07,.635,p)
            gardenSeat.box(teak,x,.436,z-.323,W/n-.014,.249,.039,p)
        if noise(X+Z)>.331:visitor(p,W*.237,.119,z,a,[3,16,0,1][int(abs(X))%4],'seat',.471)
def gateway():
    # Do not touch the driveway or the lane beside the landward garden.
    paving=[(-125.439,-38.228),(-119.771,-64.21),(-115.683,-72.269),(-109.851,-89.479),
            (-103.582,-103.431),(-88.274,-102.425),(-78.713,-83.776),(-76.857,-75.053),(-73.193,-71.661),(-66.193,-73.463),(-59.87,-66.516),
            (-72.87,-54.519),(-81.886,-33.843),(-88.351,-15.618),(-88.783,-5.169),(-101.949,1.012),(-102.98,-13.998),(-111.689,-12.77)]
    slab(southcourt,dust,paving,-1.947,.109,brushed)
    paving2=[(-116.612,-72.587),(-108.476,-99.13),(-100.411,-111.426),(-88.57,-105.55),(-79.612,-79.387),
             (-92.023,-74.817),(-99.713,-70.545)]
    pad(southcourt,jamb,-96.871,-84.147,23.961,17.097,-1.79,.116)
    slab(southcourt,slate,paving2,-.106,.147,stonePool)
    for j,(x,z,r) in enumerate([(-107.333,-78.788,3.71),(-96.437,-89.126,4.593),(-87.906,-79.058,3.113)]):
        # Circular garden lenses. A slightly crowned cap, stainless curb
        # and steel spokes avoid the flat blue disks of the first pass.
        ring0=oval(x,z,r,r,32)
        slab(southcourt,steel,ring0,.119,.344,bronzeGlass)
        def cap(u,v):
            return (x+r*v*sin(u*tau),.371+.535*(1-v*v),z-r*v*cos(u*tau))
        southcourt.patch(bronzeGlass,20,4,cap)
        for i in range(10):gardenSeat.rail(cool,4,.039,lambda v:cap(i/10,v))
        for rad in [1,.628]:gardenSeat.rail(edge,28,.043,lambda t:cap(t,rad))
    for x,z,a,w,d,i in [(-88.731,-65.317,2.284,10.374,3.18,2),(-114.409,-53.759,1.828,10.419,3.231,1),(-93.082,-29.247,2.079,8.457,3.678,1),
          (-106.474,-36.524,-1.683,7.699,2.983,1),(-98.911,-20.608,2.331,5.773,4.646,1),(-112.824,-25.246,-1.356,9.311,3.469,1),
          (-103.611,-65.851,.367,5.427,3.968,0),(-80.574,-56.411,-1.078,6.887,2.218,1)]:
        wild(x,z,a,w,d,i)
    for x,z,a in [(-89.992,-46.86,2.361),(-98.117,-40.842,2.266),(-110.349,-46.268,1.211),(-86.841,-59.456,-2.579)]:
        visitor(identity,x,.109,z,a,19 if x<-100 else 2,'camera' if x<-100 else 'look')
    # Clipped canopy and information kiosk to either side of the signed
    # passage. The original curved glass seam is still visible behind.
    rim=P[74:]+P[:1]
    for i,(a,b) in enumerate(zip(rim,rim[1:])):
        p,L,r=segment(a,b)
        def lid(u,v):
            return p(L*(u-.5)*(1+.035*v),6.509-.234*v+.177*cos(pi*v),.166+3.778*v)
        southcourt.patch(zinc,2,5,lid)
        southcourt.rod(smoke,lid(0,1),lid(1,1),.339,.326,sides=9,caps=True)
        for j in range(4):gardenSeat.rod(warm,lid((j+.11)/4,.977),lid((j+.884)/4,.977),.055)
        if i in (1,2,5):
            pad(southcourt,marble,0,.114,L-.248,.439,.109,6.459,p)
            southcourt.box(oxide,0,3.239,.37,L-.548,3.47,.116,p)
            for j in range(3):
                x=(j-1)*(L-.984)/3
                sign(['Theatre','Studio','Tide'][(i+j)%3],p,3.22,.467,(L-1.321)/3,3.172,r+pi,x,'poster' if j%2 else 'posterB')
    # A thin line of young planting mediates between the other theatre
    # and the water. Leave the centrelines of the mapped walkways clear.
    wild(111.936,63.372,.05,9.265,1.961,2,False)
    wild(130.411,63.224,.05,10.027,2.151,1,False)
    wild(151.317,66.107,.05,15.373,1.531,2,False)
gateway()

