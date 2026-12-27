"""Singapore Flyer • Raffles Avenue terminal, observation wheel and capsule.

Scene origin and bearings are taken from the long OSM wheel strip. Rotor
and pods are authored about their own pivots. Runtime and Cycles use the
same transformed meshes. Distances are in metres.
"""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *
survey=json.loads((folder/'flyer-survey.json').read_text())
F=survey['settings']
h=F['hub'];R=F['radius'];n=F['count'];step=tau/n
yFloor=F['floor'];height=F['platform'];lane=F['lane']
fibreglass=surface('Ivory composite',0xE6E9E1,0,.36,.082)
post=surface('Structural steel',0xD3DBD9,2,.297,.382)
aluminium=surface('White enamel',0xF4F2E9,0,.331,.167)
cable=surface('Galvanised wire',0xA2ABA8,2,.312,.453)
iron=surface('Stair stringer',0x596663,2,.381,.422)
panel=surface('Ticketing hall glass',0x324B4C,16,.186,.419)
pod=surface('UV filter glazing',0x34535B,24,.14,.43)
podSkirt=surface('Capsule / anodised lower cladding',0x718489,2,.31,.48)
line=surface('Anthracite elastomer',0x242B2D,0,.535,.148)
scarlet=surface('Signal red enamel',0xB4382B,0,.332,.256)
leather=surface('Brick red leather',0x9B4536,0,.622,.082)
shell=surface('Biscuit leather',0xC59568,0,.573,.029)
rubber=surface('Resilient black flooring',0x434444,25,.642,.032)
mat=surface('Stair tread',0x5C6260,25,.581,.224)
led=surface('Cool white light',0xDFEBEF,7,.368,.058)
glow=surface('Amber warning light',0xF4AE48,7,.391,.114)
face=surface('Incised ticketing sign',0x183D40,2,.376,.423)
walk=surface('Clear laminated glass',0x81A5A8,19,.168,.336)
glass=surface('Canopy glazing',0x5A7272,19,.168,.336)
def volume(lo,hi,ring):
    barriers.append([round(lo,3),round(hi,3),[[round(x,3),round(z,3)] for x,y,z in ring]])
def solid(x1,x2,z1,z2,low,high):
    volume(low,high,[(x1,0,z1),(x1,0,z2),(x2,0,z2),(x2,0,z1)])
def polar(t,r,z=0):return (r*sin(t),-r*cos(t),z)
def ring(batch,c,z,r,width,lo=0,hi=tau,steps=48,sides=7):
    batch.patch(c,steps,sides,lambda u,v:polar(mix(lo,hi,u),r+width*cos(tau*v),z+width*sin(tau*v)))
def rotor():
    rim=Kit('Rotor / twin 864mm chords and spoke cables',0,False)
    truss=Kit('Rotor / ladder web and passenger bearings',1495,False)
    bolt=Kit('Rotor / drive rail, adjusters and clevises',431,False)
    # The 138 m rim is a two-dimensional ladder truss, with 112 cable
    # spokes. At the spindle, half the near-side spokes cross to the far
    # flange to counter lateral motion in the rim.
    rim.rod(post,(0,0,-7.653),(0,0,7.653),2.186,2.186,24)
    for s in [-1,1]:
        z=7.927*s
        rim.rod(steel,(0,0,6.782*s),(0,0,7.481*s),2.361,3.787,28)
        rim.rod(post,(0,0,7.44*s),(0,0,8.19*s),3.845,3.824,32,True)
        ring(truss,zinc,z,3.673,.285,steps=56)
        ring(rim,aluminium,s*2.637,69,.432,steps=168,sides=8)
        ring(truss,steel,s*2.992,68.639,.111,steps=140,sides=5)
        ring(bolt,edge,s*2.722,69.459,.111,steps=140,sides=4)
        for j in range(n):
            t=step*j
            for k in range(2):
                a=t+k*step*.5
                flange=polar(a+.031*s,3.511,z*(1 if k==1 else -1))
                shoe=polar(a,68.871,2.637*s)
                rim.rod(cable,flange,shoe,.066,.059,4)
                truss.rod(steel,flange,blend(flange,shoe,.026),.224,.115,5)
                truss.rod(steel,shoe,blend(shoe,flange,.021),.207,.105,5)
                bolt.rod(jamb,blend(shoe,flange,.018),blend(shoe,flange,.025),.177,.156,6)
                bolt.rod(pearl,blend(shoe,flange,.022),blend(shoe,flange,.024),.181,.171,6)
            # A rigid yoke joins the chords to a circular bearing around
            # the cabin. The capsule inside it counter-rotates independently.
            centre=polar(t,R,2.637*s)
            for q in [-1,1]:
                j0=polar(t+q*.0437,69.031,s*2.637)
                # End the press-formed yokes on the OUTSIDE of the 2.11 m
                # bearing. The tapered sleeve stays clear of the cabin at
                # every angle as the glass is counter-rotated inside it.
                j1=polar(t+q*.0244,71.115,s*2.637)
                rim.rod(aluminium,j0,j1,.428,.376,6)
                truss.rod(post,j0,polar(t,70.96,s*2.637),.208,.113,5)
                stop=polar(t+q*.0196,71.541,s*2.637)
                truss.rod(zinc,j1,stop,.216,.144,6)
                bolt.rod(line,blend(j0,j1,.26),blend(j0,j1,.32),.441,.431,6)
            def loop(r,a,b):
                return (centre[0]+r*cos(a),centre[1]+r*sin(a),centre[2]+b)
            truss.patch(fibreglass,24,1,lambda a,b:loop(2.114,tau*a,(b-.5)*.247))
            for q in [-1,1]:
                truss.patch(post,24,1,lambda a,b:loop(1.948+.165*b,tau*a,q*.1235))
                bolt.rod(steel,polar(t,69.197,s*2.631),polar(t,69.652,s*2.631),.583,.501,8,True)
    for i in range(n*3):
        t=i*step/3
        u=t+step/3
        rim.rod(post,polar(t,69,-2.634),polar(t,69,2.634),.208,.208,5)
        truss.rod(zinc,polar(t,69,2.634),polar(u,69,-2.634),.119,.119,4)
        truss.rod(post,polar(t,69,-2.634),polar(u,69,2.634),.133,.133,4)
        if i%3==0:bolt.rod(steel,polar(t,68.616,-2.963),polar(t,68.616,2.963),.156,.156,5)
