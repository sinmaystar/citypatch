# Public concourse. The northern block and open view into the circular court
# are cut into the same mesh and collision by splitting the slab at the stair.
P=plan[2]
arcadePane=surface('Shopfront glass',0x263A3D,49,.146,.49)
def platforms():
    slab(mass,marble,P,-.23,G,plaza)
    # The OSM survey follows the two performance halls tightly. Continue the
    # floor under each entrance rather than leaving seams of grass there.
    for foot in (plan[4],plan[5]):
        mass.cap(plaza,foot,G-.018)
    mouth=30.625
    rear=(mouth,-67.72)
    A=P[3:41]+[(mouth,-15),(27.3,-15),(27.3,-40),(mouth,-40),rear]+P[61:71]
    B=P[40:61]+[rear,(mouth,-40),(33.95,-40),(33.95,-15),(mouth,-15)]
    for cap in (A,B):
        mass.cap(tile,cap,T)
        mass.cap(under,list(reversed(cap)),T-.455)
        hard(cap,T-.455,T)
    # Exit guard glass and skirt. The top run meets the terrace flush.
    seq=[[27.3,-40],[27.3,-15],[33.95,-15],[33.95,-40]]
    for a,b in zip(seq,seq[1:]):
        pane(inside,under,a,b,T-.455,T)
        railing(a,b,T)
    for outline in [P[10:65]]:
        for a,b in zip(outline,outline[1:]):railing(a,b,T,1.12,2.13,k=arc)
    for a,b in zip(P[10:65],P[11:65]):
        p,L,t=segment(a,b)
        arc.box(marble,0,T-.39,0,L+.11,.805,.39,p)
        arc.box(bone,0,T-.046,.061,L+.066,.155,.449,p)
        arc.box(warm,0,T-.75,.228,L,.044,.058,p)
    # Stone slip courses along the two public wings. Ground level has one
    # opening at the courtyard and a second towards Raffles Avenue.
    for start,end in [(10,37),(42,63)]:
        for i in range(start,end):
            a,b=P[i:i+2];p,L,t=segment(a,b)
            arcade=37<=i<=42 or i==51 or i==56
            openFront=i in [49,28] or i in range(30,37) or i in range(42,48) or i in range(16,21)
            if i==37:continue
            if not arcade and not openFront:
                hard(ring(p,0,0,L+.09,.25),-.1,4.29)
                pane(mass,arcadePane,a,b,G,4.51)
            else:
                for s in (-1,1):
                    pad(arc,marble,s*(L*.5-.21),0,.41,.505,G,4.57,p)
            for floor in (1,2):
                base=floor*4.27
                pane(mass,arcadePane,a,b,base+.46,base+4.3)
                arc.box(oxide,0,base,0,L+.16,.83,.96,p)
                arc.box(wine,0,base+.375,0,L+.094,.112,1.03,p)
                arc.box(dust,0,base+.474,.123,L+.122,.104,1.011,p)
                arc.box(warm,0,base-.41,.215,L,.058,.39,p)
                subn=max(1,round(L/2.033))
                for j in range(subn):
                    u=L*(j/subn-.5)
                    shop.box(bronze,u,base+2.31,0,.093,3.71,.24,p)
                    if floor==1 and not arcade and not openFront:
                        shop.box(jamb,u,2.086,0,.112,4.1,.324,p)
            if L>=4.5:
                n=round(L/5.72)
                for j in range(n):
                    if openFront and n<3:continue
                    x=L*(j/n-.5)
                    arc.box(marble,x,T*.5,0,.48,T-.462,.476,p)
            if not arcade and not openFront:
                arc.box(dark,0,3.47,0,L+.047,.732,.314,p)
                shop.box(smoke,0,.254,0,L,.278,.22,p)
                shop.box(brass,0,3.05,0,L,.063,.229,p)
    for a,b in zip(P[37:42],P[38:43]):
        pane(mass,arcadePane,a,b,4.25,T-.42)
        p,L,t=segment(a,b)
        arc.box(oxide,0,4.493,0,L+.17,.928,.727,p)
        arc.box(marble,0,8.731,0,L+.143,1.12,.779,p)
        shop.box(jamb,-L/2,8.195,0,.126,8.245,.227,p)
    arc.box(way,30.61,4.513,2.848,11.863,1.164,.633)
    sign('esplanade mall',identity,4.54,3.219,9.54,.913,pi,x=30.61,style='mall')
    for x in [24.61,36.54]:
        pad(inside,wine,x,2.04,.53,.583,G,4.23)
    for x in [18.05,43.18]:
        for z in [-37.2,-21.7,-7.38,3.44]:
            inside.rod(dust,(x,G,z),(x,T-.45,z),.397,.431,sides=10)
            inside.rod(oxide,(x,G,z),(x,G+.71,z),.51,sides=10,caps=True)
            hard(oval(x,z,.431,.431,7),G,T-.43)
platforms()

