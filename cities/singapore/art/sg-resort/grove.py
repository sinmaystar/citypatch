"""Gardens by the Bay • Supertree Grove, Silver and Golden Gardens.
The steel assemblies are instanced parts. All 18 frames and their landing
platforms share the same transforms and collision coordinates in the game.
"""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *
plan=json.loads((folder/'garden-survey.json').read_text())
trees=[
 (-2010.74,-767.68,50,22.66),(-1985.08,-810.04,44.8,17.8),(-2033.13,-728.02,42.19,17.46),
 (-2049.01,-807.11,41,16.1),(-2062.81,-774.02,39.5,14.1),(-1967,-774.02,40.8,15.6),
 (-2020.98,-821.84,41,14.7),(-1958.57,-828.25,38.8,13.4),(-1950.05,-795.1,39.1,14.1),
 (-2040.98,-697.14,39,14),(-1988.84,-736.18,40.8,13.5),(-1957.13,-746.57,39.6,13),
 (-2054.6,-1038.87,26,10.9),(-2078.18,-1034.81,26,10.5),(-2050.69,-1015.67,30,11.5),
 (-1816.09,-810.3,28,10.6),(-1793,-807.36,28,10.4),(-1806.17,-832.2,30,11.3)]
homes=[(x+2011,z+768,h,r) for x,z,h,r in trees]
members=[surface('Crown enamel • %d'%j,c,21,.314,.379) for j,c in enumerate([
 0x934866,0xAD6680,0x914462,0xA45978,0xBD7796,0x864059,0xBD688A,0x9B4D74])]
greenwall=[surface('Planted panel • %d'%j,c,22,.812) for j,c in enumerate([
 0x446A31,0x395731,0x45682E,0x274823,0x304F2C,0x385A31,0x536C2B,0x5A7532,0x424E2B])]
flowers=[surface('Bromeliad • %d'%j,c,0,.578) for j,c in enumerate([0xC4484A,0xE4AC54,0xB24A69,0x922842,0xEACD9D])]
deck=surface('Skyway painted steel',0xF2B43B,0,.349,.25)
light=surface('Golden balustrade',0xFDBA32,2,.375,.26)
outer=surface('Hollow orange channel',0xBD6B23,0,.428,.203)
walk=surface('Open steel grating',0x9D7949,23,.439,.325)
carbon=surface('Photovoltaic backs',0x4D4343,0,.451,.041)
pv=surface('Photovoltaic glass face',0x27353B,19,.242,.37)
bar=surface('Observatory lounge',0x25464A,16,.149,.44)
frame=surface('Gallery support',0x323B39,2,.314,.481)
post=surface('Skyway posts',0x79644C,2,.27,.54)
wall=surface('Concourse concrete',0xB7A58C,13,.551,.126)
insignia=surface('Canopy marker',0x3F3C38,2,.511,.224)
station=surface('Brushed lift doors',0x87908B,14,.39,.51)
memberships=[];elevators=[]
def polar(r,h,a,x=0,z=0):return (x+r*cos(a),h,z+r*sin(a))
def volume(lo,hi,pts):
    barriers.append([round(lo,3),round(hi,3),[[round(x,3),round(z,3)] for x,y,z in pts]])
def disk(x,z,r,lo,hi,n=19):
    volume(lo,hi,[polar(r,0,tau*i/n,x,z) for i in range(n)])
def section(k):
    return [(50,22.66,4.889,26),(43,17.67,3.364,22),(40,14.31,2.872,19)][k]
def radius(k,u):
    h,r,b,n=section(k)
    return b*(.939+.653*(max(0,1-2.34*u))**2+.396*u**5+
                       .218*max(0,(u-.36)*2.07)**2)
