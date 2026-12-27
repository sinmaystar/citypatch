"""Marina Bay waterfront, exhibition wings, retail arcades and Rain Oculus.

Eave stations and ridge heights are projected from OSM roof parts. The
trussed fan roofs and the silver, deep barrel of the pedestrian gallery
have different construction and cross sections.
"""
from workshop import *
# Bay eave x,z • hotel eave x,z • local ridge height.
wings=[
 [[-335,-212,-342,-140,30],[-303,-192,-310,-132,33],[-269,-180,-279,-119,36],[-231,-175,-249,-111,34],[-191,-176,-218,-108,30],[-160,-180,-197,-103,28],[-125,-190,-176,-102,26],[-114,-183,-167,-97,25.55]],
 [[-76,-148,-92,-116,30],[-60,-143,-77,-106,32],[-44,-139,-64,-90,34],[-36,-139,-56,-84,35],[-15,-141,-35,-81,32],[-4,-144,-25,-77,31],[19,-152,-3,-76,29],[39,-155,17,-72,27],[47,-159,28,-71,26]],
 [[80,-150,72,-101,30],[93,-147,90,-95,32],[107,-148,108,-88,34],[115,-149,119,-87,34.2],[130,-153,139,-94,31],[146,-159,159,-100,29],[160,-166,178,-107,27],[175,-174,198,-115,26]]
]
# An external entrance is inset into the large OSM retail footprint. The
# glass sides and loading doors frame the sight line through the rain bowl.
inlet=[[-38.13,-225.24],[-38.85,-202.72],[-44.01,-197.84],
       [-53.49,-195.97],[-66.48,-195.63],[-76.68,-198.47],
       [-80.25,-203.47],[-81.25,-228.91]]
retail=survey['mall'][:53]+inlet+survey['mall'][53:]
rain=surface('Rain Oculus • circulating water',0x388C9C,9,.081,.25)
silk=[surface('Fritted canopy glass • %s'%i,c,15,.26,.6) for i,c in enumerate([0x82989B,0x73898C,0x778E91,0x83979A])]
showcases=[surface('Arcade display window • %s'%i,c,16,.15,.43) for i,c in enumerate([0x264048,0x425455,0x314347,0x495757])]
def glass_floors(mesh,detail,loop,top,bays,mode='atrium'):
    mesh.shaft(deep,loop,-.47,top,pebble if top>22 else zinc)
    for i,end in enumerate(loop):
        a=loop[i-1]
        L=hypot(end[0]-a[0],end[1]-a[1])
        if L<.174:continue
        yaw=atan2(end[1]-a[1],end[0]-a[0])
        # Clockwise survey rings place their outward faces on +Z.
        p=pivot(a[0],0,a[1],yaw)
        n=max(1,round(L/bays))
        stride=L/n
        windows=mode!='expo' or i in (1,2,3,4,5,6,7,8,9)
        for j in range(n):
            u=j*stride;v=u+stride
            tint=[atrium,glass,screen,atrium,mist][int(noise(j*13+i*33)*5)]
            if mode=='retail':tint=showcases[int(noise(j*31+i*78)*4)]
            mesh.sheet(tint if windows else steel,u,v,.034,top-.417,.051,p)
            # Break up the wall with post pairs and cast stone/plinth bays.
            if windows:
                mesh.box(zinc if mode=='retail' else bone,u,top*.5,.124,.151,top,.396,p,False)
                if top>22:
                    detail.box(steel,u,top*.46,.473,.13,top*.91,.336,p,False)
                    if j%3==1:
                        detail.rod(bone,p(u-.31,-.06,.66),p(u+.13,10.61,.98),.283,.209,6)
                        detail.rod(cool,p(u,4.76,.249),p(u+.815,7.88,1.27),.12)
                if j%5 in (0,1):
                    detail.sheet(showcases[(j+i)%4] if mode=='retail' else balcony,u+.13,v-.09,.019,4.13,.084,p)
                    detail.sheet(under,u+.17,v-.143,.134,.457,.092,p)
            else:
                mesh.box(cool,u,top*.55,.151,.33,top*.87,.348,p,False)
        if windows:
            for y in ([4.34,8.17,12.752,16.498,20.71] if top>22 else [4.34,7.501,11.647]):
                if y>top-.489:continue
                mesh.box(jamb,L*.5,y,.21,L,.46,.26,p)
                detail.box(cool,L*.5,y+.071,.416,L,.14,.263,p)
            mesh.box(sand if mode=='retail' else bright,L*.5,top-.364,.211,L,.621,.691,p)
            if L>7 and mode=='expo':
                mesh.box(ecru,L*.5,6.351,.871,L,.239,2.57,p)
                mesh.box(steel,L*.5,6.14,1.933,L,.187,.66,p)
                for j in range(n):
                    u=(j+.5)*stride
                    detail.rod(bright,p(u,6.278,1.961),p(u,8.163,.268),.075)
        if top>22:
            detail.box(steel,L*.5,top+.306,-.041,L,.71,.183,p)
