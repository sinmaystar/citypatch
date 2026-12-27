"""The bridge and its 66.5 m cantilever, SkyPark and pool terraces."""
from workshop import *
deck=207.0
basin=json.loads((folder/'sky-pool.json').read_text())
bottom=basin['bed']-basin['origin'][1]-deck
waterLevel=basin['water']-basin['origin'][1]-deck
bedTile=surface('Infinity pool / jade mosaic',0x61A0A6,27,.276,.029)
rimTile=surface('Infinity pool / shaded mosaic',0x366C78,27,.223,.054)
underwater=surface('Infinity pool / underwater lamp',0x9CE6E7,7,.239,.04)
# Use the actual perimeter for the playable deck. A slight crown along the
# louvred skin creates the band of light that curves under the gallery.
edgeRing=survey['sky']
at=min(range(len(edgeRing)),key=lambda k:edgeRing[k][0])
eastRing=edgeRing[at:1+max(range(len(edgeRing)),key=lambda k:edgeRing[k][0])]
westRing=list(reversed(edgeRing[len(eastRing)+at-1:]+edgeRing[:at+1]))
leftTip=westRing[0][0];rightTip=westRing[-1][0]
def line(a,x):
    for i in range(1,len(a)):
        if a[i][0]>=x:
            u,z=a[i-1];v,Z=a[i]
            return mix(z,Z,clamp((x-u)/(v-u)))
    return a[-1][1]
def coast(x):return line(westRing,x)
def east(x):return line(eastRing,x)
def center(x):return (coast(x)+east(x))*.5
def slope(x):return atan2(center(x+1)-center(x-1),2)
def at(x,z=0,h=.01):return (x,deck+h,center(x)+z)
def poolback(x):return coast(x)+10.9
def roof_lip():
    lower=Kit('SkyPark / bridge girders and silver soffit')
    rail=Kit('SkyPark / laminated guard glass',1740,False)
    trim=Kit('SkyPark / gusset plates, slatted edge and glass parapet',1140,False)
    fine=Kit('SkyPark / handrails and aluminium strip joints',390,False)
    # Add construction stations to the boundary so solid geometry follows
    # the surveyed asymmetric stern as closely as the collision polygon.
    stations=sorted(set([x for x,z in edgeRing]+[i*3.36 for i in range(-47,52)]+[-95.5,55.5]))
    # Avoid almost coincident stations and a collapsed profile at the tip.
    stations=[x for i,x in enumerate(stations) if not i or x-stations[i-1]>.176]
    for x in [-95.5,55.5]:
        stations=sorted([u for u in stations if abs(x-u)>.08]+[x])
    stations[0]+=.084
    stations[-1]-=.074
    def hull(x,s,v=0):
        west=coast(x);E=east(x);half=(E-west)/2
        w=max(.015,half)
        a=s*pi/2
        keeldepth=11.53+.91*cos((x+7)*.055)
        keeldepth*=min(1,w/12.81)*max(.035,1-max(0,(x-107)/71.0)**2.0)
        h=deck-1.572-keeldepth*cos(a)**1.12
        return (x,h-v*cos(a),west+half+(w+v)*sin(a))
    def hullcurtain(x,h,v):
        return (x,deck+h,coast(x) if v<0 else east(x))
    for j in range(1,len(stations)):
        l=stations[j-1];r=stations[j]
        # Open an actual well through the deck and stop at the coping.
        # The BVH used by the AO bake sees the underwater floor too.
        if -95.5<(l+r)*.5<55.5:
            a=(l,deck,coast(l)+.32);b=(r,deck,coast(r)+.32)
            c=(l,deck,coast(l)+10.9);d=(r,deck,coast(r)+10.9)
            lower.polygon(pale,hullcurtain(l,0,-1),a,b,hullcurtain(r,0,-1))
            lower.polygon(pale,c,hullcurtain(l,0,1),hullcurtain(r,0,1),d)
        else:
            lower.polygon(pale,hullcurtain(l,0,-1),hullcurtain(l,0,1),hullcurtain(r,0,1),hullcurtain(r,0,-1))
        # Rolled polished baffle panels. Narrow steel troughs catch the sun.
        tone=[1,1,2,2,2,2,2,2,3,3,3,4,3,3,3,2,2,2,2,2,2,1,1,1]
        lower.patch(lambda u,v:rib[tone[min(23,int(v*24))]],1,24,
                    lambda u,v:hull(mix(l,r,u),2*v-1))
        for s in (-1,1):
            def side(x,h,d=0):
                return (x,deck+h,(coast(x) if s<0 else east(x))+s*d)
            def panel(mesh,c,y,h,d=0):
                mesh.polygon(c,side(l,y,d),side(l,h,d),side(r,h,d),side(r,y,d))
            panel(lower,pearl,-1.58,-.644)
            panel(lower,deep,-.644,-.355)
            panel(lower,bright,-.355,0)
            infinity=s<0 and -95.5<(l+r)*.5<55.5
            if not infinity:
                panel(rail,frost,.018,1.212,-.059)
                panel(trim,edge,1.154,1.28,-.053)
            else:
                panel(lower,green,-.457,.143,-.047)
            panel(trim,steel,-1.62,-1.474,.029)
            panel(trim,cool,-.469,-.381,.05)
            panel(trim,cool,-.313,-.242,.055)
            if r-l>1 and not infinity:
                trim.rod(edge,side(l,-.27,-.033),side(l,1.263,-.033),.068)
                fine.rod(steel,side(mix(l,r,.5),-.14,-.071),side(mix(l,r,.5),1.21,-.071),.051)
                fine.rod(steel,side(l,.31,-.28),side(r,.31,-.28),.045)
                for t in (.23,.63):
                    fine.rod(bright,side(l,t,-.054),side(r,t,-.054),.021,sides=3)
            # Longitudinal inspection louvres in the rolled underside.
            for t in (.26,.62,.83):
                trim.polygon(zinc,hull(l,t*s,.031),hull(r,t*s,.031),
                             hull(r,(t+.012)*s,.035),hull(l,(t+.012)*s,.035))
        if j%2==0:
            trim.patch(zinc,1,20,lambda u,v:hull(l+.078*u,2*v-1,.04))
        if r-l>1.39:
            fine.patch(steel,1,21,lambda u,v:hull(l+.027*u,2*v-1,.053))
            for k in [-1,1]:
                for t in (.27,.624):
                    fine.rod(cool,hull(l,k*t,.079),hull(r,k*t,.079),.067)
    # Seal the pointed ends of the section.
    for x in (stations[0],stations[-1]):
        lower.patch(pearl,1,22,lambda u,v:blend(hull(x,v*2-1), (x,deck,hull(x,v*2-1)[2]),u))

