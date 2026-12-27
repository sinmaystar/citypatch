"""Twin Changi Airport people mover guideways and a Crystal Mover car.
Centreline and station spans follow mapped rail geometry. Cars are posed
on their wheel centres in the game and at the reference frame in Cycles.
"""
from jewel_common import *
apm=Kit('Skytrain / rubber tyre guideways',1497)
track=Kit('Skytrain / running surfaces',788)
guide=Kit('Skytrain / rails, clamps and expansion joints',312,False)
shield=Kit('Guard / track barrier',218,False)
lights=Kit('Lamps / edge of guideway',417,False)
car=Kit('Carbody / aluminium and door assemblies')
windows=Kit('Cabins / curved windows',0,False)
signal=Kit('CarLights / leading and trailing lights',0,False)
baggage=Kit('CarProps / spinner carry-on',0,False)
cobalt=surface('Aluminium car sides',0xBABFBD,49,.29,.51)
titanium=surface('Lower flanks',0x63686C,2,.286,.396)
char=surface('Cabin bezel',0x17242E,2,.237,.113)
dash=surface('Rubber buffer',0x141819,0,.758,.019)
trackBed=surface('Concrete trackbed',0x878B8C,26,.682,.073)
tint=surface('Deep grey safety glass',0x466779,2,.139,.488)
velour=surface('Grey teal seat',0x416B79,0,.514,.085)
citrus=surface('Mustard seat',0xAB7539,0,.532,.06)
level=16.272
def route():
    # Preserve the surveyed central through tracks. Both curve around the
    # footprint on a short radius before entering the T2 / T3 blocks.
    west=layout['links']['west']
    east=layout['links']['east']
    points=[[-167.768,292.24],[-167.736,266.318]]+west[::-1]+[[-78.,-14.07],[0,-14.01],[72.7,-13.94]]+east
    q=[]
    for i,(x,z) in enumerate(points):
        t=clamp((143.-abs(x))/54.)
        q.append((x,z-2.048*t*t*(3.-2*t)))
    def axis(a,b):
        x=b[0]-a[0];z=b[1]-a[1]
        d=hypot(x,z)
        return (x/d,z/d)
    def tangent(i):
        if i==0:return axis(q[0],q[1])
        if i==len(q)-1:return axis(q[-2],q[-1])
        return axis((0,0),blend(axis(q[i-1],q[i]),axis(q[i],q[i+1]),.5))
    rows=[]
    for i,(x,z) in enumerate(q[:-1]):
        a,b=tangent(i);u,v=q[i+1]
        c,d=tangent(i+1);L=hypot(x-u,z-v)
        N=max(3,ceil(L/5.313))
        for j in range(N):
            t=j/N;k=t*t*(3.-2.*t)
            rows.append((mix(x,u,k)+L*t*(t-1)*(a*(t-1)+c*t),mix(z,v,k)+L*t*(t-1)*(b*(t-1)+d*t)))
    rows.append(q[-1])
    dist=0;center=None;data=[]
    for i,(x,z) in enumerate(rows):
        u,v=axis(rows[max(0,i-1)],rows[min(len(rows)-1,i+1)])
        if i>0:dist+=hypot(x-rows[i-1][0],z-rows[i-1][1])
        if abs(x)<.01:center=dist
        data.append([round(x,4),round(z,4),round(u,6),round(v,6),round(dist,4)])
    layout['skytrain']={'path':data,'center':round(center,4),'level':level}
    return data

