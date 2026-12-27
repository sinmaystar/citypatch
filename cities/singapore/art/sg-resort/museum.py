"""ArtScience Museum. Spheroid gallery lofts around a funnel roof.
Local origin is the survey centre of the small circular internal ring.
The NE entrance terrace opens to the end of the Helix Bridge.
"""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *
frp=[surface('Glass fibre shell • %d'%j,colour,17,.255,.048)
     for j,colour in enumerate([0xEEEFE9,0xE9E9E3,0xEEEDE7,0xECECE7,0xEAEAE3])]
joint=surface('Recessed FRP panel joints',0xBEC0B9,17,.45,.18)
column=surface('Water garden / blue-grey painted steel',0x799098,6,.42,.34)
column_edge=surface('Water garden / steel shadow face',0x566470,6,.46,.34)
diagrid=surface('Water garden / ivory steel lattice',0xEFF0EC,6,.42,.22)
pond=surface('Lotus pond',0x3F605A,18,.11,.36)
pad=[surface('Lily pad • %d'%i,c,5) for i,c in enumerate([0x435E35,0x49673B,0x5E733A,0x6C863F,0x457249])]
rose=[surface('Water lily • %d'%i,c,0) for i,c in enumerate([0xC995B9,0xE6A6B4,0xE2D4D2])]
tip=[surface('Gallery skylight • %d'%i,c,19,.166,.457) for i,c in enumerate([0x294147,0x2F464A,0x2D4147,0x374E55])]
# OSM roof segments are simplified at different levels. Fit the centres
# to the engineering grid; the projection radius is therefore shorter for
# the steepest petals. Height profile is reconstructed from the elevations
# and calibrated to the published 60 m peak, not lidar-measured elevations.
fingers=[
 (50.19,33.24,14.24,6.97),(53.71,29.13,13.03,7.41),
 (49.84,30.22,13.27,7.38),(34.57,39.88,13.13,5.91),
 (32.32,48.87,13.29,4.01),(31.41,55.52,13.12,2.09),
 (32.42,60.00,13.31,1.44),(33.68,54.03,13.38,2.54),
 (39.88,44.64,15.84,4.79),(43.41,37.89,13.69,6.63)]
def polar(r,h,a):return (r*cos(a),h,r*sin(a))
def volume(bot,top,points):
    barriers.append([round(bot,3),round(top,3),[[round(a,3),round(b,3)] for a,h,b in points]])