def planters(mesh,x,z,s,kind=None,nearby=True):
    k=kind if kind is not None else (1 if noise(s*3)>.58 else 3)
    if k==3:
        h=.486+.25*noise(s)
        spread=.74+.227*noise(s+1)
    else:
        h=.343+.179*noise(s);spread=.343+.183*noise(s+1)
    palms.append([round(x,3),round(deck+.39,3),round(z,3),k,round(spread,3),round(h,3)])
    if nearby:
        mesh.rod(teak,(x,deck+.009,z),(x,deck+.454,z),.926,1.074,10,True)
        mesh.rod(shade,(x,deck+.457,z),(x,deck+.705,z),1.011,.923,9,True)
        for j in range(8):
            a=s+j*2.413
            def v(d,h,t=0):return (x+d*cos(a+t),deck+.61+h,z+d*sin(a+t))
            mesh.polygon(leaf if j%3==0 else sage,v(.22,.064,-.17),v(.754,.206,-.391),
                         v(1.49,.31+noise(s+j)*.37),v(1.04,.133,.17))
def pool():
    shell=Kit('SkyPark / 151 metre infinity edge and timber surround')
    water=Kit('SkyPark / infinity water (Cycles only)',0,False,False)
    for x,z1,z2 in basin['sections']:
        assert abs(z1-(coast(x)+.32))<1e-5 and abs(z2-poolback(x))<1e-5
    shader=materials[lake].node_tree.nodes['Principled BSDF']
    shader.inputs['IOR'].default_value=1.333
    shader.inputs['Transmission Weight'].default_value=.558
    shader.inputs['Roughness'].default_value=.103
    shader.inputs['Base Color'].default_value=(.064,.403,.512,1.)
    graph=materials[lake].node_tree
    uvw=graph.nodes.new('ShaderNodeTexCoord')
    texture=graph.nodes.new('ShaderNodeTexNoise')
    texture.inputs['Scale'].default_value=3.671
    texture.inputs['Detail'].default_value=2.788
    graph.links.new(uvw.outputs['Object'],texture.inputs['Vector'])
    bump=graph.nodes.new('ShaderNodeBump')
    bump.inputs['Distance'].default_value=.019
    bump.inputs['Strength'].default_value=.211
    graph.links.new(texture.outputs['Fac'],bump.inputs['Height'])
    graph.links.new(bump.outputs['Normal'],shader.inputs['Normal'])
    furniture=Kit('SkyPark / lounger rows, pool gates and raised edging',563,False)
    fine=Kit('SkyPark / towel rails, ladders and overflow channel',261,False)
    # Three separately supported basins are read as one overflowing surface.
    start=-95.5
    xx=sorted(set([p[0] for p in westRing if start<p[0]<start+151]+[start+151*i/42 for i in range(43)]+[-32.4,24.8]))
    for i in range(1,len(xx)):
        l,r=xx[i-1],xx[i]
        def f(x,t,h):return (x,deck+h,coast(x)+t)
        # The real-time water plane belongs to the swimming system. Only
        # the offline path-traced scene needs the Blender water surface.
        water.polygon(lake,f(l,.32,waterLevel),f(l,10.9,waterLevel),
                              f(r,10.9,waterLevel),f(r,.32,waterLevel))
        shell.polygon(bedTile,f(l,.32,bottom),f(l,10.9,bottom),f(r,10.9,bottom),f(r,.32,bottom))
        for d in [.32,10.9]:
            shell.polygon(rimTile,f(l,d,bottom),f(r,d,bottom),f(r,d,.174),f(l,d,.174))
        # Narrow overflowing lip, recessed gutter and grate. On the garden
        # side the tiled edge is flush with the teak strip.
        for u,v,h1,h2,c in [(.0,.0,.002,.126,steel),(.0,.064,.126,.126,bone),
          (.064,.064,.126,.066,rimTile),(.064,.235,.066,.066,cut),(.235,.235,.066,.169,frost),
          (.235,.32,.169,.169,bone),(10.9,11.14,.174,.174,bone)]:
            shell.polygon(c,f(l,u,h1),f(r,u,h1),f(r,v,h2),f(l,v,h2))
        for d in [.097,.147,.199]:
            fine.rod(edge,f(l,d,.103),f(r,d,.103),.011)
        for d in [.656,10.47]:
            fine.polygon(rimTile,f(l,d,bottom+.011),f(r,d,bottom+.011),f(r,d+.143,bottom+.011),f(l,d+.143,bottom+.011))
        shell.polygon(teak,f(l,10.92,.161),f(l,20.61,.161),f(r,20.61,.161),f(r,10.92,.161))
        shell.polygon(cedar,f(l,20.61,.161),f(l,20.61,.004),f(r,20.61,.004),f(r,20.61,.161))
        for d in [11.24,11.48,18.24]:
            fine.rod(under,f(l,d,.169),f(r,d,.169),.044)
        for d in [.374,10.853]:
            fine.rod(green,f(l,d,.152),f(r,d,.152),.029)
    for x in [start,-32.4,24.8,start+151]:
        shell.box(bone,x,deck+.157,coast(x)+5.636,.106,.081,10.731)
        if x==start or x>51:
            shell.polygon(rimTile,f(x,.32,bottom),f(x,.32,.171),f(x,10.9,.171),f(x,10.9,bottom))
        else:
            # Submerged expansion joint across the three supporting spans.
            shell.box(rimTile,x,deck+bottom+.018,coast(x)+5.613,.081,.029,10.575)
    for j in range(24):
        x=start+3.112+6.288*j
        a=atan2(coast(x+.2)-coast(x-.2),.4)
        p=pivot(x,deck,coast(x),a)
        z=10.9*cos(a)
        furniture.rod(edge,p(0,-.452,z+.052),p(0,-.452,z-.046),.146,.139,12,True)
        furniture.rod(underwater,p(0,-.452,z-.047),p(0,-.452,z-.059),.116,.114,12,True)
        if j%2:
            for d in (-.614,.614):
                fine.rod(steel,p(d,bottom+.002,5.77),p(d,bottom+.012,5.77),.184,.192,12,True)
                for i in range(-3,4):
                    fine.box(cut,d+.041*i,bottom+.022,5.77,.019,.017,.229,p)
    for j in range(96):
        x=start+1.392+1.532*j
        a=atan2(coast(x+.4)-coast(x-.4),.8)
        if min(abs(x-r) for r in [-87,-66,-34,-4,22,44])<1.5:continue
        for k in [0,1]:
            if k==1 and j%7<2:continue
            z=coast(x)+(12.997 if k==0 else 17.296)
            ref=pivot(x,deck,z,a)
            def lie(l,h,d):return ref(l,h,d)
            furniture.box(cedar,0,.401,0,.839,.204,2.06,ref)
            furniture.box(towel,0,.537,-.24,.777,.121,1.466,ref)
            dy=.38+.19*noise(j+k*42)
            furniture.polygon(towel,lie(-.371,.582,.439),lie(-.371,.582+dy,.944),
                              lie(.371,.582+dy,.944),lie(.371,.582,.439))
            if j%3!=1:
                furniture.box(mist if j%2 else bone,0,.648,-.68,.763,.084,.502,ref)
            if k==0:
                for s in [-1,1]:
                    fine.rod(brass,lie(.421*s,.566,.592),lie(.421*s,.67+dy,.997),.034)
                    fine.rod(under,lie(.329*s,.147,-.761),lie(.329*s,.39,-.761),.058)
    for i,x in enumerate([-87,-66,-34,-4,22,44]):
        z=poolback(x)
        for s in [-1,1]:
            # One swept tube, so the individual mitres do not open a
            # narrow black crack when looking across the wet handrail.
            fine.patch(edge,22,9,lambda u,v:(
                x+.37*s+.043*cos(tau*v),
                deck+.166+(.714+.043*sin(tau*v))*sin(pi*u),
                z+(.765+.043*sin(tau*v))*cos(pi*u)))
            furniture.rod(edge,(x+.37*s,deck+.185,z-.764),(x+.37*s,deck-.975,z-.764),.043,sides=9)
            furniture.rod(edge,(x+.37*s,deck-.975,z-.764),(x+.37*s,deck-.975,z+.104),.038,sides=7)
            furniture.rod(steel,(x+.37*s,deck+.147,z+.765),(x+.37*s,deck+.201,z+.765),.101,sides=8,caps=True)
        for j in range(4):
            furniture.box(bright,x,deck+.014-.283*j,z-.751,.784,.068,.149)
            fine.box(green,x,deck+.053-.283*j,z-.751,.641,.019,.119)
    # Single line of palms framing the pool, clustered trees behind the ledge.
    for i in range(24):
        x=start+3.15+i*6.25
        planters(furniture,x+.608*(noise(i)-.5),coast(x)+15.46+.39*noise(231+i),i+7,3)
    for j in range(43):
        x=-148.52+6.11*j
        z=east(x)-2.16-.77*noise(93+j)
        if -32<x<27 or 72<x<104:continue
        planters(furniture,x,z,327+j)
        if j%3==0:planters(furniture,x+1.43,z-3.257,187+j,1)
    for j in range(8):
        x=-140+j*5.91
        planters(furniture,x,coast(x)+3.8+1.23*noise(101+j),j+89,1)
    for j in range(6):
        x=59.72+j*6.51
        planters(furniture,x,coast(x)+2.33,j+19,3)