def buildTrack():
    data=route()
    def point(i,v=0.,h=0.):
        x,z,c,s,d=data[i]
        return x-s*v,level+h,z+c*v
    def stripe(i,j,kit,color,a,b,y,z):
        kit.polygon(color,point(i,a,y),point(j,a,y),point(j,b,z),point(i,b,z))
    columns=[]
    for i in range(len(data)-1):
        j=i+1
        L=data[j][-1]-data[i][-1]
        p=lambda z,h:point(i,z,h)
        q=lambda z,h:point(j,z,h)
        def belt(kit,col,w,d,y,b):stripe(i,j,kit,col,w,d,y,b)
        inside=abs(data[i][0])<101.6 and data[i][1]<-11
        for side in (-1,1):
            # Two independent box girders leave the central lighting gap
            # visible to pedestrians under the bridge.
            belt(apm,trackBed,.132*side,3.853*side,-.09,-.09)
            belt(apm,precast,.161*side,3.809*side,-.22,-.22)
            for a,b,t,h in [(3.85,3.827,-.09,-.616),(3.827,3.1,-.616,-.907),(3.1,2.906,-.907,-1.416),
                          (2.906,.991,-1.416,-1.416),(.991,.764,-1.416,-.858),(.764,.131,-.858,-.62),(.131,.131,-.624,-.094)]:
                belt(apm,slate if t<-.91 and h<-.91 else roofBeam,a*side,b*side,t,h)
            # Guide rail span 3.2 m. Two rubber tyre running pads follow
            # a 1.85 m gauge on each concrete ribbon.
            for i0 in (-1,1):
                d=(2.026+i0*.925)*side
                belt(track,clad,d-.211,d+.211,0.,0.)
                belt(guide,titanium,d-.125,d+.125,.012,.012)
                r=(2.026+i0*1.6)*side
                belt(track,slate,r,r,-.078,.379)
                belt(track,silver,r-.096,r+.096,.379,.379)
                if i%2==0:guide.rod(dash,p(r,.381),p(r,-.1),.071,sides=4)
            z=3.771*side
            belt(track,charcoal,z,z,-.207,.214)
            belt(guide,silver,z,z,.214,.461)
            belt(track,stainless,z,z,.472,.532)
            if inside:
                belt(lights,led,side*3.48,side*3.61,-.782,-.735)
                belt(guide,anodised,side*3.85,side*3.85,-.249,-.087)
                belt(shield,clear,z,z,.523,1.196)
                guide.rod(stainless,p(z,1.181),q(z,1.181),.039)
                guide.rod(steel,p(z,.311),p(z,1.229),.043)
            if i%4==0:guide.rod(silicone,p(.14*side,-.079),p(3.82*side,-.079),.056)
        if inside:
            # The lower face forms a collision ceiling under the train;
            # lateral screens close the access from level three only.
            obstacle([f(k,-1.41)[::2] for f,k in ((p,-3.86),(p,3.86),(q,3.86),(q,-3.86))],level-1.417,level+1.308)
        else:
            obstacle([f(k,-1.41)[::2] for f,k in ((p,-3.86),(p,3.86),(q,3.86),(q,-3.86))],level-1.417,level+.583)
        # Separate exterior concrete piers from the finished colonnade
        # inside the Forest Valley.
        x,z=data[i][:2]
        if abs(x)<113 or z>232:continue
        if columns and data[i][-1]-columns[-1]<26.27:continue
        if z>45 and z<75:continue
        columns.append(data[i][-1])
        apm.rod(precast,(x,2.171,z),p(0,-1.816),.543,.692,10)
        apm.rod(roofBeam,p(-3.414,-1.592),p(3.414,-1.592),.548,.548,6)
        for s in (-1,1):apm.rod(stainless,p(0,-4.149),p(s*2.221,-1.612),.237,.337,6)
    # Wrapped piers, bearing-cap crossbeams and the pale panelled
    # fascia through the Forest Valley. Leave the T1 arrivals aisle open
    # between the two piers. The shell is interrupted at expansion joints.
    porcelain=surface('Ivory viaduct cladding',0xD3CFC2,0,.552,.061)
    for x in (-6.929,6.929,-34.718,34.718):
        z=-16.058+x*.00091
        B=lobby
        if abs(x)>30:B=levels[3]
        apm.box(precast,x,level-1.651,z,1.65,.623,6.44)
        apm.box(anodised,x,level-1.398,z,1.12,.107,6.091)
        apm.box(porcelain,x,(level-1.978+B)*.5,z,1.172,level-B-1.943,1.587)
        solid(identity,x,z,1.172,1.587,B,level-1.833)
        for s in (-1,1):
            for u in (-1,1):
                guide.rod(stainless,(x+u*.579,B,z+s*.782),(x+u*.579,level-1.936,z+s*.782),.027,sides=5)
            apm.rod(porcelain,(x,level-4.236,z+s*.39),(x,level-1.913,z+s*2.186),.378,.541,7)
            for y in (B+.131,B+1.17,B+2.209,B+3.248,B+4.287,B+5.326,B+6.365,B+7.404):
                if y>level-2.:continue
                guide.box(rings,x,y,z,1.185,.024,1.606)
            guide.box(rings,x,B+.264,z,1.198,.526,1.63)
    for j in range(44):
        x=(j-21.5)*1.963
        z=-16.058+x*.00091
        for s in (-1,1):
            at=z+s*3.877
            guide.box(porcelain,x,level-.701,at,1.942,1.093,.114)
            m=level-.701
            guide.box(stainless,x,m+.532,at,1.953,.049,.146)
            guide.box(roofBeam,x,m-.572,at,1.957,.064,.148)
            lights.box(glow,x,m-.604,at-s*.116,1.851,.032,.037)
            if j%4==0:
                guide.box(clad,x,m+.207,at+s*.061,.254,.132,.041)
                lights.box(led,x,m+.182,at+s*.085,.223,.065,.012)
    # Terminal slots look dark in daylight with a set of bright service
    # strips at each threshold.
    for x,z in [(-167.75,244.819),(166.93,277.758)]:
        for s in (-1,1):
            apm.box(anodised,x+s*4.29,level+2.246,z-.991,.571,6.6,3.277)
            lights.box(led,x+s*4.032,level+2.167,z-2.629,.062,5.01,.059)
        apm.box(clad,x,level+4.572,z,9.243,.834,9.378)
        apm.box(steel,x,level+4.058,z-.338,9.684,.496,9.39)
        for k in range(5):
            lights.box(glow,x,level+3.792,z-4.466+1.163*k,8.161,.063,.176)

