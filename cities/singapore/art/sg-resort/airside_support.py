"""Original baggage tractors, service tractors, dollies and high masts.
Static, reusable stand equipment. Placements follow the aircraft frames.
"""
from airside_common import *
from airside_stands import *
from airside_apron import section,shots,drawTape,polyline
stock={}
places=[]
def wheel(k,x,y,z,r,w):
    for side in [-1,1]:
        def pt(d):return (x,y,z+side*(w+d))
        k.rod(tread,pt(-.122),pt(.089),r,sides=16,caps=True)
        k.rod(bright,pt(.092),pt(.118),r*.648,sides=9,caps=True)
        k.rod(dark,pt(.119),pt(.132),r*.314,sides=9,caps=True)
        if r>.3:
            for offset in [0,.066]:
                k.rail(tread,16,.028,lambda u:(x+cos(tau*u)*(r-.033),y+sin(tau*u)*(r-.033),z+side*(w+.077-offset)),6)
            for n in range(6):
                u=tau*n/6
                X=x+cos(u)*r*.446;Y=y+sin(u)*r*.446
                k.rod(dark,(X,Y,z+side*(w+.116)),(X,Y,z+side*(w+.139)),.021,sides=5,caps=True)
def tractor():
    k=Kit('Support / electric tow tug',0)
    k.box(dark,0,.382,0,3.071,.383,1.514)
    k.box(blue,0,.62,0,3.14,.236,1.581)
    k.box(white,-.912,.973,0,1.236,.591,1.536)
    k.box(lip,-.918,1.292,0,1.281,.095,1.568)
    k.box(white,.723,.89,0,1.516,.471,1.536)
    # Slightly raked cab with recessed quarter lights and a thin
    # overhanging roof. Corner returns prevent a blocky silhouette.
    def body(u,v):
        b=[(-.427,.646),(-.339,.721),(.961,.721),(1.249,.658),(1.276,.56),(1.276,-.56),(1.249,-.658),(.961,-.721),(-.339,-.721),(-.427,-.646)]
        i=round(u*len(b))%len(b)
        x,z=b[i];return x-v*.142*(x+.427),1.058+.994*v,z*(1.-v*.062)
    k.patch(pistachio,10,1,body,False)
    k.box(lip,.321,2.061,0,1.668,.101,1.481)
    k.box(white,.321,2.128,0,1.731,.094,1.513)
    k.box(lip,1.133,2.021,0,.181,.048,1.44)
    k.box(carbon,1.273,1.112,0,.028,.119,1.174)
    k.box(orange,1.039,2.138,0,.176,.116,.441)
    k.rod(dark,(1.274,1.126,-.239),(1.189,1.561,.138),.018)
    k.rod(steel,(1.144,1.743,.188),(1.213,1.392,-.031),.027)
    for j in range(5):k.box(lip,1.548,.819+j*.042,0,.059,.012,.59)
    k.box(safety,1.678,.534,0,.027,.218,1.6)
    k.box(white,1.696,.563,0,.035,.145,.429)
    k.box(seal,1.718,.564,0,.012,.073,.364)
    for i in range(7):
        if i==3:continue
        x=1.699;z=(i-3)*.22
        k.polygon(seal,(x,.433,z-.107),(x,.433,z-.011),(x,.631,z+.109),(x,.631,z+.011))
    for j in range(2):k.box(nickel,-.91,1.357,.417*(j*2-1),.811,.078,.059)
    for j in [-1,1]:
        for n in [-1,1]:k.rod(lip,body(.1 if n<0 else .3,0) if j>0 else body(.8 if n<0 else .9,0),body(.1 if n<0 else .3,1) if j>0 else body(.8 if n<0 else .9,1),.051)
        k.rod(lip,(1.26,1.029,.659*j),(1.013,2.064,.602*j),.041)
        k.rod(lip,(-.408,1.022,.649*j),(-.408,2.047,.609*j),.046)
        k.box(lip,.349,1.146,.712*j,1.427,.061,.059)
        k.box(white,.036,.803,.799*j,.743,.421,.062)
        k.box(board,-.079,.914,.839*j,.272,.036,.029)
        k.box(safety,.016,.628,.849*j,.698,.05,.019)
        k.box(shut,-.017,.287,.809*j,.821,.043,.249)
        for n in range(4):k.box(white,-.278+n*.164,.346,.92*j,.097,.046,.035)
        for n in [-1,1]:
            for bar in range(2):
                k.rail(shut,11,.023,lambda u:(.985*n+cos(u*pi)*(.451+.03*bar),.349+sin(u*pi)*(.451+.03*bar),j*.833))
        k.box(white,.779,1.54,j*.727,.084,.994,.071)
        k.box(blue,.412,1.06,j*.749,1.618,.141,.088)
        k.box(lip,.138,.979,j*.779,.163,.056,.072)
        k.box(white,.973,1.184,j*.755,.471,.219,.057)
        k.box(dark,.98,.994,j*.807,.451,.038,.056)
        k.box(dark,1.204,1.824,j*.853,.057,.083,.264)
        k.box(shut,1.138,1.725,j*.965,.116,.348,.176)
        k.box(ice,1.497,.877,j*.571,.068,.202,.261)
        k.box(lampRed,-1.552,1.081,j*.564,.062,.134,.273)
        for n in range(4):k.box(dark,-1.311+n*.134,1.061,j*.775,.079,.247,.044)
        k.box(shut,j*1.602,.505,0,.137,.254,1.639)
    k.box(board,1.511,.904,0,.057,.271,.546)
    k.box(dark,-1.749,.441,0,.233,.181,.274)
    signal(k,amber,(.773,2.213,.43),.102,.191)
    for x in [-.985,.987]:wheel(k,x,.376,0,.373,.726)
    return k
