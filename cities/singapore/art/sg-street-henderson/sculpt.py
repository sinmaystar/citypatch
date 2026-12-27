"""Editable pedestrian bridge loft. Run Blender --background --factory-startup
--python-exit-code 1 --python cities/singapore/art/sg-street-henderson/sculpt.py

North is the positive cross-axis. An unbent bay has u = walking station,
v = left, h = elevation above the sloping deck. The Blender scene contains
the complete bridge swept through the Singapore OSM control points. Pack
each different loft only once and re-sweep it in the game on tile entry.
"""
import bpy, gzip, math, base64, json, struct
from math import sin, cos, pi, hypot, atan2, ceil
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='METERS'
data=bytearray()
parts={}
# Attribute keys shared with the game. Repeated plank joints, pores and
# expansion joints are shaded in the game rather than tessellated here.
slots=[
    ('Yellow balau • patinated heartwood',0xb38a65),
    ('Balau • wet edge',0x8d6548),
    ('White oxide enamel',0xe9e6d7),
    ('Paint • below the web',0xaaa89a),
    ('Satin stainless steel',0x9ea3a5),
    ('Washer, spandrel and rubber',0x434543),
    ('Expanded steel mesh',0xc1c3bb),
    ('Tungsten LED strip',0xfff2c5),
    ('Bench • edge grain',0x9c704d),
    ('Bridge • pale underside',0xccc7b9),
    ('Fire point',0x9c321d),
    ('Seat • brass',0xac8c5b),
    ('Pier • board-formed concrete',0xafa99d),
    ('Safety marker',0xebe4c6),
]
mats=[]
for i,(title,color) in enumerate(slots):
    m=bpy.data.materials.new(title)
    rgb=tuple(((color>>q&255)/255)**2.2 for q in (16,8,0))
    m.diffuse_color=(*rgb,1.)
    m.roughness=.34 if i in (4,7,11) else .694
    m.metallic=.81 if i in (4,11) else .036
    mats.append(m)
# OSM walking centreline, including the approach from Telok Blangah Hill.
points=[(-7531.5,-226.875),(-7529.625,-223.625),(-7503.,-194.75),(-7472.5,-164.375),
        (-7453.375,-146.625),(-7425.625,-126.5),(-7384.375,-107.625),(-7307.375,-81.125)]
def path():
    # Chord-length cardinal tangents. Endpoints are linear extensions.
    p=[Vector(a) for a in points]
    t=[(p[i+1]-p[i]).normalized() for i in range(len(p)-1)]
    t=[t[0]]+[(a+b).normalized() for a,b in zip(t,t[1:])]+[t[-1]]
    fine=[(0,p[0])]
    for i,(a,b) in enumerate(zip(p,p[1:])):
        length=(b-a).length
        for j in range(1,301):
            u=j/300
            c=a+(b-a)*u*u*(3-2*u)+length*u*(1-u)*((1-u)*t[i]-u*t[i+1])
            fine.append((fine[-1][0]+(c-fine[-1][1]).length,c))
    out=[];i=1
    for s in range(0,275,2):
        d=s*fine[-1][0]/274
        while i<len(fine)-1 and fine[i][0]<d:i+=1
        l,a=fine[i-1];r,b=fine[i]
        x,z=a.lerp(b,(d-l)/(r-l))
        # The two abutments meet the corrected 8 m height grid. The initial
        # hedge apron is level. Across the road the deck is 66 m ASL.
        if s<14:y=72.121
        elif s<28:y=72.121-(s-14)*.0009773*(s-14)
        elif s<38:y=71.9294-(s-28)*.047
        else:y=71.4594-(s-38)*(10.0664/236)
        out.append([round(x,5),round(z,5),round(y,5)])
    return out
axis=path()
bays=[['Hill',0,41,0],['Shelter',41,24,3.5],['Valley',65,24,-3.5],
      ['Shelter',89,24,3.5],['Valley',113,24,-3.5],['Crest',137,57,6],
      ['Valley',194,24,-3.5],['Shelter',218,24,3.5],['Faber',242,32,0]]
