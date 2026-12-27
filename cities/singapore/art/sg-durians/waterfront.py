# Open-air theatre. Separate membrane bays, arcs, load masts, apron and stalls.
# Rigging and backline are deliberately separate so the game never needs to
# draw concert desk knobs or an unlit wash lantern across Marina Bay.
base=Kit('DBS Outdoor Theatre / shells and stands')
scaffold=Kit('DBS Outdoor Theatre / trusses',529)
show=Kit('DBS Outdoor Theatre / house fixtures',210)
iron=Kit('DBS Outdoor Theatre / lighting rail',99,False)
pine=surface('Tropical timber',0x816341,3)
brushed=surface('Travertine paving',0xC6BCAE,13)
gunmetal=surface('Black PA',0x191A1A)
blue=surface('Console',0x31565F,50)
equ=surface('Level meter',0x79D2B8,51)
M=28.56
Z=85.63
def arcrow(r,t,y=0):return (M+r*sin(t),y,Z-r*cos(t))
def seats():
    # The court curls into the waterfront promenade through a planted apron.
    court=site['ways'][78]['pts']
    lawn=site['ways'][79]['pts']
    slab(base,marble,court,-.12,.12,brushed)
    slab(base,slate,lawn,-.1,.099,plaza)
    clip=[(-14.36,56.33),(2.614,46.32),(3.73,59.95),(13.11,84.2),(44.27,85.3),(63.34,60.35),(118.75,68.09),
          (121.84,58.91),(194.18,59.42),(194.1,81.847),(59.749,77.814),(53.8,83.5),(44.243,90.2),(36.91,94.41),(22.25,94.97),(12.09,90.47),(.45,81.745),(-3.817,72.701),(-108.5,70.63),(-125.39,70.39),(-117.34,31.854),(-104.67,44.394),(-91.39,56.37),(-63.27,51.47),(-51.63,47.71),(-41.71,49.5)]
    slab(base,slate,clip,-.016,.078,slate)
    slab(base,slate,plan[14],-.1,.112,slate)
    # Tiers wrap around the sound desk, interrupted by shallow aisle steps
    # in the centre and on the sides. Seating consists of solid, broad risers.
    def segmentSeat(a,b,t0,t1,y0,y1,c,k,n):
        def pt(i,j):return arcrow(mix(a,b,i),mix(t0,t1,j),y1)
        k.patch(c,1,n,pt,False)
        k.patch(under,1,n,lambda i,j:arcrow(a,mix(t0,t1,j),mix(y0,y1,i)),False)
        k.patch(wine,1,n,lambda i,j:arcrow(b,mix(t0,t1,j),mix(.089,y1,i)),False)
        pts=[]
        for s in (t0,t1):
            k.polygon(wine,arcrow(a,s,.09),arcrow(a,s,y1),arcrow(b,s,y1),arcrow(b,s,.09))
        pts=[XZ(pt(0,i/n)) for i in range(n+1)]+[XZ(pt(1,1-i/n)) for i in range(n+1)]
        hard(pts,.05,y1)
    for j in range(9):
        A=17.12+j*1.133;B=A+1.133
        zen=.045;L=.741+.022*j
        for a,b in [(-L,-zen),(zen,L)]:
            top=.112+.317*(j+1)
            segmentSeat(A,B,a,b,top-.324,top,oxide,base,11)
            for n in range(4):
                r=A+.089+n*.115
                show.patch([pine,teak,blond,teak][n],1,12,lambda u,v:arcrow(r+u*.104,mix(a,b,v),top+.058),False)
            scaffold.patch(bronze,1,11,lambda u,v:arcrow(A+.086+u*.455,mix(a,b,v),top+.042),False)
            for s in (a,b):
                show.rod(warm,arcrow(A+.115,s,top+.058),arcrow(A+.389,s,top+.058),.016)
        for step in range(2):
            y=.112+.1585*(j*2+step+1)
            X=mix(A,B,step/2);Y=mix(A,B,(step+1)/2)
            segmentSeat(X,Y,-zen,zen,y-.162,y,dust,base,3)
            for a,b in [(-L-.091,-L),(L,L+.091)]:
                segmentSeat(X,Y,a,b,y-.162,y,dust,base,2)
    for i in range(30):
        if i in (14,15,16,17,18):continue
        a,b=[XZ(arcrow(27.35,mix(-1.044,1.044,(i+j)/30))) for j in (0,1)]
        railing(a,b,.112+9*.317,.924,k=show)
    # Return flights from the forecourt, with room to turn on the crest.
    for i in range(19):
        y=.112+(i+1)*.15;z=49.621+(i+.5)*.41
        pad(scaffold,slate,M,z,3.94,.41,.07,y)
        show.box(bone,M,y-.014,z-.205,3.94,.033,.044)
    pad(scaffold,slate,M,57.892,3.94,.988,.07,2.962)
    for s in (-1,1):
        x=M+s*1.919
        scaffold.rod(steel,(x,.91,49.62),(x,3.911,57.535),.051,sides=6)
        for j in range(7):
            z=49.639+j*1.299
            show.rod(steel,(x,.219+j*.466,z),(x,.914+j*.499,z),.031)
    # Apron with splayed wings and two short access stairs.
    deck=[(14.7,78.48),(42.56,78.48),(43.69,82.3),(42.433,86.73),(36.68,90.746),(28.57,92.159),(20.56,90.746),(14.87,86.73),(13.65,82.3)]
    slab(base,black,deck,.121,.939,teak)
    base.box(shadow,M,.794,78.427,27.932,.273,.152)
    pad(base,slate,16.5,76.166,2.31,.721,.024,.107)
    for j in range(5):
        pad(show,teak,16.5,76.574+j*.428,2.274,.431,.101,.112+(j+1)*.1645)
    for s in [-1,1]:
        for j in range(5):
            x=M+s*(17.018-j*.43)
            pad(show,slate,x,82.665,.43,1.969,.086,.112+(j+1)*.1645)
    for j in range(18):show.box(under,M,.943,78.793+j*.495,26.5,.018,.013)
