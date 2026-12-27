# The fourth-storey green. Mounded turf and low rope borders are separate
# from the pedestrian strip; each fall of ground has physical contours.
roofEdge=Kit('Terrace / planted courts',261)
client=Kit('Terrace / wayfinding and fittings',128,False)
ash=surface('Fair-faced concrete',0xBBB7AF,26)
grey=surface('Grey cast basalt',0x969392,26)
glint=surface('Short-pile mat',0x819054,46)
tower=surface('Signal red',0x9B3B29,2)
sprig=surface('Pale shrub',0x7D913F,46)
mulch=surface('Moist soil',0x4D4131,12)
straw=surface('Mown verge',0xA8AC83,46)
def mound(x,z,rx,rz,h,O=0,mat=grass,rich=1,base=T):
    p=pivot(x,base,z,O)
    def location(a,s):
        f=s*(1+.051*cos(3*a+x)+.034*sin(5*a+z))
        y=(1-s*s)**2*h*(1+.148*s*sin(2*a)+.242*s*cos(a+.5))+.086
        return p(rx*f*cos(a),y,rz*f*sin(a))
    N=23
    garden.patch(mat,N,6,lambda a,v:location(tau*a,1-v))
    for j in range(4):
        top=.082+h*(1-((j+.69)/4)**2)**2
        foot=[XZ(location(tau*i/15,(j+1)/4)) for i in range(15)]
        hard(foot,base,base+top)
    def rim(a,k=0):
        X,y,Z=location(a*tau,1)
        return X,y+k,Z
    garden.patch(under,N,1,lambda t,v:rim(t,-.119*(1-v)))
    if rich:
        perimeter=pi*(rx+rz)
        N=max(8,round(perimeter/2.73))
        for j in range(N):
            a=rim(j/N,.562);b=rim((j+1)/N,.562)
            client.rod(teak,rim(j/N,-.03),a,.038,.03,sides=5)
            m=blend(a,b,.5)
            client.rod(pale,a,(m[0],m[1]-.029,m[2]),.011)
            client.rod(pale,b,(m[0],m[1]-.029,m[2]),.011)
            if j%5==2:
                client.rod(steel,rim(j/N,.452),rim(j/N,.587),.056,sides=6)
                client.rod(warm,rim(j/N,.525),rim(j/N,.576),.059,sides=6)
    # Bedding islands with visible mulch, underplanting and the slim young
    # trees in the height and density range seen on the official terrace.
    points=([(1.507,.49),(4.331,.493),(.271,.512)] if rx*rz>62 else [(1.04,.24),(3.721,.59)] if rx*rz>20 else [(1.54,.327)]) if rich else []
    for ix,(angle,s) in enumerate(points):
        X,y,Z=location(angle+x*.435,s)
        a=noise(X+Z+ix)
        tree(X,Z,.197+.086*a,.317+.124*a,y,1)
        r=min(rx*.46,rz*.54,1.57)
        garden.cap(mulch,oval(X,Z,r,r*.81,12),y+.011)
        for j in range(5):
            t=j*1.26+angle
            tree(X+.83*r*cos(t),Z+.669*r*sin(t),.576+.251*noise(j+x),.655+.423*noise(j+z),y-.053,5)
def walk(pts,width):
    segments=max(1,round(sum(hypot(a[0]-b[0],a[1]-b[1]) for a,b in zip(pts,pts[1:]))/2.66))
    def q(t,u,k=0):
        x,z=spline(pts,t)
        a,b=spline(pts,clamp(t-.001))
        c,d=spline(pts,clamp(t+.001))
        gain=u/max(.001,hypot(c-a,d-b))
        return (x+(d-b)*gain,T+.037+k,z-(c-a)*gain)
    for j in range(segments):
        for n in range(2):
            a=(j+.013)/segments;b=(j+.987)/segments
            l=-width*.5 if not n else .021;r=-.021 if not n else width*.5
            garden.polygon([ash,dust,ash,ash,grey,ash,ash][(j+n*3)%7],q(a,l),q(a,r),q(b,r),q(b,l))
        for s in (-1,1):
            A=q(j/segments,s*width*.5);B=q((j+1)/segments,s*width*.5)
            roofEdge.rod(grey,A,B,.056)
            if j%4==3:
                x,y,z=q((j+.52)/segments,s*(width*.5+.16))
                client.rod(bronze,(x,T,z),(x,y+.342,z),.066,.049,sides=6)
                client.rod(warm,(x,y+.231,z),(x,y+.306,z),.068,sides=6)