def galleries():
    shell=Kit('ArtScience / glazed tips and glass-fibre petals')
    inside=Kit('ArtScience / radial rain collector and shadow reveals')
    fins=Kit('ArtScience / tapered seams, skylight reveals and parapets',554,False)
    small=Kit('ArtScience / rainscreen fixings and fin shoes',217,False)
    supports=[]
    for j,(radius,peak,width,slant) in enumerate(fingers):
        angle=radians(5.3+j*36)
        lift=peak-slant
        # The outward and return faces are two concentric spheroids. The
        # width contracts from a 36 degree structural sector to the narrow
        # chord at the clerestory. Return panels roll round both sides.
        def pt(v,u,F):
            a=v*pi*.5
            r=12.1+(radius-12.1)*sin(a)
            h=9.78+(lift-9.78)*(1-cos(a))
            inward=(6.43+.079*(peak-30))*sin(a)**1.718
            top=16.93+(peak-16.93)*(1-cos(a))
            R=r-inward*F
            start=min(1,max(0,(v-.225)/.774))
            taper=start*start*(3-2*start)
            beta=mix(pi/10-.00051,atan2(width*.5,R),taper)
            # A subtle crown faces the plaza. Its variable plan radius
            # prevents the petals appearing as ten extruded flat blades.
            R+=.296*cos(u*pi*.5)*sin(a)+.208*cos(u*pi)*sin(pi*v)
            h=mix(h,top,F)-(.735+F*.287)*u*u*(sin(a)**1.39)
            return polar(R,h,angle+u*beta)
        def outside(v,u):return pt(v,2*u-1,0)
        def shade(u,v):
            strip=int(u*22)
            return frp[3 if strip in (0,1,2) else 0 if strip in (20,21) else 2 if (strip+j*7)%7 else 3]
        shell.patch(shade,22,8,outside)
        inside.patch(frp[1],22,8,lambda v,u:pt(v,2*u-1,1))
        for sign in [-1,1]:
            shell.patch(frp[4 if sign<0 else 3],22,4,lambda v,f:pt(v,sign,f))
            # Round white 600 mm lip wraps around each recessed skylight.
            def sidejoint(t,k=0):
                v=(6+16*t)/22
                a=angle+pi/2*sign
                x,y,z=pt(v,sign,k*.25)
                return x+.026*cos(a),y,z+.026*sin(a)
            # Align cover strips with the loft vertices. Curved seams
            # sampled on another grid used to intersect the skin in motion.
            fins.rail(pearl,16,.081,lambda t:sidejoint(t,4),5)
            for k in range(1,4):
                small.rail(joint,16,.018,lambda t:sidejoint(t,k),3)
        # Glazing is inset on the very end, with a separate flared reveal,
        # not a dark wall painted directly onto the outermost shell.
        def end(u,f,t=0):
            q=pt(1,u,f)
            return (q[0]-t*cos(angle)*slant/11,q[1]-t,q[2]-t*sin(angle)*slant/11)
        for sign in [-1,1]:
            shell.patch(pearl,3,8,lambda s,t:end(sign*(1-.112*s),t))
            shell.patch(under,1,8,lambda s,t:end(sign*.888,t,.689*s))
            edge0=.128 if sign<0 else .912
            shell.patch(pearl,10,1,lambda s,t:end(.888*(s*2-1),mix(edge0,0 if sign<0 else 1,t)))
            shell.patch(bone,10,1,lambda s,t:end(.888*(s*2-1),edge0,t*.692))
        shell.patch(lambda u,v:tip[(int(u*14)+j*7)%4],14,4,lambda s,t:end((s*2-1)*.888,.128+t*.784,.691))
        for k in range(15):
            u=(k/7-1)*.888
            fins.rail(steel,3,.061,lambda t:end(u,.128+t*.784,.609))
            if k%2==1:
                small.rail(cool,3,.032,lambda t:end(u,.128+t*.784,.489))
        for k in range(1,4):
            f=.128+.784*k/4
            fins.rail(jamb,12,.051,lambda u:end((u*2-1)*.888,f,.631))
        # Shallow standing joints are below the silhouette and appear only
        # at facade distance. Datum arcs follow the curve of the material.
        def detail(v,u,f):
            x,y,z=pt(v,u,f)
            a=angle+.221*u
            d=.041*(1.-2.*f)
            return x+d*sin(pi*.5*v)*cos(a),y-d*cos(pi*.5*v),z+d*sin(pi*.5*v)*sin(a)
        for k in range(1,11):
            v=k/11
            fins.rail(joint,8,.014,lambda u:detail(v,2*u-1,0),3)
            if k%2==1:fins.rail(joint,8,.014,lambda u:detail(v,2*u-1,1),3)
        for k in [1,3,5,7]:
            u=k*.25-1
            small.rail(joint,22,.012,lambda v:detail(v,u,0),3)
        # Place each steel head on the underside of its own petal. The
        # two piers nearest the Helix face out either side of the canopy.
        supports.append(pt(.29,{8:-.89,9:.89}.get(j,0),0))
        # Stacked radial collision sectors follow the rising underside.
        # Keep the walkable foyer and lily pond free underneath the petals.
        for k in range(7):
            a,b=k/7,(k+1)/7
            low=min(pt(a,-1,0)[1],pt(a,1,0)[1])
            high=pt(b,0,1)[1]
            volume(low,high,[pt(a,-1,0),pt(a,1,0),pt(b,1,0),pt(b,0,0),pt(b,-1,0)])
    # The collecting roof tips into the rain oculus at the centre. A
    # circular glass skylight rises one level above the base of the petals.
    inside.patch(frp[0],80,11,lambda u,v:polar(3.18+9.08*v,13.618+3.43*v**.619,tau*u))
    inside.rod(shadow,(0,9.27,0),(0,13.62,0),3.12,3.21,42,True)
    inside.rod(cut,(0,13.619,0),(0,13.74,0),2.86,2.86,39,True)
    inside.rail(edge,61,.129,lambda u:polar(3.061,13.741,tau*u))
    for i in range(20):
        fins.rail(zinc,6,.024,lambda t:polar(3.163+8.973*t,13.669+3.434*t**.619,i*tau/20))
    volume(9.61,17.03,[polar(12.233,0,k*tau/27) for k in range(27)])
    return supports