def frame(s):
    i=max(0,min(136,math.floor(s/2)))
    a,b=axis[i],axis[i+1];d=s/2-i
    x,z,y=[h+(k-h)*d for h,k in zip(a,b)]
    dx,dz=b[0]-a[0],b[1]-a[1];r=hypot(dx,dz)
    return x,z,y,dx/r,dz/r
def world(s,v,h):
    x,z,y,dx,dz=frame(s)
    return x+7410+dz*v,-z-116+dx*v,y-30+h
def ramp(x):return max(0,min(1,x))
def ease(t):return ramp(t)**2*(3-2*ramp(t))
def mix(a,b,u):return a+(b-a)*u
def cubic(a,b,c,d,t):
    k=1-t
    return tuple(k**3*w+3*k*k*t*x+3*k*t*t*y+t**3*z for w,x,y,z in zip(a,b,c,d))
def elevation(u):
    wave=sin(pi*u/length)
    # Equal tangents across the 24 / 57 m transition remove the kink.
    return height*wave*(1+.39*(1-wave)**2 if height==6 else 1)
def add(p,m,q=0):
    u,v,h=p
    vertices.append((u,v,h,q,m))
    return len(vertices)-1
def strip(a,b,flip=False):
    for j in range(len(a)-1):
        q=(a[j],b[j],b[j+1],a[j+1])
        faces.append(q[::-1] if flip else q)
def skin(stations,fn,mat,flip=False,scale=1,offset=0):
    old=None
    for u in stations:
        profile=fn(u)
        q=offset
        row=[]
        for ii,c in enumerate(profile):
            if ii:q+=scale*hypot(c[0]-p[0],c[1]-p[1])
            p=c
            row.append(add((u,*p),mat,q))
        if old:strip(old,row,flip)
        old=row
def prism(items,mat,cap=True):
    # The long strips have a flat normal on each rolled flange. Corners
    # along a curved member share samples, so raking highlights stay smooth.
    count=len(items[0])
    for k in range(count):
        prev=None
        for row in items:
            curr=[add(row[k],mat),add(row[(k+1)%count],mat)]
            if prev:strip(prev,curr)
            prev=curr
    if cap:
        faces.extend([tuple(add(v,mat) for v in items[0]),
                      tuple(add(v,mat) for v in items[-1][::-1])])
def section(u,v,h,w,r):
    return [(u,v-w/2,h-r/2),(u,v-w/2,h+r/2),(u,v+w/2,h+r/2),(u,v+w/2,h-r/2)]
def box(u,v,h,l,w,r,m):prism([section(u-l/2,v,h,w,r),section(u+l/2,v,h,w,r)],m)
def span(stations,fn,w,h,m,cap=True):
    prism([section(t,*fn(t),w,h) for t in stations],m,cap)
def tube(stations,fn,r,m,n=8):
    a=None
    for u in stations:
        v,h=fn(u)
        b=[add((u,v+r*cos(j*2*pi/n),h+r*sin(j*2*pi/n)),m) for j in range(n)]
        if a:strip(a+a[:1],b+b[:1],True)
        a=b
def samples(a,b,step):
    count=max(1,ceil((b-a)/step))
    return [a+i*(b-a)/count for i in range(count+1)]
def arch(u,t):
    # Two Beziers mirror about the broadest point of the transverse section.
    # Each individual steel rib has a different radius.
    h=elevation(u)
    if t<=.5:return cubic((.54,0),(2.68,0),(3.78,.152*h),(3.78,.534*h),t*2)
    return cubic((3.78,.534*h),(3.78,.806*h),(2.863,h),(.54,h),t*2-1)
def elbow(u):
    a,b=0,.5
    for k in range(12):
        t=(a+b)/2
        if arch(u,t)[1]<.455:a=t
        else:b=t
    return arch(u,b)[0]+.026