def fan(label,ring,anchors,n):
    body=Kit(label+' / podium, eaves and vaulted hall')
    seam=Kit(label+' / roof ribs, entrance mullions and mullion brackets',621,False)
    close=Kit(label+' / roof plant details',261,False)
    glass_floors(body,seam,survey[ring],24.85,4.807,'expo' if ring=='expo' else 'hall')
    def roof(u,v,y=0):
        x,z,X,Z,h=spline(anchors,u)
        arc=sin(pi*v)
        return (mix(x,X,v)-3.09*arc,h-.42+1.57*arc-.37*(1-v)+y,mix(z,Z,v)+.49*arc)
    def crown(u,v):
        # Different reflectivity across the perimeter strips and the seam.
        if abs(v-.5)<.044:return bright
        return [pearl,pearl,rib[4],pearl,pearl][int(u*33)%5]
    body.patch(crown,n,12,roof)
    for v in [0,1]:
        body.patch(atrium,n,1,lambda u,t:(roof(u,v)[0],mix(24.41,roof(u,v)[1]-.571,t),roof(u,v)[2]))
        body.patch(pearl,n,1,lambda u,t:roof(u,v,-.6*t))
        seam.rail(cool,n,.109,lambda u:roof(u,v,-.657))
        for k in range(n):
            u=k/n
            x,y,z=roof(u,v,-.51)
            seam.rod(smoke,(x,24.86,z),(x,y,z),.103)
            if y>27:
                seam.rod(edge,(x,24.88,z),roof((k+1)/n,v,-.47),.126)
    for u in [0,1]:
        body.patch(zinc,13,1,lambda v,t:(roof(u,v)[0],mix(24.751,roof(u,v)[1]-.33,t),roof(u,v)[2]))
    for j in range(n+1):
        seam.rail(zinc,9,.074,lambda t:roof(j/n,t,.027),3)
    for k in range(1,11):
        seam.rail(cool if k==5 else zinc,n,.059,lambda t:roof(t,k/11,.037),3)
    # Screening around the service penthouses. Split footprints leave
    # the vaulted roofs exposed rather than filling the district with HVAC.
    units={'expo':[(-289,-214,.347,41),(-215,-194,.22,38),(-157,-194,.095,23)],
           'casino':[(-26,-165,.045,43),(21,-166,.016,22)],
           'theatre':[(112,-171,-.08,29),(143,-169,-.081,20)]}
    for x,z,theta,width in units[ring]:
        p=pivot(x,24.87,z,theta)
        body.box(zinc,0,.289,0,width,.586,8.273,p)
        for side in [-1,1]:
            body.box(grate,0,1.368,side*4.214,width,2.71,.219,p)
            for h in range(4):close.box(smoke,0,.49+h*.562,side*4.348,width,.093,.13,p)
        for k in range(floor(width/4.137)):
            u=-width*.5+2.104+k*4.137
            seam.box(cool,u,1.69,0,3.72,2.2,6.65,p)
            for d in [-1.61,1.61]:
                seam.rod(grate,p(u,2.771,d),p(u,2.96,d),1.362,1.32,10,True)
                close.rod(shadow,p(u,2.943,d),p(u,2.996,d),.473,.418,8,True)
            close.box(under,u,1.991,3.38,3.137,1.019,.16,p)