def towers():
    mast=Kit('Flyer / 85 m struts and main anchor groups')
    fittings=Kit('Flyer / bearing housings, hinge plates and tension shoes',643)
    small=Kit('Flyer / collars and terminal piles',276,False)
    mast.rod(aluminium,(0,h,-12.625),(0,h,12.625),1.3,1.3,29,True)
    for s in [-1,1]:
        leg=(0,4.883,12.55*s);head=(0,h,11.481*s)
        mast.rod(slate,(0,-.64,leg[2]),leg,2.013,1.923,18,True)
        mast.rod(post,leg,head,1.425,1.425,16,True)
        mast.rod(steel,(0,h,9.655*s),(0,h,12.171*s),3.147,3.129,29,True)
        mast.rod(post,(0,h,11.937*s),(0,h,12.72*s),3.271,2.892,32,True)
        mast.rod(fibreglass,(0,h,12.712*s),(0,h,12.811*s),2.792,2.733,32,True)
        mast.rod(scarlet,(0,h,12.811*s),(0,h,12.891*s),1.274,1.274,28,True)
        mast.rod(bright,(0,h,12.89*s),(0,h,12.93*s),.588,.588,20,True)
        solid(-1.437,1.437,leg[2]-1.578,leg[2]+1.578,-.09,90)
        solid(-3.106,3.106,-12.72,12.72,86.827,93.12)
        for j in range(9):
            a=j/9
            fittings.rod(steel,blend(leg,head,a),blend(leg,head,a+.0067),1.484,1.465,16)
            small.rod(aluminium,blend(leg,head,a+.004),blend(leg,head,a+.006),1.514,1.498,16)
        # Four stay groups of six strands each. Upper anchors are combs,
        # with one distinct clevis for each of the 24 supporting cables.
        for q in [-1,1]:
            for j in range(6):
                x=q*(37.1+(j-2.5)*.933)
                z=s*(21.61+(j-2.5)*.86)
                a=(x,.404,z)
                b=(q*(.683+j*.267),h+1.449-j*.315,s*(11.602+.139*j))
                mast.rod(cable,a,b,.074,.073,4)
                fittings.rod(steel,a,blend(a,b,.082),.239,.149,6)
                fittings.rod(steel,b,blend(b,a,.034),.215,.159,6)
                small.rod(jamb,blend(a,b,.071),blend(a,b,.079),.219,.205,6)
                fittings.rod(wall,(x,-.377,z),blend(a,b,.024),.483,.379,8,True)
    # The static envelope of the moving outer rail. Flights can pass
    # through the open hub area without hitting the old solid OSM disc.
    for j in range(44):
        u=(j/44*2-1)*74.863
        v=((j+1)/44*2-1)*74.863
        a=sqrt(max(0,74.994**2-min(abs(u),abs(v))**2))
        b=sqrt(max(0,68.072**2-max(abs(u),abs(v))**2))
        solid(u,v,-3.61,3.61,h+b,h+a)
        solid(u,v,-3.61,3.61,h-a,h-b)