def stairway():
    z=-5.0625;pitch=50/128
    x=30.625;y=G;w=6.35
    for flight in range(3):
        for hand in (-1,1):
            X=x+hand*(w*.5-.057)
            a=[X,y+.86,z+.05];b=[X,y+.86+27*.16,z-27*pitch-.05]
            inside.rod(edge,a,b,.055,sides=6)
            inside.rod(steel,(X,y+.14,z),(X,y+.14+27*.16,z-27*pitch),.072)
            for j in range(10):
                q=blend(a,b,j/9)
                det.rod(steel,(X,q[1]-.896,q[2]),q,.039)
            for j in range(3):
                p=blend(a,b,j/3);q=blend(a,b,(j+1)/3)
                hard(ring(identity,X,(p[2]+q[2])*.5,.11,p[2]-q[2]),max(.011,p[1]-.96),q[1])
        for i in range(27):
            y+=.16
            pad(inside,dust,x,z-pitch*.5,w,pitch,y-.584,y)
            det.box(jamb,x,y-.014,z-.019,w,.032,.043)
            for j in (-1,1):
                det.box(bronze,x+j*(w*.5-.135),y+.006,z-.157,.245,.023,.207)
                if not i%3:det.box(warm,x+j*(w*.5-.135),y-.07,z+.028,.231,.058,.094)
            z-=pitch
        if flight<2:
            pad(inside,plaza,x,z-211/256,w,211/128,y-.542,y)
            for j in (-1,1):
                X=x+j*(w*.5-.057)
                inside.rod(edge,(X,y+.86,z),(X,y+.86,z-211/128),.054)
            z-=211/128
    assert abs(z+40)<1e-4 and abs(y-T)<1e-4
    # Interior walls below the stair, with a timber face and a brass rail.
    for side in [-1,1]:
        X=x+side*(w*.5-.07)
        guards.polygon(frost,(X,G,-9.2),(X,1.84,-9.2),(X,T-.63,-40),(X,G,-40))
        inside.rod(brass,(X,1.886,-9.23),(X,T-.69,-40),.04)
    pad(inside,bronzeGlass,x,-32.7,w,14.43,G,7.4)
    inside.box(way,x,5.126,-1.721,8.45,.873,.291)
    sign('↑  Roof Terrace   /   L4',identity,5.126,-1.534,7.39,.575,pi,x=x,style='guide')
    sign('↑  Waterfront   /   Outdoor Theatre',identity,5.126,-1.909,7.52,.555,0,x=x,style='guide')
    for j in [-1,1]:inside.rod(steel,(x+3.85*j,5.371,-1.721),(x+3.85*j,T-.459,-1.721),.041)
stairway()


def foyer():
    # Five offset fan-shaped metal vaults. A narrow glazed zigzag between
    # the two performance halls is the daylight aperture, away from the sun.
    F=P[70:]+P[0:4]
    tip=(-21.52,11.343,-14.66)
    rim=P[74:]+P[:1]
    for i,(a,b) in enumerate(zip(rim,rim[1:])):
        p,L,theta=segment(a,b)
        for floor in (0,1):
            if floor==1 or i not in [3,4]:
                pane(mass,arcadePane,a,b,3.9*floor,3.9*floor+3.91)
                if not floor:hard(ring(p,0,0,L+.1,.232),G,4.17)
        for j in range(max(1,round(L/1.84))):
            ax=L*(j/max(1,round(L/1.84))-.5)
            shop.box(jamb,ax,5.82,0,.132,4.04,.24,p)
            if i not in [3,4]:shop.box(jamb,ax,1.921,0,.099,3.87,.19,p)
        arc.box(steel,0,4.12,0,L+.091,.474,.38,p)
        arc.box(steel,0,7.851,0,L+.134,.411,.862,p)
        # Each vault is a ruled fan with its own vertical standing seam.
        def roof(u,v):
            x,z=blend(a,b,u)
            return blend((x,7.904+sin(pi*u)*.51,z),tip,v)
        mass.patch(canopy,9,5,roof)
        arc.rod(cool,roof(0,0),tip,.118)
        inside.rod(shadow,p(0,7.638,0),(tip[0],tip[1]-.35,tip[2]),.171)
        if i in (3,4):
            pad(inside,steel,-L*.5,0,.34,.343,.023,4.51,p)
            inside.box(way,0,4.348,0,L+.24,.93,.47,p)
            sign('Esplanade' if i==3 else 'Box Office',p,4.348,.266,max(3.37,L-.66),.691,pi+theta)
    for a,b in [[rim[-1],P[3]],[rim[0],P[70]]]:
        c=(a[0],7.9,a[1]);d=(b[0],11.26,b[1])
        mass.polygon(canopy,c,tip,d)
        arc.rod(bright,c,d,.113)
    hard(F,7.583,10.252)
    mass.polygon(bronzeGlass,(P[3][0],T,P[3][1]),(P[70][0],T,P[70][1]),(P[70][0],7.901,P[70][1]),(P[3][0],7.901,P[3][1]))
    # Box office with a stepped fascia and a concourse of suspended luminaires.
    p=pivot(-53.21,0,-24.8,.485)
    pad(inside,cedar,0,0,11.47,1.65,.125,1.064,p)
    inside.box(black,0,1.17,0,11.81,.24,1.845,p)
    inside.box(way,0,3.545,0,11.87,.834,1.626,p)
    sign('Box Office     /     Information',p,3.555,-.841,10.97,.617,.485,style='guide')
    for i in range(-2,3):
        inside.box(jamb,i*2.1,1.68,-.19,.632,.426,.078,p)
        inside.rod(steel,p(i*2.1,1.101,-.19),p(i*2.1,1.63,-.19),.031)
        inside.rod(steel,p(i*2.1,3.831,0),p(i*2.1,8.771,0),.041)
    for i in range(6):
        for j in range(4):
            x=-63.82+i*5.44+j*3.25
            z=-27.49-j*5.18+i*1.51
            H=4.95+1.719*(.5+.5*cos(i*.985-j*.626))
            det.rod(jamb,(x,H,z),(x,9.413,z),.017)
            inside.rod(warm,(x,H-.85,z),(x,H,z),.156,.161,sides=8,caps=True)
    for i in range(3):
        for j in range(8):
            x=-15.57+j*5.8;z=-14.09+i*5.21
            inside.rod(brass,(x,T-.432,z),(x,7.917,z),.025)
            inside.rod(warm,(x,6.861,z),(x,7.931,z),.241,sides=8,caps=True)
foyer()