def arcSection(u0,u1,t0,t1,thick,m,steps):
    rows=[]
    for t in samples(t0,t1,(t1-t0)/steps+.00001):
        va,ya=arch(u0,t);vb,yb=arch(u1,t)
        v0,h0=arch((u0+u1)/2,t-.001);v1,h1=arch((u0+u1)/2,t+.001)
        r=max(.0001,hypot(v1-v0,h1-h0))
        dv=thick*(h1-h0)/r;dh=thick*(v0-v1)/r
        if height<0:dv=-dv;dh=-dh
        rows.append([(u0,va,ya),(u0,va+dv,ya+dh),(u1,vb+dv,yb+dh),(u1,vb,yb)])
    prism(rows,m)
def rail(a,b,pos):
    if b<=a:return
    ss=samples(a,b,1.25)
    tube(ss,lambda t:(pos(t),1.126),.036,4,8 if detail else 4)
    if detail:tube(ss,lambda t:(pos(t)-.077,.861),.026,4)
    span(ss,lambda t:(pos(t)+.045,1.07),.046,.047,2)
    span(ss,lambda t:(pos(t)+.045,.066),.047,.051,3)
    skin(ss,lambda t:[(pos(t)+.041,.067),(pos(t)+.041,1.067)],6,False,1,.067)
    for j,u in enumerate(ss):
        v=pos(u)
        if not detail and j%2:continue
        prism([section(u-.025,v+.048,.546,.064,1.087),section(u+.025,v+.048,.546,.064,1.087)],2)
        if detail:
            box(u,v+.04,.022,.164,.129,.037,4)
            box(u,v,.869,.039,.162,.023,5)
        if detail and j>0:
            b=ss[j-1]
            prism([[(b+.041,pos(b)+.058,.082),(b+.075,pos(b)+.058,.082),
                    (b+.075,pos(b)+.091,.082),(b+.041,pos(b)+.091,.082)],
                   [(u-.075,v+.057,1.049),(u-.041,v+.057,1.049),
                    (u-.041,v+.091,1.049),(u-.075,v+.091,1.049)]],2)