seats()
def shell():
    # Main barrel and detached swept side wings. The rear arch descends
    # behind the platform with no opaque wall in front of the water.
    def roof(u,v,k=0):
        x=2*u-1
        z=75.148+16.334*v+.73*x*x
        return (M+x*(14.624+1.425*v),7.471+4.392*(1-x*x)-3.111*v+.687*sin(pi*v)+k,z)
    base.patch(flag,28,13,roof)
    for j in range(7):
        f=lambda u,q=j:roof(u,q/6,-.183)
        scaffold.rail(pearl,19,.177 if j in (0,6) else .094,f,sides=5)
        if not j%3:
            scaffold.rail(steel,19,.073,lambda u:roof(u,j/6,-.71))
            for i in range(16):
                show.rod(steel,roof(i/16,j/6,-.194),roof((i+.5)/16,j/6,-.706),.045)
                show.rod(steel,roof((i+.5)/16,j/6,-.706),roof((i+1)/16,j/6,-.194),.045)
    for i in range(8):
        scaffold.rail(bright,12,.105,lambda v:roof(i/7,v,-.081))
    for side in [-1,1]:
        edgeU=0 if side<0 else 1
        q=roof(edgeU,1)
        foot=(M+side*15.9,.083,85.1)
        scaffold.rod(pearl,foot,q,.271,.199,sides=8)
        scaffold.rod(pearl,foot,roof(edgeU,0),.291,.178,sides=8)
        hard(oval(foot[0],foot[2],.364,.325,8),-.17,5.5)
        peak=(M+side*21.364,13.356,68.442)
        def wing(u,v):
            a=roof(edgeU,.756*u)
            b=blend(peak,(M+side*21.76,6.188,77.52),u)
            x,y,z=blend(a,b,v)
            return x,y-4.11*v*(1-v)-.852*sin(pi*u),z
        base.patch(flag,8,14,wing)
        scaffold.rail(pearl,8,.171,lambda t:wing(t,1),sides=5)
        scaffold.rail(bright,11,.131,lambda t:wing(0,t))
        mast=(peak[0]+side*1.1,17.389,67.991)
        base.rod(pearl,(peak[0],.075,70.211),mast,.294,.073,sides=6)
        base.rod(bright,peak,mast,.091)
        scaffold.rod(bright,mast,(peak[0]+side*3.2,.048,66.935),.032)
        hard(oval(peak[0],70.21,.27,.27,8),.07,13.4)
    # Short, raised membrane over the audience and its pair of slim masts.
    def fly(u,v):
        x=u*2-1
        return (M+x*(20.84-5.77*v),8.804+3.81*x*x*(1-v)+3.768*v*(1-x*x)-1.17*sin(pi*v),66.827+8.4*v+1.7*x*x)
    base.patch(flag,24,11,fly)
    scaffold.rail(bright,17,.145,lambda t:fly(t,0))
    scaffold.rail(bright,17,.135,lambda t:fly(t,1))
    for i in [0,1]:scaffold.rail(bright,10,.157,lambda t:fly(i,t))
    # The aft tensile mast and inflatable baffle can be seen from Jubilee.
    base.rod(bone,(M,.919,90.127),(M,20.33,92.457),.369,.052,sides=9)
    for s in (-1,1):scaffold.rod(bright,(M,20.296,92.466),roof(.5+s*.34,.978),.041)
    def lantern(u,v):
        rad=.357+sin(pi*v)**2*.642
        return (M+rad*cos(tau*u),.93+7.973*v,90.127+v*.9+rad*sin(tau*u))
    base.patch(flag,14,8,lantern)
    hard(oval(M,90.21,1.291,1.33,9),.923,9.28)
