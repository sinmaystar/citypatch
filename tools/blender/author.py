"""Small optional Blender geometry helpers used by the example house.

Coordinates are ordinary Blender metres, right-handed, Z up. Export converts
(x, depth, height) to the game's (x, height, -depth). Mesh groups stay editable.
"""
from collections import defaultdict
from math import cos, sin, pi, tau
import bpy
from mathutils import Euler, Vector

PALETTE = {}
GROUPS = {}
CURRENT = 'Masonry'
SOLIDS = []


def init():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = 'METRIC'


def paint(name, hex_colour, rough=.78, metal=0, emission=0):
    mat = bpy.data.materials.new(name=name)
    col = tuple(int(hex_colour[i:i+2], 16)/255 for i in (0,2,4))
    rgba = tuple(((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in col)+(1.,)
    mat.diffuse_color = rgba
    mat.use_nodes = True
    bs = mat.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = rgba
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Metallic'].default_value = metal
    if emission:
        bs.inputs['Emission Color'].default_value = rgba
        bs.inputs['Emission Strength'].default_value = emission
    PALETTE[name] = mat
    return name


def group(name):
    global CURRENT
    CURRENT = name


def mesh(mat, vertices, faces, smooth=False):
    pos, tris = GROUPS.setdefault(CURRENT, ([], []))
    base = len(pos)
    pos.extend(vertices)
    tris.extend((tuple(i+base for i in f),mat,smooth) for f in faces)


def box(mat, x, y, z, width, depth, height, rot=(0,0,0)):
    a,b,c = width/2,depth/2,height/2
    assert min(a,b,c)>0, (mat,a,b,c)
    vs = [(-a,-b,-c),(a,-b,-c),(a,b,-c),(-a,b,-c),
          (-a,-b,c),(a,-b,c),(a,b,c),(-a,b,c)]
    tr = Euler(rot).to_matrix()
    mesh(mat,[tr@Vector(p)+Vector((x,y,z)) for p in vs],
        [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])


def post(mat, p, q, radius, top=None, steps=10):
    """Tapered post, angled mullion, pipe, spindle or solid disc."""
    a, b = Vector(p), Vector(q)
    d = (b-a).normalized()
    r = d.orthogonal().normalized()
    s = d.cross(r)
    u = [r*cos(tau*i/steps)+s*sin(tau*i/steps) for i in range(steps)]
    vs = [a+v*radius for v in u]+[b+v*(top if top is not None else radius) for v in u]
    faces = [(i,(i+1)%steps,(i+1)%steps+steps,i+steps) for i in range(steps)]
    faces.extend([tuple(reversed(range(steps))),tuple(range(steps,2*steps))])
    mesh(mat,vs,faces)


def oval(mat,x,y,z,a,b,c,rot=(0,0,0),steps=8,rings=4):
    tr = Euler(rot).to_matrix()
    vs = [(0.,0.,-c)]
    fs = []
    for j in range(1,rings):
        h=pi*(j/rings-.5)
        for i in range(steps):
            angle=tau*i/steps
            vs.append((a*cos(angle)*cos(h),b*sin(angle)*cos(h),c*sin(h)))
    vs.append((0.,0.,c))
    for i in range(steps):
        p=i+1
        q=(i+1)%steps+1
        fs.append((0,q,p))
        for j in range(1,rings-1):
            fs.append((p,q,q+steps,p+steps))
            p+=steps
            q+=steps
        fs.append((p,q,len(vs)-1))
    mesh(mat,[tr@Vector(p)+Vector((x,y,z)) for p in vs],fs,True)


def marker(name,x,y,z):
    obj = bpy.data.objects.new('CITYPATCH_'+name,None)
    obj.empty_display_type='PLAIN_AXES'
    obj.empty_display_size=.16
    bpy.context.collection.objects.link(obj)
    obj.location=(x,y,z)


def solid(name,x,y,z,width,depth,height,zone=False):
    label='CITYPATCH_'+('ZONE_' if zone else 'SOLID_')+name
    assert label not in SOLIDS
    SOLIDS.append(label)
    prev=CURRENT
    group(label)
    box(next(iter(PALETTE)),x,y,z,width,depth,height)
    group(prev)


def build():
    parts = defaultdict(list)
    for name,(vs,faces) in GROUPS.items():
        geo=bpy.data.meshes.new(name)
        geo.from_pydata(vs,[],[f for f,_,_ in faces])
        geo.update()
        materials=list(dict.fromkeys(m for _,m,_ in faces))
        for m in materials:
            geo.materials.append(PALETTE[m])
        idx={m:i for i,m in enumerate(materials)}
        for poly,(_,m,smooth) in zip(geo.polygons,faces):
            poly.material_index=idx[m]
            if smooth:
                poly.use_smooth=True
        obj=bpy.data.objects.new(name,geo)
        bpy.context.collection.objects.link(obj)
        parts[name.split(' ')[0]].append(obj)
        if name in SOLIDS:
            obj.display_type='WIRE'
            obj.hide_render=True
            obj.color=(.92,.26,.04,.22)
    return parts
