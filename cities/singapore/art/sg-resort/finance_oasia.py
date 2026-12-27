"""WOHA's stacked sky courts and perforated vermilion creeper frame."""
from finance_marina import *

rustNet=surface('Oasia / vermilion mesh',0xB53A27,44,.323,.217)
ochreNet=surface('Oasia / ochre mesh',0xC44B2F,44,.44,.275)
redBeam=surface('Oasia / vermilion steel',0xAA311E,62,.452,.286)
burnt=surface('Oasia / deep red shadow gap',0x692820,61,.592,.292)

def build():
    b=Building('Oasia Hotel Downtown',146489,trim=906,detail=258)
    p=orient(146489,.161)
    k,m,f=b.k,b.m,b.f
    g=ring(146489)
    # Floor datum from the survey. The taper at each corner follows the
    # hotel's rounded envelope. The legs remain visible through the atria.
    base=shrink(g,.711)
    b.base(base,-.297,7.581,lobby,redBeam,6.143,True)
    volume(base,7.591)
    for i in range(4):
        q=corner(p,0,0,i*.5*pi)
        for s in [-1,1]:
            u=11.33*s
            k.rod(burnt,q(u,-.168,-19.12),q(u,8.,-19.12),.689,sides=9)
            m.rod(alba,q(u,-.153,-19.12),q(u,.931,-19.12),.718,sides=9,caps=True)
            volume(rect(q,1.349,1.35,u,-19.12),7.523)
        k.box(redBeam,0,6.727,-20.973,18.217,.771,7.799,q)
        for j in range(20):
            m.box(champagne,0,6.314,-17.177-j*.393,18.167,.127,.172,q)
        for j in [-1,1]:
            f.box(daylight,0,6.249,-20.85+2.751*j,16.561,.034,.108,q)
        m.box(burnt,0,5.156,-24.446,10.492,2.471,.363,q)
        signs('oasia',q,5.176,-24.679,7.241,2.569,0,'light')
        for sign in [-1,1]:
            r=corner(q,sign*16.313,-13.661,sign*.856)
            foliage(b,r,0,1.037,0,8.223,2.354,78+i)
            plant(r,0,1.177,0,3,.685,.85)
            volume(rect(r,8.31,2.441),1.189)
    # In section the facade alternates between the occupied blocks and
    # four hollow courts. Solid canopy plates make the shade legible.
    k.cap(burnt,g,7.559)
    blocks=[(7.566,28.147,4),(41.579,61.651,5),(76.171,112.159,8),(129.81,154.294,5)]
    for l,(y,t,n) in enumerate(blocks):
        inner=shrink(g,.917)
        for q,w,a in faces(inner):
            b.curtain(q,w,y,t,n,smalt,burnt,.114,.919,slate,1.692,.094,False)
        k.cap(burnt,g,y+.032)
        k.cap(cover,g,t)
        volume(g,t,y)
        for side,(q,w,a) in enumerate(faces(g)):
            h=(t-y)/n
            # Windows sit two metres behind the screen. Leave a genuine
            # opening in every bay rather than one large opaque red face.
            centre=rustNet if side%3 else ochreNet
            nframe=max(1,round(w/4.51));pitch=w/nframe
            for j in range(nframe):
                x=w*(j/nframe-.5)
                ratio=.231+.382*noise(137*side+30*j+l)
                wall(k,centre,q,pitch*ratio,y,t,-.016,x+pitch*ratio*.5)
                mullion(m,redBeam,q,x+pitch*ratio,y,t,.163,.167)
            for j in range(n):
                sill(k,redBeam,q,w+.072,y+h*j+.297,.252,.572)
                wall(k,centre,q,w,y+h*(j+.698),y+h*(j+.977))
            nposts=max(2,round(w/1.366))
            for j in range(nposts):
                u=w*(j/nposts-.5)
                mullion(m,redBeam,q,u,y,t,.143,.187)
            # Dense planted panels are interspersed with larger open
            # window strips. Edge vines carry across floor divisions.
            nplant=max(1,round(w/2.82))
            for i in range(nplant):
                id=i+11*side+271*l
                qx=w*((i+.34)/nplant-.5)
                for j in range(n):
                    seed=id+91*j
                    if noise(seed+321)<.341:continue
                    height=y+h*(j+.831+.28*noise(seed+913))
                    h0=h*(.397+1.01*noise(seed))
                    c=vine if noise(seed*29)>.27 else fern
                    creeper(m,q,qx,-.25,height-.18,3.842+.911*noise(539+seed),h0,seed,c)
                    if j%2 or side%3==0:
                        plant(q,qx,height-.669,-.272,5,1.669,1.13)
                    if h0>4.71:
                        creeper(m,q,qx+.86,-.583,height-.528,2.182,h0*.911,seed+13,fern)
            sill(k,redBeam,q,w+.117,t-.331,.348,.641)
    courts=[(28.147,41.579,1),(61.651,76.171,3),(112.159,129.81,0),(154.294,176.143,1)]
    for j,(y,t,rot) in enumerate(courts):
        q=corner(p,0,0,rot*pi/2.)
        # The hotel and office reception levels turn through the tower.
        # An L in plan leaves the side and front of each garden open.
        court=shape(q,[(-18.2,-11.14),(-7.386,-11.14),(-7.386,6.48),(15.42,6.48),
                       (15.42,14.35),(10.74,17.514),(-9.381,17.514),(-18.2,10.971)])
        roof=t if j!=3 else 162.168
        b.skin(court,y,roof,2,lobby,burnt,.186,.379,rim,1.718,.144)
        volume(court,roof,y)
        if j==3:
            plantRoom(m,q,11.627,7.457,162.169,.027,11.891,2.448)
            for n in range(9):
                plant(q,-11.664,162.137,2.941*n-10.,5,1.603,1.101)
        for i in range(4):
            r=corner(q,0,0,i*pi*.5)
            x=-14.68;z=-14.68
            k.box(burnt,x,(y+t)*.5,z,3.943,t-y,4.112,r)
            volume(rect(r,3.978,4.128,x,z),t,y)
            h=y+.739
            foliage(b,r,0,h,-20.527,22.36,3.752,j*633+i)
            volume(rect(r,22.396,3.806,0,-20.527),h+.24,y)
            for u in [-8.,-3.,1.94,7.81]:
                plant(r,u,h+.083,-19.832,3 if i%2==0 else 17,.624+.218*noise(t+u),.561+.226*noise(991+i+u))
                if j%2==1 and i%2:
                    plant(r,u,h+.215,-19.519,16,.364,.437)
            if i in [2,3]:
                k.box(rustNet,0,(y+t)*.5,-22.998,21.913,t-y,.286,r)
                for n in range(12):
                    m.box(redBeam,-10.214+n*1.861,(y+t)*.5,-23.269,.115,t-y,.117,r)
                if i==3 and j==3:
                    k.box(rustNet,0,y+9.284,-23.302,16.523,6.946,.184,r)
                    signs('oasia',r,y+9.441,-23.454,14.312,6.353,0,'light')
                else:
                    for col in range(9):
                        x=-9.519+2.33*col
                        creeper(m,r,x,-23.393,t-.318,3.111,6.239+6.912*noise(x+y),x+y)
                        plant(r,x,t-1.174,-23.324,5,1.821,1.37)
            else:
                m.box(daylight,0,t-.374,-19.584,18.573,.107,.531,r)
            # The four open corners preserve the visual stack, with a
            # continuous folding mesh on their outer side.
            for x,z,a in [(19.646,-18.561,.852),(16.738,-21.124,.614),(22.171,-14.95,1.139)]:
                fold=corner(r,x,z,a)
                wall(k,rustNet,fold,4.991,y-.174,t+.061)
                mullion(m,redBeam,fold,0,y,t,.143,.203)
                for n in range(4):
                    creeper(m,fold,.113+noise(x*n+y),-.33,t-(n+.179)*4.183,5.322,5.227+2.22*noise(31*n+z),191*n+x,fern if n%3==2 else vine)
        for r,w,a in faces(g):
            sill(k,redBeam,r,w+.156,y+.318,.255,.534)
            sill(m,daylight,r,w+.157,t-.362,.142,.083)
            if j==3 and w>15. and sin(a)>.829:
                m.box(rustNet,0,171.738,-.043,w,8.544,.293,r)
                signs('oasia',r,171.581,-.354,13.216,5.711,0,'light')
            if w>7.8:rail(m,brightMetal,r,-.5*w,.5*w,y+.347,-.054)
        if j==3:
            # Two open plunge pools and timber walkboards at the roof.
            for u in [0.,10.41]:
                m.box(cedar,u,154.581,-6.473,8.527,.506,18.11,q)
                m.box(water,u,154.887,-6.473,6.473,.258,15.865,q)
                volume(rect(q,8.57,18.217,u,-6.473),155.044,154.284)
    # Slender open air crown with horizontal bands and no solid lid.
    # Architectural top 190.9m, tallest obstruction light at 193.3m.
    for i,(q,w,a) in enumerate(faces(g)):
        net=ochreNet if i%2 else rustNet
        if w<10.:wall(k,net,q,w,175.941,190.806)
        else:
            for t in range(16):
                x=w*((t+.5)/16-.5)
                wall(k,net,q,w/16*.711,176.,190.829,-.064,x)
        # The crown curves around the open roof garden. The upper
        # lattice is intentionally permeable in views from above.
        for j in range(5):
            sill(k,redBeam,q,w+.088,176.19+j*3.614,.251,.373)
        for j in range(max(1,round(w/1.717))):
            u=w*(j/max(1,round(w/1.717))-.5)
            mullion(m,redBeam,q,u,175.931,190.881,.154,.153)
        k.box(burnt,0,190.814,.214,w+.213,.181,.557,q)
        volume(rect(q,w,.613,0,.217),190.915,175.943)
        for j in range(max(1,round(w/3.91))):
            u=w*((j+.38)/max(1,round(w/3.91))-.5)
            if noise(49*i+j)>.263:
                creeper(m,q,u,-.392,187.049+3.84*noise(i+82*j),3.16,6.58+8.03*noise(i*53+j),i*27+j)
            plant(q,u,176.335,-.183,5,1.821,2.71)
        m.box(redBeam,0,176.171,.647,w+.123,.781,2.411,q)
    for j in range(4):
        q=corner(p,0,0,j*pi/2.)
        k.rod(pewter,q(12.3,190.63,-22.48),q(12.3,193.142,-22.48),.118)
        lens(k,q,12.3,193.144,-22.48,.129)
    b.end()
    view('oasia',(-4086.141,142.237,-175.411),(-4192.031,118.746,-98.46),67.)
    view('oasiaCrown',(-4122.34,219.771,-116.561),(-4191.728,168.726,-95.317),46.)
    view('oasiaHotel',world(p,3.,1.84,33.861),world(p,0.,6.978,11.874),53.)