shell()


# Stage furniture and practical lighting. The movable heads attach to the
# same truss coordinates used by the beam renderer and its projected pools.
patrons=[]
def visitor(p,x,y,z,theta,style,activity,seat=.474):
    a,b,c=p(x,y,z)
    patrons.append([round(a,4),round(b,4),round(c,4),round(theta,4),style,activity,round(seat,3)])
def dressStage():
    # Rehearsal microphone. The upright and the right hand meet at 1.427m.
    Z0=82.083
    x=M+.161
    show.rod(gunmetal,(x,.94,Z0-.302),(x,.988,Z0-.302),.228,sides=12,caps=True)
    show.rod(gunmetal,(x,.963,Z0-.302),(x,2.337,Z0-.302),.021,sides=7)
    iron.rod(bright,(x,2.123,Z0-.302),(x,2.236,Z0-.302),.027,sides=7)
    show.rod(gunmetal,(x,2.319,Z0-.302),(M+.024,2.438,Z0-.139),.03,sides=6)
    show.rod(steel,(M+.027,2.435,Z0-.143),(M+.004,2.443,Z0-.11),.036,sides=8,caps=True)
    visitor(identity,M,.939,Z0,0,21,'rehearsal')
    # House PA clusters, monitor wedges, stack feet and power cabling.
    for s in (-1,1):
        p=pivot(M+s*11.353,.939,76.873,-.176*s)
        for i in range(4):
            show.box(gunmetal,0,6.875-i*.696,i*.062,1.243,.672,.773,p)
            show.box(grate,0,6.875-i*.696,i*.062-.398,1.13,.559,.041,p)
        scaffold.rod(black,p(-.42,6.943,0),p(-.42,8.84,.064),.066)
        scaffold.rod(black,p(.42,6.943,0),p(.42,8.84,.064),.066)
        for i in range(3):
            x=M+s*(12.331-i*1.246)
            show.box(gunmetal,x,1.4,84.037,1.169,.925,.869)
            show.box(shadow,x,1.403,83.588,1.056,.83,.044)
            iron.box(bright,x,1.149,83.561,.097,.039,.031)
            iron.rod(dark,(x,1.398,83.627),(x,1.398,83.553),.32,sides=12,caps=True)
        for j in range(3):
            x=M+s*(2.236+3.326*j)
            p=pivot(x,.935,79.134,.131*s)
            show.box(black,0,.184,0,.774,.345,.544,p)
            show.polygon(grate,p(-.348,.381,-.267),p(.348,.381,-.267),p(.348,.243,.272),p(-.348,.243,.272))
            iron.rod(black,p(0,.124,-.31),p(.412,.022,-.26),.014)
        for k in range(3):
            X=M+s*(9.314+k*.057)
            iron.rail(black,15,.014,lambda t:(X+.251*sin(4*pi*t),.95,79.44+t*5.839))
    # Rim percussion kit on its own riser, chrome tripod feet and bronze cymbals.
    p=pivot(M-3.511,.941,86.31,.084)
    pad(show,gunmetal,0,0,3.797,2.875,0,.259,p,False)
    hard(ring(p,0,0,3.797,2.875),.93,1.208)
    show.rod(black,p(0,.684,-.447),p(0,.684,.36),.432,sides=18,caps=True)
    show.rod(smoke,p(0,.684,-.47),p(0,.684,-.48),.431,sides=18,caps=True)
    show.rod(black,p(0,.684,-.49),p(0,.684,-.53),.395,sides=18,caps=True)
    for i,(x,y,z,r) in enumerate([(-.348,1.192,-.086,.206),(.161,1.183,-.086,.222),(.756,.85,.227,.286),(-.688,.91,.34,.226)]):
        show.rod(steel,p(x,.261,z),p(x,y,z),.023,sides=5)
        show.rod(wine,p(x,y-.275,z),p(x,y,z),r,sides=11,caps=True)
        for h in (y-.282,y-.023):show.rod(bright,p(x,h,z),p(x,h+.034,z),r+.016,sides=11,caps=True)
        for j in range(6):
            a=x+cos(tau*j/6)*(r+.013);b=z+sin(tau*j/6)*(r+.013)
            iron.rod(edge,p(a,y-.259,b),p(a,y-.046,b),.014)
    for i,(x,z,h,r) in enumerate([(-1.153,-.17,1.565,.32),(-.876,.659,1.311,.283),(.555,-.478,1.591,.336),(1.16,.582,1.52,.37)]):
        show.rod(bright,p(x,.299,z),p(x,h+.071,z),.023)
        show.rod(bronze,p(x,h-.043,z),p(x,h,z),r,.059,sides=13,caps=True)
        for j in range(3):iron.rod(edge,p(x,.572,z),p(x+.292*cos(tau*j/3),.259,z+.292*sin(tau*j/3)),.017)
    show.rod(shadow,p(0,.261,.72),p(0,.752,.72),.041,sides=5)
    show.rod(black,p(0,.706,.72),p(0,.827,.72),.212,sides=10,caps=True)
    hard(ring(p,0,0,2.85,1.785),1.18,2.354)
    # Stage keyboard without branding or audio samples.
    p=pivot(M+4.635,.949,84.711,.322)
    for i in (-.146,.146):
        for s in (-1,1):
            show.rod(black,p(s*.446,0,i),p(-s*.521,.919,i),.034,sides=5)
    show.box(gunmetal,0,.96,0,1.681,.156,.482,p)
    for i in range(48):
        x=(i-23.5)*.031
        iron.box(pearl,x,1.034,.116,.029,.052,.179,p)
        if i%7 not in (2,6):iron.box(black,x+.015,1.073,.077,.017,.044,.124,p)
    hard(ring(p,0,0,1.66,.466),.897,1.98)
    # Trusses are fixed. Runtime heads hinge below the lower chords.
    for j,q in enumerate([76.244,81.674,87.04]):
        h=8.963-j*.329
        for step in [0,.359]:
            scaffold.rod(steel,(M-10.547,h+step,q),(M+10.547,h+step,q),.087,sides=5)
        for i in range(33):
            x=M-10.545+i*.639
            show.rod(cool,(x,h+.355*(i%2),q),(x+.639,h+.355*((i+1)%2),q),.036)
            if i%3==1:
                y=h-.141
                show.rod(black,(x,y,q),(x,y-.282,q),.174,sides=8,caps=True)
                show.rod(electric,(x,y-.271,q),(x,y-.324,q),.159,sides=8,caps=True)
        for x in (-9.45,-3.21,3.21,9.45):
            show.rod(jamb,(M+x,h+.271,q),(M+x,h+2.88,q),.044)
