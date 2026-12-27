"""Original Singapore Special, posed to trot with the Bayfront dog walker.
Use Blender 5 from the project root, --background --factory-startup
--disable-autoexec -P test/sg-people-special.py. Source sculpt volumes and
the decimated game skin with coat colours and all weights are editable.
"""
import bpy, bmesh, base64, struct
from pathlib import Path
from math import cos, sin, exp, sqrt, pi
from mathutils import Vector
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
v=[];f=[]
def sq(x):return x*x
def gauss(x,w):return exp(-sq(x/w))
def sat(t):return min(1,max(0,t))
def smooth(a,x,y):
    t=sat((a-x)/(y-x))
    return t*t*(3-2*t)
def mix(a,b,t):return [(1-t)*x+t*y for x,y in zip(a,b)]
def section(rows,height=False,side=1,count=20):
    start=len(v)
    for i,(x,y,z,w,d) in enumerate(rows):
        for j in range(count):
            a=pi*2*j/count
            q=cos(a)*d
            v.append((side*(x+sin(a)*w),y if height else y+q,z+q if height else z))
            h=start+(i-1)*count
            u,r=h+j,h+(j+1)%count
            if i:f.append([u,r,r+count,u+count])
    f.append(list(range(start,start+count)))
    f.append(list(range(len(v)-1,len(v)-1-count,-1)))
def oval(x,y,z,w,h,d):
    section([(x,y+h*cos(j*pi/13),z,w*sin(j*pi/13),d*sin(j*pi/13)) for j in range(1,13)],True)
def trunk(rows):section([(0,y,z,w,h) for z,y,w,h in rows])
def rise(rows):section([(0,y,z,w,d) for y,z,w,d in rows],True)
# Deep breast, long last rib, tucked waist, suspended pelvis.
trunk([(-.265,.397,.019,.04),(-.25,.39,.052,.089),(-.202,.384,.083,.131),
    (-.142,.386,.091,.136),(-.083,.383,.094,.139),(-.016,.384,.093,.127),
    (.049,.398,.077,.103),(.09,.406,.073,.092),(.131,.406,.082,.097),
    (.166,.401,.091,.102),(.209,.394,.082,.089),(.242,.39,.043,.056),(.251,.388,.012,.027)])
rise([(.292,-.191,.046,.042),(.344,-.19,.068,.073),(.406,-.176,.087,.098),
    (.462,-.181,.084,.105),(.496,-.197,.077,.096),(.533,-.224,.071,.084),
    (.567,-.25,.066,.076),(.606,-.265,.051,.061),(.627,-.278,.026,.041)])
# Slight wedge in the cheeks, stop and bridge broadening into the forehead.
trunk([(-.484,.546,.019,.015),(-.474,.546,.03,.023),(-.456,.543,.036,.032),
    (-.433,.543,.037,.035),(-.413,.546,.038,.038),(-.397,.555,.041,.043),
    (-.386,.566,.049,.051),(-.369,.575,.057,.057),(-.352,.582,.068,.063),
    (-.33,.579,.075,.074),(-.301,.578,.076,.078),(-.272,.583,.071,.064),
    (-.251,.586,.055,.051),(-.235,.589,.032,.037)])
# Mandible is nearly closed, with a fine lip line and a dark oral commissure.
trunk([(-.474,.522,.018,.012),(-.458,.514,.03,.016),(-.424,.512,.029,.018),
    (-.38,.517,.039,.024),(-.357,.52,.056,.03),(-.303,.54,.061,.045)])
for s in (-1,1):
    oval(s*.048,.563,-.334,.036,.041,.049)
    oval(s*.044,.601,-.366,.023,.012,.024)
    # A broad triangular attachment narrows to a slightly relaxed point.
    section([(.046,.607,-.285,.027,.033),(.052,.624,-.29,.034,.034),
       (.059,.644,-.295,.034,.027),(.066,.661,-.296,.029,.024),
       (.072,.685,-.299,.022,.018),(.078,.708,-.306,.014,.012),
       (.083,.725,-.314,.008,.007),(.085,.731,-.318,.004,.003)],True,s)
    # Scapula, elbow, long radius, short pastern, leading pads.
    section([(.046,.49,-.14,.022,.037),(.059,.462,-.163,.039,.063),
       (.067,.409,-.183,.046,.069),(.076,.368,-.19,.043,.062),
       (.075,.322,-.157,.037,.054),(.073,.281,-.131,.031,.039),
       (.074,.248,-.127,.027,.031),(.073,.209,-.134,.024,.031),
       (.071,.148,-.147,.017,.02),(.069,.106,-.153,.015,.018),
       (.067,.079,-.154,.017,.02),(.067,.059,-.162,.015,.018),
       (.066,.029,-.178,.02,.023)],True,s)
    # Broad thigh, front edge of the stifle, trailing hock and Achilles.
    section([(.044,.485,.161,.032,.046),(.057,.463,.165,.045,.065),
       (.062,.407,.174,.053,.079),(.069,.376,.161,.054,.083),
       (.075,.34,.145,.046,.079),(.075,.31,.126,.039,.066),
       (.073,.278,.104,.034,.047),(.073,.252,.103,.029,.04),
       (.071,.222,.135,.025,.033),(.068,.166,.192,.02,.032),
       (.067,.128,.226,.017,.026),(.067,.111,.231,.016,.021),
       (.067,.099,.224,.015,.016),(.066,.05,.207,.014,.016),
       (.066,.026,.198,.018,.022)],True,s)
    for z in [-.178,.198]:
        oval(s*.066,.024,z-.008,.022,.022,.037)
        for j in [-1,0,1]:
            oval(s*(.066+j*.013),.014,z-.032+.004*abs(j),.009,.014,.021)
