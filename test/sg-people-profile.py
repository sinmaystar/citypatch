"""Blender Studio's male CC0 base as a separately sculpted local explorer.
Run with the same input .blend as sg-people-head.py. Keep the crowd small;
bake a dedicated model with one Catmull-Clark level for the single player.
"""
import bpy, math, runpy, base64
from mathutils.bvhtree import BVHTree
from pathlib import Path
from mathutils import Vector
lib=runpy.run_path('test/sg-people-head.py')
gauss=lambda v,w:math.exp(-(v/w)**2)
name='GEO-body_male_realistic'
src=bpy.data.objects[name]
eye=bpy.data.objects[name+'.eye.L']
origin=eye.matrix_world@(sum((Vector(p) for p in eye.bound_box),Vector())/8.)
# Preserve the eyelid rim and orbital pivot. Increase the jaw angle, round
# the cheekbones, relax the glabella, bring back the nose and upper lip.
src.modifiers.clear()
mod=src.modifiers.new('Close-up','SUBSURF')
mod.levels=1
geo=src.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
geo.calc_loop_triangles()
front=lib['front']
v={}
for vert in geo.vertices:
    a=src.matrix_world@vert.co
    if a.z>origin.z-.151:v[vert.index]=(a.x,a.z-origin.z,a.y-origin.y-.072)
mid=sum(f(p[0] for p in v.values()) for f in (max,min))*.5
points=[]
for a,y,z in v.values():
    x=a-mid
    u=abs(x)
    side=math.copysign(1.,x)
    face=min(1,max(0,(-z-.012)/.051))
    jaw=gauss(y+.082,.031)*gauss(u-.042,.034)
    bridge=gauss(x,.015)*gauss(y+.026,.031)
    cheek=gauss(u-.047,.024)*gauss(y+.023,.019)
    brow=gauss(u-.031,.029)*gauss(y-.019,.014)
    smile=gauss(u-.021,.014)*gauss(y+.071,.008)
    tip=gauss(x,.013)*gauss(y+.036,.012)
    lip=gauss(x,.028)*gauss(y+.069,.012)
    y+=face*(.00145*smile-.00131*tip+.00105*brow*side)
    x+=face*side*(.0028*jaw+.0017*cheek+.00136*tip)
    z+=face*(.0037*bridge-.00164*cheek+.0017*brow+.00108*lip-.00132*jaw)
    points.append(front((x,y,z)))
mapping={k:i for i,k in enumerate(v)}
faces=[[mapping[i] for i in reversed(f.vertices[:])] for f in geo.loop_triangles if all(i in mapping for i in f.vertices)]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
data=lib['export'](points,faces,'profile',.612)
# A compact radial scalp guide keeps the hairline on the temples.
# Exclude the protruding ears by taking the first hit from within.
skull=BVHTree.FromPolygons(points,faces,all_triangles=True)
def radius(i,j):
    a=i*math.tau/96
    t=j*.072
    ray=Vector((math.sin(a)*math.sin(t),math.cos(t),math.cos(a)*math.sin(t)))
    _,_,_,r=skull.ray_cast(Vector((0,.013,.006)),ray,.14)
    return min(255,max(0,round(((r or .082)-.055)*3000)))
grid=bytearray(radius(i,j) for j in range(34) for i in range(96))
table=base64.b64encode(grid).decode('ascii')
Path('art/sg-people-profile.js').write_text("// Original sculpt derived from Blender Studio's Human Base Meshes v1.4.1 (CC0).\n// Rebuild using test/sg-people-profile.py.\nexport const profile='"+data+"'\nexport const scalp='"+table+"'\n")
obj=bpy.data.objects['portrait']
obj.name='CityPatch • explorer'
for p in obj.data.polygons:p.use_smooth=True
obj.rotation_euler.x=math.pi*.5
obj.rotation_euler.z=math.pi
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':area.spaces.active.region_3d.view_distance=.48
bpy.ops.wm.save_as_mainfile(filepath=str(Path('art/sg-people-profile.blend').resolve()),compress=True)
