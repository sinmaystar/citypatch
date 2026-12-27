from jewel_common import *

def opening(k,x,z):
    if k==2 and abs(x)<7.24:return True
    if k==3 and z>19 and z<35 and abs(x)>75:return True
    if k==4 and -21.981<z<-10.731:return True
    return False
def footprint(x,z,k=None):
    if k is None:k=2
    a,b,d=layout['edges'][k]
    return (x/a)**2+((z-d)/b)**2
def portico():
    # Ground, skybridge and automated people-mover apertures interrupt
    # the inclined glazed apron. Do not place a sill in an open portal.
    N=152
    def support(k):
        a,b,d=layout['edges'][k]
        return a+.971,b+.993,d,levels[k]
    for j in range(2,6):
        A=support(j);B=support(j+1)
        def rimPoint(i,t):
            x,z,d,y=blend(A,B,t)
            extra=.318*sin(pi*t)
            u,v=polar(i*tau/N,x+extra,z+extra,d)
            return u,y,v
        def strut(a,b):
            steelKit.rod(roofBeam,a,b,.103,.103,4)
        for i in range(N):
            x,y,z=rimPoint(i+.5,.5)
            if opening(j,x,z):continue
            p,q,r,t=rimPoint(i,0),rimPoint(i+1,0),rimPoint(i+1,1),rimPoint(i,1)
            # A continuous staggered diagrid bows out around the
            # equator. Floor plate edges terminate behind the apron.
            m=rimPoint(i+.5,.5);l=rimPoint(i-.5,.5)
            for k,u in enumerate([(p,q,m),(p,l,m),(t,l,m),(t,m,r)]):
                envelope.polygon(glass,*u)
            for u,v in [(p,q),(l,m),(p,l),(p,m),(t,m),(t,l)]:strut(u,v)
            if j==2:
                seals.rod(stainless,p,q,.067,.057,6)
            for a,b in ((p,q),(t,r)):
                # The upper edge of the storey below also touches the
                # portal. Keep that glass flush with the walk, without
                # a 148 mm invisible gate across either trolley path.
                if a==t and j==2 and opening(3,t[0],t[2]):continue
                barrier(a[::2],b[::2],a[1]-.13,a[1]+.148,.132)
            barrier(rimPoint(i,.5)[::2],rimPoint(i+1,.5)[::2],A[3]-.099,B[3],.153)
            if i%5==0:
                # Stainless spider connections on the internal face.
                for y in (0,1):
                    x,h,z=rimPoint(i,y)
                    liningKit.rod(seal,(x,h,z),(x*.984,h-.148,z*.984),.081)
    # Laminated windscreens and stainless jambs at the two large portals.
    for side in (-1,1):
        z=-12.36+side*73.36
        y=lobby
        for s in (-1,1):
            x=s*5.824
            liningKit.box(stainless,x,y+2.296,z,.218,4.633,.558)
            liningKit.box(charcoal,x*.771,y+2.296,z,.134,4.626,.198)
            guard.sheet(clear,min(x,x*.771),max(x,x*.771),y+.082,y+4.317,z)
            barrier((x,z),(x*.771,z),y,y+4.38,.087)
        liningKit.box(clad,0,y+4.612,z,16.22,.907,.723)
        liningKit.box(stainless,0,y+4.122,z,16.447,.076,.746)
        light.box(led,0,y+4.18,z+.384*side,15.34,.035,.034)
        lettering.append(['JEWEL',[0,y+4.659,z+.41*side],pi if side==1 else 0,5.061,.668])
        if side==1:
            stone.box(terrazzo,0,y-.183,z+3.569,18.46,.332,8.717)
            liningKit.box(cream,0,y+4.534,z+3.134,19.443,.296,6.371)
            for s in [-1,1]:
                cyl(liningKit,steel,8.673*s,z+5.921,.247,4,y+4.419)
                solid(identity,8.673*s,z+5.921,.451,.451,4,y+4.462)
    # Main entrance passage under the arrivals and departures ramps.
    for side in (-1,1):
        x=side*9.163
        barrier((x,-89.612),(x,-132.36),lobby,9.194)
        for k in range(9):
            z=-89.58-4.805*k
            liningKit.box(stainless,x,6.515,z+.07,.186,5.143,.18)
            glazed.sheet(clear,0,4.807,lobby-.03,9.074,0,pivot(x,0,z,-pi/2))
            liningKit.box(cream,x,4.839,z-2.386,.228,1.316,4.83)
        light.box(led,x*.601,8.685,-110.12,.091,.056,45.6)
    stone.box(cream,0,8.879,-109.573,18.436,.263,47.684)
    for j in range(19):
        z=-88.95-2.391*j
        liningKit.box(anodised,0,8.725,z,18.128,.067,.06)
        for s in [-1,1]:cyl(light,led,s*7.38,z,.093,8.64,8.708,6)
    liningKit.box(charcoal,0,7.844,-94.651,6.311,.818,.224)
    lettering.append(['RAIN VORTEX    ↑',[0,7.837,-94.785],0,5.472,.446])
    lettering.append(['↑    TERMINAL  1',[0,7.837,-94.516],pi,5.189,.449])
    for x in [-2.54,2.54]:cyl(lips,steel,x,-94.651,.032,8.131,8.776,5)

