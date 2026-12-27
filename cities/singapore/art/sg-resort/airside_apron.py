"""Shared real-time and Cycles geometry for the airfield.
Only wide, coplanar surfaces are merged. Paint, contact shadows and
low-level blue edge lights remain separately controllable.
"""
from airside_common import *
from collections import defaultdict
from itertools import accumulate
shots=[]
routes=[]
beacons=[]
kits={}
slab=surface('Taxiway shoulder concrete',0x8B897F,37,.854,.031)
coarse=surface('Worn shoulder',0x595953,38,.882,.042)
rubber=surface('Rubber streak',0x4B4C49,38,.864,.012)
line=surface('Sanded apricot',0xE2B241,39,.643,.062)
def section(group,x,z,span,cast=True,w=584):
    i=floor(x/w);j=floor(z/w)
    key=(group,i,j)
    if key not in kits:kits[key]=Kit(group+' / %d : %d'%(i,j),span,cast)
    return kits[key]

def floors():
    data=json.loads((folder/'airside-slabs.json').read_text())
    mats={'runway':asphalt,'margin':coarse,'taxi':taxi,'platform':concrete}
    area=0
    indices=json.loads((folder/'airside-faces.json').read_text())
    for (style,rings),faces in zip(data,indices):
        points=[(x,ground(x,z)+.0615,z) for ring in rings for x,z in ring]
        X,Z=zip(*rings[0])
        m=section('Paving',(min(X)+max(X))*.5,(min(Z)+max(Z))*.5,4950,False)
        for tri in faces:
            a,b,c=[points[i] for i in tri]
            sign=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2])
            if abs(sign)<.00001:continue
            if sign>0:a,c=c,a
            area+=abs(sign)*.5
            m.polygon(mats[style],a,b,c)
    print('Paved %d m²'%area)
    assert abs(area-sum(json.loads((folder/'airside-area.json').read_text()).values()))<1.23
def length(a,b):return hypot(a[0]-b[0],a[1]-b[1])
def drawTape(A,B,w,col=stripe,delta=.084):
    d,P=join(A,B)
    if d<.013:return
    count=max(1,ceil(d/103.))
    if abs(ground(*A)-ground(*B))>.013:count=ceil(d/4.)
    def vertex(j,r):
        x,_,z=P(d*j/count,0,w*r*.5)
        return x,ground(x,z)+delta,z
    for j in range(count):
        a,b,c,d0=vertex(j,-1),vertex(j,1),vertex(j+1,1),vertex(j+1,-1)
        m=section('Inlay',a[0],a[2],2790,False)
        m.polygon(col,a,b,c,d0)
def polyline(rows,w,c,d=.084):
    for a,b in zip(rows,rows[1:]):drawTape(a,b,w,c,d)

def beacon(col,p,r,h):
    radii=[.095,.164,.164,.212]
    i=0 if col==turquoise else 3 if col==emerald else 2 if col==lampRed else 1
    x,y,z=p
    beacons.append([round(float(x),3),round(float(y),3),round(float(z),3),i,round(h,3)])
def guideways():
    for index,(ref,points) in enumerate(site['taxiways']):
        polyline(points,.228,stripe,.089)
        lengths=[length(a,b) for a,b in zip(points,points[1:])]
        total=sum(lengths)
        if total<25:continue
        travel=19.;start=0.
        for a,b,d in zip(points,points[1:],lengths):
            _,P=join(a,b)
            while travel<start+d:
                for s in [-1,1]:
                    x,_,z=P(travel-start,0,s*11.527)
                    y=ground(x,z)
                    bulbs=section('Airfield lamps',x,z,1490,False)
                    b=section('Taxiway lights',x,z,345,False)
                    col=turquoise
                    signal(bulbs,col,(x,y+.179,z),.095,.171)
                    beacon(col,(x,y+.179,z),.095,.171)
                    sill(b,orange,x,z,.169,y+.06,y+.181,6,.129)
                travel+=47.
            start+=d
    for ref,path in site['parking']:
        polyline(path,.201,line,.094)
    for gate,variant,(x,z),a,n,L in site['aircraft']:
        P=pivot(x,0,z,a)
        def q(u,v):return P(u,0,v)[::2]
        nose=5.027 if variant=='longhaul' else 4.762
        for i in range(3):
            v=nose+2.617*i
            drawTape(q(-2.418,v),q(2.418,v),.293,checker,.104)
            drawTape(q(1.841,v-.48),q(1.841,v+.48),.147,stripe,.105)
        for side in [-1,1]:
            polyline([q(side*u,v) for u,v in [(3.,-3.76),(6.3,-3.76),(6.3,L*.136)]],.178,brick)
            for u,v in [(6.3,-3.76),(6.3,L*.136)]:
                X,Z=q(side*u,v);Y=ground(X,Z)
                b=section('Gate detail',x,z,206)
                b.box(dark,X,Y+.107,Z,.471,.09,.481)
                sill(b,orange,X,Z,.208,Y+.116,Y+.742,8,.041)
                sill(b,white,X,Z,.143,Y+.396,Y+.538,8,.102)