wall=surface('Pile cap',0xA69A8D,12)
def capsule():
    trim=Kit('Capsule / painted hoops and composite shell',0,False)
    close=Kit('Capsule / black glazing beads and external shoes',356,False)
    panes=Kit('Pod / sealed exterior glazing',0,False)
    interior=Kit('Pod fittings / aisle and handrails',317,False)
    def barrel(t,z,r=1.923):return (r*sin(t),-r*cos(t),z)
    # 7 m long air-conditioned cabins rotate around the short axis through
    # two independent rollers in the support yokes. Their floors remain level.
    trim.patch(podSkirt,12,1,lambda u,v:barrel((u-.5)*1.78,6.879*(v-.5),1.95))
    trim.patch(fibreglass,7,1,lambda u,v:barrel(pi+(u-.5)*1.29,6.879*(v-.5),1.95))
    for s in [-1,1]:
        panes.patch(pod,13,1,lambda u,v:barrel(s*(.892+u*1.622),6.794*(v-.5)))
        panes.patch(pod,26,1,lambda u,v:barrel(tau*u,3.454*s,1.759*v))
        # A shallow sill and dark gasket divide the tinted curved glass
        # from the metal skirt. The rider's separate inner pane stays clear.
        trim.patch(bright,2,1,lambda u,v:barrel(s*(.825+.041*u),6.797*(v-.5),1.973))
        trim.patch(line,1,1,lambda u,v:barrel(s*(.866+.031*u),6.797*(v-.5),1.969))
        trim.patch(aluminium,26,1,lambda u,v:barrel(tau*u,s*(3.302+.178*v),1.958-.14*v))
        trim.patch(bright,26,1,lambda u,v:barrel(tau*u,s*3.483,1.708+.112*v))
        for t in [.892,2.473]:
            close.rod(line,barrel(s*t,-3.327,1.938),barrel(s*t,3.327,1.938),.052,.052,5)
        for t in [1.161,2.636]:
            trim.patch(post,23,1,lambda u,v:barrel(tau*u,s*(t+.128*(v-.5)),1.963))
            close.patch(line,23,1,lambda u,v:barrel(tau*u,s*(t+.202*(v-.5)),1.931))
        interior.rod(post,(s*1.535,-.454,-3.293),(s*1.535,-.454,3.293),.047,.047,5)
        interior.rod(sand,(s*1.512,-.855,-3.293),(s*1.512,-.855,3.293),.038,.038,4)
        z=s*3.495
        for q in [-1,1]:
            interior.box(post,q*.851,-.119,z,.097,2.708,.079)
            interior.box(line,q*.791,-.112,z+s*.035,.034,2.551,.044)
            interior.box(edge,q*.092,-.276,z+s*.046,.029,.519,.069)
        interior.box(bright,0,-.059,z,.065,2.663,.079)
        interior.box(fibreglass,0,1.217,z,1.893,.217,.106)
        interior.box(steel,0,-1.433,z,1.804,.112,.089)
        interior.box(steel,0,-.461,z,1.642,.069,.066)
        interior.box(scarlet,.704,.896,z+s*.039,.196,.142,.047)
        interior.box(led,.704,.902,z+s*.071,.136,.041,.023)
        ring(interior,line,z,1.678,.036,steps=26,sides=4)
    for j in [-2,-1,0,1,2]:
        interior.box(shell if j%2 else leather,0,-.997,j*.741,.619,.129,.718)
    interior.box(rubber,0,yFloor-.058,0,2.657,.116,6.717)
    trim.box(post,0,1.852,0,1.315,.218,4.58)
    trim.box(steel,0,-1.823,0,1.842,.284,4.78)
    close.box(fibreglass,0,1.955,0,1.316,.166,3.873)
    for j in range(13):
        close.box(steel,0,2.044,-1.724+j*.284,.989,.033,.113)