def roofTerrace():
    # Southern belvedere, planted central aisle and raised ventilation rooms.
    walk([(24.46,-43.74),(22.756,-24.01),(20.21,-12.27),(8.48,-5.96),(-2.944,-2.166),(-6.31,8.63),(-6.75,18.14),(-2.824,28.53),(-4.176,41.1),(-16.312,50.176),(-24.763,54.676)],3.941)
    walk([(36.55,-44.84),(40.225,-31.16),(39.76,-19.5),(46.28,-7.48),(51.75,4.57),(51.6,18.34),(51.327,33.33)],3.885)
    mound(6.94,14.16,9.083,13.83,.945,-.176,glint)
    mound(-13.54,31.67,6.7,11.049,.735,.589)
    mound(-28.43,48.41,9.611,3.65,.684,-.201,grass)
    mound(-11.647,-6.414,7.738,4.155,.911,-.422)
    mound(3.664,-14.958,6.473,3.831,.637,.154,glint)
    mound(18.734,-26.571,2.549,8.415,.573,.167)
    mound(10.747,27.836,4.51,2.135,.412,.025,glint)
    mound(59.724,5.085,5.614,16.266,.703,.062)
    mound(53.154,-29.427,10.086,15.768,1.06,-.376,glint)
    mound(46.916,23.337,2.846,7.863,.581,.286,grass)
    mound(29.751,-57.646,9.42,4.378,.658,.166)
    # A gently raked glass scoop and the boxy ventilators on the service side.
    for x,z,a in [(2.934,27.754,.035),(21,-55.381,1.37),(58.651,27.354,-.614)]:
        p=pivot(x,T,z,a)
        hard(ring(p,0,0,3.312,1.669),T,T+1.79)
        for s in (-1,1):
            end=s*.809
            garden.polygon(bronzeGlass,p(-1.627,.025,end),p(-1.627,.953,end),p(1.627,1.815,end),p(1.627,.025,end))
            roofEdge.rod(jamb,p(-1.657,.973,end),p(1.657,1.842,end),.054)
            roofEdge.rod(jamb,p(0,0,end),p(0,1.375,end),.045)
            q=1.627*s
            garden.polygon(bronzeGlass,p(q,.02,-.821),p(q,1.385+s*.431,-.821),p(q,1.385+s*.431,.821),p(q,.02,.821))
        garden.polygon(mist,p(-1.627,.966,-.819),p(-1.627,.966,.819),p(1.627,1.825,.819),p(1.627,1.825,-.819))
    for x,z,w,d,O in [(-37.04,47.22,7.914,3.752,-.4),(48.96,-48.18,14.59,8.362,.364),(23.351,-34.242,3.86,7.739,0)]:
        p=pivot(x,T,z,O)
        pad(garden,zinc,0,0,w,d,0,3.159,p,False)
        hard(ring(p,0,0,w,d),T,T+3.159)
        for j in range(12):
            for s in (-1,1):roofEdge.box(steel,0,.215+j*.25,s*d*.5,w,.044,.139,p)
    # Benches and original abstract waymarkers on low timber plinths.
    for x,z,o in [(-8.32,10.448,pi*.5),(-9.02,19.081,pi*.5),(-18.953,44.73,pi+.47),(-19.81,52.133,pi+.161),(4.935,29.622,pi-.051),(14.331,-13.11,-1.94),(37.576,-27.111,-1.56),(45.22,-12.89,1.17),(54.973,24.74,1.573),(62.04,31.2,pi)]:
        chair(x,T,z,o)
    p=pivot(-11.39,T,14.762,.153)
    pad(garden,teak,0,0,3.612,2.211,0,.149,p,False)
    hard(ring(p,0,0,3.612,2.211),T,T+.154)
    for j in range(3):
        X=j*.529-.71
        a=p(X,.154,.077);b=p(X+.307,2.836-j*.366,-.183)
        garden.rod([tower,ochre,brass][j],a,b,.211,.123,sides=5,caps=True)
        hard(oval(a[0]+.137,a[2],.266,.241,6),T,T+2.236)
    for i in range(5):roofEdge.rod(bronze,p(-.61+i*.054,.534+i*.327,.342),p(.687+i*.054,.555+i*.327,.282),.026)
    # Non-animated signs stand outside the walking width of each landing.
    for x,z,a,label in [(26.037,-41.181,pi,'←  Marina Bay  ·  Roof Terrace'),(35.087,-42.086,.05,'L1    Concourse  ↓'),(-4.443,3.71,pi,'←  Skyline  ·  Viewing Deck')]:
        p=pivot(x,T,z,a)
        roofEdge.box(way,0,.94,0,2.13,.461,.104,p)
        for s in (-.917,.917):roofEdge.box(steel,s,.486,0,.066,.966,.075,p)
        sign(label,p,.944,-.071,1.978,.198,a,style='guide')
        sign('L4  /  Roof Terrace',p,.944,.071,1.889,.198,a+pi,style='guide')
    # Hide the back of house at the roof edge with a glazed service room.
    pad(garden,bronzeGlass,62.69,31.056,8.74,5.25,T,T+3.42)
    garden.box(bone,62.69,T+3.471,31.056,9.069,.224,5.53)
roofTerrace()

