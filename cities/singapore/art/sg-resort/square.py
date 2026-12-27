"""NS Square, late-November 2026 works.
Open concrete rakers, temporary handrails, edge nets, falsework and tower
cranes follow the available photographic record of 25 November. Finished
seating, trees and the planned upper amenity decks are deliberately absent.
The land, podium and outer work zone come from the Singapore OSM extract.
"""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *
data=json.loads((folder/'square-survey.json').read_text())
concrete=[surface('Cured structural concrete %d'%i,c,26,.717,.023)
          for i,c in enumerate([0xA09F98,0x969694,0xAFAEAA,0xC2BEB5,0xA7A7A2,0x8E8D88])]
dry=surface('Pale slab edge',0xD1CFC4,26,.622,.037)
dust=surface('Site access',0x847D71,26,.773,.01)
tar=surface('Drained service apron',0x595D5A,26,.763,.018)
gap=surface('Dark formwork',0x343A39,26,.762,.02)
rebar=surface('Iron reinforcement',0x765041,2,.699,.316)
beam=surface('Primer',0x773F39,2,.579,.184)
safety=surface('Red safety barriers',0xB24431,2,.498,.143)
brick=surface('Red shoring',0x9E3C2B,2,.479,.175)
timber=surface('Plywood',0xAC8259,26,.683,.04)
turf=surface('Green netting',0x127F62,2,.641,.081)
green=surface('Bunched edge nets',0x24584C,2,.561,.09)
mesh=surface('Scaffold shade cloth',0x48695D,2,.546,.082)
silver=surface('Galvanised ribs',0x9EA5A5,2,.397,.407)
beamWhite=surface('White steel',0xE5E3D6,2,.436,.247)
boom=surface('Tower crane orange',0xD25B20,2,.367,.236)
lemon=surface('Tower crane yellow',0xE89A2A,2,.386,.217)
oxblood=surface('Counter-jib',0x903520,2,.446,.229)
line=surface('Hoist cable',0x252D2D,2,.49,.49)
window=surface('Cab glass',0x27464C,2,.197,.369)
board=surface('Site board',0x134852,0,.55,.019)
tint=surface('Blue tarpaulin',0x476D89,0,.61,.019)
black=surface('Tyre',0x222423,0,.857,.032)
frame=Kit('NS Square / work site, edge beams and undercroft')
floor=Kit('NS Square / curved seating and terrace units')
bowl=Kit('NS Square / floor diaphragms, rakers and cores',1270)
void=Kit('NS Square / riser supports and stair walls',669)
site=Kit('NS Square / perimeter hoarding, covers and pallets',780,False)
detail=Kit('NS Square / guardrails, propping and edge protection',434,False)
plant=Kit('NS Square / site plant and temporary services',616,False)
screens=Kit('NS Square / debris netting',983,False)
hoists=Kit('NS Square / crane shafts and mast collars')
hoistWeb=Kit('NS Square / mast X bracing',885,False)
jibs=[]
def poly(low,high,p):
    barriers.append([round(low,3),round(high,3),[[round(x,3),round(z,3)] for x,y,z in p]])
def solid(x,z,low,high,w,d,p=identity):
    poly(low,high,[p(x+i*w/2,0,z+j*d/2) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))])
