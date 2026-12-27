"""Marina Bay Sands • three distinct paired hotel wings.

The split transverse section and the floor at which the inclined members
join the vertical slab follow Arup Journal 1/2012 pp 16–23. The stepped
slabs, floor-to-floor shade fins, return walls and the open transfer storey
are separate pieces. Data anchors are in survey.json.
"""
from workshop import *

# Number, west grid centre X/Z, angle, number of bays, structural span,
# room depth, east grid stagger, flare at grade, glass pavilion underside.
towers=[
    (1,-112.7,-25.6,.187,15,58.26,12.15,-7.72,23.62,193.12),
    (2,1.7,-9.03,.012,15,59.67,12.23,-7.91,15.48,193.12),
    (3,95.25,-17.82,-.151,11,44.86,12.12,-6.32,6.69,193.12),
]
def tower(number,X,Z,yaw,bays,width,depth,shift,flare,crown):
    name='Hotel tower %d'%number
    p=pivot(X,0,Z,yaw)
    shell=Kit(name+' / rooms, paired slabs and curved gable')
    edgework=Kit(name+' / shadow fins, planted balconies and steel',1120,False)
    close=Kit(name+' / railing returns, curtain wall brackets and planters',350,False)
    a,b=-width/2,width/2
    pitch=width/bays
    threshold=14.05
    count=51;interval=(crown-threshold)/count
    # The two legs meet at level 23. The east rooms recess above that level.
    # At grade tower 1 splays ~26 degrees while tower 3 has a smaller fan.
    def sep(h):return flare*max(0,1-h/80.46)**1.83
    def east(h):return depth*2+1.38+sep(h)
    def q(u,h,d=0):return p(u+shift,h,east(h)+d)
    rng=lambda i:noise(i+number*462)
    # WEST • dark blue bedrooms, champagne spandrels, polished vertical fins.
    for j in range(count):
        y=threshold+j*interval
        t=y+interval
        for i in range(bays):
            l=a+pitch*i;seed=157*i+j*71
            tone=clamp(floor(1.5+3.7*rng(seed)+.95*rng(61*i)),0,7)
            # Central daylight pane and two returns. Curtains vary per room
            # but not per vertex. Reserve isolated warm grey rooms for linen.
            if rng(seed+92)>.939:tone=6
            if rng(seed+91)<.055:tone=0
            for k in range(3):
                g=l+pitch*k/3
                tint=clamp(tone+(1 if k!=1 and rng(seed*5+k)>.62 else 0),0,7)
                shell.sheet(west[tint],g,g+pitch/3,y+.428,t,0,p)
        shell.sheet(seam[1+(j%12 in (1,2))],a,b,y,y+.428,0,p)
        edgework.sheet(smoke,a,b,y+.397,y+.477,-.06,p)
        edgework.sheet(jamb,a,b,t-.101,t-.012,-.044,p)
        # Open metal returns make each floor line catch the sun separately.
        edgework.polygon(cool,p(a,y+.472,0),p(a,y+.472,-.292),p(b,y+.472,-.292),p(b,y+.472,0))
        if j%3==2:
            for i in range(1,bays*3):
                u=a+pitch*i/3
                close.polygon(bright,p(u-.063,y+.27,-.46),p(u+.063,y+.27,-.46),
                              p(u+.063,y+.34,-.43),p(u-.063,y+.34,-.43))
    for i in range(1,bays*3):
        u=a+pitch*i/3
        length=.54 if i%3 else .64
        # The cantilevered laminated fins are silver at their arris and dark
        # at the root. Their thickness remains below the floor extrusions.
        shell.sheet(jamb,u-.055,u+.055,threshold,crown,-.036,p)
        shell.polygon(fin,p(u,threshold,-.032),p(u,crown,-.032),p(u,crown,-length),p(u,threshold,-length))
        edgework.sheet(seal,u-.051,u+.051,threshold,crown,-length,p)
        if i%3==0:
            shell.sheet(fin,u+.069,u+.274,threshold,crown,-.063,p)
        edgework.polygon(steel,p(u+.04,threshold,-.057),p(u+.04,crown,-.057),p(u+.04,crown,-.181),p(u+.04,threshold,-.181))
    # EAST • concrete balconies, balustrades and small masses of greenery.
    for j in range(count):
        y=threshold+j*interval;t=y+interval
        for i in range(bays):
            l=a+pitch*i;r=l+pitch
            seed=j*83+71*i
            shell.polygon(balcony if rng(seed)<.54 else glass,q(l,y),q(r,y),q(r,t),q(l,t))
            # The inclined elevation reads as individual balcony cells
            # from the Gardens. The concrete party fin returns into the
            # recess and stops behind the glass balustrade.
            if i:
                d=l+.047
                shell.polygon(ecru,q(d,y+.441,.16),q(d,y+.441,1.653),
                              q(d,t-.438,1.653),q(d,t-.118,.16))
                edgework.polygon(bone,q(d-.049,y+.441,1.653),q(d+.049,y+.441,1.653),
                                 q(d+.049,t-.438,1.653),q(d-.049,t-.438,1.653))
            if rng(seed*3+1)>.31:
                # A dense base reads from the Gardens. Individual leaves,
                # stems and seed heads only appear as the player approaches.
                h=.219+.53*rng(seed)
                edgework.polygon(shade if i%3 else vines,q(l+.17,y+.97,1.78),q(r-.16,y+.97,1.78),
                                 q(r-.28,y+.97+h,1.85),q(l+.32,y+.95+h,1.82))
                for k in range(4):
                    x=l+.28+(k+.27)*.2*pitch
                    close.polygon(leaf if k==3 else sage,q(x,y+1.034,1.86),q(x+.48,y+1.03,1.91),
                                  q(x+1.135*rng(seed+k),y+1.28+.48*rng(seed-k),1.82+.4*rng(k+seed)))
        shell.polygon(shadow,q(a,y,.01),q(b,y,.01),q(b,y,1.85),q(a,y,1.85))
        shell.polygon(pearl,q(a,y,1.85),q(b,y,1.85),q(b,y+.46,1.85),q(a,y+.46,1.85))
        edgework.polygon(bone,q(a,y+.38,.01),q(b,y+.38,.01),q(b,y+.38,1.85),q(a,y+.38,1.85))
        shell.polygon(green,q(a,y+.38,1.7),q(a,y+.972,1.7),q(b,y+.972,1.7),q(b,y+.38,1.7))
        shell.polygon(pearl,q(a,y+.972,1.78),q(a,y+1.103,1.78),q(b,y+1.103,1.78),q(b,y+.972,1.78))
        edgework.rod(edge,q(a,y+1.27,1.74),q(b,y+1.27,1.74),.067)
        if j<20:
            close.polygon(under,q(a,y+.921,1.61),q(a,y+.921,1.864),q(b,y+.921,1.864),q(b,y+.921,1.61))
    for i in range(bays+1):
        u=a+pitch*i
        def profile(t):return threshold+(crown-threshold)*(t*.27+.73*t*t)
        shell.patch(pearl,1,14,lambda s,t:q(u+(s-.5)*.471,profile(t),1.843))
        edgework.patch(bone,1,14,lambda s,t:q(u-.236,profile(t),s*1.841))
        edgework.patch(ecru,1,14,lambda s,t:q(u+.236,profile(t),s*1.841))
        if i<bays:
            edgework.patch(smoke,1,14,lambda s,t:q(u+pitch*.5+(s-.5)*.098,profile(t),.078))
    # GABLES • each wing gets a deep return to the atrium. The inclined
    # glazed seam varies along its height and meets a single vertical slot.
    for sign in [-1,1]:
        u=b*sign
        shell.box(pearl,u,crown*.5,depth*.5,1.27,crown+.31,depth+.81,p)
        shell.box(ecru,u+sign*.13,crown*.5,-.457,1.48,crown+.28,.83,p)
        shell.sheet(bone,u-.943,u+.943,.21,crown,-.91,p)
        edgework.box(edge,u-sign*.953,103.6,-.595,.207,crown-14,.69,p)
        shell.patch(pearl,1,27,lambda s,t:q(u,t*crown,-depth-.53+(depth+2.366)*s))
        shell.patch(bone,1,27,lambda s,t:q(u+(s-.5)*1.31,t*crown,1.83))
        shell.patch(under,1,27,lambda s,t:q(u-sign*s*1.14,t*crown,-depth-.53))
        # Dark fluted reveal between the pair. Thin ceramic piers and
        # reflective end plates trace the full height, including the bend.
        shell.patch(glass,1,25,lambda s,t:blend(p(u-sign*.87,t*crown,depth-.62),
                                              q(u-sign*.87,t*crown,-depth+.48),s))
        shell.patch(balance(sign),1,21,lambda s,t:p(u+shift*s,t*crown,depth-.18))
        shell.patch(balance(-sign),1,21,lambda s,t:q(u-shift*s,t*crown,-depth-.24))
        for j in range(1,55):
            y=crown*j/55
            left=p(u-sign*.844,y,depth-.64);right=q(u-sign*.844,y,-depth+.43)
            edgework.rod(steel,left,right,.109)
            for v in [.0,1.0]:
                if v:
                    edgework.polygon(cool,q(u+sign*.021,y,-depth-.41),q(u+sign*.021,y+.037,-depth-.41),
                                      q(u+sign*.021,y+.037,1.75),q(u+sign*.021,y,1.75))
                else:
                    edgework.polygon(cool,p(u+sign*.651,y,-.57),p(u+sign*.651,y+.037,-.57),
                                      p(u+sign*.651,y+.037,depth+.39),p(u+sign*.651,y,depth+.39))
        for k in range(1,6):
            edgework.patch(cool,1,11,lambda s,t:blend(p(u-sign*.783,t*88,depth-.65),
                             q(u-sign*.783,t*88,-depth+.28),k/6+.0075*s))
        for j in range(12):
            h=j*5.73+1.91
            close.rod(steel,p(u-sign*.67,h,depth-.13),q(u-sign*.67,h+5.72,-depth+.52),.091)
    # PAVILIONS • a clear shadow joint beneath the bridge deck on floor 56.
    shell.box(sand,0,crown+.21,depth*.5,width+1.94,.53,depth+1.82,p)
    shell.box(zinc,shift,crown+.213,1.5*depth+1.22,width+1.62,.47,depth+2.47,p)
    shell.box(deep,shift*.5,196.11,depth+.7,width-6.2,6.31,depth*2-6.419,p)
    for z in [3.62,depth*2-2.05]:
        shell.sheet(balcony,a+2.17+shift*.5,b-2.17+shift*.5,crown+.475,201.92,z,p)
        shell.box(steel,shift*.5,194.11,z,width-4.3,.331,.472,p)
        shell.box(steel,shift*.5,197.15,z,width-4.3,.396,.402,p)
        for i in range(bays+1):
            x=a+2.19+(width-4.38)*i/bays+shift*.5
            shell.box(cool,x,197.29,z,.484,8.13,1.041,p)
            if i<bays:
                edgework.box(smoke,x+.5*pitch,197.16,z,.121,7.294,.441,p)
    for k in range(0,bays+1,3):
        l=a+2.41+k*(width-4.82)/bays
        shell.rod(ecru,p(l,crown,3.45),p(l-2.091,201.12,5.1),.314,.58,6)
    # Lobbies have floors taller than the bedroom grid. Entrance roofs
    # follow the splay at ground instead of repeating a generic podium.
    shell.sheet(atrium,a,b,-.31,threshold,-.012,p)
    for u in [a,b]:
        shell.polygon(glass,p(u,-.3,0),p(u,threshold,0),q(u,threshold),q(u,-.3))
    shell.patch(atrium,8,6,lambda s,t:q(mix(a,b,s),t*threshold))
    for i in range(2*bays+1):
        u=a+i*pitch/2
        edgework.box(cool,u,7.03,-.18,.121,14.13,.31,p)
        edgework.rod(bright,q(u,.11,.15),q(u,threshold,.15),.115)
    for h in [3.443,7.85,11.67,13.92]:
        edgework.box(steel,0,h,-.23,width,.137,.423,p)
        edgework.rod(edge,q(a,h,.23),q(b,h,.23),.112)
    # Fan-shaped external canopies over the drop-offs.
    apron=7.27 if number==1 else 10.58
    def hood(s,t,h=0):
        return p((s-.5)*(width*.75+4.28*t),6.39+1.63*t*t+.78*sin(pi*s)+h,-.06-apron*t)
    shell.patch(mist,18,6,hood)
    shell.patch(sand,18,1,lambda s,t:hood(s,1,-.47*t))
    shell.rail(pearl,18,.135,lambda s:hood(s,1))
    for s in (0,1):shell.rail(bone,6,.241,lambda t:hood(s,t,-.208))
    for i in range(17):
        edgework.rail(cool,5,.093,lambda t:hood(i/16,t,-.12))
        if i%4==2:
            pt=p((i/16-.5)*width*.73,0,-apron*.73)
            for k in [-1,1]:
                shell.rod(pearl,pt,hood((i+k*1.51)/16,.76,-.16),.24,.13,7)
                close.rod(steel,pt,hood(i/16,.45+.26*k,-.174),.133,.097,5)
    for i in range(7):
        u=(i-3)*1.793
        close.box(brass,u,1.768,-.43,.124,3.49,.187,p)
        close.rod(edge,p(u+.204,.852,-.58),p(u+.204,2.343,-.58),.041)
    shell.box(under,0,4.48,-.596,width*.63,1.473,.969,p)
    point=p(0,4.57,-1.112)
    lettering.append(['TOWER   '+str(number),list(point),round(yaw,5),10.26,.731])