def make(name):
    sta=samples(0,length,.475 if detail else 1.25)
    # Left and right edges differ. The timber on the south parapet curls
    # uninterrupted from the floor and conceals a stainless light shelf.
    side=[(-3.817,1.175),(-3.817,.884),(-3.786,.66),(-3.71,.488),
          (-3.601,.341),(-3.476,.211),(-3.31,.112),(-3.094,.041),
          (-2.861,.008),(-2.617,0),(-2.06,0),(-1.5,0),(-.71,0),(.54,0)]
    if not detail:side=[side[k] for k in (0,1,4,6,9,13)]
    wrap=[(-3.939,1.193),(-3.939,.594),(-3.869,.29),(-3.692,.035),
          (-3.42,-.129),(-3.09,-.258),(-2.64,-.299),(.54,-.299)]
    if name=='Hill':
        # Side entrance to the short hillside spur in OSM. Close the wood
        # end grain explicitly so the route has no hollow wall at eye level.
        for u in [36,38.8]:
            contour=side[:6]+[(-3.442,.085),(-3.762,.116)]+wrap[1::-1]
            faces.append(tuple(add((u,v,h),8,h) for v,h in contour))
        skin([36,38.8],lambda u:[(-4.03,0),(.54,0)],0)
        skin([36,38.8],lambda u:[(-4.03,-.299),(.54,-.299)],1,True)
    for stripSta in ([samples(0,36,.473),samples(38.8,41,.471)] if name=='Hill' else [sta]):
        skin(stripSta,lambda u:side,0)
        skin(stripSta,lambda u:wrap,1,True)
        span(stripSta,lambda u:(-3.871,1.174),.186,.07,1,name=='Hill')
        span(stripSta,lambda u:(-3.764,.862),.123,.061,5,name=='Hill')
        tube(stripSta,lambda u:(-3.646,.908),.041,4)
    if detail:
        for u in samples(.301,length-.32,1.956):
            if name=='Hill' and 35.88<u<38.92:continue
            box(u,-3.73,.896,.067,.139,.039,4)
            box(u,-3.742,.825,.22,.089,.03,7)
        for u in samples(.127,length-.127,1.53):
            if name=='Hill' and 35.88<u<38.92:continue
            for p,q in zip([(-3.945,1.145),(-3.94,.444),(-3.674,.024)],
                           [(-3.94,.444),(-3.674,.024),(-3.15,-.278)]):
                prism([[(u-.036,a,b),(u-.036,a-.041,b),(u+.036,a-.041,b),(u+.036,a,b)] for a,b in (p,q)],2)
    if height:
        saddle=height>0
        def lower(u):
            return [arch(u,t) for t in samples(0,.50,.049 if detail else .101)]
        skin(sta,lower,0 if saddle else 9,not saddle,1,5.315)
        if detail:
            skin(sta,lambda u:[(v+.092,h-.072) for v,h in lower(u)],1 if saddle else 9,saddle)
            span(sta,lambda u:(3.84,elevation(u)*.534),.164,.172,3)
        # Curved rolled-steel I ribs fixed to the outer chord by two bolts.
        for u in samples(.25,length-.25,.5 if detail else 1.011):
            arcSection(u-.042,u+.042,.492,.999,.212,2 if saddle else 9,15 if detail else 6)
            if detail:
                arcSection(u-.098,u+.098,.493,.997,.032,2,14)
                box(u+.012,.767,elevation(u)+(.096 if saddle else -.096),.089,.089,.143,3)
                for i in (-1,1):
                    box(u-.046,.786+i*.065,elevation(u)+(.092 if saddle else -.092),.024,.048,.048,5)
        span(sta,lambda u:(.54,elevation(u)),.359,.245,2)
        span(sta,lambda u:(.54,elevation(u)+.123),.432,.038,3)
        if detail:
            span(sta,lambda u:(.54,elevation(u)-.122),.435,.044,2)
            span(sta,lambda u:(.782,elevation(u)-.013),.038,.06,7)
            span(sta,lambda u:(3.732,elevation(u)*.531),.088,.079,4)
        if saddle:
            # Guard lower shoulders where there is insufficient headroom.
            lip=6.51 if height==6 else 5.919
            rail(0,lip,lambda t:.41)
            rail(length-lip,length,lambda t:.41)
            if detail:
                box(2.39,.308,.585,.418,.143,.55,10)
                box(2.39,.23,.656,.285,.016,.29,13)
                box(2.39,.216,.667,.18,.018,.18,10)
                for u in [lip,length-lip]:
                    box(u,.437,.655,.124,.114,1.277,4)
                    for k in range(1,8):box(u,.43,.135*k,.157,.075,.021,5)
            # Split timber lounges vary in depth and join the curved boards.
            intervals=[(lip+.34,length-lip-.34)] if height<5 else [(lip+.53,17.14),(18,26.25),(27.13,36.61),(37.45,length-lip-.61)]
            for a,b in intervals:
                ss=samples(a,b,.394 if detail else .89)
                def chair(t):
                    u=elbow(t)
                    return [(.927,.427),(.946,.459),(1.11,.462),(1.512,.456),(u,.455)]
                skin(ss,chair,0)
                skin(ss,lambda t:[(.927,.016),(.927,.427)],8,True)
                if detail:
                    span(ss,lambda t:(.922,.436),.031,.028,1)
                    for u in [a,b]:
                        cap=[(.923,0),(.923,.459),(elbow(u),.459)]
                        for j in range(9,-1,-1):
                            v,h=arch(u,j*.05)
                            if h<.395 and v>.95:cap.append((v,h))
                        faces.append(tuple(add((u,v,h),8,v) for v,h in cap))
                        box(u,(.913+elbow(u))*.5,.469,.036,elbow(u)-.913,.024,11)
                        box(u,.912,.234,.044,.032,.466,11)
        else:rail(0,length,lambda t:.41)
    else:
        # The extended approaches roll outward on the Faber side. The west
        # has a manicured hedge from the car park down to the first shelter.
        pos=lambda t:.413+3.126*(ease(t/17) if name=='Faber' else ease((length-t)/12))
        skin(sta,lambda u:[(.54,0),(max(.553,pos(u)+.12),0)],0,False,1,5.315)
        skin(sta,lambda u:[(.54,-.299),(pos(u)+.17,-.299),(pos(u)+.17,0)],1,True)
        rail(0 if name=='Faber' else 32,length,pos)
    # Primary plate girders, stiffeners and transverse steel diaphragms.
    for v in [-2.715,.485]:
        span(sta,lambda t:(v,-.556),.315,.836,9,False)
        span(sta,lambda t:(v,-.985),.551,.09,3,False)
    if detail:
        for u in samples(.336,length-.336,2.016):
            box(u,-1.495,-.406,.127,4.35,.249,9)
            for v in [-2.912,.692]:box(u,v,-.67,.051,.108,.594,3)


