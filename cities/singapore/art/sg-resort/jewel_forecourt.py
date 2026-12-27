"""The passenger kerbs share the terminal, guideway and public-road axes.

Only the centre stretches beside each portal replace the stock viaduct
assembly. The road graph, route directions and paved lane markings remain
those of the Singapore map. Local floors and stair flights are exported
from the same control points used to construct the treads.
"""
from jewel_common import *
from jewel_market import ash,chrome,darkOak,milk,sign
from jewel_terminals import seating,carts,facade,lites
lowY,roadY,highY,upper=4.18,4.065,10.10,10.213
tarmac=surface('Covered loading drive',0x555859,12,.624,.022)
paint=surface('Road paint',0xDCD9C9,0,.691,.034)
yellow=surface('Taxi yellow',0xE7B353,2,.583,.032)
gate=surface('Gate identification',0x204E56,0,.411,.055)
red=surface('Bus bay identification',0x8B2732,0,.421,.043)
way=surface('Public help marker',0x2E4E76,0,.437,.061)
capColour=surface('Entrance arch',0xAA9D87,2,.264,.384)
plans=[]
steps=[]
ramps=[]
def coordinate(x,y,z):return (x,y,z)
def project(a):return (rounded(a[0]),rounded(a[2]))
def limits(y,h,points):
    plans.append([rounded(y),rounded(h),[project(q) for q in points]])

