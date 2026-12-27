"""Sculpt the two original CityPatch terrestrial mammals, bake their fur
underpainting and skin weights, then pack for Three. No external assets.

Run from the project root:
  blender --factory-startup -b --disable-autoexec -P test/sg-hunt-sculpt.py
Optional inspection files are written under test/output/sg-hunt/sculpt.
The editable .blend preserves both the cross sections and the remeshed skin.
"""
import bpy, bmesh, math, struct, json, base64
from pathlib import Path
from math import cos, sin, sqrt, exp, pi
from mathutils import Vector
from mathutils.bvhtree import BVHTree

out=Path('test/output/sg-hunt/sculpt')
out.mkdir(parents=True,exist_ok=True)
def lerp(x,y,w):return x+w*(y-x)
def mix(a,b,t):return [lerp(x,y,t) for x,y in zip(a,b)]
def sat(a):return min(1,max(0,a))
def smooth(y,a,b):
    t=sat((y-a)/(b-a))
    return t*t*(3-2*t)
def gauss(x,w):
    return exp(-((x/w)**2))

def sweep(pts,axis='z',sides=20):
    """A series of axial ovals with off-centre anatomical contours."""
    n=len(verts)
    for x,y,z,w,d in pts:
        for j in range(sides):
            angle=2*pi*j/sides
            a,b=w*sin(angle),d*cos(angle)
            if axis=='z':q=(x+a,y+b,z)
            elif axis=='y':q=(x+a,y,z+b)
            else:q=(x,y+a,z+b)
            verts.append(q)
    for i in range(len(pts)-1):
        for j in range(sides):
            k=n+i*sides+j;r=n+i*sides+(j+1)%sides
            faces.append([k,k+sides,r+sides,r])
    faces.append([n+j for j in range(sides)])
    m=n+(len(pts)-1)*sides
    faces.append([m+sides-1-j for j in range(sides)])

def oval(x,y,z,w,h,d):
    sweep([(x,y-h*cos(pi*j/14),z,w*sin(pi*j/14),d*sin(pi*j/14)) for j in range(1,14)],'y',18)