def cabin():
    inside=Kit('Cabin / brushed hoops, bench and partition',0,False)
    detail=Kit('Cabin / conditioner, kickplate and perforated floor',0,False)
    view=Kit('Cabin / viewing glass',0,False)
    def arc(t,z,r):return (r*sin(t),-r*cos(t),z)
    # Thermal shell. Keep the central sightline clean and preserve the
    # curved ends. The lower pane continues below the handrail.
    inside.box(rubber,0,yFloor-.074,0,2.72,.148,6.982)
    inside.box(fibreglass,0,1.633,0,1.853,.143,6.793)
    inside.patch(fibreglass,15,1,lambda u,v:arc(pi+(u-.5)*1.547,6.778*(v-.5),1.862))
    for s in [-1,1]:
        view.patch(walk,18,1,lambda u,v:arc(s*(.72+1.736*u),6.846*(v-.5),1.913))
        inside.rod(edge,(1.547*s,-.448,-3.213),(1.547*s,-.448,3.213),.039,.039,9,True)
        inside.rod(sand,(1.547*s,-.859,-3.214),(1.547*s,-.859,3.214),.022,.022,7)
        inside.rod(cool,(1.328*s,yFloor+.05,-3.41),(1.328*s,yFloor+.05,3.41),.052,.052,7)
        inside.rod(smoke,(1.246*s,1.314,-3.351),(1.246*s,1.314,3.351),.049,.049,8)
        inside.box(steel,s*.823,1.513,0,.17,.124,6.634)
        detail.box(led,s*.756,1.454,0,.043,.016,6.541)
        for j in range(5):
            detail.box(line,s*(.094+.066*j),1.556,0,.037,.018,5.797)
        for j in range(8):
            detail.box(steel,s*.404,1.555,j*.774-2.709,.781,.026,.047)
        for j in range(2):
            for k in range(17):
                detail.box(steel,s*.582,1.553,j*3.76-2.618+k*.092,.194,.021,.047)
        for z in [-3.316,-2.633,-1.159,1.159,2.633,3.316]:
            t=.064 if abs(z)>2 else .043
            ring(inside,post,z,1.85,t,.738,5.547,36,7)
            ring(detail,line,z+t*.72,1.873,.028,.755,5.538,35,5)
            inside.rod(steel,(s*1.545,-.447,z),(s*1.797,-.531,z),.032,.032,7)
            inside.rod(smoke,(s*1.546,-.862,z),(s*1.546,-.446,z),.027,.026,6)
            detail.rod(bright,(s*1.547,-.448,z-.047),(s*1.547,-.448,z+.047),.049,.049,8)
        for i in range(3):
            detail.box(zinc,s*1.213,yFloor+.004,-2.2+i*2.2,.033,.007,2.102)
        # Flat, framed end doors in the circular pressure bulkhead.
        z=s*3.416
        ring(inside,aluminium,z,1.732,.118,steps=42,sides=8)
        ring(detail,line,z-.081*s,1.691,.028,steps=41,sides=6)
        for side in [-1,1]:
            inside.box(fibreglass,side*.878,-.077,z,.154,2.723,.119)
            inside.box(line,side*.811,-.104,z-.087*s,.033,2.602,.071)
            inside.box(cool,side*.875,-.014,z-.117*s,.081,2.576,.039)
            for i in range(4):
                detail.rod(steel,(side*.871,-1.023+i*.684,z-.127*s),(side*.871,-1.023+i*.684,z-.154*s),.021,.021,6,True)
            def sidepane(u,v):
                x=.927+.803*u
                rise=sqrt(max(.0,1.759**2-x*x))
                return (x*side,(v*2-1)*rise,z-.028*s)
            view.patch(walk,8,1,sidepane)
        inside.box(fibreglass,0,1.261,z,1.921,.293,.171)
        inside.box(steel,0,1.117,z-s*.086,1.622,.063,.064)
        inside.box(led,0,1.155,z-s*.136,.842,.044,.052)
        inside.box(post,0,yFloor+.022,z,1.731,.047,.248)
        inside.box(line,0,yFloor+.042,z,1.767,.022,.044)
        inside.box(steel,0,1.486,z-.172*s,.842,.173,.221)
        detail.box(led,0,1.418,z-.238*s,.597,.027,.163)
        inside.box(scarlet,-.704,.924,z-.081*s,.146,.114,.042)
        detail.box(led,-.704,.928,z-.109*s,.114,.031,.029)
        for i in range(6):
            detail.box(cool,0,1.347+i*.046,z-.031*s,1.348-i*.106,.021,.062)
    # Only the boarding-platform end slides. The opposing window keeps a
    # clear view over the water while the player is standing near the ends.
    for s in [-1,1]:
        part=Kit('Left gate / portal' if s<0 else 'Right gate / portal',0,False)
        moving=Kit('Left gate / viewing glass' if s<0 else 'Right gate / viewing glass',0,False)
        for sign in [-1,1]:
            frame=inside if sign>0 else part
            glass=view if sign>0 else moving
            z=sign*3.327
            glass.sheet(walk,.029*s,.801*s,-1.302,1.107,z)
            frame.box(post,.026*s,-.091,z,.051,2.423,.039)
            frame.box(steel,.429*s,-1.333,z,.807,.128,.067)
            frame.box(sand,.419*s,-.447,z,.802,.059,.066)
            if sign>0:frame.rod(brass,(.069*s,-.556,z-.064),(.069*s,.037,z-.064),.019,.019,6)
    # Central island bench, with a rounded edge seam and individual seats.
    for s in [-1,1]:
        for k in range(3):
            z=(k-1)*1.461
            inside.rod(smoke,(s*.188,yFloor,z),(s*.188,yFloor+.34,z),.048,.046,9)
            inside.rod(steel,(s*.188,yFloor,z),(s*.188,yFloor+.041,z),.118,.099,10,True)
        inside.box(cedar,s*.233,-1.115,0,.055,.193,3.604)
        inside.box(teak,s*.256,-1.189,0,.047,.028,3.716)
        detail.rod(brass,(-.297,-1.132,s*1.795),(.297,-1.132,s*1.795),.022,.022,6)
    inside.box(cedar,0,-1.046,0,.648,.099,3.793)
    for i in range(5):
        z=(i-2)*.749
        def seat(t,f):
            r=.035+.304*f
            c=cos(t*tau);s=sin(t*tau)
            return (r*(1 if c>0 else -1)*abs(c)**.354,-.887-.059*f**3,z+r*1.089*(1 if s>0 else -1)*abs(s)**.37)
        inside.patch(shell if i%2==1 else leather,24,5,seat)
        inside.patch(leather,24,1,lambda t,v:blend(seat(t,1),(seat(t,1)[0],-1.025,seat(t,1)[2]),v))
        inside.box(shell if i%2==1 else leather,0,-.894,z,.082,.012,.082)
        detail.rail(shell,24,.009,lambda t:seat(t,.978),5)
    for i in range(13):
        z=(i-6)*.527
        detail.box(grate,0,yFloor+.006,z,2.536,.007,.011)