class Forecourt:
    def __init__(self,t):
        self.t=t
        label='T'+str(t)+' '
        self.frame=Kit('Terminal / '+label+'public kerbs',1084)
        self.trim=Kit('Terminal / '+label+'door portals',392)
        self.clips=Kit('Terminal / '+label+'weather protection',223,False)
        self.windows=Kit('Apron / '+label+'entry glazing',472)
        self.lamps=Kit('Lamps / '+label+'canopy edges',536,False)
    def slab(self,y,coords,h=.541,c=quartz,record=True):
        # The projected axes are X/Z with +Y up, so a negative
        # shoelace area is the upward normal. The OSM and hand-drawn
        # pieces use both directions. Reversing the inside-out ones
        # keeps shadow normal bias on the sunlit side of the surface.
        if sum(coords[i-1][0]*p[1]-p[0]*coords[i-1][1] for i,p in enumerate(coords))>0:
            coords=coords[::-1]
        top=[(a,y,b) for a,b in coords]
        base=[(a,y-h,b) for a,b in coords]
        if len(coords)==4:
            self.frame.polygon(c,*top)
            self.frame.polygon(cream,*base[::-1])
        else:
            self.frame.cap(c,coords,y)
            self.frame.cap(cream,coords,y-h)
        for j,p in enumerate(top):
            self.frame.polygon(precast,top[j-1],p,base[j],base[j-1])
        if record:limits(y,h,top)
    def rect(self,x,z,u,v,y,h=.541,c=quartz):
        self.slab(y,[(x,z),(u,z),(u,v),(x,v)],h,c)
    def railing(self,p,q,y,r=.043,wall=True):
        length,P=join(p,q)
        self.trim.rod(polished,P(0,y+1.042,0),P(length,y+1.042,0),r,r,6)
        self.trim.rod(steel,P(0,y+.313,0),P(length,y+.313,0),.041)
        n=max(1,round(length/1.93))
        for j in range(n+1):
            d=length*j/n
            self.trim.rod(stainless,P(d,y,0),P(d,y+1.043,0),.053,sides=5)
        if wall:barrier(p,q,y-.071,y+1.04,.065)
    def landing(self,a,b,w,y0=lowY,y1=upper,n=36):
        length,p=join(a,b)
        steps.append([*a,*b,n,w,y0,y1])
        dx=length/n;dy=(y1-y0)/n
        for i in range(n):
            y=y0+(i+1)*dy;u=(i+.5)*dx
            self.frame.box(quartz,u,y-.141,0,dx+.004,.282,w,p)
            self.trim.box(stainless,u-.5*dx+.021,y+.009,0,.058,.019,w,p)
            self.clips.box(charcoal,u-.5*dx+.097,y+.011,0,.053,.017,w,p)
        for s in (-1,1):
            z=s*(w*.5-.094)
            A=p(0,y0,z);B=p(length,y1,z)
            self.trim.rod(stainless,p(0,y0+.986,z),p(length,y1+.986,z),.054,.054,6)
            self.trim.rod(chrome,p(0,y0+.246,z),p(length,y1+.246,z),.041)
            self.frame.rod(steel,p(0,y0-.104,z),p(length,y1-.104,z),.194)
            for k in range(13):
                x=length*k/12;y=mix(y0,y1,k/12)
                self.trim.rod(polished,p(x,y,z),p(x,y+1.028,z),.042,.042,5)
            for k in range(6):
                l=k/6;h=l+1/6
                barrier(blend(A,B,l)[::2],blend(A,B,h)[::2],y0-.21,mix(y0,y1,h)+.99,.074)
    def underside(self,info):
        road=info['path']
        w=info['width']*.5
        lower=info['facility']=='lower'
        def elevation(p):
            if lower:return roadY
            if self.t==1:return 4.065+6.035*clamp((119.2-abs(p[0]))/58.6)
            return highY
        def joint(j,offset,h):
            a,b=road[max(j-1,0)],road[min(j+1,len(road)-1)]
            x,z=road[j]
            dx=b[0]-a[0];dz=b[1]-a[1];D=hypot(dx,dz)
            return x-offset*dz/D,h,z+offset*dx/D
        for j in range(1,len(road)):
            x0,z0=road[j-1];x1,z1=road[j]
            y0=elevation(road[j-1]);y1=elevation(road[j])
            n=max(1,ceil(hypot(x1-x0,z1-z0)/6))
            def pos(u,o,d=0):
                x,y,z=blend(joint(j-1,o,y0),joint(j,o,y1),u)
                y=elevation((x,z))
                return x,y+d,z
            for k in range(n):
                a=k/n;b=(k+1)/n
                def band(c,o,h,d,l,kit=None):
                    (kit or self.frame).polygon(c,pos(a,o,h),pos(a,d,l),pos(b,d,l),pos(b,o,h))
                if lower:
                    band(tarmac,-w,0,w,0)
                    for side in (-1,1):
                        v=(w-.156)*side
                        band(yellow,v,.011,v+.124,.011)
                        band(precast,w*side,0,w*side,-2.56)
                    continue
                # Continuous soffit and closed edge. Keep the terminal
                # side unobstructed for bus boarding and access to taxis.
                band(cream,-w,-.833,w,-.833)
                band(steel,-w,-.827,-w,-.036)
                band(precast,w,-.834,w,.332)
                band(stainless,w,.332,w-.177,.332)
                band(precast,w-.177,.332,w-.177,-.013)
                band(steel,-w,-.03,w,-.03)
                self.trim.rod(stainless,pos(a,w-.107,1.027),pos(b,w-.107,1.027),.054,.054,5)
                self.trim.rod(steel,pos(a,w-.107,.653),pos(b,w-.107,.653),.039)
                for u in (a,(a+b)*.5):
                    self.trim.rod(stainless,pos(u,w-.107,.334),pos(u,w-.107,1.04),.048)
                if self.t!=1 or max(abs(pos(a,0)[0]),abs(pos(b,0)[0]))<60:
                    limits(highY,.833,[pos(a,-w),pos(a,w),pos(b,w),pos(b,-w)])
                    # At a split way, adjoining offset spans are not
                    # parallel. Cover the inside of the mitre to avoid
                    # a sub-centimetre gap to the pavement below.
                    if self.t in (2,3) and k==n-1:
                        tail=b+.25/hypot(x1-x0,z1-z0)
                        limits(highY,.833,[pos(b,-w),pos(b,w),pos(tail,w),pos(tail,-w)])
                # Parking side of the elevated crosshead. Lower drives
                # run adjacent to the pier stems and stay unobstructed.
                if k%4==2:
                    u=(a+b)*.5
                    x,y,z=pos(u,0,-.943)
                    if self.t==1 and (abs(x)<12 or abs(abs(x)-35)<8):continue
                    if self.t==2 and abs(z-421)<13:continue
                    if self.t==4 and abs(z-2481.21)<7.1:continue
                    if self.t==3 and z>682:continue
                    if self.t==2 and abs(z-359.87)<11:continue
                    if self.t==3 and abs(z-359.87)<11:continue
                    cyl(self.frame,precast,x,z,.573,.94,y,9)
                    cyl(self.trim,stainless,x,z,.621,3.938,4.647,9)
                    solid(identity,x,z,1.134,1.134,.94,y)
                    self.frame.rod(precast,pos(u,-w*.91,-1.03),pos(u,w*.91,-1.03),.457)
                if k%2==0:
                    self.lamps.rod(led,pos(a,-w*.631,-.917),pos(b,-w*.631,-.917),.052)
        if lower:
            # Raised kerb and a walkdown to the public car park side.
            self.slab(4.11,[(224.226,2385.312),(234.425,2385.019),(233.414,2637.824),(224.06,2637.832)],2.764,basalt)
    def plate(self,x,y,z,a,title,w=4.63,kind=gate,h=.689,top=None):
        p=pivot(x,y,z,a)
        self.trim.box(kind,0,0,0,w,h,.173,p)
        self.clips.box(stainless,0,h*.5,0,w+.031,.058,.24,p)
        self.lamps.box(led,0,-h*.5-.022,0,w-.093,.033,.059,p)
        if top is not None:
            for k in (-1,1):
                self.trim.rod(steel,p(k*w*.389,h*.5,0),p(k*w*.389,top-y,0),.037,.037,6)
                self.clips.box(charcoal,k*w*.389,top-y-.029,0,.193,.052,.182,p)
        sign(title,p(0,0,-.116),a,w-.243,h*.661,'way')
    def post(self,x,z,y,a,number,sub='Taxi',kind=way):
        p=pivot(x,y,z,a)
        self.frame.box(steel,0,1.723,0,.414,3.423,.353,p)
        self.trim.box(stainless,0,.164,0,.526,.328,.483,p)
        self.trim.box(kind,0,3.395,0,1.016,1.063,.438,p)
        self.clips.box(stainless,0,3.927,0,1.034,.052,.463,p)
        self.lamps.box(led,0,2.857,0,1.02,.042,.449,p)
        for side in (1,-1):
            sign(str(number),p(0,3.395,-.253*side),a if side==1 else a+pi,.809,.772,'way')
            X,_,Z=p(0,0,-.149*side)
            self.plate(X,y+2.486,Z,a if side==1 else a+pi,sub,1.675,charcoal,.544)
        solid(p,0,0,.418,.344,y,y+3.433)
    def directory(self,x,z,y,a):
        p=pivot(x,y,z,a)
        # A two-sided information totem and a physical pair of rails
        # with inset door numbers are readable from either approach.
        self.trim.box(steel,0,1.216,0,1.371,2.432,.267,p)
        self.trim.box(stainless,0,.114,0,1.411,.227,.316,p)
        self.lamps.box(led,0,2.419,0,1.389,.062,.291,p)
        for side in [-1,1]:
            angle=a if side==-1 else a+pi
            d=-side
            self.clips.box(milk,0,1.396,.146*side,1.286,1.843,.032,p)
            self.clips.box(red,0,2.078,.168*side,1.299,.533,.042,p)
            self.clips.box(gate,0,.72,.168*side,1.297,.436,.042,p)
            destination='Terminal 4' if self.t==2 else 'Terminal 2'
            sign(destination,p(0,2.141,.214*side),angle,1.17,.221,'way')
            sign('Shuttle Bus',p(0,1.934,.214*side),angle,1.124,.147,'way')
            sign('Free service',p(0,.791,.214*side),angle,1.093,.164,'transit')
            sign('Public area',p(0,.614,.214*side),angle,1.014,.143,'way')
            self.clips.box(red,0,1.394,.177*side,.824,.034,.027,p)
            for i,number in enumerate((2,4) if self.t==2 else (4,2)):
                u=(1-2*i)*d*.389
                self.clips.rod(charcoal,p(u,1.394,.179*side),p(u,1.394,.218*side),.073,.073,12,True)
                self.clips.rod(milk,p(u,1.394,.222*side),p(u,1.394,.226*side),.043,.043,12,True)
                sign('T'+str(number),p(u,1.608,.221*side),angle,.298,.168,'dark')
                sign('L1' if i==0 or number==2 else 'L2',p(u,1.153,.221*side),angle,.291,.143,'dark')
        solid(p,0,0,1.394,.294,y,y+2.45)
    def ceiling(self,u,v,x,z,y):
        # Movement joints and aluminium ribs alongside the recessed
        # linear lights give the long covered taxi ranks scale.
        n=round((z-v)/6.121)
        for i in range(n):
            a=mix(v,z,(i+.5)/n)
            self.clips.box(stainless,(u+x)*.5,y-.043,a,x-u,.097,.126)
            self.clips.box(steel,(u+x)*.5,y-.053,a+.121,x-u,.051,.024)
            if i%4==2:
                for j in range(7):
                    self.clips.box(clad,(u+x)*.5+j*.063,y-.028,a+1.631,.045,.063,2.811)
            if i%2:
                self.clips.rod(stainless,(u+.781,y-.024,a-.912),(u+.781,y-.171,a-.912),.081,sides=8)
                self.lamps.rod(glow,(u+.781,y-.169,a-.912),(u+.781,y-.213,a-.912),.073,.073,8,True)
    def curb(self,start,end,y,name,colour=yellow):
        length,P=join(start,end)
        for i,(z,t,w,c) in enumerate([(.157,.022,.09,colour),(.296,.023,.061,colour),(.498,.017,.193,precast)]):
            self.trim.box(c,length*.5,y+t*.5,z,length,t,w,P)
        # Pairs of reflective bollards leave a wide gap in front of
        # every entrance. They remain below the bus driver's sightline.
        n=max(1,round(length/12.23))
        for j in range(n):
            if j%3==1:continue
            for k in (-1,1):
                u=length*(j+.5)/n+1.168*k
                x,b,z=P(u,y,.843)
                if self.t==4 and (abs(z-2441)<9 or abs(z-2519)<9 or abs(z-2481)<4):continue
                if self.t==2 and abs(z-421)<9:continue
                cyl(self.trim,polished,x,z,.117,b,b+.873,7)
                cyl(self.clips,steel,x,z,.126,b+.723,b+.816,7)
                cyl(self.lamps,led,x,z,.128,b+.81,b+.846,7)
                solid(identity,x,z,.214,.214,b,b+.877)
    def upperEntry(self,x,y,z,a,t,n):
        p=pivot(x,y,z,a)
        self.frame.box(ash,0,2.539,0,8.641,5.079,.704,p)
        self.frame.box(charcoal,0,2.121,-.417,7.418,4.276,.331,p)
        for i in range(4):
            u=(i-1.5)*1.772
            self.windows.box(facade if i%3 else lites,u,2.041,-.579,1.713,3.811,.088,p)
            self.clips.box(stainless,u,1.394,-.647,1.747,.056,.063,p)
            self.clips.box(steel,u,3.324,-.653,1.747,.117,.063,p)
            for j in (-1,1):
                self.clips.box(milk,u+j*.418,1.393,-.678,.38,.081,.013,p)
            if i in (1,2):
                u0=u+(.707 if i==1 else -.707)
                self.trim.rod(stainless,p(u0,.871,-.711),p(u0,2.37,-.711),.041,sides=6)
            self.trim.box(silver,u,.216,-.637,1.746,.161,.074,p)
            self.trim.box(stainless,u-.847,2.039,-.619,.066,3.953,.103,p)
        self.plate(*p(0,4.487,-.431),a,'T'+str(t)+'   Departures    '+str(n),7.218,charcoal,.773)
        for side in [-1,1]:
            self.lamps.box(glow,side*4.166,2.514,-.407,.082,4.762,.111,p)
        solid(p,0,-.246,8.683,.902,y,y+5.098)

    def one(self):
        # The road crosses above the covered walk to Jewel. Two stair
        # flights outside the public arrival doors connect the two decks.
        def edge(u):
            return mix(-118.784,-118.913,(u+101.683)/91.964) if u< -9.719 else mix(-118.913,-119.467,(u+9.719)/68.132)
        breaks=[-59.714,-55.063,-41.023,-9.719,41.023,55.063,58.413]
        for a,b in zip(breaks[:-1],breaks[1:]):
            well=41.<abs((a+b)*.5)<55.1
            o=-127.651 if well else -132.219
            p=(a,edge(a)-6.94);q=(b,edge(b)-6.94)
            self.slab(upper,[p,q,(b,o),(a,o)])
            self.curb(q,p,upper,'T1 Departures')
            if well:
                self.rect(a,-132.219,b,-131.042,upper)
                for z in (-131.052,-127.581):self.railing((a,z),(b,z),upper,wall=False)
        for side in [-1,1]:
            self.rect(side*29.801,-132.4,side*58.511,-126.481,lowY,.473)
            self.landing((41.023*side,-129.364),(55.063*side,-129.364),3.283)
            for u in (11.413,28.812):
                self.upperEntry(u*side,upper,-132.06,pi,1,int(u/8)+2)
            self.plate(side*37.44,13.353,-131.744,pi,'↓   T1   •   Jewel',5.273,gate,.771)
            self.post(17.821*side,-127.343,upper,pi*.5,2 if side>0 else 3,'Departures')
        self.post(-5.489,-127.263,upper,pi*.5,1,'T4 Shuttle',red)
        self.plate(0,13.47,-131.64,pi,'T1    •    Departures',8.773,charcoal,.998)
        for side in [-1,1]:
            carts(21.617*side,upper,-130.762,pi*.5,5,self.clips)
            carts(43.914*side,lowY,-127.834,pi*.5,4,self.clips)
    def portals(self):
        t=self.t
        right=t==2
        k=1 if right else -1
        end=82.63 if right else 86.95
        near=61.344 if right else 65.67
        for y in (lowY,upper):
            self.rect(k*near,356.97,k*end,364.39,y,1.114 if y==lowY else .641)
            self.railing((k*near,357.061),(k*end,357.061),y)
            self.rect(k*near,364.39,k*(81.813 if right else 85.885),378.97,y,.597)
            self.railing((k*(81.812 if right else 85.88),364.391),(k*(81.812 if right else 85.88),378.97),y)
            # Turn at the exposed terminal corner, in front of the
            # original wall. Keep the doors to the metro unobstructed.
            if not right:self.rect(-75.94,378.97,-72.44,386.18,y,.496)
            text='MRT   •   Skytrain' if y>7 else 'MRT    •    Jewel'
            stop=15.036 if y>7 else 9.58
            self.plate(k*(end-.481),y+3.611,360.347,-k*pi*.5,text,5.72,charcoal,.746,stop)
            text='Departures' if y>7 else ('T4 Shuttle  •  Taxi' if right else 'Taxi  •  Pick-up')
            kind=red if right and y<7 else gate
            self.plate(k*(end-.295),y+3.611,360.347,k*pi*.5,text,5.72,kind,.746)
            # At the corner follow the arrows towards the forecourt.
            turn='←   ' + text if right else text+'   →'
            self.plate(k*(near+1.179),y+3.477,360.764,k*pi*.5,turn,4.886,kind,.73,stop)
        # Continuous low roof over the L2 connection. Open sides allow
        # a view of both the boulevard and its lower station entrance.
        self.rect(k*near,356.751,k*end,364.2,15.373,.341,silver)
        for j in range(6):
            u=k*mix(near,end,(j+.5)/6)
            self.lamps.box(led,u,14.981,360.464,.123,.036,6.68)
        for u in [near+.231,end-2.113]:
            for v in (357.164,364.26):
                cyl(self.frame,steel,k*u,v,.137,lowY,15.16,8)
                solid(identity,k*u,v,.27,.27,lowY,15.16)
        if right:
            self.slab(upper,[(61.344,356.97),(61.344,378.97),(69.062,378.97),(68.993,400.),(59.671,400.),(59.047,356.97)])
            self.slab(lowY,[(61.344,356.97),(61.344,378.97),(69.071,378.97),(68.976,400.),(50.878,400.),(50.92,381.81),(53.108,364.7),(55.618,356.97)],.73)
            inside=[(59.671,400.),(58.347,540.7),(58.099,691.942)]
            grade=[(50.878,400.),(50.26,540.7),(49.617,691.942)]
            wall=[(68.826,400.),(67.917,540.7),(70.379,691.942)]
        else:
            self.slab(upper,[(-65.67,356.97),(-65.67,378.97),(-72.44,378.97),(-72.527,408.388),(-62.633,408.388),(-62.207,379.01),(-64.066,356.97)])
            self.slab(lowY,[(-65.67,356.97),(-65.67,378.97),(-72.44,378.97),(-72.55,408.388),(-42.137,408.388),(-42.483,356.97)],.828)
            inside=[(-62.633,408.388),(-62.981,535.214),(-59.023,685.483)]
            grade=[(-42.137,408.388),(-35.079,535.214),(-33.055,685.483)]
            wall=[(-72.571,408.388),(-72.571,535.214),(-72.571,685.483)]
        for j in range(2):
            for line,y in ((inside,upper),(grade,lowY)):
                p=line[j];q=line[j+1]
                self.slab(y,[p,q,wall[j+1],wall[j]],.721 if y==lowY else .617)
                self.curb(q if right else p,p if right else q,y,'Taxi')
        for j in range(7):
            v=414.642+j*40.821
            edge=(68.65-.0056*(v-400)) if right and v<541 else (67.748+.0164*(v-541) if right else 72.449)
            n=j+1 if right else 8-j
            self.upperEntry(k*(edge-.221),upper,v,-k*pi*.5,t,n)
            u=60.897 if right else 64.311
            carts(k*(edge-1.323),upper,v+7.707,0,4+j%4,self.clips)
            seating(k*(edge-2.111),lowY,v+14.753,-k*pi*.5,5,False,self.clips)
            if j%2==0:
                self.post(k*u,v+8.372,upper,0,n,'Departures')
                self.post(k*(52.146 if right else 43.134),v+11.714,lowY,0,n,'Taxi')
            for z in (-11.184,11.184):
                x=(edge-3.227)*k
                cyl(self.frame,precast,x,v+z,.287,.79,9.857,9)
                cyl(self.trim,steel,x,v+z,.349,4.195,4.749,9)
                solid(identity,x,v+z,.596,.596,.79,9.857)
                self.lamps.box(led,k*(edge-5.312),9.481,v+z,.157,.053,11.88)
        # T2 Arrival Pick-up Door 1 hosts the T4 shuttle. T3 Departure
        # Door 8 uses its own level near the northern end of the kerb.
        if right:
            self.post(51.978,411.721,lowY,0,1,'T4 Shuttle',red)
            self.plate(64.836,7.476,421.,-pi*.5,'T4   Shuttle   •   Door 1',6.113,red,.79,9.624)
            seating(62.374,lowY,420.247,-pi*.5,7,False)
            self.plate(65.881,7.446,391.841,-pi*.5,'MRT    •    Jewel    →',6.89,charcoal,.83,9.657)
            self.directory(53.25,414.628,lowY,.164)
            self.ceiling(60.11,401.03,67.81,688.34,9.596)
            carts(60.81,lowY,398.307,0,7,self.clips)
            carts(61.531,lowY,398.302,0,5,self.clips)
        else:
            self.post(-64.339,421.769,upper,0,8,'Door 8',red)
            self.plate(-70.887,13.751,394.471,pi*.5,'←   MRT    •    Jewel',6.614,charcoal,.782,16.514)
            self.ceiling(-72.336,410.14,-63.124,684.27,9.596)
    def four(self):
        # The airport shuttle sets down on Departures. The separate
        # covered lane below serves the Arrival Bus Lounge.
        self.slab(lowY,[(239.042,2385.12),(245.56,2385.12),(245.56,2638.442),(238.063,2638.442)],2.734)
        self.slab(lowY,[(238.063,2638.442),(245.56,2638.442),(245.56,2656.911),(236.25,2656.911)],1.523)
        self.curb((238.063,2638.442),(239.042,2385.12),lowY,'T4')
        cuts=[2385.341,2453.641,2467.681,2552.671,2566.711,2656.916]
        def edge(v):return mix(234.426,234.754,(v-cuts[0])/(cuts[-1]-cuts[0]))
        for i,v in enumerate(cuts[:-1]):
            u=cuts[i+1];well=i in [1,3]
            a,b=(edge(v),v),(edge(u),u)
            x=239.437 if well else 245.574
            self.slab(upper,[a,b,(x,u),(x,v)])
            self.curb(b,a,upper,'T4')
            if well:
                self.landing((241.067,v),(241.067,u),3.193)
                self.rect(242.723,v,245.574,u,upper)
                self.railing((239.372,v),(239.372,u),upper,wall=False)
                self.railing((242.812,v),(242.812,u),upper,wall=False)
                self.plate(244.754,13.261,v+5.624,-pi*.5,'↓   Bus Lounge',5.014,red,.688,16.673)
                self.plate(244.754,7.34,v+5.624,-pi*.5,'Departures  ↑',4.968,gate,.687,9.679)
        for j,z in enumerate([2397.465,2421.114,2490.346,2519.0,2540.91,2582.335,2620.552,2646.38]):
            self.upperEntry(245.237,upper,z,-pi*.5,4,j+1)
            self.lamps.box(led,239.866,9.61,z,.181,.061,11.715)
            self.post(236.152,z+2.613,upper,0,j+1,'Door '+str(j+1))
            if j%2==0:self.post(240.189,z+3.541,lowY,0,j+1,'Taxi')
        self.post(240.831,2432.611,lowY,0,1,'T2 Shuttle',red)
        self.plate(244.811,7.582,2441.,-pi*.5,'T2    •    MRT    •    Jewel',6.66,red,.881,9.679)
        seating(243.532,lowY,2443.781,-pi*.5,7,False,self.clips)
        self.directory(240.296,2435.411,lowY,-.159)
        self.ceiling(239.113,2470.67,245.233,2548.47,9.671)
        self.ceiling(239.193,2385.81,245.256,2451.47,9.671)
        self.ceiling(239.136,2567.773,245.227,2654.467,9.671)
        for v in [2416.341,2477.731,2503.892,2549.861,2611.436]:
            carts(243.418,upper,v,0,7,self.clips)
            carts(244.121,upper,v+.111,0,4,self.clips)
            if v<2450 or v>2501:carts(243.413,lowY,v,0,5,self.clips)
        self.plate(244.711,7.563,2481.26,-pi*.5,'City Bus    •    95209',6.282,way,.744,9.671)
        self.pickupCourt()
        self.busPath()
    def pickupCourt(self):
        # Trace the detached pickup shelter, setting back its north
        # strip over the independently modelled 95209 timetable and
        # waiting area. Keep the full pedestrian centre line clear.
        roof=[(113.4,2508.2),(190.4,2508.8),(190.4,2591.5),(201.7,2591.),
              (201.1,2482.3),(113.3,2482.9),(113.5,2486.121),(188.9,2486.121),
              (188.6,2497.7),(112.8,2499.3)]
        self.slab(8.078,roof,.45,steel)
        for i,p in enumerate(roof):
            length,P=join(roof[i-1],p)
            self.frame.box(silver,length*.5,7.924,0,length,.492,.138,P)
            self.trim.box(steel,length*.5,7.793,0,length,.121,.173,P)
        for j in range(10):
            u=116.72+j*9.184
            for i,z in enumerate([2482.611,2505.284] if j<8 else [2505.284]):
                if j<8 and i==0:z+=.354*(1-j/8)
                d=4.463 if i==0 and j<8 else 9.341
                cyl(self.frame,precast,u,z,.169,1.419,7.644,9)
                cyl(self.trim,steel,u,z,.218,2.781,3.478,9)
                self.trim.box(steel,u,7.414,z+d*.24-1.23,d-.013,.419,.247)
                self.lamps.box(led,u,7.531,z+1.572,7.412,.131,.097)
                self.frame.rod(stainless,(u,6.166,z),(u,7.521,z+2.116),.121,.137,6)
                solid(identity,u,z,.349,.349,1.419,7.681)
        for j in range(8):
            z=2513.426+j*10.291
            cyl(self.frame,precast,196.81,z,.304,1.297,7.641,8)
            self.trim.box(steel,196.013,7.471,z,10.632,.311,.214)
            self.lamps.box(led,196.271,7.213,z,7.358,.113,.086)
            solid(identity,196.81,z,.598,.598,1.297,7.669)
        for x in [143.311,176.348]:
            self.plate(x,6.091,2484.39,pi*.5,'City Bus    •    95209',3.041,way,.543,7.643)
            self.plate(x-.177,6.091,2484.39,-pi*.5,'T4    •    Arrivals',3.041,gate,.543)
    def busPath(self):
        # Public stop 95209 sits beyond the pick-up court. Follow the
        # sheltered walk, cross T4 Way at grade, then climb the shorter
        # eastern stair to the raised apron. Neither flight blocks a lane.
        v=2484.328
        self.rect(134.921,v-1.553,138.279,2488.748,3.074,.583)
        self.rect(138.279,v-1.553,186.096,v+1.553,3.074,.613)
        self.rect(202.611,v-1.553,210.031,v+1.553,2.236,.474)
        self.rect(217.531,v-1.581,219.531,v+1.581,2.183,.427)
        self.landing((219.531,v),(224.418,v),3.012,2.183,4.11,12)
        # The gentle western approach and the tread coordinates are
        # reused directly by the collision surface in the runtime.
        x,u=186.096,202.611
        ramps.append([x,v,u,v,3.106,3.074,2.236])
        for d in (0,-.442):
            self.frame.polygon(quartz,(x,3.074+d,v-1.553),(x,3.074+d,v+1.553),
                 (u,2.236+d,v+1.553),(u,2.236+d,v-1.553))
        for s in [-1,1]:
            z=v+1.553*s
            self.frame.polygon(precast,(x,3.074,z),(x,2.559,z),(u,1.711,z),(u,2.236,z))
            self.trim.rod(polished,(x,4.058,z),(u,3.221,z),.051,sides=6)
            for j in range(11):
                w=mix(x,u,j/10);lo=mix(3.074,2.236,j/10)
                self.trim.rod(steel,(w,lo,z),(w,lo+1.,z),.041)
            barrier((x,z),(u,z),2.133,4.066)
        # Blue wayfinding fascia and amber tactile crossing pads.
        self.plate(205.234,5.118,v,pi/2,'95209   •   City Bus',3.632,way,.644)
        for s in [-1,1]:
            cyl(self.frame,steel,205.234,v+1.514*s,.082,2.231,5.079,7)
        for start,n,y in [(210.067,9,2.081),(234.337,6,4.081)]:
            for j in range(n):
                self.trim.box(paint,start+(j+.5)*.811,y,v,.44,.016,3.426)
        for u,y in [(209.484,2.236),(218.161,2.183),(233.104,4.11),(239.341,4.18)]:
            self.trim.box(yellow,u,y+.014,v,.562,.028,2.79)
            for j in range(12):self.clips.box(chrome,u,y+.033,v+.214*(j-5.5),.46,.025,.083)
        self.plate(241.41,7.683,v,-pi*.5,'City Bus   →',3.667,way,.641)
        for s in [-1,1]:
            cyl(self.frame,steel,241.411,v+1.668*s,.076,4.183,7.674,7)
    def build(self):
        for q in layout['roadbeds']:
            if q['t']==self.t:self.underside(q)
        if self.t==1:self.one()
        elif self.t==4:self.four()
        else:self.portals()
def build():
    for t in (1,2,3,4):Forecourt(t).build()
    layout['forecourt']={'planes':plans,'steps':steps,'ramps':ramps}