def steelwork(k):
    h,r,b,n=section(k)
    title='G'+str(k)
    frame=Kit(title+' / painted radial tubes, planter and concrete core')
    lacing=Kit(title+' / forked tubes, photovoltaic crown and tension ties',849,False)
    details=Kit(title+' / gussets, climbing wires and up-lights',352,False)
    petals=Kit(title+' / planters and bromeliad bracts',159,False)
    def bark(u,v,spread=0):
        a=tau*u
        t=.018+.708*v
        R=radius(k,t)+spread+.084*sin(13*a+4*v)+.109*sin(7*a+v*22)
        return polar(R,t*h,a)
    def coat(u,v):
        i=int((sin(u*18.782+v*17)+sin(v*31+u*12))*.71+noise(117*u+51*v)*5.836+1.15)
        return greenwall[i%len(greenwall)]
    # A tapering concrete core carries the steelwork and sits behind the
    # planted panels. Each radial bay has one primary stem. The branching
    # loads return to the same node at the adjacent bay.
    frame.rod(shade,(0,.063,0),(0,h*.764,0),b*.943,b*.912,18,True)
    frame.patch(coat,26,16,bark)
    frame.rod(wall,(0,-.298,0),(0,.724,0),1.682*b,1.683*b,32,True)
    frame.rod(slate,(0,.717,0),(0,.834,0),1.708*b,1.708*b,32,True)
    frame.rod(shade,(0,.82,0),(0,.929,0),1.631*b,1.626*b,30,True)
    cap=[12.39,7.78,6.098][k]
    frame.rod(carbon,(0,h*.703,0),(0,h*.884,0),b*1.038,cap*.764,26)
    frame.rod(carbon,(0,h*.879,0),(0,h*.929,0),cap*.761,cap,26,True)
    frame.rod(members[2],(0,h*.926,0),(0,h*.937,0),cap*1.013,cap*.994,26,True)
    for j in range(36):
        q=tau*j/36
        lacing.rod(steel,polar(b*1.124,h*.705,q),polar(cap*.778,h*.884,q),.077,.069)
    for i in range(3):
        v=i/3
        details.rail(steel,24,.088,lambda q:polar(mix(b*1.092,cap*.789,v),h*mix(.721,.884,v),q*tau))
    if k!=0:
        def roof(u,v):return polar(.491+(cap-.56)*v,h*(.952-.014*v),u*tau)
        frame.patch(pv,24,2,roof,False)
        frame.rod(carbon,(0,h*.949,0),(0,h*.958,0),.649,.594,12,True)
        for j in range(24):
            lacing.rod(steel,roof(j/24,.04),roof(j/24,1),.046)
        for j in range(1,3):
            details.rail(aluminium,24,.046,lambda u:roof(u,j/3))
    for i in range(n):
        a=tau*(i+.5)/n
        c=members[(i+3*k+int(2*noise(3*i)))%8]
        # A shallow helical lean lower down and a widely opened reverse
        # curve at the shoulder produce the funnel-shaped negative space.
        def stem(t,offset=0):
            drift=.069*sin(t*pi*1.87)+.046*sin(a*3+.6)*t
            R=radius(k,min(t,.68))+.275
            return polar(R,t*h,a+drift+offset)
        def branch(v,shift=0,scale=1):
            v=clamp(v)
            rise=(.546+.426*(1-(1-v)**1.69))+.015*v*sin(3*a)
            R=mix(radius(k,.546)+.286,r,v**1.709)*scale
            drift=.042*sin(a*3+.6)-.088*sin(v*4.21)
            return polar(R,rise*h,a+shift+drift)
        foot=stem(.021)
        waist=stem(.256)
        shoulder=branch(0)
        frame.rod(c,foot,waist,.163,.134,5)
        frame.rod(c,waist,shoulder,.141,.183,5)
        p0=shoulder
        for j in range(1,6):
            t=j/5
            p1=branch(t,.024*t)
            frame.rod(c,p0,p1,.211-.083*t,.192-.097*t,5)
            p0=p1
        ankle=stem(.087)
        lacing.rod(c,ankle,stem(.238,-tau/n),.079,.062,4)
        lacing.rod(c,waist,stem(.379,tau/n),.081,.076,4)
        lacing.rod(c,stem(.379),branch(.289,-tau/n),.117,.089,4)
        for s in [-1,1]:
            fork=branch(.378)
            spur=branch(.721,.196*s,.921)
            end=branch(.951,.329*s,1.051)
            frame.rod(c,fork,spur,.152,.119,4)
            frame.rod(c,spur,end,.132,.091,4)
            lacing.rod(c,branch(.575),branch(.822,.311*s,.978),.089,.077,4)
            lacing.rod(c,branch(.765),branch(.926,.213*s,.922),.078,.058,4)
            lacing.rod(c,spur,branch(.883,.523*s,.81),.081,.056,4)
            lacing.rod(c,branch(.621),branch(.947,.479*s,.729),.073,.059,4)
            details.rod(c,branch(.497,.123*s),branch(.846,.711*s,.808),.056,.038,3)
            details.rod(c,spur,branch(.984,.126*s,.844),.05,.036,3)
            details.rod(bronze,branch(.668,.17*s),branch(.979,.352*s,.728),.041,.028,3)
            details.rod(c,branch(.914,.238*s,.811),end,.063,.047,4)
        inner=polar(cap*.813,h*.883,a+.261)
        lacing.rod(members[5],branch(.834,-.116),inner,.099,.123,4)
        lacing.rod(c,branch(.992,.285),polar(cap*.866,h*.912,a-.331),.078,.091,4)
        for j in range(4):
            aa=a+(j*.25-.375)*tau/n
            details.rod(post,polar(radius(k,.07),.07*h,aa),polar(radius(k,.612),h*.612,aa+.093),.026,.023,3)
        for p in [branch(.4,.0096),branch(.8,.0192)]:
            x,y,z=p
            details.rod(jamb,(x,y-.151,z),(x,y+.05,z),.142,.126,6)
            details.rod(lamp,(x,y+.049,z),(x,y+.109,z),.112,.113,6,True)
    for j in range(5):
        v=.06+j*.198
        details.rail(steel,26,.053,lambda u:bark(u,v,.022),3)
    # Rosettes break out of the low-frequency planted surface. The wind-
    # animated full foliage uses the same tropical atlas as the streets.
    for j in range(89 if k==0 else 53):
        u,v=noise(j+61*k),noise(j*5.311+k)*.966
        a=u*tau
        x,y,z=bark(u,v,.354)
        p=pivot(x,y,z,a)
        tint=flowers[(int(noise(j)*7)+j)%len(flowers)]
        for q in range(9):
            b=q*2.4
            t=.334+.151*noise(q+j*7)
            def pt(dist,offset,high):
                return p(.62*dist+.219*high,high+.41*dist*sin(b),dist*cos(b)+offset)
            col=tint if q<5 else leaf
            petals.polygon(col,pt(.0,0,.0),pt(t*.64,-.079,.139),pt(t,.0,.297+.168*noise(37*q+j)),pt(t*.6,.061,.218))