def spine():
    body=Kit('Retail Galleria / canopy, arcade and terrace')
    grid=Kit('Retail Galleria / stainless mullion cassettes and soffits',981,False)
    fine=Kit('Retail Galleria / trusses, balustrades and shade cloth',396,False)
    glass_floors(body,grid,retail,13.997,4.84,'retail')
    # Facing the bay, the canopy is a curved half-lens. Each rib has a
    # splayed toe anchored to a two-level terrace. Use subdivisions along
    # the surveyed curve for the slotted silver ribs and suspended shade.
    stations=[[-314.3,-284.8],[-276.6,-265.1],[-201.6,-242.9],[-153.1,-231.4],[-107.9,-221.9],
      [-84.4,-218.56],[-22.15,-213.8],[52,-212.7],[86,-213.1],[119,-217.6],
      [142.9,-218.1],[166.5,-212.7],[188.3,-203.3],[206.2,-188.8],[222,-174.7],[231.1,-153.4],[239.9,-121.9]]
    def at(i,t):return spline(stations,(i+t)/(len(stations)-1))
    def align(i,t,u,y,d):
        a,b=at(i,t-.001),at(i,t+.001)
        x,z=at(i,t)
        return pivot(x,0,z,atan2(b[1]-a[1],b[0]-a[0]))(u,y,d)
    for i in range(len(stations)-1):
        x,z=stations[i];X,Z=stations[i+1];n=max(2,round(hypot(X-x,Z-z)/5.553))
        def P(t,h,d):return align(i,t,0,h,d)
        def vault(t,v,s=0):
            a=pi*(v*.85+.071)
            return P(t,9.69+(12.371+s)*sin(a)+2.75*v,11.661-(15.18+s)*cos(a))
        # The Rain Oculus interrupts both the glass canopy and the shops.
        for j in range(n):
            a=j/n;b=(j+1)/n
            m=at(i,(a+b)*.5)[0]
            if -87<m<-33:continue
            tone=silk[(j*3+i)%4]
            body.patch(tone,1,11,lambda t,v:vault(mix(a,b,t),v))
            for end in ([a,b] if j==n-1 else [a]):
                # Silver extruded bands, flared near the base of each rib.
                def bar(t,v):
                    return vault(end+(t-.5)*.066/n,v,.157)
                body.patch(bright,1,11,bar)
                grid.rail(edge,11,.179,lambda t:vault(end,t,.419))
                fine.rail(pearl,11,.097,lambda t:vault(end,t,.814))
                for h in [.032,.14,.29,.51,.718,.849]:
                    fine.rod(steel,vault(end,h,.048),vault(end,h,.749),.059)
            for k in range(1,10):
                v=k/11
                grid.rod(bright,vault(a,v,.111),vault(b,v,.111),.089)
                if k<5:fine.rod(smoke,vault(a,v-.047,.063),vault(b,v-.047,.063),.053)
                if k in (2,3,4,5,6,7):
                    grid.polygon(bright,vault(a,v+.012,.117),vault(b,v+.012,.117),
                                 vault(b,v+.023,.322),vault(a,v+.023,.322))
            def band(kit,c,y,h,d,D):
                kit.polygon(c,P(a,y,d),P(a,h,D),P(b,h,D),P(b,y,d))
            band(body,showcases[(j+1)%4],5.391,12.453,-.476,-3.21)
            band(body,jamb,5.561,5.942,-3.651,-3.651)
            band(body,pale,5.95,5.95,-3.66,.3)
            band(body,brass,5.916,6.031,-3.712,-3.712)
            band(body,frost,6.022,6.942,-3.65,-3.65)
            band(grid,edge,6.911,7.004,-3.688,-3.688)
            band(grid,zinc,11.903,12.176,-3.452,-3.639)
            for h in [8.28,9.81,11.34]:
                grid.rod(edge,P(a,h,-.173*h-.318*(h-7)),P(b,h,-.173*h-.318*(h-7)),.068)
            # Slender stainless forks rise through the balcony to carry
            # the glass arch. The bottom shopfront is further back in shade.
            toe=P(a,.09,-2.733)
            body.rod(bright,toe,P(a,12.4,-3.613),.212,.193,7)
            grid.rod(pearl,P(a,4.97,-3.107),P(a,14.32,-2.531),.172,.149)
            grid.rod(cool,P(a,5.893,-3.407),P(a,11.79,-1.836),.106)
            grid.rod(edge,P(a,5.64,-3.22),P((a+b)*.5,8.271,-2.481),.098)
            for k in range(1,3):
                u=mix(a,b,k/3)
                grid.rod(cool,P(u,5.94,-.739),P(u,12.382,-3.496),.071)
                fine.rod(smoke,P(u,.181,-.136),P(u,4.81,-.139),.074)
            if j%3!=2:
                band(body,bone,4.69,4.39,-.234,-3.818)
                band(body,sand,4.053,4.392,-3.818,-3.818)
                fine.rod(steel,P(a,4.372,-3.873),P(a,5.622,-.174),.057)
                for k in range(3):
                    u=mix(a,b,(k+.317)/3)
                    fine.rod(lamp,P(u,4.246,-2.691),P(u,4.143,-2.691),.115,.164,6,True)
    # Two skylit pedestrian links between the hotel and the promenade.
    for a,b,w,h in [((-131,-101),(-72,-185),17.323,23.72),((45.14,-65.3),(77.94,-184.94),9.917,23.963)]:
        L=hypot(b[0]-a[0],b[1]-a[1]);p=pivot(*[a[0],0,a[1]],atan2(b[1]-a[1],b[0]-a[0]))
        def vault(u,v):
            phi=(v-.5)*pi*.971
            return p(u*L,h+3.77*cos(phi),w*sin(phi))
        body.patch(silk[2],15,10,vault)
        for side in (-1,1):
            body.sheet(atrium,0,L,13.944,h+.213,side*w,p)
            body.box(bone,L*.5,h+.027,side*w,L,.531,.683,p)
            body.box(steel,L*.5,14.553,side*w,L,.374,.332,p)
        n=round(L/4.67)
        for k in range(n+1):
            grid.rail(bright,10,.134,lambda t:vault(k/n,t))
            for side in (-1,1):
                grid.rod(edge,p(L*k/n,13.894,side*w),p(L*k/n,h,side*w),.106)
        for j in range(1,10):
            grid.rod(edge,vault(0,j/10),vault(1,j/10),.094)
    # Three distinct double-height waterfront cafés, with inset metal
    # louvres, a dining terrace above the ground floor and a canvas shade.
    for name in ['baz','dal','cafe']:
        loop=survey[name]
        body.shaft(atrium,loop,-.09,9.622,steel)
        a,b=loop[0],loop[-1]
        L=hypot(b[0]-a[0],b[1]-a[1]);p=pivot(a[0],0,a[1],atan2(b[1]-a[1],b[0]-a[0]))
        body.box(deep,L/2,4.253,-.34,L+.513,.441,1.404,p)
        body.box(bone,L/2,9.543,-.21,L+.868,.414,1.419,p)
        grid.box(cedar,L/2,3.53,-.952,L,.209,2.779,p)
        for j in range(ceil(L/.352)):
            u=j*L/ceil(L/.352)
            grid.box(bronze,u,7.041,-.218,.132,4.834,.368,p,False)
            if j%5==0:grid.box(brass,u,1.861,-.072,.116,3.76,.322,p,False)
        for j in range(floor(L/3.03)):
            u=1.598+j*3.03
            fine.rod(steel,p(u,.1,-1.353),p(u,3.417,-1.353),.089)
            fine.rod(under,p(u,.714,-1.412),p(u,.79,-1.412),.679,.713,8,True)
            for t in [-1,1]:
                fine.box(teak,u+.934*t,.452,-1.424,.42,.539,.456,p)
                fine.box(bronze,u+1.196*t,.706,-1.424,.067,.612,.486,p)
