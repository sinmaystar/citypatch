"""Telescopic passenger bridges, stand illumination and apron service."""
from airside_common import *
from airside_apron import section,shots,drawTape,polyline
cloud=surface('Ceramic white envelope',0xD7D9D3,31,.328,.219)
board=surface('Docking guidance',0x192022,33,.386,.173)
panel=surface('Tinted boarding bridge glazing',0x33505A,34,.212,.338)
lip=surface('Aluminium window rail',0xB4B6B0,32,.336,.42)
amber=surface('Gate guide yellow',0xDCAA32,35,.368,.073)
safety=surface('Warning stripe',0xECAD30,31,.463,.163)
shut=surface('Sun shaded panels',0x7B827F,32,.551,.249)
shoes=surface('Scuff guard',0x363737,33,.713,.053)
pistachio=surface('Windshield',0x243A41,43,.143,.431)
rubberBellows=surface('Accordion bellows',0x343B3C,33,.611,.113)
blue=surface('Service blue',0x175B79,32,.516,.263)
groundMark=surface('Worked brass',0xEAB734,39,.564,.09)
terracotta=surface('Service lane',0xA44935,39,.669,.071)
def family(prefix,x,z,tier=0):
    return section(prefix,x,z,[1980,631,183][tier],True,344.)
def facade(k,P,a,x,y,z,w,h,depth,col,caption,style='way',size=.81):
    k.box(col,x,y,z,w,h,depth,P)
    point=P(x,y,z-depth*.5-.016)
    letteringAt(caption,*point,a,w*.932,h*size,style)