def podium(supports):
    body=Kit('ArtScience / diagrid, winged entrance and gallery bridge')
    grid=Kit('ArtScience / slim steel soffit, transoms and entrance steps',433,False)
    fittings=Kit('ArtScience / balustrade, lotus lights and panel joints',152,False)
    # The ten outboard steel piers have flat plates and shadowed sides.
    # The bright round diagrid is the separate frame inside this ring.
    for x,y,z in supports:
        angle=atan2(z,x)
        p=pivot(0,0,0,angle)
        top=hypot(x,z);foot=top-2.36
        profile=[(-.34,-.52),(.34,-.52),(.34,.52),(-.34,.52)]
        toes=[p(foot+u,.392,v) for u,v in profile]
        heads=[p(top+u*1.07,y+.253,v*1.12) for u,v in profile]
        for i in range(4):
            body.polygon(column if i%2 else column_edge,
                         toes[i-1],heads[i-1],heads[i],toes[i])
        body.box(slate,foot,.395,0,1.16,.208,1.49,p)
        fittings.box(column_edge,foot+.447,.516,0,.219,.164,.503,p)
        fittings.box(lamp,foot+.447,.605,0,.153,.020,.421,p)
    # Steelwork breaks out of a dark transparent lobby, carrying a warm
    # polished ring beam beneath the gallery instead of a solid pedestal.
    body.rod(jamb,(0,-.28,0),(0,1.21,0),11.39,10.382,42,True)
    body.rod(atrium,(0,1.017,0),(0,9.785,0),10.051,11.711,80)
    body.rod(shadow,(0,8.996,0),(0,10.031,0),13.47,14.633,56,True)
    body.rod(zinc,(0,9.742,0),(0,10.022,0),14.704,14.882,56)
    body.rail(bright,52,.216,lambda t:polar(14.493,9.671,tau*t))
    body.rail(steel,52,.159,lambda t:polar(13.693,9.007,tau*t))
    for j in range(10):
        a=radians(5.31+36*j)
        toe=polar(13.41,.281,a)
        for s in [-1,1]:
            joint=polar(16.217,12.416,a+s*pi/10)
            brace=blend(toe,joint,.23)
            body.rod(diagrid,toe,joint,.312,.233,8)
            body.rod(diagrid,brace,polar(18.27,13.967,a+s*.349),.202,.159,7)
            grid.rod(column,polar(11.16,1.082,a+s*.316),polar(13.142,9.89,a),.162,.132,6)
            grid.rod(column,polar(11.439,1.147,a),polar(13.142,9.478,a+s*.316),.113,.113,6)
            grid.rod(column_edge,toe,blend(toe,joint,.071),.449,.391,8)
        for k in range(8):
            v=a+tau*k/80
            grid.rod(steel,polar(10.17,1.071,v),polar(11.847,9.579,v),.071)
        body.rod(grate,(toe[0],.191,toe[2]),(toe[0],.493,toe[2]),.732,.663,8,True)
    volume(0,9.78,[polar(10.921,0,k*tau/27) for k in range(27)])
    # Northeast lobby runs across the reflecting pool. Tapered cantilevered
    # white eaves frame the door set on the paving by the Helix approach.
    theta=-.773
    p=pivot(0,0,0,theta)
    def side(u):return 5.31+4.122*sin(pi*u*.827)
    def canopy(u,v,dy=0):
        x=5.727+44.08*u
        a=(side(u)+1.61)*(2*v-1)
        return p(x,5.813+1.39*sin(pi*v)+.47*sin(pi*u)+.796*u*u+dy,a)
    def clerestory(x,z):
        u=(x-5.727)/44.08
        return canopy(u,(1+z/(side(u)+1.61))*.5,-.162)[1]
    for s in [-1,1]:
        def pane(u,v):
            x,z=8+u*36.02,side(u)*s
            return p(x,mix(.48,clerestory(x,z),v),z)
        body.patch(showglass,23,2,pane)
        for k in range(24):
            grid.rod(smoke,pane(k/23,0),pane(k/23,1),.084)
        body.rail(sand,23,.094,lambda u:p(8+36.022*u,4.296,s*side(u)))
        body.rail(steel,23,.121,lambda u:p(8+36.022*u,.661,s*side(u)))
    body.patch(frp[1],18,10,canopy)
    body.patch(bone,18,10,lambda u,v:canopy(u,v,-.369))
    for s in [0,1]:
        body.patch(pearl,18,1,lambda u,v:canopy(u,s,-.369*v))
        body.patch(ecru,10,1,lambda u,v:canopy(s,u,-.369*v))
    for i in range(15):grid.rail(zinc,9,.049,lambda v:canopy(i/14,v,.042))
    body.box(showglass,43.761,3.12,0,.52,5.844,14.848,p)
    def front(u,v):
        z=14.94*(u-.5)
        return p(44.021,mix(5.427,clerestory(44.021,z),v),z)
    body.patch(showglass,10,1,front)
    for i in range(11):
        z=1.493*(i-5)
        hi=clerestory(44.021,z)
        grid.box(cool,44.107,(hi+.703)*.5,z,.194,hi-.703,.108,p,False)
        if i<10:grid.box(zinc,44.141,3.722,z+.743,.137,.089,1.493,p,False)
        if 2<i<8:
            fittings.rod(brass,p(44.32,1.41,(i-5)*1.497+.28),p(44.32,2.581,(i-5)*1.497+.28),.044)
    for i in range(1,10):
        fittings.rail(zinc,4,.034,lambda t:canopy(.874+.126*t,i*.1,-.388))
        for j in [0,1]:
            x,y,z=canopy(.923+j*.05,i*.1,-.394)
            fittings.rod(lamp,(x,y-.045,z),(x,y+.006,z),.146,.138,8,True)
    body.box(slate,26,.286,0,46.92,.832,17.21,p)
    body.box(steel,44.084,4.872,0,.269,1.452,14.953,p)
    lettering.append(['ARTSCIENCE MUSEUM',list(p(44.277,4.936,0)),theta+pi/2,11.82,.872])
    volume(0,6.569,[p(6,0,-7),p(17,0,-8.437),p(35,0,-9.1),p(44.16,0,-7.42),
                     p(44.16,0,7.42),p(35,0,9.1),p(17,0,8.437),p(6,0,7)])
    volume(0,.699,[p(38,0,-8.6),p(49.46,0,-8.6),p(49.46,0,8.6),p(38,0,8.6)])
    for j in range(5):
        x=49.728+j*.444
        y=.592-j*.114
        body.box(tile,x,y*.5,0,.461,y,18.913,p)
        volume(0,y,[p(x-.235,0,-9.467),p(x+.235,0,-9.467),p(x+.235,0,9.467),p(x-.235,0,9.467)])
    for s in [-1,1]:
        a,b=p(48.4,.713,s*7.157),p(51.782,.193,s*7.157)
        for j in range(5):
            q=blend(a,b,j/4)
            grid.rod(edge,q,(q[0],q[1]+.903,q[2]),.043)
        grid.rod(edge,(a[0],a[1]+.903,a[2]),(b[0],b[1]+.903,b[2]),.063)