def roof_rings():
    # Obayashi and Woh Hup report 33 hoops with three changes of bias.
    # Clocking, radii and intermediate elevations are a reconstruction.
    # The 11.5 m oculus is eccentric to the 200 m long outer ellipse.
    rows=[(5.75,5.75,0,weir+.247,24),(7.18,7.031,-.106,35.416,24),
          (9.21,8.815,-.323,36.532,24),(11.537,10.696,-.805,37.464,48),
          (14.32,12.614,-1.469,38.168,48)]
    for k in range(1,25):
        t=k/24
        rx=mix(14.32,92.754,t)
        rz=mix(12.614,68.148,t)
        dz=-1.469-10.889*t
        y=38.168+4.071*sin(pi*t*.982)-4.415*t*t
        rows.append((rx,rz,dz,y,48 if k<=3 else 96 if k<=11 else 192))
    rows.extend([(96.224,70.921,-12.36,32.917,192),(98.872,73.279,-12.36,31.208,192),
                 (100.37,75.044,-12.36,29.218,192),(101.286,76.124,-12.36,27.18,192)])
    return rows

def cap():
    rows=roof_rings()
    nodes=[]
    up={}
    # Each tangent plane carries its own section, including where the
    # slope turns from the funnel over the crown to the perimeter.
    for i,(a,b,d,h,n) in enumerate(rows):
        def sample(j,t):
            u,v,o,e,_=rows[j]
            x,z=polar(t,u,v,o)
            return Vector((x,e,z))
        ring=[]
        for k in range(n):
            theta=tau*(k+.5*(i%2))/n
            p=tuple(sample(i,theta))
            ray=sample(min(i+1,len(rows)-1),theta)-sample(max(i-1,0),theta)
            tangent=Vector((-a*sin(theta),0,b*cos(theta)))
            up[p]=tangent.cross(ray).normalized()
            ring.append(p)
            if i:seals.rod(polished,p,tuple(Vector(p)+up[p]*.127),.087,.071,6,True)
        nodes.append(ring)

    sideCoat=surface('Grid shell / shaded box web',0x868E8A,2,.41,.231)
    nodeCoat=surface('Grid shell / machined knuckle',0x747E7D,2,.367,.33)
    sockets=Kit('Jewel / forged oculus nodes',189)
    def depth(i):
        return .246+.158*exp(-i*.174)+.136*exp(-((i-24)/3.27)**2)
    def line(a,b,i,j):
        # Solid rectangular section with a narrow chamfer on the lower
        # flange close to the oculus. The web is deepest at bearings.
        delta=Vector(b)-Vector(a)
        axis=delta.normalized()
        across=(up[a]+up[b]).cross(axis).normalized()
        normal=axis.cross(across)
        w=.078 if i==j else .069
        bevel=.018 if i<9 else 0
        profile=[(-w,0,roofBeam),(w,0,sideCoat),(w,1,polished),
                 (w-bevel,1,roofBeam),(-w+bevel,1,polished),(-w,1,sideCoat)]
        if not bevel:profile=profile[:2]+[profile[3],profile[5]]
        def end(p,k,cut):
            centre=Vector(p)+axis*cut
            return [tuple(centre+across*u+normal*(.033-depth(k)*v+(bevel if l in (2,5) and bevel else 0)))
                    for l,(u,v,_) in enumerate(profile)]
        trim=.104 if i<9 else 0
        first=end(a,i,trim)
        last=end(b,j,-trim)
        for k,(_,_,material) in enumerate(profile):
            nxt=(k+1)%len(profile)
            steelKit.polygon(material,first[k],last[k],last[nxt],first[nxt])
        seals.rod(seal,tuple(Vector(a)+up[a]*.112),tuple(Vector(b)+up[b]*.112),.047)
    def pane(a,b,c):
        envelope.polygon(glass,*(tuple(Vector(p)+up[p]*.067) for p in (a,b,c)))
    # Only the inner orbits need individually modelled shoes and bolts.
    for i,points in enumerate(nodes[:10]):
        for p in points:
            u=up[p];centre=Vector(p)
            foot=centre-u*(depth(i)-.009)
            sockets.rod(nodeCoat,tuple(centre+u*.041),tuple(foot),.164,.157,8,True)
            sockets.rod(roofBeam,tuple(foot),tuple(foot-u*.022),.139,.139,8,True)
            if i<5:sockets.rod(polished,tuple(foot-u*.022),tuple(foot-u*.051),.047,.038,6,True)
    tris=0
    for i,inside in enumerate(nodes[:-1]):
        outside=nodes[i+1]
        n,m=len(inside),len(outside)
        for j in range(n):
            line(inside[j],inside[j-1],i,i)
        u=v=0
        while u<n or v<m:
            a=inside[u%n];b=outside[v%m]
            line(a,b,i,i+1)
            if u<n and (v==m or (u+1+i%2*.5)/n<(v+1+(i+1)%2*.5)/m):
                u+=1;pane(a,b,inside[u%n])
            else:
                v+=1;pane(a,b,outside[v%m])
            tris+=1
    for j,p in enumerate(nodes[-1]):
        line(p,nodes[-1][j-1],32,32)
    print('Triangular roof panels',tris)
    layout['rows']=rows
    for j in range(14):
        a=(j+.5)*tau/14+.066
        x,z=polar(a,81.293,60.724,-10.612)
        # Plant the east-side stem in the centre of a topiary rib,
        # leaving the whole path width clear under the four struts.
        if j==12:
            q=json.loads((folder/'jewel-attractions.json').read_text())['maze']
            x,z=pivot(q['center'][0],0,q['center'][1],q['rotation'])(3*q['step'],0,-2*q['step'])[::2]
        B=levels[6]
        # Walkable promenade beneath splayed canopy columns, each one
        # splitting to four nodal bearings.
        whiteKit.rod(roofBeam,(x,B-.423,z),(x,B+2.791,z),.357,.312,9,True)
        cyl(lips,rings,x,z,.413,B+.014,B+.616,10)
        solid(identity,x,z,.614,.614,B,B+3.04)
        for d in (-1,1):
            for k in (22,26):
                n=len(nodes[k]);u=round((a+d*.071)/tau*n-k%2*.5)%n
                point=nodes[k][u]
                q=(x+.56*(point[0]-x),B+5.487,z+.56*(point[2]-z))
                whiteKit.rod(roofBeam,(x,B+2.719,z),q,.196,.158,7)
                whiteKit.rod(roofBeam,q,point,.157,.117,6)
        light.rod(led,(x,B+.61,z),(x,B+.695,z),.381,.369,8,True)
    return rows