def deer():
    # Thorax drops at the elbow, narrowing through the last few ribs into
    # a rising flank. The haunches sit slightly below the withers.
    sweep([(0,y,z,w,d) for z,y,w,d in [
      (-.788,1.046,.084,.122),(-.741,1.026,.167,.208),(-.648,1.031,.221,.293),
      (-.533,1.051,.241,.331),(-.419,1.052,.243,.347),(-.269,1.03,.24,.341),
      (-.139,1.011,.245,.326),(.016,.998,.244,.32),(.155,.999,.23,.307),
      (.278,1.028,.199,.274),(.379,1.058,.185,.247),(.486,1.067,.191,.255),
      (.603,1.063,.209,.263),(.694,1.073,.184,.225),(.763,1.081,.116,.139),(.782,1.09,.057,.066)]],sides=36)
    # An arched nape, a much shorter line under the jaw and a throat ruff.
    sweep([(0,y,z,w,d) for y,z,w,d in [
      (.887,-.548,.131,.164),(1.011,-.611,.182,.212),(1.188,-.655,.208,.256),
      (1.296,-.711,.183,.251),(1.409,-.802,.163,.218),(1.521,-.872,.149,.168),
      (1.623,-.935,.131,.132),(1.737,-.981,.112,.123),(1.804,-1.034,.067,.08)]],'y',26)
    sweep([(0,y,z,w,d) for y,z,w,d in [
      (1.048,-.797,.043,.016),(1.136,-.818,.065,.051),(1.259,-.88,.071,.073),
      (1.406,-.941,.055,.076),(1.535,-1.006,.043,.058),(1.654,-1.05,.073,.041)]],'y',18)
    # Frontal bone, bridge, lips and the lower jaw are modelled explicitly.
    sweep([(0,y,z,w,d) for z,y,w,d in [
      (-1.451,1.559,.054,.031),(-1.438,1.564,.071,.05),(-1.394,1.571,.081,.067),
      (-1.349,1.588,.076,.076),(-1.303,1.611,.071,.085),(-1.261,1.642,.075,.094),
      (-1.221,1.681,.086,.103),(-1.185,1.72,.106,.112),(-1.138,1.745,.121,.126),
      (-1.077,1.757,.123,.135),(-1.011,1.755,.116,.115),(-.958,1.741,.087,.089),(-.925,1.718,.041,.053)]],sides=28)
    sweep([(0,y,z,w,d) for z,y,w,d in [
       (-1.44,1.526,.04,.009),(-1.408,1.519,.065,.023),(-1.366,1.525,.067,.032),
       (-1.269,1.566,.073,.045),(-1.165,1.621,.081,.066),(-1.071,1.656,.089,.072)]])
    for side in [-1,1]:
        oval(side*.081,1.667,-1.116,.043,.092,.096)
        oval(side*.092,1.785,-1.175,.033,.023,.057)
        # Fleshy scapular fan. A tightened seam down the front defines
        # the brisket and the long upper foreleg.
        sweep([(x*side,y,z,w,d) for x,y,z,w,d in [
          (.146,.627,-.445,.048,.063),(.15,.737,-.405,.067,.077),(.143,.838,-.403,.085,.121),
          (.16,.947,-.457,.099,.182),(.16,1.093,-.497,.109,.197),
          (.156,1.214,-.468,.105,.154),(.141,1.307,-.382,.065,.096),(.101,1.339,-.29,.042,.065)]],'y')
        sweep([(x*side,y,z,w,d) for x,y,z,w,d in [
          (.142,.052,-.581,.032,.036),(.144,.095,-.58,.038,.047),(.143,.135,-.565,.032,.034),
          (.145,.18,-.551,.029,.036),(.145,.326,-.537,.027,.032),(.147,.387,-.533,.035,.045),
          (.151,.438,-.532,.039,.049),(.151,.477,-.525,.033,.044),
          (.148,.581,-.486,.04,.059),(.15,.71,-.443,.06,.081),(.151,.795,-.421,.057,.069)]],'y')
        # Broad gluteal arch folds into a high stifle, pronounced hock
        # projecting behind the leg, then tapers to a fine pastern.
        sweep([(x*side,y,z,w,d) for x,y,z,w,d in [
          (.142,.493,.563,.044,.052),(.145,.592,.525,.069,.095),(.147,.701,.441,.084,.132),
          (.151,.804,.401,.097,.178),(.152,.913,.486,.116,.23),(.14,1.051,.536,.119,.239),
          (.136,1.162,.541,.112,.203),(.126,1.252,.532,.084,.133),(.092,1.306,.519,.054,.072)]],'y')
        sweep([(x*side,y,z,w,d) for x,y,z,w,d in [
          (.141,.055,.557,.033,.038),(.141,.092,.565,.041,.047),(.141,.13,.576,.034,.041),
          (.143,.203,.588,.031,.037),(.145,.336,.612,.03,.039),(.146,.405,.628,.039,.048),
          (.146,.443,.63,.041,.064),(.146,.455,.614,.044,.067),(.146,.508,.582,.044,.068),
          (.148,.633,.529,.054,.082),(.148,.747,.468,.065,.08)]],'y')
        oval(.128*side,1.094,.674,.078,.151,.106)

    return dict(neck=[0,1.19,-.586],poll=[0,1.718,-1.004],eye=[0,1.758,-1.194],
      ear=[.093,1.794,-1.014],tail=[0,1.179,.706],nose=[0,1.568,-1.45],
      legs=[[[.153,1.104,-.503],[.152,.752,-.413],[.15,.426,-.533],[.143,.092,-.58]],
            [[.15,1.103,.523],[.151,.794,.366],[.146,.421,.63],[.141,.092,.562]]])