def fan_porch():
    shell=Kit('Event Plaza / undercroft, silver shade and rain bowl')
    detail=Kit('Event Plaza / ladder trusses, fins and storefront',564,False)
    fine=Kit('Event Plaza / guard wires, rain inlets and corner beads',173,False)
    walk=[[-103.9,-234.3],[-104.3,-218.5],[-77.14,-193.8],[-52.2,-192.9],[-19.7,-201.6],[-10.36,-225.72]]
    shell.cap(tile,walk,.137)
    barriers.append([0,.137,walk])
    # Sunken oculus lines formed in flamed stone. Brass maintenance
    # strips on the glass rim and the circular paving joint stay distinct.
    for r in [11.72,11.784,12.7,12.772,13.755,14.393]:
        shell.patch(steel if r<12.44 else bronze,80,1,
            lambda u,v:(-59.224+(r+.058*v)*cos(tau*u),.159,-211.59+(r+.058*v)*sin(tau*u)))
    # The narrow rear bridge between the two glazed links frames a view
    # up to the hotel, while preserving daylight directly above the basin.
    def arch(u,v):
        x=-59.224+(u-.5)*51.48
        return (x,14.58+8.39*sin(pi*u)+2.74*v,-192.41+v*17.71)
    shell.patch(silk[0],18,6,arch)
    for k in range(7):
        detail.rail(bright,18,.196,lambda t:arch(t,k/6))
    for k in range(14):
        detail.rod(cool,arch(k/13,0),arch(k/13,1),.115)
    shell.patch(showcases[2],18,1,lambda u,v:(arch(u,0)[0],mix(13.66,arch(u,0)[1],v),-192.41))
    for k in range(19):
        u=k/18
        detail.rod(bright,(arch(u,0)[0],13.63,-192.48),arch(u,0),.172)
    # A cream tensor canopy and the thin triangular steelwork below it.
    # Two butterfly leaves open towards the water; their central clearance
    # protects both the bowl and the pedestrian sightlines behind the rim.
    # The overhang is deliberately lifted clear of the circular opening.
    for side in (-1,1):
        def membrane(u,v,d=0):
            l=abs(2*(u-.5))
            return (-60.09+side*(12.864+31.921*u-2.61*v),
                    12.87+4.526*v+1.22*l+2.11*sin(u*3.14)+1.21*v*v+d,
                    -198.89-40.94*v+u*(3.67 if side>0 else -3.67))
        shell.patch(pearl,16,7,membrane)
        shell.patch(under,16,7,lambda u,v:membrane(u,v,-.32))
        shell.patch(sand,16,1,lambda u,v:membrane(u,1,-.32*v))
        for u in [0,1]:
            shell.patch(bone,8,1,lambda t,v:membrane(u,t,-.32*v))
        for k in range(7):
            u=k/6
            detail.rail(smoke,6,.154,lambda t:membrane(u,t,-.378))
            detail.rail(edge,6,.085,lambda t:membrane(u,t,.064))
            if k%3==1:
                top=membrane(u,.717,-.46)
                toe=(top[0],0,top[2]+.967)
                shell.rod(smoke,toe,top,.358,.239,9)
                shell.rod(cool,blend(toe,top,.522),membrane(u,.975,-.41),.152,.114)
                detail.rod(edge,blend(toe,top,.31),membrane(u,.319,-.48),.109)
                for sign in [-1,1]:
                    detail.rod(edge,blend(toe,top,.66),membrane(u+.154*sign,.691,-.46),.171,.112)
            detail.rail(bright,8,.151,lambda t:membrane(u,t,-.448-1.387*sin(pi*t)))
            for j in range(6):
                t=j/6;s=(j+1)/6
                detail.rod(cool,membrane(u,t,-.417),membrane(u,s,-.463-1.386*sin(pi*s)),.092)
                detail.rod(smoke,membrane(u,s,-.462),membrane(u,s,-.463-1.386*sin(pi*s)),.079)
        tip=membrane(.847,.924,-.75)
        for k in range(4):
            detail.rod(bright,tip,membrane((k+.21)/5,.992,-.251),.064)
        for u in [.017,.983]:
            shell.rod(cool,membrane(u,.148,-.497),membrane(u,.923,-.42),.082)
        # White tension members follow the outer rolled edge.
        detail.rail(pearl,12,.19,lambda u:membrane(u,1,-.13))
    for i,p in enumerate(inlet[1:]):
        a=inlet[i];L=hypot(p[0]-a[0],p[1]-a[1]);q=pivot(a[0],0,a[1],atan2(p[1]-a[1],p[0]-a[0])+pi)
        # q looks out of the recessed shopfront into the plaza.
        for j in range(ceil(L/1.536)):
            x=-j*L/ceil(L/1.536)
            detail.box(steel,x,6.731,-.169,.147,13.622,.397,q,False)
            fine.rod(brass,q(x-.256,.864,-.281),q(x-.256,2.534,-.281),.035)
    x,z=-59.224,-211.59
    def at(a,r,h):return (x+r*cos(a*tau),h,z+r*sin(a*tau))
    # 22 m acrylic vortex basin. Its curved surface is a separate animated
    # water material in-game. A dark mouth conceals the subgrade return.
    shell.rod(jamb,(x,.031,z),(x,.358,z),11.362,11.352,72,True)
    shell.patch(mist,84,3,lambda u,v:at(u,11.309-.27*v,.271+.947*v))
    shell.patch(rain,96,12,lambda u,v:at(u,1.05+v*9.907,.416+.765*v**1.78))
    shell.rod(cut,(x,.349,z),(x,.433,z),1.12,1.087,28,True)
    shell.rail(edge,88,.096,lambda u:at(u,11.107,1.213),6)
    shell.rail(bright,88,.11,lambda u:at(u,11.31,.291),6)
    for i in range(60):
        u=i/60
        detail.rod(cool,at(u,11.37,.273),at(u,11.123,1.236),.05)
        if i%5==0:
            for h in [.41,1.117]:fine.rod(steel,at(u,11.39,h),at(u,10.977,h),.072)
            fine.rod(steel,at(u,11.38,.37),at(u,11.136,1.222),.102)
        fine.rod(jamb,at(u,10.983,1.149),at(u+.008,10.631,1.204),.045)
    barriers.append([0,1.304,[[round(p[0],3),round(p[2],3)] for p in [at(i/50,11.347,0) for i in range(50)]]])
    # Timber surround and the crown of the plaza, along its surveyed curve.
    line=[[-104,-233],[-97.8,-263.8],[-78.6,-271.4],[-59.6,-273.3],[-45.8,-266.9],[-30.8,-264.8],[-18.1,-261.9],[6.6,-249.8],[-10.5,-225.7]]
    shell.cap(teak,line,.145)
    barriers.append([0,.145,line])
    for i in range(1,len(line)):
        a,b=line[i-1],line[i]
        shell.polygon(cedar,(a[0],-.11,a[1]),(b[0],-.11,b[1]),(b[0],.147,b[1]),(a[0],.147,a[1]))
    # Event bleachers follow the changing edge angle. Four continuous
    # access aisles connect stage and arcade. Each tier is walkable.
    for index,(x,z,a,L) in enumerate([(-84.1,-251.7,-.174,17.32),(-62.11,-254.97,-.025,19.11),
                                      (-39.81,-253.77,.169,18.51),(-18.91,-249.12,.295,16.31)]):
        p=pivot(x,0,z,a)
        for j in range(5):
            H=.284+j*.138
            d=(j-2)*1.041
            shell.box(cedar,0,(H+.131)/2,d,L,H-.131,1.053,p)
            shell.box(pale,0,H+.023,d,L+.048,.049,1.066,p)
            fine.box(brass,0,H-.011,d-.524,L+.047,.043,.053,p)
            for v in [-1,1]:
                fine.box(smoke,L*.497*v,H+.051,d,.061,.037,1.051,p)
            ring=[p(s*.5*L,0,d+t*.528) for s,t in [(-1,-1),(1,-1),(1,1),(-1,1)]]
            barriers.append([0,round(H+.046,3),[[round(u,3),round(v,3)] for u,h,v in ring]])
        for side in [-1,1]:
            detail.rod(edge,p(side*L*.491,.36,-2.51),p(side*L*.491,1.217,-2.51),.062)
            detail.rod(edge,p(side*L*.491,.917,2.49),p(side*L*.491,1.764,2.49),.062)
            detail.rod(edge,p(side*L*.491,1.217,-2.51),p(side*L*.491,1.764,2.49),.071)
    for j in range(3):
        t=j/2
        x=-59.1+23.48*(t-.5)
        shell.box(deep,x,5.087,-196.628,11.82,1.636,.823,pivot(0,0,0))
    lettering.append(['THE SHOPPES',[-59.12,5.178,-197.07],0,12.36,1.046])