aluminium=surface('PV support rails',0xA7A498,2,.338,.412)


def landscape():
    # Each prototype is built in its own local frame. The same instance
    # table drives the game and the verification scene, including the gold
    # and silver groves away from the central group.
    for j,(x,z,H,R) in enumerate(homes):
        kind=0 if j==0 else 1 if j<=2 else 2
        h,r,b,n=section(kind)
        turn=.077+j*2.119
        sw=R/r;sh=H/h
        memberships.append([kind,round(x,3),round(z,3),round(turn,5),round(sw,5),round(sh,5)])
        disk(x,z,b*1.683*sw,-.13,.822*sh)
        disk(x,z,radius(kind,.036)*sw,.813*sh,H*.109)
        disk(x,z,radius(kind,.121)*sw,H*.109,H*.212)
        disk(x,z,radius(kind,.315)*sw,H*.212,H*.651)
        if j!=0:
            disk(x,z,b*1.214*sw,.651*H,.856*H)
            disk(x,z,[0,7.764,6.087][kind]*sw,.856*H,.949*H)
        # The continuous felt backboard and irregular protruding rosettes
        # use different geometry. The latter have two pivot points per leaf.
        count=[387,271,197][kind]
        for i in range(count):
            y=.664+(.715*H-.843)*((i+.798*noise(i+11*j))/count)
            a=(i*2.39996+.41*noise(i*33+j)+turn)%tau
            if j<3:
                gate=[-1.57,1.57,0][j]
                if y<4.389 and cos(a-gate)>.853:continue
                if j>0 and 21.4<y<25.1 and cos(a-(1.571 if j==1 else -1.571))>.712:continue
            rr=radius(kind,y/H)*sw-.114+.287*noise(j*3+i*.338)
            w=.931+.592*noise(j+i*4)
            u,y,v=polar(rr,y,a,x,z)
            palms.append([round(u,3),round(y,3),round(v,3),5,round(w,3),round(1.158+.887*noise(i+j*3),3)])
        if j<12:
            for k in range(21):
                t=k*tau/21
                if j<3 and cos(t-[-1.571,1.571,0][j])>.82:continue
                a=b*1.694*sw+1.211*noise(k+j*19)
                sx,_,sz=polar(a,0,t,x,z)
                palms.append([round(sx,3),0,round(sz,3),5,.893,.924+.43*noise(j+k)])