showglass=surface('Lobby shading glass',0x293F42,16,.13,.39)
def water_garden():
    body=Kit('ArtScience / dark reflecting pool and lotus lights')
    plants=Kit('ArtScience / notched lily pads and bronze edging',346,False)
    fine=Kit('ArtScience / water lily petals and tributary leaves',112,False)
    door=pivot(0,0,0,-.773)
    def opening(s):
        x,y,z=door(48.33,0,s*9.28)
        return x,z
    border=[(-22,-28),(-5,-42),(7,-46),(26,-47),opening(-1),opening(1),(47,-32),(53,-13),(47,-2),(28,17),
            (5,36),(-6,55),(-23,38),(-30,28),(-33,6),(-30,-14)]
    # The reflecting pool sits just above the plaza as the real basin
    # does. A separate dark water finish captures the surrounding light.
    body.cap(pond,border,.338)
    for i,b in enumerate(border):
        if i==5:continue
        a=border[i-1]
        p=pivot(a[0],0,a[1],atan2(b[1]-a[1],b[0]-a[0]))
        L=hypot(b[0]-a[0],b[1]-a[1])
        body.box(slate,L/2,-.446,0,L+.377,1.876,.677,p)
        body.box(bone,L/2,.498,0,L+.471,.097,.807,p)
        plants.rod(bronze,p(0,.418,-.372),p(L,.418,-.372),.043)
        for k in range(round(L/1.971)):
            plants.box(grate,k*1.971,.551,0,.014,.02,.77,p)
        if 10<=i<=14:
            # The timber seating is inset into the basin on the bay side.
            # Leave the approach paving and its collision strip clear.
            plants.box(under,L*.5,.452,.666,L-.221,.196,.521,p)
            for k in range(8):
                tone=pale if k in (1,4,7) else teak
                plants.box(tone,L*.5,.567,.413+.071*k,L-.153,.065,.060,p)
    volume(0,.342,[(x,.342,z) for x,z in border])
    def within(x,z):
        hit=False
        for i,(a,b) in enumerate(border):
            c,d=border[i-1]
            if (b>z)!=(d>z) and x<a+(c-a)*(z-b)/(d-b):hit=not hit
        return hit
    for j in range(47):
        a=j*2.817
        r=19.4+18.57*noise(j*78)
        X=r*cos(a);Z=r*sin(a)
        if not within(X,Z) or (X>0 and abs(X+Z)<14):continue
        for k in range(24):
            t=k*2.401+noise(932+j)
            R=sqrt(k/24)*(2.963+2.31*noise(j))
            x=X+R*cos(t);z=Z+R*sin(t)
            if not within(x,z):continue
            s=27*j+k
            size=.178+noise(s+77)*.251
            p=pivot(x,.362+noise(s)*.043,z,t*2.413)
            tint=pad[int(noise(s+375)*len(pad))]
            for m in range(7):
                def petal(l):
                    a=.233+l/7*5.873
                    return p(size*cos(a),.028+sin(a+t)*.019,size*sin(a)*.86)
                plants.polygon(tint,p(0,0,0),petal(m),petal(m+1))
            if k%5==1:
                for i in range(8):
                    a=i*tau/8
                    def tip(u,v,h):return p(cos(a)*u-sin(a)*v,h,sin(a)*u+cos(a)*v)
                    fine.polygon(rose[i%3],tip(.015,0,.071),tip(.083,-.052,.123),
                                 tip(.166,0,.238),tip(.093,.051,.139))
                fine.rod(brass,p(0,.073,0),p(0,.181,0),.053,.024,6,True)