digits={
 '0':[[(0,0),(0,1),(1,1),(1,0),(0,0)]],
 '2':[[(0,.752),(0,1),(1,1),(1,.633),(0,.254),(0,0),(1,0)]],
 'R':[[(0,0),(0,1),(1,1),(1,.581),(0,.581)],[(.327,.581),(1,0)]],
 'L':[[(0,1),(0,0),(1,0)]],
 'C':[[(1,.739),(1,1),(0,1),(0,0),(1,0),(1,.239)]]}
def runway(name,width,path):
    a,b=sorted([path[0],path[-1]],key=lambda p:-p[1])
    d=length(a,b)
    for side in (0,1):
        start,end=(a,b) if side==0 else (b,a)
        _,P=join(start,end)
        def p(t,x):return P(t,0,x)[::2]
        mark=lambda x,a,w,h:drawTape(p(a,x),p(a+h,x),w,checker,.098)
        # Displaced threshold, aiming blocks and touchdown markings.
        drawTape(p(3.,-30),p(3.,30),1.581,checker,.102)
        for sign in (-1,1):
            for i in range(8):mark(sign*(2.77+3.284*i),11.37,1.812,38.994)
            mark(sign*12.211,365.,6.321,48.)
            for i,count in [(175.,3),(275.,3),(487.,2),(625.,1),(758.,1)]:
                for j in range(count):mark(sign*(9.73+j*3.012),i,1.481,21.81)
            mark(29.033*sign,3.57,.866,d*.5-3.57)
        for j in range(159,round(d*.5)-42,61):mark(0,j,.934,32.1)
        ref=name.split('/')[side]
        for ch,offset,t,h,w in [(ref[0],-5.73,59.,25.,7.1),(ref[1],5.73,59.,25.,7.1),(ref[2],0.,95.,22.,7.1)]:
            for stroke in digits[ch]:
                polyline([p(t+y*h,offset+(x-.5)*w) for x,y in stroke],1.754,checker,.103)
        for v in range(14,round(d*.5),46):
            for u in (-30.62,30.62,0.):
                x,z=p(v,u);y=ground(x,z)
                beam=section('Airfield lamps',x,z,2000,False)
                signal(beam,ice if v>=300 or u else lampRed,(x,y+.074,z),.164,.137 if u else .064)
                beacon(ice if v>=300 or u else lampRed,(x,y+.074,z),.164,.137 if u else .064)
        for u in range(-29,30,3):
            x,z=p(2.,u);y=ground(x,z)
            signal(section('Airfield lamps',x,z,2000,False),emerald,(x,y+.065,z),.212,.144)
            beacon(emerald,(x,y+.065,z),.212,.144)
    routes.append([name,path])

def build():
    floors()
    guideways()
    for ref,w,path in site['runways']:runway(ref,w,path)
    import airside_stands
    airside_stands.build()
    import airside_support
    airside_support.make()
    for k in kits.values():
        if k.name.startswith(('Airfield lamps / ','Taxiway lights / ')):k.export=False
        k.finish()
    shots.extend([('changiField',(-842.,438.,-1354.),(-393.,19.,479.83),52),
                  ('runwayWest',(-735.14,13.94,1708.551),(-785.,4.3,1510.64),42),
                  ('runwayEast',(979.174,89.,3399.84),(874.214,3.103,3196.),57)])