def annulus(kit,c,x,z,y,a,b,start=0,end=tau,n=64):
    kit.patch(c,n,1,lambda u,v:polar(mix(a,b,v),y,mix(start,end,u),x,z))
def sidewall(kit,c,x,z,y,t,r,R,n=64):
    kit.patch(c,n,1,lambda u,v:polar(mix(r,R,v),mix(y,t,v),u*tau,x,z))
def circle_rail(main,fine,x,z,r,height,angle=None):
    n=56 if r<9 else 87
    def at(v,h,offset=0):return polar(r+offset,height+h,(angle or 0)+tau*v/n,x,z)
    for i in range(n):
        if angle is not None and (i<4 or i>=n-4):continue
        a,b=at(i,.006),at(i+1,.006)
        main.rod(post if angle is None else outer,a,at(i,1.197,.117),.058,.049,4)
        main.rod(edge if angle is None else light,at(i,1.197,.117),at(i+1,1.197,.117),.064,.064,5)
        fine.rod(deck,a,b,.083,.083,4)
        for k in range(1,6):
            h=k*.195
            fine.rod(cool,at(i,h,h*.09),at(i+1,h,h*.09),.022,.022,3)
        volume(height,height+1.19,[at(i,0,-.063),at(i+1,0,-.063),at(i+1,0,.116),at(i,0,.116)])
def lift(main,fine,id,level,theta,face,name):
    x,z,h,r=homes[id]
    p=pivot(x,level,z,theta)
    length=2.73 if id else 3.544
    back=face-length
    main.box(carbon,face-length*.5-.338,1.822,0,length-.626,3.703,3.637,p)
    main.box(station,face-.567,1.377,0,.132,2.747,2.209,p)
    main.box(brass,face-.439,1.073,0,.075,.088,2.213,p)
    main.box(slate,face-.173,.056,0,.716,.107,2.316,p)
    main.box(lamp,face-.237,2.701,0,.474,.058,2.118,p)
    number=len(elevators)
    elevators.append([list(p(face+.264,0,0)),[cos(theta+pi/2),sin(theta+pi/2)]])
    for s in [-1,1]:
        leaf=Kit('Grove lift '+str(number)+' / '+('left' if s<0 else 'right'),149,False)
        leaf.box(station,face+.008,1.378,s*.553,.132,2.752,1.103,p)
        leaf.box(frame,face+.076,1.378,s*.017,.037,2.748,.028,p)
        main.box(frame,face-.241,1.377,s*1.343,.841,2.743,1.058,p)
        main.box(ecru,face+.129,1.377,s*1.456,.293,2.741,.648,p)
        main.box(edge,face+.237,1.399,s*1.089,.139,2.765,.104,p)
        fine.box(steel,face+.296,1.18,s*1.447,.064,.362,.19,p)
        fine.rod(lamp,p(face+.328,1.182,s*1.447),p(face+.346,1.182,s*1.447),.057,.057,9,True)
    main.box(insignia,face+.169,3.071,0,.312,.659,3.817,p)
    main.box(steel,face-.576,3.482,0,2.568,.181,4.511,p)
    main.box(outer if id else zinc,face-.568,3.56,0,2.588,.054,4.565,p)
    main.box(lamp,face+.37,3.359,0,.161,.049,3.892,p)
    lettering.append([name,list(p(face+.349,3.066,0)),theta+pi/2,3.236,.287])
    volume(level,level+3.676,[p(back,0,-1.816),p(face+.223,0,-1.816),
                               p(face+.223,0,1.816),p(back,0,1.816)])
    if not level:
        main.box(slate,face+1.751,.032,0,4.167,.162,5.583,p)
        volume(0,.113,[p(face-.33,0,-2.791),p(face+3.834,0,-2.791),p(face+3.834,0,2.791),p(face-.33,0,2.791)])
        for s in [-1,1]:
            main.box(frame,face+2.704,.843,s*2.188,.402,1.661,.481,p)
            main.box(light,face+2.704,1.607,s*2.188,.414,.139,.512,p)
            fine.box(lamp,face+2.92,1.289,s*2.188,.049,.08,.263,p)