def belvederes():
    # Three unnamed OSM shelters along the north promenade. Their plan
    # curves around the shoreline. The two matching edge sequences run
    # NE from the museum, ending at the entrance ramp to the Helix.
    rows=[
       ([(-10.615,-49.86),(-2.615,-54.235),(5.26,-57.235),(14.635,-59.235)],
        [(-15.99,-58.11),(-6.115,-63.11),(3.01,-66.235),(13.135,-69.11)]),
       ([(28.51,-59.36),(37.385,-58.485),(45.635,-56.61),(54.385,-53.735)],
        [(29.01,-69.61),(38.51,-69.36),(48.885,-66.61),(57.76,-63.735)]),
       ([(67.51,-50.735),(93.135,-43.735)],[(70.26,-60.86),(95.885,-53.86)])]
    shade=Kit('Promenade / public shelters')
    ribs=Kit('Promenade / steel braces and bench planks',243,False)
    for left,right in rows:
        def path(u,v,y):
            x,z=blend(spline(left,u),spline(right,u),v)
            return x,y,z
        def cover(u,v,h=0):
            return path(u,v,3.024+.597*sin(pi*v)+h)
        shade.patch(pearl,12,8,cover)
        shade.patch(bone,12,8,lambda u,v:cover(u,v,-.161))
        for side in [0,1]:
            shade.patch(bright,12,1,lambda u,b:cover(u,side,-.161*b))
            shade.patch(bright,8,1,lambda v,b:cover(side,v,-.161*b))
        volume(2.906,3.552,[path(i/6,0,0) for i in range(7)]+[path(1-i/6,1,0) for i in range(7)])
        for k in range(13):
            u=k/12
            ribs.rail(zinc,8,.031,lambda v:cover(u,v,.032))
            if k%3:continue
            q=.03+.94*u
            shade.rail(bright,8,.144,lambda v:cover(q,v,-.213))
            for v in [.198,.802]:
                a,b=path(q,v,-.32),cover(q,v,-.122)
                shade.rod(cool,a,b,.146,.121,8)
                for side in [-1,1]:
                    ribs.rod(bright,path(q,v,2.012),cover(q,v+.157*side,-.223),.073,.061,6)
                volume(-.12,3.076,[(x+a[0],0,z+a[2]) for x,z in [(-.141,-.141),(.141,-.141),(.141,.141),(-.141,.141)]])
            if k in [0,12]:continue
            for s in [-1,1]:
                d=q+.064*s
                for row in range(5):
                    v=.8+.012*(row-2)
                    ribs.rod(teak,path(d-.049,v,.527),path(d+.049,v,.527),.069)
                for e in [-1,1]:
                    a=path(d+e*.036,.8,.473)
                    ribs.rod(grate,(a[0],-.12,a[2]),a,.146,.126,6)
def render():
    from render import photography,camera
    line=Kit('Context / waterfront gallery',export=False)
    line.box(slate,0,-.146,0,183, .266,159)
    line.box(mist,0,-1.811,0,8900,.14,8900)
    line.finish();photography()
    points=[('lotus',(-121,14,-96),(0,26,0),33),('frp',(104,14,-97),(0,26,0),34),
            ('petals',(112,111,93),(0,23,0),42),('pond',(-45,3,34),(0,10,0),39)]
    cameraList=[(name,camera(name,a,b,f)) for name,a,b,f in points]
    scene.camera=cameraList[0][1]
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'ArtScience Museum.blend'),compress=True)
    names=next((s.split('=')[1].split(',') for s in sys.argv if s.startswith('--views=')),['lotus','frp','petals','pond'])
    for name,cam in cameraList:
        if name not in names:continue
        scene.camera=cam
        scene.render.filepath=str(out/('cycles-'+name+'.png'))
        bpy.ops.render.render(write_still=True)
podium(galleries());water_garden();belvederes()
export('museum')
if '--preview' in sys.argv or '--final' in sys.argv:render()