# The root of the plume joins the rump. Its raised tip curls forward.
trunk([(.183,.45,.028,.031),(.226,.456,.025,.027),(.254,.471,.023,.029),(.276,.493,.019,.027),(.29,.515,.014,.022)])
rise([(.471,.257,.016,.023),(.494,.278,.02,.024),(.526,.296,.019,.021),
    (.556,.306,.017,.018),(.592,.308,.016,.017),(.623,.299,.014,.016),
    (.647,.283,.013,.016),(.664,.264,.012,.015),(.678,.24,.01,.015),
    (.685,.221,.009,.013),(.691,.207,.006,.009)])
mesh=bpy.data.meshes.new('Anatomy')
mesh.from_pydata(v,[],f)
bm=bmesh.new();bm.from_mesh(mesh)
bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(mesh);bm.free()
volumes=bpy.data.objects.new('Sculpt volumes',mesh)
bpy.context.collection.objects.link(volumes)
volumes.hide_render=volumes.hide_viewport=True
body=bpy.data.objects.new('Singapore Special',mesh.copy())
bpy.context.collection.objects.link(body)
body.select_set(True);bpy.context.view_layer.objects.active=body
body.data.remesh_voxel_size=.00349
body.data.remesh_voxel_adaptivity=0
bpy.ops.object.voxel_remesh()
mod=body.modifiers.new('Blend muscles','SMOOTH')
mod.factor=.687;mod.iterations=8
bpy.ops.object.modifier_apply(modifier=mod.name)
for p in body.data.vertices:
    x,y,z=p.co;a=abs(x);s=1 if x>0 else -1
    # Set the eye into the orbital rim. Shape the ear to catch the light.
    eye=gauss(y-.581,.01)*gauss(z+.379,.019)*smooth(a,.021,.056)
    lip=gauss(y-.516-.15*(z+.455),.004)*gauss(z+.439,.061)
    alar=gauss(y-.559,.006)*gauss(z+.463,.016)
    fold=gauss(a-.07,.021)*gauss(y-.676,.032)*smooth(-z,.298,.323)
    p.co.x-=s*(eye*.0076+lip*.004+alar*.003)
    p.co.z+=fold*.011