def boar():
    sweep([(0,y,z,w,d) for z,y,w,d in [
      (-.58,.66,.143,.098),(-.501,.665,.202,.171),(-.406,.669,.226,.213),
      (-.321,.65,.24,.27),(-.199,.628,.239,.305),(-.057,.606,.227,.307),
      (.109,.594,.23,.292),(.221,.586,.222,.277),(.351,.603,.219,.243),
      (.441,.612,.213,.221),(.536,.611,.177,.189),(.618,.612,.123,.136),(.652,.599,.063,.081)]],sides=32)
    # The tallest point on this adult boar is over the forelegs.
    sweep([(0,y,z,w,d) for z,y,w,d in [
      (-1.001,.441,.074,.051),(-.978,.443,.077,.069),(-.925,.451,.078,.081),
      (-.867,.468,.084,.095),(-.811,.492,.102,.127),(-.747,.525,.128,.166),
      (-.689,.557,.15,.181),(-.632,.585,.174,.198),(-.554,.602,.191,.224),
      (-.462,.632,.204,.229),(-.355,.671,.191,.221),(-.265,.671,.164,.19)]],sides=27)
    sweep([(0,y,z,w,d) for z,y,w,d in [
      (-.974,.405,.052,.017),(-.923,.383,.063,.026),(-.85,.386,.081,.047),
      (-.759,.411,.123,.061),(-.658,.456,.134,.094),(-.518,.486,.164,.121)]])
    for s in [-1,1]:
        oval(.126*s,.522,-.65,.049,.11,.113)
        oval(.129*s,.641,-.693,.025,.027,.064)
        oval(.104*s,.453,-.766,.025,.048,.069)
        sweep([(s*x,y,z,w,d) for x,y,z,w,d in [
          (.116,.031,-.342,.032,.036),(.116,.071,-.334,.034,.043),(.117,.101,-.332,.031,.036),
          (.117,.177,-.305,.036,.04),(.117,.223,-.31,.044,.052),(.12,.289,-.303,.046,.056),
          (.123,.362,-.283,.063,.081),(.128,.426,-.251,.081,.119),(.143,.529,-.294,.106,.166),
          (.145,.63,-.316,.113,.176),(.142,.739,-.306,.103,.143),(.112,.821,-.274,.061,.086)]],'y')
        sweep([(s*x,y,z,w,d) for x,y,z,w,d in [
          (.12,.032,.406,.031,.041),(.119,.068,.413,.036,.044),(.12,.098,.428,.03,.039),
          (.12,.158,.452,.036,.043),(.12,.204,.456,.043,.057),(.122,.257,.435,.047,.066),
          (.122,.357,.36,.071,.094),(.125,.421,.339,.091,.146),(.137,.526,.398,.103,.191),
          (.128,.626,.403,.105,.179),(.106,.737,.41,.083,.121),(.097,.793,.407,.049,.071)]],'y')
    return dict(neck=[0,.632,-.323],poll=[0,.592,-.523],eye=[0,.616,-.713],
      ear=[.125,.713,-.543],tail=[0,.672,.581],nose=[0,.448,-1.003],
      legs=[[[.142,.612,-.32],[.126,.405,-.248],[.117,.226,-.31],[.116,.071,-.334]],
            [[.132,.594,.398],[.125,.405,.314],[.12,.206,.456],[.12,.067,.411]]])

def build_mesh(name,species):
    global verts,faces
    verts=[];faces=[]
    rig=species()
    m=bpy.data.meshes.new(name+' • volumes')
    m.from_pydata(verts,[],faces)
    b=bmesh.new();b.from_mesh(m)
    bmesh.ops.recalc_face_normals(b,faces=b.faces[:]);b.to_mesh(m);b.free()
    study=bpy.data.objects.new(name+' • source volumes',m)
    bpy.context.collection.objects.link(study)
    study.hide_render=True;study.hide_viewport=True
    obj=bpy.data.objects.new(name+' • coat',m.copy())
    bpy.context.collection.objects.link(obj)
    for other in bpy.context.selected_objects:other.select_set(False)
    bpy.context.view_layer.objects.active=obj;obj.select_set(True)
    pig=species is boar
    obj.data.remesh_voxel_size=.0073 if pig else .0087
    obj.data.remesh_voxel_adaptivity=0
    bpy.ops.object.voxel_remesh()
    smoothMod=obj.modifiers.new('Sculpt smooth','SMOOTH')
    smoothMod.factor=.744;smoothMod.iterations=9
    bpy.ops.object.modifier_apply(modifier=smoothMod.name)
    m=obj.data
    print('remesh',name,len(m.vertices),flush=True)
    for q in m.vertices:
        x,y,z=q.co;s=1 if x>0 else -1
        ax=abs(x)
        # Eye socket with protective ridge, nostril and jaw seam.
        if pig:
            socket=gauss(y-.611,.023)*gauss(z+.719,.041)
            mouth=gauss(y-(.414+.039*(z+.95)),.009)*gauss(z+.87,.109)
            throat=gauss(y-.487,.08)*gauss(z+.492,.178)
            q.co.x-=s*(.018*socket+.007*mouth+.004*throat)
        else:
            socket=gauss(y-.757-1,.022)*gauss(z+1.195,.041)
            mouth=gauss(y-(1.539+.21*(z+1.395)),.007)*gauss(z+1.373,.075)
            shoulder=gauss(abs(x)-.207,.069)*gauss(y-1.017,.234)*gauss(z+.376+(y-1.067)*.32,.044)
            q.co.x-=s*(.014*socket+.008*mouth+.011*shoulder)
    m.update()
    target=9830 if pig else 12762
    dec=obj.modifiers.new('Game silhouette','DECIMATE')
    dec.ratio=min(1,target/(len(m.polygons)*2));dec.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=dec.name)
    m=obj.data
    m.calc_loop_triangles()
    for p in m.polygons:p.use_smooth=True
    return obj,rig