def club():
    shell=Kit('SkyPark / restaurant pavilions and rail promenade')
    trim=Kit('SkyPark / shade pergolas, bistro and garden beds',566,False)
    close=Kit('SkyPark / fixtures, louvres and table service',230,False)
    # Offset pavilions on the middle and south tower. The sea-facing edge
    # includes a recessed screen for mechanical plant and kitchen exhaust.
    for i,(x,offset,L,W,H,yaw) in enumerate([
        (-120,1.4,41.2,12.41,5.41,.203),(-3.08,8.6,46.72,10.41,5.8,.012),(87.68,5.66,24.04,12.73,5.42,-.148)]):
        p=pivot(x,deck+.035,center(x)+offset,yaw)
        shell.box(glass,0,H/2,0,L,H,W,p)
        shell.box(deep,0,H-.149,0,L+1.33,.364,W+1.33,p)
        shell.box(pearl,0,H+.18,0,L+1.64,.413,W+1.73,p)
        shell.box(zinc,0,H+.448,0,L+1.39,.149,W+1.42,p)
        for side in [-1,1]:
            t=side*W*.5
            shell.box(under,0,.414,t,L,.786,.356,p)
            trim.box(brass,0,1.093,t,L,.163,.334,p)
            trim.box(sand,0,H-.939,t,L+2,.27,.497,p)
            shell.box(edge,0,H+.627,t,L+.241,.424,.271,p)
            for j in range(ceil(L/1.884)+1):
                u=L*(j/ceil(L/1.884)-.5)
                shell.box(cool,u,H*.5,t,.119,H,.371,p,False)
                if side>0:
                    close.box(cedar,u+.443,H*.5,t+.13,.338,H-.37,.366,p,False)
            for j in (0,1):
                t=(2*j-1)*L*.5
                shell.box(steel,t,H*.5,side*W*.427,.452,H,.323,p,False)
        for side in [-1,1]:
            face=L*.5*side
            shell.box(under,face,.331,0,.211,.59,W,p)
            shell.box(brass,face,H*.724,0,.208,.17,W,p)
            shell.box(deep,face,H-.832,0,.417,.388,W,p)
            for j in range(9):
                z=W*(j/8-.5)
                shade=cedar if j in (1,7) else edge
                shell.box(shade,face,H*.497,z,.233,H-.263,.106,p,False)
                if j in [2,3,5,6]:
                    for k in range(3):
                        trim.box(bronze,face+side*.194,H*.438,z+.111+k*.177,.133,H*.738,.089,p,False)
            trim.box(bright,face+side*.83,.131,0,1.641,.192,W*.423,p)
        shell.box(grate,0,H+.97,1.31,L*.64,.98,W*.46,p)
        for j in range(ceil(L/1.21)):
            v=L*.64*(j/ceil(L/1.21)-.5)
            trim.box(zinc,v,H+1.478,1.31,.517,.145,W*.462,p)
        for j in range(3):
            v=L*(j-1)*.211
            trim.rod(steel,p(v,H+1.456,1.319),p(v,H+2.076,1.319),.81,.86,11,True)
            trim.rod(shadow,p(v,H+2.09,1.319),p(v,H+2.16,1.319),.678,.678,11,True)
        ring=[p(s*L*.5,0,t*W*.5) for s,t in [(-1,-1),(-1,1),(1,1),(1,-1)]]
        barriers.append([round(deck,3),round(deck+H+.561,3),[[round(a,3),round(b,3)] for a,h,b in ring]])
    # Cocktail lounge above Tower 3, low oval canopy and radial louvres.
    cx=112.61;cz=center(cx)
    def loop(t,r,y):return (cx+13.77*r*cos(t*tau),deck+y,cz+10.285*r*sin(t*tau))
    shell.patch(screen,38,1,lambda t,u:loop(t,.74,u*6.36))
    shell.patch(brass,38,1,lambda t,u:loop(t,1.003,6.14+.391*u))
    shell.patch(zinc,38,4,lambda t,u:loop(t,u,7.58-1.06*u*u))
    shell.patch(cedar,38,1,lambda t,u:loop(t,.756,.448+.421*u))
    shell.patch(bronze,38,1,lambda t,u:loop(t,.751,4.71+.34*u))
    shell.patch(under,38,1,lambda t,u:loop(t,.757,5.71+.511*u))
    shell.patch(sand,38,1,lambda t,u:loop(t,.549*u,7.771-.302*u*u))
    for k in range(24):
        s=k/24
        trim.rod(bone,loop(s,.849,.022),loop(s,.931,6.24),.107)
        trim.rod(steel,loop(s,.747,.032),loop(s,.749,5.812),.082)
        trim.rod(bronze,loop(s,.886,6.126),loop(s,1.006,6.291),.054)
        trim.rod(sand,loop(s,.28,7.518),loop(s,1.01,6.524),.059)
    barriers.append([deck,deck+6.63,[[round(q[0],3),round(q[2],3)] for q in (loop(k/20,.75,0) for k in range(20))]])
    for j in range(15):
        t=.535+j/16.0
        x,y,z=loop(t,1.153,0)
        if not (coast(x)+1.5<z<east(x)-1.5) or hypot(x-103.65,z+13.72)<9.41:continue
        shell.rod(ruby,(x,deck+2.53,z),(x,deck+3.154,z),1.863,.127,8,True)
        trim.rod(cedar,(x,deck,z),(x,deck+3.27,z),.056)
        trim.rod(towel,(x,deck+.71,z),(x,deck+.831,z),.799,.799,9,True)
        for k in range(4):
            a=3*j+k*pi/2
            chair=pivot(x+1.13*cos(a),deck,z+1.13*sin(a),a)
            close.box(cedar,0,.279,0,.497,.354,.48,chair)
            close.box(towel,0,.497,0,.551,.132,.526,chair)
            close.box(under,.216,.674,0,.073,.532,.541,chair)
            close.box(teak,.213,.94,0,.12,.063,.59,chair)
    # The observation area is several shallow fan-shaped timber tiers.
    # Cantilever tip remains open, with guard rails and a pair of rail paths.
    for j in range(7):
        r=1-j*.081
        def step(s,t):
            a=(s-.5)*pi*.972
            x=129.21+(28.107*r)*cos(a)
            z=center(x)+sin(a)*13.611*r
            return x,deck+.043+j*.109+.106*t,z
        trim.patch(cedar,29,1,step)
        trim.patch(teak,29,1,lambda a,t:blend(step(a,1),(
            step(a,1)[0]-2.351*cos((a-.5)*pi*.972),step(a,1)[1],
            step(a,1)[2]-1.071*sin((a-.5)*pi*.972)),t))
        trim.rail(sand,27,.045,lambda a:step(a,1))
        ring=[step(i/21,1) for i in range(22)]
        barriers.append([deck,round(deck+.149+j*.109,3),[[round(x,3),round(z,3)] for x,y,z in ring]])
    trim.patch(pale,31,1,lambda u,v:(129.214+12.187*v*cos((u-.5)*pi*.972),deck+.821,
                    center(129.214+12.187*v*cos((u-.5)*pi*.972))+6.77*v*sin((u-.5)*pi*.972)))
    for j in range(4):
        x=128.1-j*.626
        trim.box(teak,x,deck+.731-j*.173,center(x),.657,.179,12.87)
        barriers.append([deck,round(deck+.818-j*.173,3),[[round(x+u,3),round(center(x)+v,3)] for u,v in [
            (-.33,-6.433),(.33,-6.433),(.33,6.433),(-.33,6.433)]]])
    for sign in [-1,1]:
        q=lambda x,y:(x,deck+y,coast(x)+1.117 if sign<0 else east(x)-1.117)
        for j in range(28):
            x=118.0+2.028*j
            trim.rod(cool,q(x,.027),q(x,1.299),.076)
            trim.rod(edge,q(x,1.292),q(x+2.033,1.292),.073)
            for h in [.308,.471,.719,.909,1.049]:
                close.rod(steel,q(x,h),q(x+2.031,h),.026,sides=3)