def extent():
    # The centre of the open podium sits just above the 2026 shoreline.
    frame.shaft(dust,data['extent'],-2.61,.118,dust)
    frame.shaft(concrete[0],data['grandstand'],.105,1.312,concrete[1])
    poly(.11,1.31,[(x,0,z) for x,z in data['grandstand']])
    frame.shaft(concrete[1],data['promenade'],-.186,.666,concrete[1])
    poly(.08,.666,[(x,0,z) for x,z in data['promenade']])
    frame.shaft(concrete[1],data['ramp'],.656,.694)
    # Circular stage deck with a low unfinished edge and construction
    # joints. Protected areas and equipment are intentionally temporary.
    cx,cz=-23.24,-17.416
    def stage(t,r=1,y=1.094):
        return cx+73.148*cos(t)*r,y,cz+72.267*sin(t)*r
    loop=[stage(k*tau/72) for k in range(72)]
    frame.shaft(concrete[1],[(a,c) for a,b,c in loop],.092,1.094,concrete[3])
    poly(.109,1.094,loop)
    for q in range(-7,8):
        k=q/7.92
        a=sqrt(1-k*k)
        for side in [-1,1]:
            r=72.159
            p=(cx+r*k,1.108,cz+side*r*a)
            site.rod(concrete[5],(cx+r*k,1.108,cz),p,.022)
            site.rod(concrete[5],(cx,1.108,cz+r*k),(cx+side*r*a,1.108,cz+r*k),.022)
    for j in range(29):
        a,b=tau*(j+2)/63,tau*(j+3)/63
        for y,c in [(1.21,concrete[1]),(1.596,safety),(2.182,beamWhite)]:
            site.rod(c,stage(a,.994,y),stage(b,.994,y),.087 if y<1.3 else .046)
        for t in [a,(a+b)/2]:
            site.rod(safety,stage(t,.994,1.095),stage(t,.994,2.263),.054)
    # The seaward service walk arcs past the podium. The road edge follows
    # the OSM worksite line, which is inset from the Raffles Avenue lanes.
    route=data['extent']
    for j,(A,B) in enumerate(zip(route,route[1:]+route[:1])):
        x,z=A;dx,dz=B[0]-x,B[1]-z
        dist=hypot(dx,dz);a=atan2(dz,dx)
        p=pivot(x,0,z,a)
        sea=j<9 or j==19
        if sea:
            frame.box(concrete[1],dist/2,-.833,0,dist+.063,3.38,.349,p)
            frame.box(concrete[2],dist/2,.82,0,dist+.046,.134,.483,p)
            c=safety if j%3 else beamWhite
            site.box(c,dist/2,1.509,0,dist+.037,.614,.139,p)
            site.rod(beamWhite,p(0,1.984,0),p(dist,1.984,0),.064)
            n=max(2,round(dist/2.98))
            for i in range(n):
                t=dist*i/n
                detail.box(silver,t,1.426,0,.086,1.291,.197,p,caps=False)
                if i%3==0:site.box(beamWhite,t,1.51,-.014,.573,.621,.156,p)
            solid(dist/2,0,.0,1.97,dist,.337,p)
        else:
            for y,c,h in [(.871,board,1.489),(2.284,dry,1.359),(3.057,board,.224)]:
                frame.box(c,dist*.5,y,0,dist+.043,h,.237,p)
            n=max(2,round(dist/2.879))
            for i in range(n):
                t=i/n*dist
                site.box(silver,t,1.694,0,.066,3.177,.28,p,caps=False)
            solid(dist/2,0,.0,3.127,dist,.251,p)
            if j==15:
                for fraction in [.127,.502,.876]:
                    u=dist*fraction
                    # The external face of the fence looks north.
                    site.box(board,u,1.942,.156,11.77,1.723,.11,p)
                    lettering.append(['NS SQUARE',list(p(u,1.92,.235)),a+pi,7.911,.971])
start=-.943;end=1.042
modules=24
def ray(t):return mix(start,end,t/modules)
def arc(u,r,y):
    t=ray(u)
    return 1.822+r*sin(t),y,48.39-r*cos(t)
def section(kit,c,u,v,r,a,b,Y,H):
    # Radial volume bounded by two annular arcs. Twelve metres per bay
    # keeps the joint spacing matched to the raker structure.
    p=[arc(u,r,Y),arc(v,r,Y),arc(v,a,Y),arc(u,a,Y)]
    q=[arc(u,r,H),arc(v,r,H),arc(v,a,H),arc(u,a,H)]
    kit.polygon(c,*q)
    kit.polygon(b,p[0],p[1],q[1],q[0])
    kit.polygon(b,p[2],p[3],q[3],q[2])
    kit.polygon(c,p[0],q[0],q[3],p[3])
    kit.polygon(c,p[1],p[2],q[2],q[1])
def row(j):
    if j<=27:return 116.74+.848*j,2.405+.372*j
    return 144.73+.824*(j-28),14.055+.407*(j-28)