body.data.update()
mod=body.modifiers.new('Street LOD','DECIMATE')
mod.ratio=10231/(2*len(body.data.polygons))
mod.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier=mod.name)
m=body.data;m.calc_loop_triangles()
for p in m.polygons:p.use_smooth=True
tris=[list(p.vertices) for p in m.loop_triangles]
tree=BVHTree.FromPolygons([p.co for p in m.vertices],tris,all_triangles=True)
rays=[Vector((cos(j*2.399963)*sqrt((j+.5)/42),sin(j*2.399963)*sqrt((j+.5)/42),sqrt(1-(j+.5)/42))) for j in range(42)]
colors=m.color_attributes.new(name='Sable and white',type='BYTE_COLOR',domain='POINT')
coat=bpy.data.materials.new(name='Baked coat')
coat.use_nodes=True
attr=coat.node_tree.nodes.new('ShaderNodeVertexColor');attr.layer_name=colors.name
bsdf=next(n for n in coat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
coat.node_tree.links.new(attr.outputs['Color'],bsdf.inputs['Base Color']);bsdf.inputs['Roughness'].default_value=.77
body.data.materials.append(coat)
groups=[body.vertex_groups.new(name=n) for n in ['ribs','neck','poll','tail','left ear','right ear']+
       [f'{end} {side} {part}' for end in ['fore','hind'] for side in ['L','R'] for part in ['upper','lower','pastern','paw']]]
def paint(x,y,z,n,ao):
    a=abs(x);ripple=.002*sin(249*z+141*y)+.003*cos(317*x+91*z)
    # Sable saddle and countershading, cream bib with a pointed blaze.
    c=mix([215,153,98],[147,84,48],smooth(y,.218,.481))
    top=smooth(y,.415,.496)*smooth(z,-.288,-.147)*smooth(n.y,-.099,.93)
    c=mix(c,[102,66,44],top*.71)
    low=(1-smooth(n.y,-.69,-.115))*(1-smooth(y,.28,.398))
    c=mix(c,[234,198,157],low)
    if z>.24 and y>.453:
        c=mix(c,[143,78,42],.712);c=mix(c,[239,222,196],smooth(y+ripple,.645,.67))
    bib=smooth(-z,.214,.266)*(1-smooth(-z,.335,.363))*smooth(y,.243,.347)
    c=mix(c,[237,224,203],bib*(1-smooth(a+ripple,.027,.059))*(1-smooth(y,.464,.528)))
    c=mix(c,[240,228,212],1-smooth(y+ripple,.051,.102 if z<0 else .071))
    if z<-.244 and y>.474:
        eye=gauss(y-.581,.013)*gauss(z+.379,.021)
        muzzle=smooth(-z,.371,.466)*(1-smooth(y,.539,.581))
        cheek=gauss(y-.549,.016)*gauss(z+.361,.047)
        stripe=gauss(x,.012)*smooth(-z,.341,.415)*gauss(y-.579,.035)
        brow=gauss(y-.604,.009)*gauss(z+.376,.026)
        c=mix(c,[188,116,59],smooth(-z,.252,.316))
        c=mix(c,[239,210,177],sat(.71*cheek+.81*brow+.76*stripe))
        c=mix(c,[231,205,166],1-smooth(y,.504,.525))
        c=mix(c,[84,55,44],sat(eye+muzzle*.883))
        edge=gauss(y-.516-.15*(z+.455),.0039)*smooth(-z,.37,.411)
        c=mix(c,[39,27,24],edge)
        if y>.625:
           c=mix(c,[71,44,33],smooth(y,.633,.718)*.791)
           ear=gauss(a-.071,.023)*gauss(y-.679,.035)*smooth(-z,.301,.321)
           c=mix(c,[115,68,55],ear)
    t=(.44+.56*ao**1.41)*(.945+.053*n.y+.033*sin(x*137+y*63+z*85))
    return [max(1,min(254,round(channel*t))) for channel in c]
def skin(x,y,z):
    if y>.608 and z<-.229 and abs(x)>.026:
        return 2,4+int(x>0),smooth(y,.608,.663)*smooth(abs(x),.024,.047)
    if z>.198 and y>.414:
        return 0,3,max(smooth(y,.415,.498),smooth(z,.211,.247)*smooth(y,.424,.459))
    if y>.404 and z<-.09:
        neck=smooth(-z,.097,.227)*smooth(y,.403,.521)
        head=max(smooth(-z,.257,.341)*smooth(y,.417,.486),smooth(y,.518,.587)*smooth(-z,.194,.31))
        if head>.001:return 1,2,head
        return 0,1,neck
    fore=z<-.024
    base=6+8*int(not fore)+4*int(x>0)
    side=smooth(abs(x),.016,.073)
    zone=1-smooth(abs(z-(-.157 if fore else .157)),.061,.153)
    muscle=zone*side*(1-smooth(y,.254,.472))
    free=1-smooth(y,.235,.302)
    weight=max(free,muscle)
    if weight>.818:
       for i,(h,d) in enumerate([(.043,.024),(.078 if fore else .111,.023),(.248 if fore else .257,.051)]):
          if y<h+d:return base+2-i,base+3-i,smooth(h-y,-d,d)
    return 0,base,weight
binary=bytearray(struct.pack('<H',len(m.vertices)))
for p in m.vertices:
    x,y,z=p.co
    cast=p.normal.to_track_quat('Z','Y').to_matrix()
    ao=0
    for ray in rays:
        _,_,_,d=tree.ray_cast(p.co+p.normal*.00021,cast@ray,.115)
        if d is not None:ao+=(1-d/.115)**1.48
    albedo=paint(x,y,z,p.normal,1-ao/42)
    colors.data[p.index].color_srgb=[c/255 for c in albedo]+[1.]
    j,k,w=skin(x,y,z)
    groups[j].add([p.index],1-w,'REPLACE');groups[k].add([p.index],w,'REPLACE')
    binary.extend(struct.pack('<hhhBBBBBB',*(round(c*8192) for c in p.co),*albedo,j,k,round(w*255)))
for triangle in tris:binary.extend(struct.pack('<HHH',*triangle))
Path('art/sg-people-special.js').write_text("// Singapore Special. Rebuild with test/sg-people-special.py.\nexport const special='"+base64.b64encode(binary).decode("ascii")+"'\n")
print('Canine portrait',len(m.vertices),len(tris),len(binary))
for obj in [body,volumes]:obj.rotation_euler.x=pi/2
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path('art/sg-people-special.blend').resolve()),compress=True)