def dock(index,a,b,key,variant):
    x,z=a;g=ground(x,z);d,P=join(a,b)
    large=variant=='longhaul'
    R=2.98 if large else 1.975
    attached=key!=''
    N=next((entry for entry in site['aircraft'] if entry[0]==key),None)
    # Align the last collar with the aircraft door, not with the
    # heading of the tapering bridge. The rubber hood spans the gap.
    if N:
        _,_,(nx,nz),ha,n,L=N
        plane=pivot(nx,0,nz,ha)
        station=6.21 if large else 5.281
        b=plane(-R-2.181,0,station)[::2]
    elif d<5.:return
    d,P=join(a,b)
    theta=atan2(b[1]-z,b[0]-x)
    up=g+(5.984 if large or not key else 4.852)
    down=ground(*b)+(5.03 if large else 2.974 if attached else 4.716)
    M=family('Boarding bridges',x,z)
    I=family('Bridge frames',x,z,1)
    D=family('Dock machinery',x,z,2)
    def level(q):return mix(up,down,q/d)
    def B(u,y,v):
        q=P(u,y+level(u),v);return q
    # Double-sleeved telescope with a raised upper weather lid and
    # a continuous under-slung structural member following the grade.
    for n,(lo,hi,w) in enumerate([(.619,d*.51,3.281),(d*.51,d-.774,2.967)]):
        if hi-lo<.21:continue
        m=(lo+hi)*.5;len0=hi-lo
        M.box(panel,m,1.166,0,len0,2.393,w,B,True)
        M.box(cloud,m,2.436,0,len0,.317,w+.134,B)
        M.box(white,m,.163,0,len0,.724,w+.11,B)
        M.box(nickel,m,-.324,0,len0,.273,w-.18,B)
        for side in [-1,1]:
            # Solid lower cladding, two mullion depths and crossed ties.
            I.box(lip,m,2.021,side*(w*.5+.014),len0,.178,.087,B)
            I.box(ice,m,1.846,side*(w*.5+.007),len0,.032,.076,B)
            I.box(shut,m,.613,side*(w*.5+.006),len0,.101,.077,B)
            count=max(2,round(len0/2.45))
            for j in range(count):
                f=mix(lo,hi,j/count);h=mix(lo,hi,(j+1)/count)
                I.box(lip,f,1.234,side*(w*.5+.033),.137,2.089,.164,B)
                I.rod(lip,B(f,.523,side*(w*.5+.079)),B(h,2.117,side*(w*.5+.079)),.081)
                if not j%2:I.rod(lip,B(f,2.117,side*(w*.5+.079)),B(h,.523,side*(w*.5+.079)),.061)
                D.box(shut,(f+h)*.5,2.624,0,.063,.074,w+.092,B)
        if len0>4.3:
            D.box(white,m,-.517,.946,len0,.161,.39,B)
            D.box(lip,m,-.543,-.855,len0,.119,.312,B)
    pathBox(P,d*.5,0,d,3.34,min(up,down)-.44,max(up,down)+2.58)
    # Rotunda anchored at the terminal facade.
    sill(M,nickel,x,z,1.052,g-.457,up-.49,12)
    sill(M,shut,x,z,2.156,up-.63,up+.12,12)
    sill(M,panel,x,z,2.111,up+.081,up+2.648,12)
    sill(M,white,x,z,2.184,up+2.443,up+2.783,12)
    volume(ellipse(P,1.05,1.05,10),g-.36,up)
    for j in range(10):
        q=tau*j/10
        X=x+cos(q)*2.119;Z=z+sin(q)*2.119
        sill(I,cloud,X,Z,.083,up,up+2.53,4)
    cap=next((name for pt,end,name,q in site['jetways'] if name==key and name),None)
    if not cap:
        near=lambda f:hypot(b[0]-f[2][0],b[1]-f[2][1])
        cap=min(site['aircraft'],key=near)
        cap=cap[0] if near(cap)<39.3 else ''
    if cap:
        # Tilt out of the building at gates whose arm is almost tangential.
        bz=min(3.731,d*.265)
        labelX,_,labelZ=P(bz,0,0)
        facade(M,pivot(labelX,0,labelZ,theta+pi*.5),theta+pi*.5,0,up+3.931,-.013,2.861,1.477,.315,board,cap,'transit',.94)
        I.box(cloud,bz-.197,up+3.951,0,.116,1.641,3.009,P)
        for side in (-1,1):I.box(nickel,bz-.083,up+2.877,.935*side,.119,1.461,.116,P)
    # Hydraulic yoke, telescopic struts and steerable wheel pair.
    q=max(2.9,d-4.07)
    X,Y,Z=P(q,0,0);gy=ground(X,Z)
    if d>6.:
        M.box(dark,q,level(q)-.461,0,2.19,.458,3.398,P)
        M.box(white,q,gy+.994,0,.925,.421,3.416,P)
        pathBox(P,q,0,1.563,3.394,gy-.154,level(q))
        for side in [-1,1]:
            x0,_,z0=P(q,0,side*1.241)
            sill(M,nickel,x0,z0,.241,gy+.731,level(q)-.493,6)
            sill(I,bright,x0,z0,.154,gy+.942,level(q)-1.134,8)
            sill(D,safety,x0,z0,.249,gy+1.195,gy+1.55,8)
            for shift in [-.363,.363]:
                a0=P(q+shift,gy+.37,side*1.043);b0=P(q+shift,gy+.37,side*1.451)
                I.rod(tread,a0,b0,.364,sides=7,caps=True)
        signal(I,amber,(X,level(q)+2.586,Z),.123,.171)
    # Pivoting glass cabin and pleated hand-off collar.
    X,Z=b
    box=pivot(X,down,Z,ha if N else theta)
    sill(M,seal,X,Z,1.733,down-.497,down+.361,10)
    sill(M,panel,X,Z,1.671,down+.342,down+2.12,10)
    sill(M,cloud,X,Z,1.772,down+2.12,down+2.455,10)
    M.box(rubberBellows,1.571,1.042,0,1.185,2.575,2.454,box)
    I.box(safety,1.947,-.113,0,.366,.162,2.497,box)
    for j in range(7):
        u=1.241+.126*j
        for side in [-1,1]:
            D.box(shut,u,1.23,side*1.239,.069,2.374,.097,box)
        D.box(shut,u,2.362,0,.059,.125,2.476,box)
    if not N:
        I.box(dark,2.19,1.09,0,.059,2.47,2.408,box)
        I.box(nickel,2.245,1.06,0,.023,2.153,2.115,box)
    # Exterior service stair follows the final sleeve, on the side
    # away from the parked aircraft. Diagonal rails are real tubes.
    if d<15.:return
    side=(-1 if not N or sin(ha-theta)>0 else 1)
    v=side*2.179;u0=q-1.;u1=q-7.881
    low=ground(*P(u1,0,v)[::2]);top=level(u0)
    I.box(nickel,u0+.616,top-.095,v,1.309,.191,1.187,P)
    for h in (-.189,.872):
        for off in (-.489,.489):
            I.rod(nickel,P(u1,low+h,v+off),P(u0,top+h,v+off),.074 if h<0 else .049)
    steps=max(13,round((top-low)/.227))
    for j in range(steps):
        t=(j+.5)/steps;u=mix(u1,u0,t);y=mix(low,top,t)
        D.box(lip,u,y,v,(u0-u1)/steps+.023,.091,1.032,P)
        if j%4==0:
            for off in (-.489,.489):D.rod(nickel,P(u,y,v+off),P(u,y+.875,v+off),.029)
    pathBox(P,(u0+u1)*.5,v,u0-u1,1.04,low-.12,top+.83)