def bowl_shell():
    for j in range(modules):
        u,v=j+.0025,j+.9975
        n=70 if 5<=j<=20 else 68 if 3<=j<=22 else 62
        if j in (0,23):n=49
        rFront,yFront=row(0);rTop,yTop=row(n)
        # The rear apron narrows on its northwest side.
        if 4<=j<=10:
            n=min(n,66);rTop,yTop=row(n)
        if j in (1,2,3,22):n-=5;rTop,yTop=row(n)
        sceneWall=(j*17+21)%5
        section(frame,concrete[0],u,v,113.63,145.3,concrete[2],.076,2.044)
        # The field-facing fascia, open walkways at the split level, and
        # built cores behind the unfinished rake are all separate solids.
        for k,r in enumerate([139.827,152.93,167.09,rTop-.477]):
            if k==2 and rTop<170:continue
            high=min(yTop-.81,[10.623,15.16,21.839,yTop-1.38][k])
            for corner in [j+.053,j+.53] if k<3 else [j+.053]:
                x,y,z=arc(corner,r,0)
                bowl.box(concrete[sceneWall],0,high*.5,0,1.103,high,1.137,pivot(x,0,z,ray(corner)),False)
        for r,l,h in [(139.63,rTop,6.706),(143.481,rTop,10.756),(153.473,rTop,15.307),(164.129,rTop,20.132)]:
            if h>yTop-.82 or l<r+.37:continue
            section(bowl,concrete[2],u,v,r,l,dry,h-.41,h)
        if j%4==1 or j in (0,23):
            section(frame,concrete[1],u,v,rTop-8.392,rTop,concrete[2],.203,yTop-1.884)
            if j not in (0,23):
                for y in [4.886,9.285,13.893,18.301,22.316]:
                    if y+1>yTop:break
                    void.polygon(gap,arc(u+.152,rTop+.037,y),arc(v-.214,rTop+.037,y),
                                 arc(v-.214,rTop+.037,y+1.83),arc(u+.152,rTop+.037,y+1.83))
        # Sit the stepped precast pieces on transverse support beams.
        for k in range(n):
            r,h=row(k);a,t=row(k+1)
            if k==27:
                section(frame,concrete[2],u,v,r,a,gap,h-.7,h+.227)
                section(floor,concrete[0],u,v,a-.152,a,gap,h,t)
                continue
            core=(j%4==2 and 21<=k<=26) or (j%3==0 and k>=n-7)
            if core:
                floor.polygon(gap,arc(u,r,h),arc(v,r,h),arc(v,a,t),arc(u,a,t))
                continue
            if 12<=j<=14 and k>=n-5:continue
            c=concrete[(2*j+3*(k//5)+sceneWall)%5]
            front=concrete[(j+k//4)%3]
            floor.polygon(c,arc(u,r,h),arc(v,r,h),arc(v,a,h),arc(u,a,h))
            floor.polygon(front,arc(u,a,h),arc(v,a,h),arc(v,a,t),arc(u,a,t))
            if k%3==1 and k<27 and j%2:
                detail.rod(rebar,arc(u,r+.237,h+.04),arc(v,r+.237,h+.04),.026)
        for a,b in [(0,27),(28,n)]:
            r,h=row(a);R,H=row(b)
            bowl.polygon(concrete[5],arc(u,r,h-.734),arc(v,r,h-.734),
                         arc(v,R,H-.734),arc(u,R,H-.734))
            for t in [u,j+.5]:
                A,B=arc(t,r,h-.94),arc(t,R,H-1.111)
                bowl.rod(concrete[0],A,B,.716,.819,4)
                void.rod(brick if j in (4,5,6,18) else concrete[4],arc(t,r,h-.138),arc(t,R,H-.134),.246,.231,4)
            if j%3==0:
                void.rod(dry,arc(u,r,h+.412),arc(u,R,H+.412),.148,.157,4)
        # Stepped collision bands follow both tiers, preserving the
        # promenade at the base and an open band on the landward side.
        for low in range(0,n,3):
            r,h=row(low);R,H=row(min(n,low+3))
            poly(.273,(h+H)*.5,[arc(j,r,0),arc(j+1,r,0),arc(j+1,R,0),arc(j,R,0)])
        R,H=row(n)
        for k,(r,y) in enumerate([(116.741,2.305),(139.612,12.73),(R,H)]):
            colour=turf if (j//4)%2==1 else safety
            if k==2 and j%7==0:colour=mesh
            startY=y-.397 if k==0 else y-1.782 if k==2 else y-1.606
            floor.polygon(colour,arc(u,r,startY),arc(v,r,startY),arc(v,r,y+.61),arc(u,r,y+.61))
            if k==2:
                floor.polygon(concrete[2],arc(u,r+.117,y-1.026),arc(v,r+.117,y-1.026),
                              arc(v,r+.117,y+.616),arc(u,r+.117,y+.616))
            for d in [.635,1.146]:
                site.rod(safety if k else beamWhite,arc(u,r,y+d),arc(v,r,y+d),.057)
            for q in range(6):
                detail.rod(silver,arc(j+q/6,r,y-.689),arc(j+q/6,r,y+1.17),.045)
        if j in (0,1,4,7,8,12,13,17,21,22,23):
            r,h=row(n-5)
            for k in range(6):
                t=j+k/5
                A=arc(t,r,h+.24);B=arc(t,R+1.162,H+3.496)
                site.rod(silver,A,B,.102)
                site.rod(silver,arc(t,R,H-2.35),B,.073)
            for d in [.348,.761,1.7,2.56,3.43]:
                site.rod(safety,arc(u,R+1.162,H+d),arc(v,R+1.162,H+d),.078)
            if j%3:
                floor.polygon(turf,arc(u,R+1.186,H-1.331),arc(v,R+1.186,H-1.331),
                              arc(v,R+1.186,H+2.276),arc(u,R+1.186,H+2.276))

def mast(tag,x,z,height,az,span,C):
    # Tower cranes are stationary at ground level. Head, jib and hook
    # have separate pivots so the simulator can slew and hoist smoothly.
    p=pivot(x,0,z,az)
    hoists.box(concrete[1],0,1.233,0,6.1,2.361,6.13,p)
    solid(0,0,0,2.441,6.177,6.177,p)
    solid(0,0,2.44,height+1.1,2.412,2.412,p)
    for i in (-1,1):
        for j in (-1,1):
            hoists.box(C,i*.951,height*.5,j*.951,.209,height,.209,p)
    mastSpan=round((height-2.335)/3.279)
    for k in range(mastSpan):
        y=mix(2.335,height,k/mastSpan)
        Y=mix(2.335,height,(k+1)/mastSpan)
        for i in [-1,1]:
            s=i*(1 if k%2 else -1)
            hoists.rod(C,p(.93*i,y,-.933),p(.93*i,y,.933),.117,.117,4)
            hoists.rod(C,p(-.94,y,.938*i),p(.94,y,.938*i),.117,.117,4)
            hoistWeb.rod(C,p(i*.93,y,.917*s),p(i*.93,Y,-.917*s),.093)
            hoistWeb.rod(C,p(-.921*s,y,.931*i),p(.923*s,Y,.931*i),.093)
        if k%5==4:
            hoists.box(beamWhite,0,y+.018,0,2.462,.347,2.46,p)
    hoists.box(C,0,height-1.431,0,3.06,2.861,3.071,p)
    hoists.rod(oxblood,(x,height-.6,z),(x,height+.228,z),1.549,1.492,11,True)
    arm=Kit(tag+' / jib and counterweights')
    triangles=Kit(tag+' / lattice, rails and driver cabin',918,False)
    block=Kit(tag+' hook / lifting block',825,False)
    wire=Kit(tag+' cable / steel wire',866,False)
    angle=-az
    trolley=.45*span+noise(x+z)*span*.433
    drop=10+noise(x-z)*11
    jibs.append([tag,x,height,z,angle,trolley,drop])
    arm.box(C,0,.664,0,4.569,1.038,3.925)
    for y in [1.034,2.63]:
        arm.box(C,-8.864,y,0,15.52,.231,2.692)
    for j in range(7):
        arm.box(concrete[j%3],-15.581+.793*j,.994,0,.754,3.666,2.27)
    arm.box(beamWhite,-1.34,2.227,0,4.036,1.235,2.342)
    arm.box(beamWhite,1.73,1.658,-1.097,1.873,2.947,1.789)
    arm.box(window,1.793,2.178,-1.097,1.954,1.475,1.866)
    arm.box(beamWhite,1.71,3.114,-1.097,2.038,.24,1.926)
    for q in [-1,1]:
        arm.box(C,span*.5,1.839,.941*q,span,.194,.212)
        arm.rod(C,(-1.963,1.271,1.306*q),(-.314,10.967,.239*q),.177,.12,4)
        arm.rod(C,(1.32,1.229,1.288*q),(-.314,10.967,.239*q),.21,.099,4)
        arm.rod(line,(-.314,10.967,.239*q),(-15.512,2.732,.986*q),.075,.061,4)
        arm.rod(line,(-.314,10.967,.239*q),(span*.847,2.843,.342*q),.063,.052,4)
        triangles.rod(line,(-.314,10.967,.239*q),(span*.416,3.521,.254*q),.048)
        triangles.rod(beamWhite,(-1.847,3.687,1.234*q),(-16.462,3.687,1.234*q),.049)
        for j in range(8):
            x0=-2.111-j*1.904
            triangles.rod(C,(x0,2.614,1.218*q),(x0,3.728,1.218*q),.044)
            triangles.rod(C,(x0,1.124,1.239*q),(x0-1.488,2.628,1.239*q),.081)
    arm.box(C,-.308,10.917,0,.857,.311,1.027)
    arm.box(safety,-.305,11.221,0,.273,.39,.302)
    arm.rod(C,(0,3.758,0),(span,2.884,0),.157,.123,4)
    m=round(span*.499)
    for j in range(m):
        a=span*j/m;b=span*(j+1)/m
        h=mix(3.758,2.884,(j+.5)/m)
        for i in [-1,1]:
            triangles.rod(C,(a,1.855,.941*i),((a+b)/2,h,0),.081)
            triangles.rod(C,(b,1.855,.941*i),((a+b)/2,h,0),.081)
        triangles.rod(C,(a,1.855,.941),(a,1.855,-.941),.084)
    arm.box(C,span-.157,2.367,0,.734,1.369,1.687)
    triangles.box(line,trolley,1.765,0,1.166,.39,2.264)
    for q in [-1,1]:
        wire.rod(line,(.166*q,0,0),(.166*q,-1,0),.034)
    block.box(C,0,-.08,0,.763,.656,.48)
    block.box(line,0,-.442,0,.469,.202,.533)
    block.rail(line,7,.119,lambda t:(.334*sin(t*5.136),-.901+.372*cos(t*5.136),0),5)
def outfit():
    for args in [
       ('West crane',-98.72,-87.19,61.439,2.918,56.447,boom),
       ('Main crane',46.956,-113.847,68.39,.889,64.397,boom),
       ('East crane',113.099,-76.42,57.382,.283,55.246,brick),
       ('Apron crane',-45.27,-90.501,45.661,2.394,46.209,lemon)
    ]:mast(*args)
    # Site cabins, steel packs, formwork and spoil bags.
    for j,(x,z,a) in enumerate([(-121,-12,.318),(-119,-22,.318),(69,-7,-.366),(81,-11,-.366),
             (94,-21,-.366),(121,-132,-1.818),(-73,-42,-.377),(-58,-36,-.377),(29,-48,.255)]):
        if j==5:x,z=95,-131
        p=pivot(x,1.326,z,a)
        n=1 if j in (0,5,7,8) else 2
        site.box(concrete[2],0,-.623,0,12.411,1.242,3.107,p)
        for k in range(n):
            h=k*2.68
            site.box(beamWhite,0,h+1.318,0,11.871,2.623,2.638,p)
            site.box(tint if j%3 else silver,0,h+2.638,0,11.996,.173,2.743,p)
            for q in [-1,1]:
                site.box(tint,0,h+.36,q*1.322,11.843,.558,.058,p)
                for i in range(4):
                    X=-4.87+2.727*i
                    plant.box(window,X,h+1.627,q*1.333,1.422,1.036,.077,p,caps=False)
                    plant.box(beamWhite,X,h+1.628,q*1.386,.073,1.036,.074,p,caps=False)
        solid(0,0,.148,1.326+n*2.68,11.88,2.68,p)
    for j in range(128):
        m=j//4
        a=noise(m+9)*tau
        d=12+noise(m+51)*47
        x,z=-23.24+d*cos(a),-17.416+d*sin(a)+2.184*(j%4)
        if z<-58 or abs(z+11)<3.93 or abs(z-11)<3.28:continue
        h=.26+noise(j+79)*1.713
        p=pivot(x,1.11,z,round(noise(m+6)*5)*.039)
        w=1.292+noise(j-18)*4.23
        c=[timber,tint,turf,concrete[2],safety,steel,concrete[4]][m%7]
        site.box(c,0,h*.5,0,w,h,1.517,p)
        if j%3==2:
            for i in [-1,0,1]:
                plant.box(beamWhite,i*w*.336,h*.501,0,.099,h+.037,1.558,p)
        else:
            plant.box(concrete[1],0,.226,0,w+.082,.161,1.629,p)
            for t in range(4):
                plant.rod(rebar,(-w*.52+x,h+1.134,z+.124*t),(w*.588+x,h+1.134,z+.124*t),.043)
        solid(0,0,.946,1.106+h,w,1.529,p)
    for i in range(7):
        # Small crew carriers and service lorries.
        x=-74+i*17.707
        z=11 if i%2 else -11
        p=pivot(x,1.149,z,-.241*i)
        c=beamWhite if i%3 else lemon
        site.box(silver,0,.806,0,6.387,.672,2.43,p)
        site.box(c,2.258,1.624,0,2.136,1.332,2.481,p)
        site.box(window,2.312,2.063,0,2.019,.834,2.536,p)
        site.box(c,2.258,2.519,0,2.138,.139,2.533,p)
        site.box(tint if i%2 else silver,-.965,1.189,0,4.013,.625,2.417,p)
        for q in [-1,1]:
            for u in [-1.736,1.859]:
                plant.rod(black,p(u,.482,.929*q),p(u,.482,1.304*q),.488,.473,7,True)
                plant.rod(silver,p(u,.482,1.307*q),p(u,.482,1.347*q),.25,.248,7,True)
        solid(0,0,1.17,3.715,6.388,2.58,p)
    # Yellow safety floats sit just outside the live work frontage.
    for j in range(7):
        a=pi*(.117+.116*j)
        x,z=-19+165*cos(a),9+78*sin(a)
        p=pivot(x,0,z,a)
        site.rod(lemon,p(0,-2.347,0),p(0,-1.44,0),.862,.721,8,True)
        site.rod(beamWhite,p(0,-1.536,0),p(0,.094,0),.312,.174,7,True)
        site.rod(lemon,p(0,-.101,0),p(0,.477,0),.186,.164,7,True)
        site.rod(safety,p(0,.452,0),p(0,.639,0),.127,.094,6,True)
        solid(0,0,-2.508,.458,1.316,1.316,p)
def shoring():
    for j in range(modules):
        u,v=j+.014,j+.984
        # Narrow blocks of falsework, incomplete pours and reinforcing
        # channels instead of the future red-and-white spectator seats.
        for a,b in ([(0,25)] if j in (1,2,3,7,9,10,13,14,15,18,19,22) else [])+(
            [(28,62)] if j in (4,5,6,11,12,16,20) else []):
            a+=round(noise(19*j+31)*3);b-=round(noise(22*j+3)*3)
            r,h=row(a);R,H=row(b)
            c=beam if j%3 else rebar
            v1=mix(u,v,1 if a<18 else .641+noise(j)*.263)
            floor.polygon(c,arc(u,r,h+.118),arc(v1,r,h+.118),arc(v1,R,H+.118),arc(u,R,H+.118))
            for t in range(7):
                q=mix(u,v1,t/6)
                site.rod(safety if t%3 else silver,arc(q,r,h+.262),arc(q,R,H+.262),.076)
            for k in range(a,b,3):
                q,y=row(k)
                site.rod(silver,arc(u,q,y+.28),arc(v1,q,y+.28),.053)
        # Tier exits, square portal boxes and scaffold rails.
        if j%3==2:
            for k in (15,44):
                if k==44 and j in (2,23):continue
                r,h=row(k);a,b=j+.302,j+.731
                section(bowl,concrete[2],a,b,r,r+4.576,gap,h-.291,h+2.727)
                for q in (a,b):
                    site.rod(dry,arc(q,r,h-.02),arc(q,r,h+2.751),.197)
                site.rod(concrete[3],arc(a,r,h+2.64),arc(b,r,h+2.64),.163)
                site.rod(safety,arc(a,r,h+3.175),arc(b,r,h+3.175),.062)
                site.rod(safety,arc(a,r,h+3.819),arc(b,r,h+3.819),.042)
                for q in (a,b,(a+b)*.5):
                    site.rod(silver,arc(q,r,h+2.723),arc(q,r,h+3.837),.044)
        if j in (2,3,4,7,10,14,15,16,17,19,21):
            y=2.078
            for k in range(2):
                r=mix(110.424,115.46,k)
                for f in range(6):
                    t=j+f/5
                    detail.rod(silver,arc(t,r,y),arc(t,r,y+5.711),.079)
                for z in (y+.36,y+2.968,y+5.65):
                    site.rod(silver,arc(j,r,z),arc(j+1,r,z),.097)
            section(bowl,timber,u,v,110.35,115.76,concrete[1],y+4.112,y+4.356)
            greenField=turf if j%3 else mesh
            screens.patch(greenField,14,2,lambda a,b:arc(mix(u,v,a),110.181-.115*sin(a*8*pi)*b,
                 4.16+3.097*b-.219*abs(sin(a*5*pi))))
            poly(1.031,6.434,[arc(u,110,0),arc(v,110,0),arc(v,115.79,0),arc(u,115.79,0)])
        if j in (0,23):
            # Open propped floors on the flanks.
            t=j if not j else j+1
            q=ray(t)
            for k in range(7):
                r=137.862+4.814*k
                h=8.05+k*1.692
                x,_,z=arc(t,r,0)
                p=pivot(x,0,z,q)
                site.box(concrete[0],0,h*.5,0,.519,h,.752,p)
                for y in [3.217,7.239,11.643,16.323]:
                    if y>h:continue
                    for level in (.05,.577,1.084):
                        site.box(safety,0,y+level,0,.061,.061,4.912,p)
                    detail.rod(silver,p(0,y-.184,-1.906),p(0,y+1.229,-1.906),.057)
                    if k in (3,4,5):
                        s=1 if j else -1
                        screens.patch(turf,6,3,lambda a,b:p(s*(.324+.216*sin(tau*a+.4)*sin(pi*b)),
                            y-1.557+b*3.687-.148*abs(sin(2*pi*a)),4.833*(a-.5)))
                        site.rod(silver,p(s*.381,y-1.653,-2.413),p(s*.381,y+2.311,-2.413),.04)
                        site.rod(safety,p(s*.391,y+2.207,-2.416),p(s*.391,y+2.207,2.416),.061)
            for k in [0,1]:
                r=156.194+k*3.433
                a,b=arc(t,r,.679),arc(t,r,24.766)
                site.rod(silver,a,b,.127)
                for y in range(2,22,2):
                    site.rod(safety,arc(t,r,y),arc(t,r+3.402,y+2),.073)
                    site.rod(silver,arc(t,r,y+2),arc(t,r+3.402,y+2),.059)
    # Work areas seen through the hoarding from the eastern bridge.
    for i,(x,z,yaw) in enumerate([(127,-11,-.39),(103,7,-.41),(64,29,-.427),(-102,26,.671),(-130,-22,.673)]):
        p=pivot(x,1.371,z,yaw)
        n=5 if i else 3
        for k in range(n):
            t=(k-.5*(n-1))*4.346
            c=[mesh,concrete[3],silver,board,safety][(k+i)%5]
            h=1.326+noise(i+k+13)*1.392
            site.box(concrete[2],0,-.636,t,12.264,1.257,3.271,p)
            site.box(c,0,h*.5,t,11.536,h,2.665,p)
            for q in (-1,1):
                plant.box(silver,0,h+.011,t+q*1.286,11.62,.111,.133,p)
                for j in range(8):
                    plant.box(silver,j*1.48-5.185,h*.5,t+q*1.341,.079,h,.073,p,caps=False)
            solid(0,t,.077,1.344+h,11.692,2.693,p)
    # Tier fascia sits on tall shuttering towers during construction.
    for x,z,yaw in [(131,-59,-.776),(-111,-73,-2.144),(48,-92,-.238),(11,-108,-.05)]:
        p=pivot(x,0,z,yaw)
        for i in range(3):
            for j in range(2):
                site.box(concrete[1],i*4.117,12.03,j*4.185,.913,24.146,.927,p)
        for h in [5.311,9.752,14.271,18.84,23.79]:
            site.box(concrete[2],4.138,h,2.064,10.157,.424,6.099,p)
            for v in [-1.261,5.316]:
                screens.patch(turf,14,3,lambda a,b:p(4.144+10.279*(a-.5),h-.765+1.878*b-.177*abs(sin(a*5*pi)),
                    v+.145*sin(a*4*pi)*sin(b*pi)))
                site.box(safety,4.144,h+1.185,v,10.23,.073,.074,p)
                for j in range(6):
                    site.box(silver,-.973+2.036*j,h+.104,v+.136,.095,2.49,.093,p)
                    if j<5:detail.rod(silver,p(-.973+2.036*j,h-.8,v+.167),p(1.063+2.036*j,h+1.292,v+.167),.048)

def photograph():
    from render import photography,camera
    for c in (mesh,turf):
        materials[c].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.721
    for tag,x,y,z,ang,r,h in jibs:
        for kit in batches:
            if not getattr(kit,'ob',None):continue
            family=kit.name.split(' / ')[0]
            if family not in (tag,tag+' hook',tag+' cable'):continue
            obj=kit.ob
            obj.rotation_euler.z=ang
            if family==tag:obj.location=to_blender((x,y,z))
            else:
                obj.location=to_blender((x+r*cos(ang),y+1.686-(h if family.endswith('hook') else 0),z-r*sin(ang)))
                if family.endswith('cable'):obj.scale.z=h
    water=surface('Context / reservoir water',0x486B78,0,.255,.224)
    surrounding=Kit('Context / rear street',export=False)
    surrounding.box(water,0,-2.368,0,3200,.736,3200)
    surrounding.box(tar,0,-3.2,-320,2000,6.241,300,pivot(0,0,0,-.342))
    surrounding.finish();photography()
    cams=[(name,camera(name,a,b,f)) for name,a,b,f in shots]
    scene.camera=cams[0][1]
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'NS Square 2026.blend'),compress=True)
    names=next((s.split('=')[1].split(',') for s in sys.argv if s.startswith('--views=')),[p[0] for p in shots])
    for name,cam in cams:
        if name not in names:continue
        scene.camera=cam;scene.render.filepath=str(out/('cycles-'+name+'.png'))
        bpy.ops.render.render(write_still=True)
shots=[
 ('worksite',(-100.85,1.605,190.275),(8,44,-82),37.45),
 ('works',(189,123,188),(-19,9,-50),48),
 ('eastRaker',(217,18,14),(79,13,-58),39),
 ('form',(28,7.465,-24),(-17,14,-109),47)]
extent();bowl_shell();outfit()
shoring()
export('square',extra={'jibs':jibs,'photos':shots})
if '--preview' in sys.argv or '--final' in sys.argv:photograph()