def waterfront():
    main=Kit('Bayfront / hardwood seating and planted borders',1140)
    fine=Kit('Bayfront / reading lights and fins',312,False)
    pt=[(-314.3,-284.8),(-276.6,-265.1),(-201.6,-242.9),(-153.1,-231.4),(-107.9,-221.9),
        (-22.15,-213.8),(52,-212.7),(86,-213.1),(119,-217.6),(142.9,-218.1),(166.5,-212.7)]
    for i in range(len(pt)-1):
        a,b=pt[i],pt[i+1]
        if i==4:continue
        L=hypot(b[0]-a[0],b[1]-a[1])
        theta=atan2(b[1]-a[1],b[0]-a[0])
        p=pivot(a[0],0,a[1],theta)
        def point(u,v):return p(u,0,v)
        n=round(L/12.73)
        for j in range(n):
            v=-(19.92 if i<4 else 14.68)
            u=L*(j+.52)/n
            X,Y,Z=point(u,v)
            if X>137 or -116<X<-16 or -210<X<-193:continue
            key=7*j+23*i
            kind=1 if noise(key)>.34 else 3
            palms.append([round(X,3),.381,round(Z,3),kind,round(.578+.185*noise(key+8),3),round(.627+.173*noise(key+3),3)])
            # Raised beds are short enough to leave cross access to every
            # shop entrance. Fruit and underside colours read in silhouette.
            main.box(slate,u,.281,v,5.011,.56,1.733,p)
            main.box(bone,u,.559,v,5.19,.118,1.874,p)
            main.box(shade,u,.678,v,4.709,.226,1.453,p)
            for n0 in range(5):
                x,y,z=p(u-1.911+.972*n0,.634,v+noise(91+n0+key)*.53-.27)
                palms.append([round(x,3),round(y,3),round(z,3),5,.77,.667])
            for k in range(5):
                fine.box(teak,u,.527,v-1.018-k*.092,4.72,.062,.086,p)
            for k in [-1,0,1]:
                main.box(cool,u+k*1.931,.303,v-1.233,.174,.417,.529,p)
            if j%2==1:
                fine.rod(steel,p(u+2.844,.071,v),p(u+2.844,3.693,v),.081,.073,7)
                fine.box(steel,u+2.844,3.666,v,.311,.359,.334,p)
                fine.box(lamp,u+2.844,3.417,v,.227,.261,.194,p)
            ring=[point(u+s*2.422,v+t*.822) for s,t in [(-1,-1),(1,-1),(1,1),(-1,1)]]
            barriers.append([0,.677,[[round(x,3),round(z,3)] for x,y,z in ring]])
    for i in range(9):
        x=-84+8.14*i;z=-230.38+.053*(x+84)
        main.rod(jamb,(x,.14,z),(x,1.156,z),.124,.096,7,True)
        fine.rod(brass,(x,1.003,z),(x,1.161,z),.129,.126,7,True)
        fine.rod(lamp,(x,.858,z),(x,1.036,z),.128,.126,7,True)
def build_galleria():
    for i,(label,ring) in enumerate([('Sands Expo','expo'),('Grand hall','casino'),('Theatres','theatre')]):
        fan(label,ring,wings[i],44 if i==0 else 29)
    spine();fan_porch();waterfront()