def trimRing(ring,z0,side):
    # Clip the three registered terrace outlines to leave the rainforest
    # atrium and boarding track open through the middle of the terminal.
    result=[]
    for j,(x,z) in enumerate(ring):
        a,b=ring[j-1]
        if ((z-z0)*side<0)!=((b-z0)*side<0):
            result.append([mix(a,x,(z0-b)/(z-b)),z0])
        if (z-z0)*side>=0:result.append([x,z])
    return result
def terminal():
    building=Kit('Raffles Avenue / stepped passenger terminal wings')
    fins=Kit('Raffles Avenue / external fins, porticoes and ribbon signs',748,False)
    front=Kit('Raffles Avenue / sunshades, column shoes and railings',287,False)
    for k,ring in enumerate(survey['rings']):
        top=(k+1)*7
        bottom=k*7-.074
        for s in [-1,1]:
            outline=trimRing(ring,(10.937+k*.72)*s,s)
            center=(sum(x for x,z in outline)/len(outline),sum(z for x,z in outline)/len(outline))
            building.shaft(panel,outline,bottom,top-.846)
            building.shaft(slate,outline,top-.873,top-.238,slate)
            building.shaft(aluminium,outline,top-.251,top,pebble)
            if not k:building.shaft(slate,outline,-.51,.41)
            volume(max(-.3,bottom),top,[(x,0,z) for x,z in outline])
            for i,(x,z) in enumerate(outline):
                a,b=outline[i-1]
                dir=atan2(z-b,x-a)
                p=pivot(a,0,b,dir)
                L=hypot(x-a,z-b)
                side=-1 if (center[1]-b)*cos(dir)-(center[0]-a)*sin(dir)>0 else 1
                if L<.056:continue
                fins.box(post,L*.5,top-.788,side*.376,L+.19,.521,1.143,p)
                fins.box(fibreglass,L*.5,top-.406,side*.368,L+.17,.218,1.103,p)
                fins.box(steel,L*.5,top-.589,side*.997,L+.27,.089,.196,p)
                if k==1:fins.box(scarlet,L*.5,top-.419,side*.991,L+.114,.168,.166,p)
                count=max(1,round(L/1.879))
                for j in range(count):
                    u=j*L/count
                    fins.box(zinc,u,bottom+3.105,side*.109,.116,6.275,.261,p)
                    if j%3==0:
                        fins.rod(post,p(u,bottom-.281,side*.547),p(u,top-.796,side*.547),.168,.141,7)
                        front.box(cool,u,top-.931,side*.544,.414,.332,.493,p)
                        front.box(steel,u,bottom+.282,side*.534,.439,.512,.479,p)
                front.box(cool,L*.5,bottom+3.231,side*.154,L+.092,.101,.221,p)
                front.box(brass,L*.5,bottom+5.454,side*.137,L+.19,.064,.226,p)
                if k<2:
                    for j in range(0,count,2):
                        u=j*L/count
                        front.rod(jamb,p(u,top,0),p(u,top+1.117,0),.042)
                    for y in [.374,.806,1.118]:
                        front.rod(cool,p(0,top+y,0),p(L,top+y,0),.036)
            if k==2:
                # Palms on concrete planters lie within the original roof
                # loops; the spindle cables land clear of their crowns.
                for u,(x,z) in enumerate(outline):
                    if u%2 or abs(z)<17:continue
                    q=blend((x,z),center,.286)
                    building.rod(slate,(q[0],20.94,q[1]),(q[0],21.756,q[1]),1.54,1.477,12,True)
                    building.rod(shade,(q[0],21.71,q[1]),(q[0],21.84,q[1]),1.434,1.434,12,True)
                    palms.append([q[0],21.739,q[1],3,.616,.598+.162*noise(u+s)])
                    for j in range(6):
                        palms.append([q[0]+.8*cos(tau*j/6),21.799,q[1]+.8*sin(tau*j/6),5,.822,.779+.478*noise(u+j)])
    # A narrow ground-floor service bridge spans the east side only.
    building.box(panel,41.946,3.175,0,12.761,6.563,22.461)
    building.box(fibreglass,41.946,6.756,0,13.371,.53,23.666)
    solid(35.573,48.37,-11.46,11.46,-.4,7.026)
    for j in range(13):
        z=j*1.817-10.902
        fins.box(steel,35.422,3.098,z,.243,6.646,.183)
    # Shallow planted court on the south side of the platform. Leave the
    # approach from Raffles Avenue clear across the full width of the hall.
    for j in range(13):
        x=-36.4+j*5.277
        z=7.427+1.131*sin(j*1.71)
        r=1.37+.654*noise(j)
        fins.rod(slate,(x,-.258,z),(x,.554,z),r,r,16,True)
        fins.rod(vines,(x,.531,z),(x,.777,z),r*.962,r*.979,16,True)
        palms.append([x,.627,z,3 if j%3 else 1,.688,.839+.128*noise(j)])
        for m in range(7):palms.append([x+1.147*cos(tau*m/7),.678,z+1.147*sin(tau*m/7),5,.967,.991])
        solid(x-r,x+r,z-r,z+r,-.16,.742)