def pier():
    # A slotted Y head, carrying a bearing under each plate girder. The
    # lower shaft is normalised to a 28 m cut. Runtime fits it to the DEM.
    def shape(v,u,w,h):
        # Small formwork chamfers let the pier corners read in oblique
        # daylight and at dusk, including at the distant mesh level.
        a,b,r=u*.5,w*.5,.068
        corners=[(-a+r,-b),(a-r,-b),(a,-b+r),(a,b-r),
                 (a-r,b),(-a+r,b),(-a,b-r),(-a,-b+r)]
        return [(x,v+z,h) for x,z in corners]
    prism([shape(-1.117,1.53,4.78,-30),shape(-1.117,1.573,4.46,-4.578)],12)
    for n in (-1,1):
        v=-1.117+n*1.59
        prism([shape(-1.117+n*1.114,1.573,2.23,-4.578),
               shape(v,1.458,1.161,-1.471)],12)
        box(0,v,-1.451,1.559,1.287,.279,9)
        box(0,v,-1.209,.91,.67,.218,5)
        box(0,v,-1.073,1.024,.782,.063,4)
        if detail:
            for dn in (-1,1):
                box(dn*.502,v,-1.221,.074,.808,.179,4)
            box(0,v,-4.393,.631,.553,.064,7)
    box(0,-1.117,-30.12,3.97,6.38,.927,12)

def put(code,scene_at,detail):
    # One vertex stream for the unrolled member plus Blender's tessellation.
    # The material code is constant within every triangle. Deltas keep the
    # repeated thin flange stock and adjacent rail posts cheap to store.
    me=bpy.data.meshes.new(code)
    me.from_pydata([world(scene_at+u,v,w) for u,v,w,_,_ in vertices],[],faces)
    me.update();me.calc_loop_triangles()
    if detail:
        atlas=me.uv_layers.new(name='Board length / girth')
        for i in mats:me.materials.append(i)
        for f in me.polygons:
            f.material_index=vertices[f.vertices[0]][4]
            f.use_smooth=True
        for l in me.loops:
            u,v,w,q,m=vertices[l.vertex_index]
            atlas.data[l.index].uv=(scene_at+u,q)
        ob=bpy.data.objects.new(code+(' • %05.1f m'%scene_at),me)
        scene.collection.objects.link(ob)
    start=len(data)
    packed=[];lookup={};triangles=[]
    for f in me.loop_triangles:
        inds=[]
        for i in f.vertices:
            # Keep authored creases. Vertex sharing is the normal seam.
            if i not in lookup:
                lookup[i]=len(packed)
                u,v,w,q,m=vertices[i]
                packed.append((round((u+2)*1000),round(v*3000),
                               round(w*(1000 if code.startswith('Pier') else 3000)),round(q*1400),m))
            inds.append(lookup[i])
        triangles.extend(inds)
    if code not in parts:
        parts[code]=[start,len(packed),len(triangles)]
        for i,lane in enumerate(zip(*packed)):
            if i==4:data.extend(bytes(lane));continue
            prev=0;result=[]
            for v in lane:
                result.append((v-prev)&65535);prev=v
            data.extend(struct.pack('<%dH'%len(lane),*result))
        prev=0
        for i in triangles:
            diff=i-prev;prev=i
            symbol=diff*2 if diff>=0 else -diff*2-1
            while symbol>=128:
                data.append(128|(symbol&127));symbol>>=7
            data.append(symbol)
    if not detail:bpy.data.meshes.remove(me)