def terrace_garden():
    beds=Kit('SkyPark / tropical wind gardens and three spa basins',893)
    garden=Kit('SkyPark / planters, spa stairs and timber dividers',508,False)
    near=Kit('SkyPark / shower heads, railings and rattan weave',162,False)
    # Deep planting between the lift cores and the garden-side whirlpools.
    for j,(x,z,W,D,a) in enumerate([
        (-146.2,-.84,8.21,11.01,.17),(-90.4,12.14,8.63,4.3,.131),
        (-73.4,8.6,9.17,3.12,.08),(-43.4,7.2,8.03,3.21,.051),
        (-30.2,10,5.24,7.76,.021),(25.9,8.76,6.36,7.63,-.041),
        (45.9,9.16,6.03,3.12,-.073),(69.31,8.73,8.53,5.92,-.143),
        (74.74,-8.96,13.6,3.114,-.131),(96.4,-5.47,6.38,4.16,-.147)]):
        Z=center(x)+z;p=pivot(x,deck,Z,a)
        beds.box(bone,0,.289,0,W,.553,D,p)
        beds.box(teak,0,.578,0,W+.137,.131,D+.137,p)
        beds.box(shade,0,.716,0,W-.237,.207,D-.286,p)
        ring=[p(u*W*.5,0,v*D*.5) for u,v in [(-1,-1),(-1,1),(1,1),(1,-1)]]
        barriers.append([deck,deck+.814,[[round(A,3),round(B,3)] for A,h,B in ring]])
        for k in range(ceil(W/4.31)):
            u=W*((.5+k)/ceil(W/4.31)-.5)
            X,Y,Z=p(u,.311,(noise(k+j)-.5)*D*.31)
            planters(garden,X,Z,j*31+k,1 if k%3==0 else 3,False)
        for k in range(ceil(W*D*1.21)):
            u=(W-.31)*(noise(j+71*k+738)-.5)
            v=(D-.39)*(noise(j*51+219*k+72)-.5)
            a=noise(j+k*7)*tau;h=.247+noise(k+5*j)*.772
            color=[sage,vines,leaf,vines][k%4]
            for sign in [-1,1]:
                garden.polygon(color,p(u-.37,.756,v),p(u+.37,.756,v),
                  p(u+.57*cos(a),1.047+h*.35,v+sign*.78),p(u-.49*sin(a),.96+h,v+sign*.59))
        if j not in [0,4,5,9]:
            for k in range(7):
                near.box(cedar,0,.109+.059*k,-D*.5-.042,.92*W,.036,.031+.009*(k%2),p)
    for j,x in enumerate([-60.3,-15.7,35.431]):
        z=coast(x)+(22.5 if j==1 else 28.397)
        if j==1:
            x=-81.99;z=coast(x)+26.92
        p=pivot(x,deck,z,slope(x))
        def R(u,r,h):return p(cos(u*tau)*r,h,sin(u*tau)*r)
        beds.rod(tile,p(0,.008,0),p(0,.499,0),3.266,3.266,27,True)
        beds.patch(bone,31,1,lambda u,v:R(u,2.87+v*.4,.52))
        beds.patch(lake,32,4,lambda u,v:R(u,v*2.87,.507))
        garden.rail(cool,31,.095,lambda t:R(t,2.922,.534))
        garden.rail(sand,31,.071,lambda t:R(t,3.237,.487))
        for side in [-1,1]:
            near.rail(edge,8,.048,lambda t:p(.474*side,.476+.84*sin(pi*t),-2.9+.716*cos(pi*t)))
        for d in range(3):
            garden.box(ecru,0,.097+.141*d,-4.3+.421*d,2.97,.133,.419,p)
        barriers.append([deck,deck+.504,[[round(a,3),round(b,3)] for a,h,b in [R(i/16,3.23,0) for i in range(16)]]])
    # Pergolas and sunbeds at the south end. A slatted roof, rolled
    # curtains and a series of round dining tables frame the pool entrance.
    for j in range(4):
        x=-134.35+8.33*j;z=coast(x)+9.65
        p=pivot(x,deck,z,.178)
        for s in [-1,1]:
            for t in [-1,1]:
                beds.box(cedar,2.72*s,1.608,1.831*t,.13,3.216,.124,p)
                garden.box(towel,2.524*s,1.721,1.751*t,.281,2.81,.17,p)
            beds.box(teak,0,3.138,s*1.839,5.76,.222,.143,p)
            beds.box(bronze,2.71*s,3.138,0,.141,.171,4.1,p)
        for k in range(16):
            garden.box(teak,(k-7.5)*.357,3.373,0,.178,.122,4.281,p)
        beds.box(under,0,.298,.856,3.871,.291,1.491,p)
        beds.box(towel,0,.531,.84,3.896,.191,1.456,p)
        beds.box(towel,0,.87,1.328,3.931,.693,.293,p)
        garden.box(cedar,0,.467,-.811,3.56,.091,.811,p)
        for k in range(3):
            garden.box(mist if k==0 else sage,(k-1)*1.386,.786,.994,.651,.411,.294,p)
    # Viewing telescope pairs at the unobstructed end of the cantilever.
    for k in range(5):
        x=143+k*5.17
        z=coast(x)+2.314
        near.rod(steel,(x,deck,z),(x,deck+1.32,z),.116,.086,8,True)
        near.rod(steel,(x,deck+1.393,z+.256),(x,deck+1.585,z-.372),.112,.234,10,True)
        near.rod(deep,(x,deck+1.564,z-.39),(x,deck+1.579,z-.49),.19,.207,10,True)
def build_skypark():
    roof_lip();pool();club();terrace_garden()