def lobby():
    body=Kit('Boarding / entrance arch and passenger stairs')
    ribs=Kit('Boarding / moving handrails and ticket gantries',614)
    trim=Kit('Boarding / inlaid paving, gate lights and overhead panels',172,False)
    start,end=F['stair'],F['landing']
    sh=height-.113;run=end-start
    body.box(tile,-58.69,.003,-1.12,27.968,.22,20)
    solid(-72.682,-44.702,-11.12,8.88,-.25,.113)
    body.box(slate,-59.29,.118,-3.46,17.924,.014,5.184)
    for j in range(5):
        x=-61.502+j*2.583
        for s in [-1,1]:
            z=-2.21+s*7.706
            body.rod(aluminium,(x,-.23,z),(x,5.779,z),.217,.168,9)
            ribs.rod(steel,(x,.084,z),(x,.479,z),.263,.254,8)
            ribs.rod(post,(x,3.741,z),(x+.848,5.696,z-s*2.081),.134,.116,6)
            solid(x-.213,x+.213,z-.246,z+.246,-.209,5.53)
    for j in range(8):
        x=-63.563+2.037*j
        def arch(t,dh=0):return (x,5.166+1.296*sin(pi*t)+dh,17.416*t-10.942)
        ribs.rail(post,18,.163,lambda t:arch(t,-.152),6)
        body.patch(glass,1,18,lambda u,v:blend(arch(v),(x+2.042,arch(v)[1],arch(v)[2]),u))
        for q in range(9):
            t=(q+.5)/9
            xx,y,z=arch(t,-.317)
            trim.rod(led,(xx,y,z),(xx,y-.05,z),.104,.109,7,True)
    for j in range(21):
        v=j/20
        y=5.156+1.296*sin(pi*v);z=17.416*v-10.942
        trim.rod(zinc,(-63.653,y,z),(-47.192,y,z),.056)
    body.box(fibreglass,-61.344,4.637,-2.19,.755,2.788,15.991)
    body.box(face,-61.741,4.193,-2.192,.231,1.544,15.794)
    body.box(scarlet,-61.766,3.358,-2.181,.312,.174,15.824)
    lettering.append(['SINGAPORE FLYER',[-61.884,4.228,-2.187],-pi/2,10.983,.861])
    for s in [-1,1]:
        z=-3.48+3.412*s
        ribs.box(jamb,-61.208,.774,z,1.041,1.471,.572)
        ribs.box(steel,-61.21,1.457,z,1.084,.11,.553)
        trim.box(glow,-61.261,1.488,z,.707,.062,.412)
        ribs.box(fibreglass,-61.235,1.873,z+1.312*s,.678,3.682,2.161)
        solid(-61.916,-60.641,min(z-.267,z+2.374*s),max(z+.267,z+2.374*s),0,3.698)
    for j in range(2):
        x=-65.723+j*3.59
        q=(-3.211 if j==0 else -3.568)
        trim.box(sand,x,.127,q,.063,.012,4.396)
        for s in [-1,1]:
            trim.rod(ochre,(x-.513,.14,q+.432*s),(x+.161,.14,q),.053)
    # A clockless manual ascent is available as well as the guided entry.
    # Every tread carries a corresponding 18.4 cm collision riser.
    count=84
    for j in range(count):
        x0=start+run*j/count;x1=x0+run/count
        low=.113+sh*j/count;high=.113+sh*(j+1)/count
        body.box(mat,(x0+x1)*.5,high-.187,lane,x1-x0+.007,.374,4.224)
        ribs.box(brass,x0+.039,high+.006,lane,.066,.017,4.169)
        trim.box(steel,x0+.247,high+.004,lane,.018,.011,4.112)
        solid(x0,x1,lane-2.11,lane+2.11,low-.288,high)
    def slope(k,side,h=0):
        return (mix(start,end,k),.113+sh*k+h,lane+side*2.071)
    for s in [-1,1]:
        body.polygon(iron,slope(0,s,-.879),slope(1,s,-.879),slope(1,s,.171),slope(0,s,.171))
        body.rod(steel,slope(0,s,.174),slope(1,s,.174),.166,.166,5)
        body.rod(line,slope(0,s,1.321),slope(1,s,1.321),.083,.083,7)
        ribs.rod(brass,slope(0,s,1.216),slope(1,s,1.216),.048)
        ribs.rod(cool,slope(0,s,.823),slope(1,s,.823),.042)
        ribs.rod(led,slope(0,s,.265),slope(1,s,.265),.037)
        for j in range(16):
            a=j/15
            ribs.rod(edge,slope(a,s,-.021),slope(a,s,1.329),.057,.057,5)
            if j%5==0 and j:
                x,y,z=slope(a,s,-.389)
                body.rod(post,(x,-.268,z),(x,y,z),.311,.257,9)
                solid(x-.286,x+.286,z-.284,z+.284,-.265,y)
            if j%3==0:
                x,y,z=slope(a,s,.01)
                trim.box(steel,x,y+.584,z,.029,.226,.157)
                trim.box(lamp,x,y+.579,z,.122,.132,.178)
        for i in range(10):
            a,b=i/10,(i+1)/10
            volume(.113+sh*a-.431,.113+sh*b+1.227,[slope(a,s*.951),slope(a,s*1.063),slope(b,s*1.063),slope(b,s*.951)])
    body.polygon(slate,slope(0,-1,-.862),slope(0,1,-.862),slope(1,1,-.862),slope(1,-1,-.862))
    for k in range(8):
        t=.08+k*.125
        left=slope(t,-1,3.667);right=slope(t,1,3.667)
        for s in [-1,1]:
            ribs.rod(post,slope(t,s*1.087,-.141),slope(t,s*1.087,3.671),.087,.087,7)
        ribs.rod(post,slope(t,-1.11,3.671),slope(t,1.11,3.671),.115,.115,6)
        trim.rod(led,(left[0],left[1]-.138,left[2]+.212),(right[0],right[1]-.138,right[2]-.212),.041,.041,7)
    # The departure platform is just below the centreline of the lowest
    # capsule. Keep a clear opening at x=0 in the queuing rail.
    for s in [-1,1]:
        centreZ=7.14*s
        body.box(slate,1.135,height-.533,centreZ,37.804,1.061,6.986)
        body.box(tile,1.135,height-.064,centreZ,37.794,.127,6.98)
        body.box(steel,1.135,height-.635,s*3.634,37.839,.409,.182)
        solid(end,20.033,centreZ-3.49,centreZ+3.49,height-1.067,height)
        for j in range(6):
            x=-16.184+7.016*j
            body.rod(post,(x,-.337,centreZ),(x,height-.957,centreZ),.383,.322,8)
            body.rod(post,(x,height-4.223,centreZ),(x,height-.738,centreZ-s*2.602),.233,.191,7)
            solid(x-.38,x+.38,centreZ-.381,centreZ+.381,-.351,height-.878)
        for p,q in [(-17.577,-2.639),(2.639,19.963)]:
            count=max(2,round((q-p)/1.319))
            for j in range(count+1):
                x=mix(p,q,j/count)
                ribs.rod(steel,(x,height,3.831*s),(x,height+1.086,3.831*s),.047)
            for h0 in [.246,.641,1.086]:
                ribs.rod(cool,(p,height+h0,3.831*s),(q,height+h0,3.831*s),.045)
            solid(p,q,3.831*s-.061,3.831*s+.061,height,height+1.079)
        for j in range(20):
            x=-16.86+j*1.855
            trim.box(ochre,x,height+.013,4.374*s,1.699,.023,.153)
            trim.box(steel,x,height+.007,7.266*s,.019,.012,6.641)
        for j in [-1,1]:
            x=j*2.781
            body.box(slate,x,height+.691,4.198*s,.481,1.381,.686)
            ribs.box(glow,x,height+1.417,4.198*s,.424,.083,.591)
        for j in range(8):
            x=-16.61+j*5.078
            body.rod(post,(x,height,10.155*s),(x,height+5.074,10.155*s),.174,.158,7)
            body.rod(post,(x,height+3.112,10.155*s),(x,height+5.414,4.982*s),.127,.095,6)
            ribs.rod(led,(x,height+4.431,6.34*s),(x,height+4.764,5.488*s),.054,.054,6)
        body.box(fibreglass,1.098,height+5.339,7.64*s,37.632,.347,6.773)
        body.box(scarlet,1.112,height+5.266,4.197*s,37.646,.221,.148)
        for j in range(3):
            x=-11.5+j*11.5
            body.box(face,x,height+4.267,6.757*s,5.693,.883,.147)
            lettering.append(['BOARDING' if s<0 else 'ARRIVALS',[x,height+4.281,6.757*s+.092*s],pi if s>0 else 0,4.291,.548])
            lettering.append(['BOARDING' if s<0 else 'ARRIVALS',[x,height+4.281,6.757*s-.092*s],0 if s>0 else pi,4.291,.548])
            for t in [-1,1]:
                ribs.box(steel,x+t*1.94,height+4.894,6.757*s,.069,.657,.097)
    body.box(slate,.566,11.638,0,31.434,.466,7.729)
    for s in [-1,1]:
        for j in range(4):
            x=-12.712+j*9.041
            body.rod(post,(x,-.139,s*3.172),(x,11.519,s*3.172),.291,.243,8)
            solid(x-.269,x+.269,s*3.172-.311,s*3.172+.311,-.29,11.669)
    solid(-15.149,16.284,-3.813,3.813,11.441,11.855)
    for k in range(7):
        x=-13+k*4.441
        body.box(iron,x,13.081,0,1.922,2.426,4.773)
        body.box(post,x,14.391,0,2.033,.327,5.147)
        ribs.box(steel,x,14.557,0,1.914,.093,4.831)
        for j in range(8):
            ribs.box(jamb,x-.867+.244*j,14.634,0,.091,.074,4.472)
        for s in [-1,1]:
            ribs.box(ochre,x,14.616,s*2.198,1.991,.169,.134)