for detail in (True,False):
    for name,start,length,height in bays:
        code=name+('' if detail else 'Lo')
        if code in parts and not detail:continue
        vertices=[];faces=[]
        make(name)
        put(code,start,detail)
    for start in ([41,65,89,113,137,194,218,242,259] if detail else [137]):
        vertices=[];faces=[];pier()
        put('Pier'+('' if detail else 'Lo'),start,detail)

# Fit the editable shafts to the same approximate elevations as the terrain.
# The game resamples the ground beneath each footing from the current survey.
for ob in scene.objects:
    if not ob.name.startswith('Pier'):continue
    s=float(ob.name.split('•')[1].split()[0])
    x,z,y,dx,dz=frame(s)
    lower={41:67,65:63.4,89:53.2,113:36,137:30,194:30,218:33,242:48,259:56}[int(s)]
    for p in ob.data.vertices:
        if p.co.z<y-30-28:p.co.z+=lower-y+29.72
    ob.data.update()

# Two inspectable views in the source scene.
def camera(title,p,target,mm):
    data=bpy.data.cameras.new(title);data.lens=mm
    ob=bpy.data.objects.new(title,data);ob.location=p
    ob.rotation_euler=(Vector(target)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    scene.collection.objects.link(ob)
    return ob
camera('Main span • facing Mount Faber',world(151,-1.76,1.603),world(166,.05,1.65),21)
scene.camera=camera('Henderson Road • downstream',(-88,-134,57),(-3,-.5,25),36)
sun=bpy.data.lights.new('Tropical afternoon','SUN');sun.energy=2.69;sun.angle=.103
sunob=bpy.data.objects.new('Tropical afternoon',sun)
sunob.rotation_euler=(.274,-.629,.533)
scene.collection.objects.link(sunob)
scene.world=bpy.data.worlds.new('Humid haze')
scene.world.color=(.294,.373,.458)
scene.render.resolution_x=1728;scene.render.resolution_y=972
scene.render.resolution_percentage=100
scene.camera.data.clip_end=1000
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active;sp.region_3d.view_distance=112
            sp.region_3d.view_location=(0,0,27)
            sp.shading.color_type='MATERIAL'
            sp.shading.show_cavity=True
            sp.overlay.show_floor=False
            sp.clip_end=1500
import sys
sys.path.insert(0,str(root))
from finish import prepare
prepare(mats)
scene.render.engine='CYCLES'
scene.render.threads_mode='FIXED'
scene.render.threads=3
scene.cycles.samples=24
scene.cycles.use_denoising=True
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Henderson.blend'),compress=True)
encoded=base64.b64encode(gzip.compress(data,compresslevel=9,mtime=0)).decode()
(root/'parts.js').write_text('// Generated by sculpt.py in Blender. Lengths in metres.\n'+
  '\n'.join('export const '+k+'='+json.dumps(v,separators=(',',':')) for k,v in
     [('axis',axis),('bays',bays),('parts',parts),('bytes',encoded)])+'\n')
print(parts)
print('Henderson • uncompressed bytes',len(data),'packed base64',len(encoded))