def cart(closed):
    k=Kit('Support / '+('unit load device' if closed else 'luggage dolly'),0)
    for x in [-.809,.809]:wheel(k,x,.218,0,.214,.722)
    k.box(dark,0,.337,0,2.057,.229,1.463)
    k.box(safety,0,.498,0,2.329,.179,1.667)
    k.rod(nickel,(1.127,.397,0),(1.745,.412,0),.054,.065,6)
    k.box(nickel,-1.231,.429,0,.343,.118,.132)
    if closed:
        # Angled lower corners on the metallic baggage container.
        profile=[(-.782,.542),(-.782,1.133),(-1.13,1.531),(-1.13,2.21),(1.07,2.21),(1.07,.542)]
        for j in [-1,1]:
            k.polygon(aluminium,*[(j*.918,y,z) for z,y in profile])
            for q in range(1,len(profile)+1):
                p=profile[q-1];b=profile[q%len(profile)]
                k.rod(lip,(j*.937,p[1],p[0]),(j*.937,b[1],b[0]),.034)
            k.box(blue,j*.946,1.891,0,.034,.319,1.553)
            k.box(white,j*.969,1.721,.436,.037,.313,.411)
            k.box(dark,j*.969,1.319,.467,.046,.116,.328)
        for n in range(len(profile)):
            p,q=profile[n-1],profile[n]
            k.polygon(shut if n==3 else lip,*[(j*.927,r[1],r[0]) for j,r in [(1,p),(1,q),(-1,q),(-1,p)]])
        k.box(shut,0,1.403,1.099,1.673,1.355,.061)
        for j in [-1,1]:k.box(amber,j*.659,1.429,1.141,.074,1.466,.041)
    else:
        for side in [-1,1]:
            k.box(white,0,.864,side*.804,2.227,.603,.091)
            k.box(blue,0,1.149,side*.812,2.312,.069,.101)
            for x in (-1.057,1.057):k.box(nickel,x,1.083,.784*side,.081,1.138,.074)
            k.box(nickel,side*1.068,1.109,0,.065,1.17,1.467)
        k.box(white,0,1.736,0,2.372,.132,1.744)
        for n in range(8):
            k.box([dark,blue,copper,livery,shut][n%5],-.756+n%4*.492,.856+n//4*.423,.147,.419,.356,.689)
    return k
def mast():
    k=Kit('Support / apron mast',0)
    sill(k,precast,0,0,.738,-.341,1.534,10,.588)
    sill(k,white,0,0,.463,1.413,23.871,10,.224)
    sill(k,lip,0,0,.356,12.387,12.918,8)
    sill(k,lip,0,0,.281,23.733,25.964,8)
    for i in [-1,1]:
        k.box(nickel,0,23.581,i*.887,6.789,.179,.129)
        k.box(nickel,0,25.147,i*.884,6.766,.105,.073)
        for q in [-3,-1,1,3]:
            k.box(lip,q,24.419,i*.862,.071,1.578,.096)
        for j in [-1,1]:k.rod(nickel,(0,21.441,0),(j*2.97,23.59,i*.849),.071)
    k.box(shut,0,23.443,0,6.776,.111,1.742)
    for i in range(6):
        x=i*1.116-2.791
        k.box(dark,x,23.859,-.994,.961,.684,.292)
        k.polygon(ice,(x-.432,24.139,-1.243),(x+.432,24.139,-1.243),(x+.432,23.567,-1.176),(x-.432,23.567,-1.176))
    signal(k,warn,(0,25.971,0),.14,.23)
    return k
def make():
    for item in [tractor(),cart(False),cart(True),mast()]:
        item.finish();stock[item.name.split(' / ')[1]]=item
    for i,(ref,kind,(x,z),a,n,L) in enumerate(site['aircraft']):
        P=pivot(x,0,z,a)
        def pt(u,v):return P(u,0,v)[::2]
        # Stand wingtip safety outlines. Unlike the engine clearance line,
        # the gate number is always readable from the approach.
        span=32.375 if kind=='longhaul' else 17.905
        for s in (-1,1):
            polyline([pt(s*u,v) for u,v in [(span*.59,L*.496),(span+.92,L*.568),(span+.92,L*.676),(span*.826,L*.676)]],.168,brick,.097)
            if s<0:continue
            for j in range(3):
                polyline([pt(s*u,v) for u,v in [(7.1+j*1.8,-3.6),(7.1+j*1.8,11.1),(7.114+(j+1)*1.8,11.1)]],.154,groundMark,.099)
        # Positions are attached to the stand's forward right quadrant,
        # away from boarding arms and clear of the nearer nacelle.
        if i%6==1:continue
        def place(name,u,v,dir,w,d,h):
            X,Z=pt(u,v);Y=ground(X,Z)+.064
            if Y<2.1:return
            angle=a+dir;Q=pivot(X,0,Z,angle)
            pathBox(Q,0,0,w,d,Y-.039,Y+h)
            places.append([name,round(X,3),round(float(Y),3),round(Z,3),round(angle,5)])
        u=8.173 if ref in ('G3','G4') else 8.286 if i%2 else 10.142
        place('electric tow tug',u,.214,-pi*.5,3.493,1.64,2.266)
        if i%4!=1:
            for j in range(2 if i%3 else 3):
                place('unit load device' if (j+i)%3 else 'luggage dolly',u,3.684+2.871*j,-pi*.5,2.34,1.74,2.04)
    pair=[]
    for n,(A,B,gate,variant) in enumerate(site['jetways']):
        if any(hypot(a-A[0],b-A[1])<68. for a,b in pair):continue
        theta=atan2(B[1]-A[1],B[0]-A[0])
        # Keep flood columns on the concourse side of the swept wings.
        for j in (1,-1):
            x,_,z=pivot(A[0],0,A[1],theta)(5.978,0,j*6.379)
            if any(hypot(x-v[2][0],z-v[2][1])<18.9 for v in site['aircraft']):continue
            y=ground(x,z)+.063
            if y<2.:continue
            places.append(['apron mast',round(x,3),round(float(y),3),round(z,3),round(theta+pi*.5,6)])
            pair.append((x,z))
            volume(ellipse(pivot(x,0,z),.561,.561,8),y-.264,y+24.113)
            break

def pose():
    group=bpy.data.collections.new('Stand support / fixed equipment')
    scene.collection.children.link(group)
    for k in stock.values():k.ob.hide_render=True;k.ob.hide_set(True)
    for index,(name,x,y,z,a) in enumerate(places):
        ob=stock[name].ob.copy()
        group.objects.link(ob);ob.name=name+' %d'%index
        ob.hide_render=False;ob.hide_set(False)
        ob.location=to_blender((x,y,z));ob.rotation_euler.z=-a