def observatory():
    x,z,h,r=homes[0]
    a=Kit('Observatory / panoramic steel lounge and overhead terrace')
    m=Kit('Observatory / leaning glazing, radiant seats and handrails',523,False)
    d=Kit('Observatory / wire ropes, pin lights and details',194,False)
    deckY=49.8
    a.rod(carbon,(x,40.75,z),(x,44.8,z),8.687,11.671,42,True)
    a.rod(bronze,(x,44.63,z),(x,45.139,z),11.823,12.155,42,True)
    a.rod(bar,(x,45.066,z),(x,49.317,z),11.852,12.774,67)
    a.rod(steel,(x,49.064,z),(x,49.693,z),13.156,13.563,64,True)
    a.rod(tile,(x,49.55,z),(x,deckY,z),13.553,13.488,64,True)
    for i in range(60):
        q=i*tau/60
        m.rod(sand,polar(11.989,45,q,x,z),polar(12.981,49.213,q,x,z),.098,.072,4)
        if i%3==0:
            m.rod(cool,polar(8.667,40.231,q,x,z),polar(11.951,45.02,q,x,z),.142,.14,4)
    for y,r in [(45.617,12.178),(46.857,12.429),(49.166,13.472)]:
        m.rail(bright,60,.085,lambda f:polar(r,y,f*tau,x,z))
    circle_rail(m,d,x,z,13.212,deckY)
    for j in range(11):
        t=tau*j/11+.029
        if cos(t+1.57)>.663:continue
        for lo,hi,R,mat in [(0,.47,7.74,cedar),(.47,.61,7.81,teak)]:
            annulus(m,mat,x,z,deckY+hi,R-.886,R,t,t+.434,10)
            for q in [R-.886,R]:
                m.patch(cedar,10,1,lambda u,v:polar(q,deckY+mix(lo,hi,v),t+.434*u,x,z))
            for q in [t,t+.434]:
                m.polygon(cedar,*[polar(rad,deckY+u,q,x,z) for rad,u in [(R-.886,lo),(R,lo),(R,hi),(R-.886,hi)]])
        for k in range(5):
            u,_,v=polar(6.37,deckY,t+k*.107,x,z)
            palms.append([u,deckY,v,5,.973,.791+.17*noise(j+k)])
    a.rod(slate,(x,deckY-.1,z),(x,deckY+.451,z),4.839,4.911,26,True)
    a.rod(frame,(x,deckY+.325,z),(x,deckY+3.463,z),4.563,4.455,31,True)
    a.rod(sand,(x,deckY+3.427,z),(x,deckY+3.676,z),4.786,4.703,31,True)
    disk(x,z,9.24,32.177,44.82);disk(x,z,12.46,44.817,49.424)
    disk(x,z,13.452,49.404,deckY,45);disk(x,z,4.556,deckY,deckY+3.624)
    lift(a,d,0,0,-pi*.5,8.623,'SUPERTREE OBSERVATORY')
    lift(a,d,0,deckY,-pi*.5,5.214,'GROUND FLOOR')