def concourse():
    # T1 and T3 have a continuous B-gate gallery in the gap between
    # their named building rings. Three bridge pivots and the Skytrain
    # alignment fix both sides of this connecting segment.
    M=family('Transfer gallery',-196,-28)
    F=family('Gallery frames',-196,-28,1)
    D=family('Gallery detail',-196,-28,2)
    center=-195.716
    M.box(shut,center,6.2,-29.913,25.11,5.074,265.312)
    M.box(panel,center,13.499,-29.913,25.94,9.607,265.312)
    M.box(white,center,18.391,-29.913,28.173,1.311,265.312)
    M.box(lip,center,19.201,-29.913,27.465,.456,265.312)
    pathBox(identity,center,-29.913,25.94,265.312,3.91,19.387)
    for side in [-1,1]:
        x=center+side*12.986
        for y in (9.29,13.796,17.628):M.box(cloud,x,y,-29.913,.423,.739,265.312)
        for j in range(65):
            z=-160.+4.072*j
            F.box(lip,x,13.328,z,.301,9.457,.189)
            F.box(shut,x,6.359,z,.316,5.097,.583)
            D.box(ice,x,15.7,z,.112,.074,3.827)
            if j%4==2:
                F.box(dark,center+side*12.672,6.29,z,.164,3.853,3.067)
                F.box(shut,center+side*12.833,6.251,z,.151,3.449,2.936)
                D.box(amber,center+side*12.992,8.391,z,.077,.152,.942)
            if not j%9:
                F.box(dark,center+side*5.3,19.837,z,3.268,.923,5.172)
                F.box(lip,center+side*5.3,20.297,z,3.412,.227,5.373)
                for q in [-1,1]:
                    sill(F,shut,center+side*5.3,z+q*1.347,.974,20.393,20.694,9)
                    sill(D,tread,center+side*5.3,z+q*1.347,.824,20.694,20.726,12)
        for z in (-114.5,-41.3,38.4):
            face=-pi*.5 if side<0 else pi*.5
            q=pivot(x,0,z,face)
            facade(F,q,face,0,16.031,-.21,12.3,1.74,.307,board,'C H A N G I','light',.832)
    for j in range(82):F.box(white,center,19.458,-161.31+3.192*j,27.319,.164,.139)
    # The small satellite rotunda at the southern end of T3 is linked
    # from the corner. A narrow stair and a cantilever leave the road open.
    d,p=join((-239.76,1416.19),(-227.899,1439.866))
    M=family('Transfer gallery',-230,1428)
    M.box(panel,d*.5,11.66,0,d+1.,4.088,5.186,p)
    M.box(white,d*.5,13.823,0,d+1.229,.638,5.634,p)
    M.box(white,d*.5,9.641,0,d+1.164,.538,5.4,p)
    pathBox(p,d*.5,0,d,5.37,9.38,14.118)
    for j in range(8):
        for s in (-1,1):M.box(lip,d*j/8,11.684,2.594*s,.241,4.36,.181,p)
def build():
    concourse()
    for idx,(a,b,key,variant) in enumerate(site['jetways']):dock(idx,a,b,key,variant)
    shots.extend([('gateB9',(-221.322,6.536,-70.57),(-226.117,9.563,-88.811),61),
                  ('standLoop',(-382.733,103.177,-164.781),(-199.44,10.59,-10.21),57)])