def render():
    from render import photography,camera,planting
    planting()
    materials[pod].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.398
    for title,p,yaw,width,height in lettering:
        font=bpy.data.curves.new('Sign / '+title,'FONT')
        font.body=title;font.align_x='CENTER';font.align_y='CENTER'
        font.size=height*.983;font.space_character=1.327;font.extrude=.01
        font.materials.append(materials[pearl])
        label=bpy.data.objects.new(title,font)
        bpy.context.collection.objects.link(label)
        label.location=to_blender(p)
        label.rotation_euler=(pi/2,0,pi-yaw)
    for kit in batches:
        if not hasattr(kit,'ob'):continue
        obj=kit.ob
        if kit.name.startswith('Rotor /'):
            obj.location.z=h
        if kit.name.startswith(('Capsule /','Pod /','Pod fittings /')):
            for i in range(n):
                clone=obj.copy()
                for collection in obj.users_collection:collection.objects.link(clone)
                clone.location=(R*sin(step*i),0,h-R*cos(step*i))
            obj.hide_render=True
            obj.hide_set(True)
        if kit.name.startswith(('Cabin /','Left gate /','Right gate /')):
            obj.hide_render=True
            obj.hide_set(True)
    ctx=Kit('Context / arrival plaza',export=False)
    ctx.box(slate,0,-.179,0,2200,.243,2200)
    ctx.finish();photography()
    points=[('orbit',(55,45,247),(0,79,0),44),('flyerEntry',(-76,2.03,-2.4),(-55,4,-2.4),52),
            ('substation',(-108,61,84),(0,20,0),53),('pod',(38,156,16),(20,160,0),36)]
    cams=[(name,camera(name,a,b,f)) for name,a,b,f in points]
    scene.camera=cams[0][1]
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Singapore Flyer.blend'),compress=True)
    names=next((s.split('=')[1].split(',') for s in sys.argv if s.startswith('--views=')),['orbit','flyerEntry','substation','pod'])
    for name,cam in cams:
        if name not in names:continue
        scene.camera=cam;scene.render.filepath=str(out/('cycles-'+name+'.png'))
        bpy.ops.render.render(write_still=True)
def ride_detail(name):
    return name.startswith(('Cabin /','Left gate /','Right gate /','Pod fittings /'))

rotor();towers();capsule();cabin();terminal();lobby()
export('flyer',select=lambda name:not ride_detail(name))
export('flyer-ride',select=ride_detail)
if '--preview' in sys.argv or '--final' in sys.argv:render()