def skyway():
    main=Kit('OCBC Skyway / curved girder, station rings and golden wings')
    grid=Kit('OCBC Skyway / airfoil crossbeams, mesh fence and tensioners',488,False)
    fittings=Kit('OCBC Skyway / lights, bolts, swages and wiring',178,False)
    rows=plan['bridge']
    A=homes[2];B=homes[1]
    points=rows[17:36]
    def direction(origin,end):return atan2(end[1]-origin[1],end[0]-origin[0])
    a=direction(A,points[0]);b=direction(B,points[-1])
    for i,(x,z,h,r),foot,angle,top in [(2,A,0,a,-pi*.5),(1,B,pi*.5,b,pi*.5)]:
        # Inner ring is wide enough for the lift queue. The outer handrail
        # opens only at the connection to the suspended walkway.
        annulus(main,walk,x,z,21.981,3.23,7.49)
        annulus(main,outer,x,z,21.513,3.23,7.52)
        sidewall(main,deck,x,z,21.512,21.972,7.493,7.528)
        main.patch(light,48,1,lambda u,v:polar(mix(7.523,7.552,v),mix(21.935,22.073,v),angle+tau*(4+48*u)/56,x,z))
        circle_rail(main,fittings,x,z,7.467,22,angle)
        disk(x,z,7.512,21.513,22,46)
        for j in range(23):
            q=tau*j/23
            grid.rod(outer,polar(3.156,19.823,q,x,z),polar(7.344,21.577,q,x,z),.127,.105,4)
            grid.rod(light,polar(4.071,21.499,q,x,z),polar(7.506,21.499,q,x,z),.098,.073,4)
        lift(main,fittings,i,0,foot,6.043,'OCBC SKYWAY')
        lift(main,fittings,i,22,top,4.413,'GROUND FLOOR')
    def join(f,a):return (f[0]+7.467*cos(tau/14)*cos(a),f[1]+7.467*cos(tau/14)*sin(a))
    points=[join(A,a)]+points+[join(B,b)]
    def normal(i,side):
        left=direction(points[max(0,i-1)],points[i]) if i else direction(*points[:2])
        right=direction(points[i],points[i+1]) if i<len(points)-1 else left
        dx=cos(left)+cos(right);dz=sin(left)+sin(right)
        L=max(.01,hypot(dx,dz))
        return -dz*side/L,dx*side/L
    def pos(i,y,s=0):
        e,f=normal(i,s)
        if s and i in (0,len(points)-1):
            wing=7.467*sin(tau/14)
            width=wing*min(1,abs(s)/1.176)+max(0,abs(s)-1.176)
            e*=width/abs(s);f*=width/abs(s)
        return points[i][0]+e,22+y,points[i][1]+f
    for j in range(len(points)-1):
        def at(u,h,s=0):return blend(pos(j,h,s),pos(j+1,h,s),u)
        L=hypot(points[j+1][0]-points[j][0],points[j+1][1]-points[j][1])
        posts=max(1,round(L/1.611))
        main.polygon(walk,pos(j,-.015,-1.177),pos(j+1,-.015,-1.177),pos(j+1,-.015,1.177),pos(j,-.015,1.177))
        main.polygon(outer,pos(j,-.425,-1.202),pos(j+1,-.425,-1.202),pos(j+1,-.425,1.202),pos(j,-.425,1.202))
        volume(21.538,22,[pos(j,0,-1.166),pos(j+1,0,-1.166),pos(j+1,0,1.166),pos(j,0,1.166)])
        for s in [-1,1]:
            def side(u,h,shift=0):return at(u,h,s*(1.176+shift))
            main.polygon(deck,side(0,-.491),side(1,-.491),side(1,.084),side(0,.084))
            main.rod(light,side(0,.018,.029),side(1,.018,.029),.119,.119,4)
            main.rod(outer,side(0,-.397,.034),side(1,-.397,.034),.123,.123,4)
            main.rod(deck,side(0,1.217,.232),side(1,1.217,.232),.068,.068,5)
            grid.rod(sand,side(0,.867,.134),side(1,.867,.134),.041,.041,4)
            volume(22.01,23.19,[side(0,0,-.079),side(1,0,-.079),side(1,0,.099),side(0,0,.099)])
            for i in range(posts):
                u=i/posts
                main.rod(light,side(u,-.214),side(u,1.211,.232),.056,.055,5)
                grid.rod(post,side(u,-.159),side(u,.866,.135),.036,.031,4)
                grid.rod(light,side(u,-.313,.074),side((i+.5)/posts,.029,.067),.062,.049,4)
                grid.rod(light,side((i+.5)/posts,.029,.067),side((i+1)/posts,-.313,.074),.059,.061,4)
                for sub in range(3):
                    t=(i+(sub+.5)/3)/posts
                    fittings.rod(steel,side(t,.097,.013),side(t,1.115,.198),.014,.014,3)
            for i in range(1,8):
                grid.rod(cool,side(0,.146*i,.027*i),side(1,.146*i,.027*i),.018,.018,3)
        for i in range(posts):
            t=i/posts
            grid.rod(deck,at(t,-.454,-1.305),at(t,-.454,1.305),.103,.103,4)
    # Attach each stay to the nearest reinforced steel trunk. The
    # visible anchors are radial, with a darker sleeve at either end.
    for j in range(1,len(points)-1):
        for s in [-1,1]:
            x,y,z=pos(j,-.177,s*1.591)
            nx,nz=normal(j,s)
            mounts=[homes[t] for t in (0,1,2,3,4,6)
                    if (homes[t][0]-x)*nx+(homes[t][1]-z)*nz>2.092]
            if not mounts:continue
            X,Z,H,R=min(mounts,key=lambda p:(p[0]-x)**2+(p[1]-z)**2)
            q=atan2(z-Z,x-X)
            dest=polar(R*.176,H*.789,q+.062*s,X,Z)
            # The first few metres of every inclined stay must remain
            # outside the head clearance envelope of the curved span.
            def clear(v):
                u,_,w=blend((x,y,z),dest,v)
                for (x1,z1),(x2,z2) in zip(points,points[1:]):
                    dx=x2-x1;dz=z2-z1
                    t=clamp(((u-x1)*dx+(w-z1)*dz)/(dx*dx+dz*dz))
                    if hypot(x1+t*dx-u,z1+t*dz-w)<1.363:return False
                return True
            if not all(clear(i*.051) for i in range(6)):continue
            main.rod(light,pos(j,-.229,0),(x,y,z),.132,.121,5)
            main.rod(steel,(x,y,z),dest,.049,.043,4)
            grid.rod(cool,(x,y,z),blend((x,y,z),dest,.19),.081,.068,5)
            grid.rod(steel,(x,y,z),blend((x,y,z),dest,.066),.132,.081,6)
            fittings.rod(light,(x,y-.17,z),(x,y+.033,z),.183,.147,7,True)