def balance(sign):return steel if sign<0 else glass

def atria():
    hall=Kit('Arrival / wind-veiled atria and upper lobby')
    trim=Kit('Arrival / butt-glazed trusses',599,False)
    for label,top in [('lobby1',18),('lobby2',13),('wing3',22)]:
        loop=survey[label]
        hall.shaft(glass,loop,-.31,top,zinc)
        for i,b in enumerate(loop):
            a=loop[i-1]
            L=hypot(b[0]-a[0],b[1]-a[1])
            if L<2:continue
            fn=pivot(a[0],0,a[1],atan2(b[1]-a[1],b[0]-a[0]))
            n=ceil(L/2.1)
            for j in range(n):
                u=j*L/n
                hall.box(cool,u,top*.5,0,.129,top,.771,fn,False)
                if j%2:
                    trim.box(edge,u,top*.68,0,.115,top*.65,1.27,fn,False)
                    for k in range(1,5):trim.rod(smoke,fn(u,k*top*.19,-.68),fn(u,k*top*.19,.68),.069)
            for h in [3.671,top*.35,top*.67,top-.33]:
                hall.box(zinc,L*.5,h,0,L,.16,.624,fn)
            if label=='wing3':
                # A silver screen follows the north extension in plan.
                for j in range(n*3):
                    s=j*L/(n*3)
                    trim.box(fin if j%5 else steel,s,top*.627,-.33,.274,top*.58,.55,fn,False)
    for a,b,c,d,h in [((-85.2,-23.5),(-31.6,-19),(-93.8,21.4),(-31.7,31.2),18),
                       ((28.1,-18.3),(74,-17.4),(28.3,17.6),(77.8,13.2),13)]:
        def roof(s,t):
            x,z=blend(blend(a,b,s),blend(c,d,s),t)
            return (x,h+.21+2.54*sin(pi*t),z)
        hall.patch(screen,12,8,roof)
        for u in [0,1]:
            hall.patch(steel,1,8,lambda s,t:(roof(u,t)[0],mix(h-.06,roof(u,t)[1],s),roof(u,t)[2]))
        for k in range(15):
            trim.rail(bright,8,.105,lambda t:roof(k/14,t))
        for k in range(1,7):
            hall.rod(cool,roof(0,k/7),roof(1,k/7),.137)
def build_hotel():
    for row in towers:tower(*row)
    atria()