def surroundings():
    from mathutils import Matrix
    labels=bpy.data.collections.new('Changi context / gate board lettering')
    scene.collection.children.link(labels)
    for label,(x,y,z),a,w,h,style in lettering:
        data=bpy.data.curves.new(label,'FONT')
        data.align_x='CENTER';data.align_y='CENTER';data.body=label
        data.size=h*1.039;data.resolution_u=4;data.extrude=.006
        data.materials.append(materials[strip if style=='transit' else ice])
        obj=bpy.data.objects.new(label,data);labels.objects.link(obj)
        f=min(1.,w/max(.1,len(label)*data.size*.63))
        obj.matrix_world=Matrix(((-cos(a)*f,0,sin(a),x),(sin(a)*f,0,cos(a),-z),(0,1,0,y),(0,0,0,1)))
    for tag in (concrete,asphalt,taxi,coarse):
        graph=materials[tag].node_tree
        shader=graph.nodes['Principled BSDF']
        coord=graph.nodes.new('ShaderNodeTexCoord')
        stone=graph.nodes.new('ShaderNodeTexNoise')
        stone.inputs['Scale'].default_value=.851;stone.inputs['Detail'].default_value=3.
        graph.links.new(coord.outputs['Object'],stone.inputs['Vector'])
        bump=graph.nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.019
        graph.links.new(stone.outputs['Fac'],bump.inputs['Height'])
        graph.links.new(bump.outputs['Normal'],shader.inputs['Normal'])
        if tag==concrete:
            panel=graph.nodes.new('ShaderNodeTexBrick')
            panel.offset=0.;panel.offset_frequency=1
            for name,value in [('Color1',0xA59F92),('Color2',0x989386),('Mortar',0x544F45)]:
                panel.inputs[name].default_value=(*color(value),1.)
            for name,value in [('Scale',1.),('Mortar Size',.019),('Brick Width',5.536),('Row Height',5.29)]:
                panel.inputs[name].default_value=value
            graph.links.new(coord.outputs['Object'],panel.inputs['Vector'])
            graph.links.new(panel.outputs['Color'],shader.inputs['Base Color'])
    terrain=Kit('Changi context / airport turf' ,0,False,False)
    green=surface('Mown grass',0x5B693F,5)
    terrain.patch(green,224,426,lambda u,v:(u*4700.-2350.,min(3.92,ground(u*4700.-2350.,4350.-8460.*v)-.09),4350.-8460.*v))
    terrain.finish()
    # Context beneath the public side, also visible between the piers.
    paving=Kit('Changi context / public terminal precinct',0,False,False)
    paving.box(slab,0,3.37,444.,408.,1.064,1439.)
    paving.box(slab,16.,3.349,-79.,641.,1.1,456.)
    perimeter=surface('Turf and drainage',0x53623F,5,.974,.028)
    paving.box(perimeter,0,-8.,0,24411.,19.16,25694.)
    # Graded grass reaches the runway shoulders. Close the thin dark
    # sight line below the slab at the touchdown telephoto camera.
    paving.box(perimeter,-778.,3.808,-583.,419.,.498,4520.)
    paving.box(perimeter,875.,3.143,2692.,398.,.498,1842.)
    paving.finish()
    # Append the real adjacent terminal and atrium exterior, retaining a
    # self-contained, relocatable review file after the save.
    origin=out/'Jewel Changi Airport.blend'
    if origin.is_file():
        coll=bpy.data.collections.new('Changi context / passenger terminals')
        scene.collection.children.link(coll)
        with bpy.data.libraries.load(str(origin),link=False) as (src,dst):
            dst.objects=[name for name in src.objects if name.startswith(('Apron / ','Cladding / ','Terminal / ','Roof / ','Viaduct / ','Jewel / '))]
        for ob in dst.objects:
            if ob:coll.objects.link(ob)