def render():
    from render import photography,camera,planting
    # The same steel assemblies are reused for all three gardens, with
    # bronze or silver powder coating in the two smaller groups.
    silver=surface('Silver Garden trellis',0xCEC7BC,2,.298,.42)
    gold=surface('Golden Garden trellis',0xBE8A40,2,.314,.4)
    for prototype in batches:
        if not prototype.name.startswith(('G0 /','G1 /','G2 /')):continue
        number=int(prototype.name[1])
        obj=prototype.ob
        for j,(k,x,z,t,w,h) in enumerate(memberships):
            if k!=number:continue
            clone=obj.copy()
            for collection in obj.users_collection:collection.objects.link(clone)
            clone.name='Tree %02d / '%(j+1)+prototype.name.split(' / ')[1]
            clone.location=(x,-z,0);clone.rotation_euler.z=-t;clone.scale=(w,w,h)
            if j>=12:
                for index,p in enumerate(prototype.lookup):
                    if p in members:
                        slot=clone.material_slots[index]
                        slot.link='OBJECT';slot.material=materials[silver if j<15 else gold]
        obj.hide_render=True;obj.hide_set(True)
    planting()
    ctx=Kit('Context / ceremonial lawn and paving',export=False)
    ctx.box(vines,0,-.11,0,8400,.188,8400)
    ctx.rod(tile,(0,-1.56,0),(0,-.008,0),59,59,64,True)
    ctx.finish();photography()
    points=[('grove',(67,10,8),(-19,26,-14),64),
            ('gg',(-13,121,189),(26,23,-51),45),
            ('trunks',(-7.6,2.26,46.5),(-17,13,39),68),
            ('walkway',(-39.67,23.71,5.21),(-35,24,-17),55),
            ('groveGate',(-12.29,1.866,39.98),(-22,2.15,39.98),52),
            ('rose',(19.4,13.6,-8),(1,31,1),53)]
    cams=[(name,camera(name,a,b,f)) for name,a,b,f in points]
    scene.camera=cams[0][1]
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Supertree Grove.blend'),compress=True)
    names=next((s.split('=')[1].split(',') for s in sys.argv if s.startswith('--views=')),['grove','gg','trunks','walkway'])
    for name,cam in cams:
        if name not in names:continue
        scene.camera=cam;scene.render.filepath=str(out/('cycles-'+name+'.png'))
        bpy.ops.render.render(write_still=True)
for k in range(3):steelwork(k)
landscape();observatory();skyway()
export('grove',extra={'assemblies':memberships,'elevators':elevators})
if '--preview' in sys.argv or '--final' in sys.argv:render()