N=27
samples=[Vector((cos(j*2.399963)*sqrt((j+.5)/N),sin(j*2.399963)*sqrt((j+.5)/N),sqrt(1-(j+.5)/N))) for j in range(N)]
def underpainting(x,y,z,n,pig,ao):
    a=abs(x)
    if pig:
        # Coarse charcoal guard hairs, warm pale undercoat and a short
        # cheek stripe. The hocks and nose stay almost black.
        neck=smooth(-z,.324,.624)
        col=mix([127,108,87],[84,73,63],smooth(y,.562,.903))
        col=mix(col,[53,45,41],1-smooth(y,.221,.56))
        col=mix(col,[111,93,76],neck)
        col=mix(col,[45,38,36],smooth(-z,.782,.99))
        col=mix(col,[164,139,111],gauss(y-(.493+.18*(z+.715)),.044)*gauss(z+.719,.135)*.794)
        col=mix(col,[48,42,39],gauss(y-.614,.039)*gauss(z+.721,.062))
        col=mix(col,[32,27,25],gauss(y-(.414+.039*(z+.95)),.014)*gauss(z+.87,.109))
        col=mix(col,[49,42,38],gauss(a,.084)*smooth(y,.713,.926))
    else:
        noble=smooth(y,1.071,1.54)
        col=mix([140,100,68],[104,75,55],smooth(y,.854,1.291))
        col=mix(col,[152,120,86],smooth(.864-y,0,.219)*smooth(-n.y,-.14,.779))
        col=mix(col,[89,60,42],noble)
        col=mix(col,[65,47,35],1-smooth(y,.224,.698))
        col=mix(col,[185,147,107],smooth(z,.614,.772)*(1-smooth(y,1.038,1.222)))
        col=mix(col,[159,118,83],smooth(-z,1.007,1.194))
        col=mix(col,[84,57,40],gauss(a,.053)*smooth(-z,1.062,1.291))
        col=mix(col,[50,38,32],gauss(y-1.756,.038)*gauss(z+1.195,.058))
        col=mix(col,[218,196,164],gauss(y-(1.522+.316*(z+1.39)),.031)*gauss(z+1.373,.123))
        col=mix(col,[52,37,31],gauss(y-(1.539+.21*(z+1.395)),.008)*gauss(z+1.373,.075))
        col=mix(col,[62,43,32],gauss(y-(1.635-.54*(z+.856)),.283)*gauss(z+.831,.187)*.52)
    val=(.936+.06*n.y+sin(x*44+y*21)*sin(z*32-x*12)*.029)*(.318+.682*ao)
    return [min(255,max(1,round(v*val))) for v in col]