def buildCar():
    from jewel_apm_car import finishCar, roundedWindow
    from jewel_apm_baggage import carry_on
    from jewel_apm_nose import nose, roof
    # 11.8 x 2.7 x 3.54 m including roof package and tyres.
    car.units=windows.units=signal.units=baggage.units=4096
    car.box(titanium,0,.568,0,10.548,.471,2.424)
    car.box(dash,0,.414,0,9.716,.337,2.031)
    car.box(steel,0,.811,0,10.521,.169,2.617)
    car.box(slate,0,.907,0,10.228,.065,2.473)
    car.box(cream,0,3.138,0,9.46,.057,2.421)
    roof(car)
    for side in (-1,1):
        for x in (-3.427,3.427):
            car.rod(dash,(x,.354,.771*side),(x,.354,1.082*side),.354,.354,16,True)
            car.rod(titanium,(x,.354,1.096*side),(x,.354,1.107*side),.21,.19,12,True)
        for x in (-2.97,2.97):
            # Two leaves per doorway with rubber seam and contrasting
            # threshold. The central window is kept clear at eye height.
            for k in [-1,1]:
                car.box(char,x+k*.892,2.028,1.25*side,.114,2.208,.143)
            car.box(char,x,3.016,1.25*side,1.832,.256,.141)
            for sign in (-1,1):
                X=x+.438*sign;z=1.331*side
                car.box(cobalt,X,1.381,z,.854,.925,.028)
                car.box(titanium,X,2.981,z,.856,.262,.028)
                car.box(char,X,2.871,1.253*side,.853,.147,.156)
                car.box(char,X,1.811,1.253*side,.853,.106,.155)
                for k in [-1,1]:
                    car.box(char,X+k*.386,2.305,1.259*side,.101,1.093,.16)
                roundedWindow(car,windows,tint,X-.362,X+.362,1.855,2.823,z-.026*side,.092)
                car.box(silver,X,1.696,z+.011*side,.853,.048,.034)
                car.box(brass,X,.991,z+.011*side,.853,.063,.036)
                car.box(charcoal,X,1.389,1.205*side,.842,.913,.049)
                car.box(cobalt,X,1.398,1.167*side,.739,.681,.032)
                car.box(silver,X,2.926,1.163*side,.767,.077,.042)
                car.box(glow,X,2.115,1.215*side,.736,.018,.019)
            car.box(dash,x,1.944,1.33*side,.038,2.096,.032)
            signal.box(led,x,3.134,1.262*side,.697,.031,.038)
            car.box(brass,x,.953,1.081*side,1.63,.017,.152)
        # Curved metal roof, canted sill and two longitudinal coves.
        for a,b in ((-4.735,-3.916),(-2.039,2.039),(3.916,4.735)):
            w=b-a;x=(a+b)*.5
            car.box(cobalt,x,1.207,1.241*side,w,.784,.184)
            car.box(silver,x,1.624,1.291*side,w,.111,.104)
            car.box(dash,x,1.747,1.274*side,w,.162,.134)
            car.box(cobalt,x,3.062,1.221*side,w,.207,.181)
            car.box(char,x,2.952,1.255*side,w,.173,.155)
            for u in (a+.037,b-.037):
                car.box(cobalt,u,2.293,1.28*side,.104,1.228,.093)
                car.box(char,u,2.293,1.225*side,.131,1.165,.058)
            roundedWindow(car,windows,tint,a+.036,b-.036,1.780,2.932,1.287*side,.126)
            car.box(silver,x,1.654,1.131*side,w,.113,.208)
            car.box(dark,x,2.974,1.122*side,w,.167,.198)
        car.box(charcoal,0,.736,1.228*side,10.313,.186,.188)
        car.box(polished,0,.606,1.232*side,9.813,.132,.186)
        car.box(cobalt,0,3.163,1.263*side,9.47,.061,.104)
    finishCar(car)
    for sign in (-1,1):
        nose(car, windows, signal, tint, sign)
    carry_on(baggage)
def build():
    buildTrack();buildCar()

def pose():
    from mathutils import Matrix
    for batch in (car,windows,signal,baggage):
        ob=batch.ob
        for i in [-1,0,1]:
            obj=ob.copy() if i else ob
            if i:ob.users_collection[0].objects.link(obj)
            baggageOffset=(.982,.709,.936) if batch is baggage else (0,0,0)
            x,y,z=baggageOffset
            obj.matrix_world=Matrix.Translation((i*12.324+x,14.011+y,level+z))
            obj.name=batch.name+' • '+str(i+2)
    shader=materials[tint].node_tree.nodes['Principled BSDF']
    shader.inputs['Alpha'].default_value=.414