dressStage()
def lightdesk():
    # Door-sized opening on the return flight into a raised control booth.
    pad(scaffold,wine,31.3,57.969,6.729,1.571,.053,2.965)
    p=pivot(32.724,2.965,58.573,.157)
    pad(base,wine,0,0,3.938,3.644,-2.902,0,p,False)
    hard(ring(p,0,0,3.938,3.644),.086,2.965)
    for a,b in [[(-1.962,-1.782),(1.962,-1.782)],[(1.962,-1.782),(1.962,1.766)]]:
        railing(XZ(p(a[0],0,a[1])),XZ(p(b[0],0,b[1])),2.965,.921,k=show)
    show.box(black,0,.369,.925,3.499,.693,.945,p)
    show.box(steel,0,.688,.925,3.533,.136,.966,p)
    hard(ring(p,0,.926,3.544,.933),2.956,3.887)
    for j in range(-1,2):
        x=j*.916
        show.box(gunmetal,x,.804,.86,.871,.144,.739,p)
        show.box(black,x,.946,1.151,.743,.336,.113,p)
        show.box(blue,x,.946,1.089,.683,.292,.019,p)
        for i in range(10):
            u=x+(i-4.5)*.078
            iron.box(smoke,u,.897,.702,.012,.009,.229,p)
            iron.box(bright,u,.911,.687+.073*cos(1.876*i+j),.051,.054,.048,p)
            iron.box(equ,u,.89,.918,.043,.052,.062,p)
            for led in range(int(3+2.137*sin(1.341*i+j*.72))):
                iron.box(equ if led<3 else warm,u,.867+.042*led,1.066,.039,.022,.026,p)
    show.box(way,-1.622,.993,1.201,.488,.477,.131,p)
    sign('LX',p,1.028,1.116,.39,.228,.157,-1.622)
    sign('LIGHTING  /  STAGE',p,.49,.401,2.872,.284,.157,style='guide')
    # Inside the venue, populate a few rows unevenly. Sitters look towards
    # the pool of light at centre stage, leaving both public aisles free.
    for i,(j,ang) in enumerate([(1,-.22),(1,-.278),(2,.54),(3,-.624),(3,-.559),(3,.202),(4,.291),(4,.336),(5,-.177),(5,.78),(6,-.407),(6,-.47),(7,.368),(7,.432)]):
        y=.112+.317*j
        x,_,z=arcrow(17.437+j*1.133,ang)
        visitor(identity,x,y,z,pi+ang,[0,3,16,2][i%4],'seat',.375)
lightdesk()