def skin(x,y,z,rig,pig):
    fore=z<0;s=1 if x>0 else 0
    leg=rig['legs'][0 if fore else 1]
    start=6+4*(s+(0 if fore else 2))
    # The underside of the ribcage sits lower than the shoulder joint.
    # Classify vertices by the longitudinal centre of each muscle mass
    # and the medial plane, rather than blindly binding a low Y to a leg.
    if pig:
        neck=smooth(-z,.333,.575)
        head=smooth(-z,.448,.634)
        if z<-.367 and y>.33:
            neck*=smooth(y,.33,.522) if z>-.459 else 1
            if head>0:return 1,2,head
            if neck>.034:return 0,1,neck
        low=.325 if fore else .365
        top=.664 if fore else .632
        dz=abs(z-(-.276 if fore else .387))
        centre=smooth(abs(x),.036,.116)
        near=1-smooth(dz,.073,.161)
        free=max(1-smooth(y,.246,.29),near*centre*(1-smooth(y,.266,.366)))
    else:
        neck=smooth(.623*(y-1.074)-.778*(z+.551),.001,.475)
        head=smooth(.432*(y-1.536)-.894*(z+.932),.063,.237)
        if z<-.357 and y>.776:
            neck*=smooth(y,.776,1.125)*smooth(-z,.357,.696)
            if head>0:return 1,2,head
            if neck>.015:return 0,1,neck
        low=.738 if fore else .802
        top=1.181 if fore else 1.19
        dz=abs(z-(-.434 if fore else .442))
        centre=smooth(abs(x),.025,.131)
        near=1-smooth(dz,.101,.219 if fore else .262)
        free=max(1-smooth(y,.558,.647),near*centre*(1-smooth(y,.63,.802)))
    muscle=near*centre*smooth(top-y,0,top-low)
    # The rump folds into a tapering hamstring, leaving the abdomen still.
    gain=lerp(muscle,1,free)
    if z<(-.522 if pig else -.791):gain=0
    if gain>.005:
        for j in range(3,0,-1):
            anchor=leg[j][1]
            width=([.08,.062,.058,.041] if pig else [.145,.12,.083,.061])[j]
            link=smooth(anchor-y,-width,width)
            if link>0 and gain>.819:
                return start+j-1,start+j,link*smooth(gain,.819,.984)
        return 0,start,gain
    return 0,1,0

def bake(obj,rig,pig):
    m=obj.data
    tris=[tuple(f.vertices) for f in m.loop_triangles]
    tree=BVHTree.FromPolygons([v.co for v in m.vertices],tris,all_triangles=True)
    binary=bytearray(struct.pack('<H',len(m.vertices)))
    colors=m.color_attributes.new(name='Underpainting',type='BYTE_COLOR',domain='POINT')
    groups=[obj.vertex_groups.new(name=n) for n in ['chest','neck','poll','tail','left ear','right ear']+
      [end+' '+side+' '+joint for end in ['fore','hind'] for side in ['L','R'] for joint in ['upper','lower','cannon','hoof']]]
    for v in m.vertices:
        x,y,z=v.co
        directions=v.normal.to_track_quat('Z','Y').to_matrix()
        origin=v.co+.00038*v.normal
        occ=0
        for ray in samples:
            _,_,_,d=tree.ray_cast(origin,directions@ray,.324)
            if d is not None:occ+=(1-d/.324)**1.37
        albedo=underpainting(x,y,z,v.normal,pig,1-occ/N)
        colors.data[v.index].color_srgb=[c/255 for c in albedo]+[1.]
        j,k,w=skin(x,y,z,rig,pig)
        if z<(-.638 if pig else -1.113):j,k,w=1,2,1
        groups[j].add([v.index],1-w,'REPLACE')
        groups[k].add([v.index],w,'REPLACE')
        binary.extend(struct.pack('<hhhBBBBBB',*(round(c*8192) for c in v.co),*albedo,j,k,round(255*w)))
    for tri in tris:binary.extend(struct.pack('<HHH',*tri))
    print('Bake',obj.name,len(m.vertices),'vertices,',len(tris),'faces,',len(binary),'bytes',flush=True)
    # Scene data is in Three's +Y-up convention. Place editable study
    # objects on the Blender floor before saving the inspection file.
    obj.rotation_euler.x=pi/2
    obj.location.x=1.1 if pig else -1.1
    return base64.b64encode(binary).decode('ascii')

bpy.ops.wm.read_factory_settings(use_empty=True)
result=['// Original CityPatch animals. Rebuild with test/sg-hunt-sculpt.py.']
for name,kind in [('deer',deer),('boar',boar)]:
    obj,rig=build_mesh(name,kind)
    if kind is deer:rig['neck']=[0,1.098,-.504]
    buf=bake(obj,rig,kind is boar)
    result.append('export const '+name+'='+json.dumps({'rig':rig,'data':buf},separators=(',',':')))
Path('plugins/wildlife/bodies.js').write_text('\n'.join(result)+'\n')
bpy.ops.wm.save_as_mainfile(filepath=str((out/'citypatch-study.blend').resolve()),compress=True)
