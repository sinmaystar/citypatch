"""Fuse a posed hand into one watertight skin and fit a 32 point wrist.

node art/sg-people-grip-source.mjs
blender -b --factory-startup -P art/sg-people-grip.py
node art/sg-people-grip-source.mjs --brake-grip
blender -b --factory-startup -P art/sg-people-grip.py -- --brake-grip
node art/sg-people-grip-source.mjs --relaxed
blender -b --factory-startup -P art/sg-people-grip.py -- --relaxed
node art/sg-people-grip-source.mjs --basketball
blender -b --factory-startup -P art/sg-people-grip.py -- --basketball
node art/sg-people-grip-source.mjs --swim
blender -b --factory-startup -P art/sg-people-grip.py -- --swim
"""
import bpy,bmesh,json,base64,struct,sys
from math import *
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform

base=Path(__file__).resolve().parent
cycle='--brake-grip' in sys.argv
shooting='--basketball' in sys.argv
swimming='--swim' in sys.argv
walk='--relaxed' in sys.argv or shooting or swimming
stem='sg-people-swim-hand' if swimming else 'sg-people-basket-hand' if shooting else 'sg-people-cycle-hand' if cycle else 'sg-people-open-hand' if walk else 'sg-people-grip'
args=json.loads((base.parent/'test'/'output'/'sg-cars'/('swim-input.json' if swimming else 'basketball-input.json' if shooting else 'cycle-input.json' if cycle else 'walk-input.json' if walk else 'grip-input.json')).read_text())
xyz=[Vector(p) for p in args['xyz']]
dye=[Vector([q[0],q[1],0]) for q in args['dye']]
src=BVHTree.FromPolygons(xyz,args['tri'],all_triangles=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
mesh=bpy.data.meshes.new('Steering • palm and articulated fingers')
mesh.from_pydata(xyz,[],args['tri'])
hero=bpy.data.objects.new('Anatomy • right-hand power grip',mesh)
bpy.context.collection.objects.link(hero)
bpy.context.view_layer.objects.active=hero
hero.select_set(True)
bm=bmesh.new()
bm.from_mesh(mesh)
bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.0001)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bm.to_mesh(mesh);bm.free()
if walk:
    mod=hero.modifiers.new('Tendon surfaces','SUBSURF')
    mod.levels=1
    bpy.ops.object.modifier_apply(modifier=mod.name)
else:
    mesh.remesh_voxel_size=.796
    mesh.remesh_voxel_adaptivity=0
    bpy.ops.object.voxel_remesh()
def smooth(name,n,f):
    mod=hero.modifiers.new(name,'SMOOTH')
    mod.factor=f;mod.iterations=n
    bpy.ops.object.modifier_apply(modifier=mod.name)
if not walk:smooth('Soft skin webbing',13,.758)
mod=hero.modifiers.new('Phalanx arcs','DECIMATE')
mod.ratio=7600/max(len(hero.data.polygons)*2,7700)
mod.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier=mod.name)
smooth('Subdermal tangent',1,.258)
bm=bmesh.new();bm.from_mesh(hero.data)
bmesh.ops.triangulate(bm,faces=list(bm.faces))
# Keep the wrist diameter and press the inside of the fingers to the rim.
for v in bm.verts:
    x,y,z=v.co
    if shooting and y<60:
        rel=Vector((x+145,y,z))
        if rel.length<120.266:
            v.co=rel.normalized()*120.266-Vector((145,0,0))
    a=x if cycle else x+.00237*z*z
    b=hypot(a,y)
    if cycle and z<1.2 and y<-33:
        lever=hypot(x-20,y+53)
        if 0<lever<5.5:
            v.co.x=20+(x-20)*5.5/lever
            v.co.y=-53+(y+53)*5.5/lever
    if not walk and b<16.043 and b>8.224:
        v.co.x+=a*(16.043/b-1)
        v.co.y*=16.043/b
bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),
    plane_co=(0,75,0),plane_no=(0,1,0),clear_outer=True)
edges=[e for e in bm.edges if e.is_boundary and e.verts[0].co.y>74.99]
edge=sorted(set(v for e in edges for v in e.verts),key=lambda v:atan2(v.co.z,v.co.x)%tau)
assert len(edge)>5
prev=edge
for y,rx,rz,ox in [(81.6,25.55,32.29,.62),(89,26,33,0)]:
    row=[bm.verts.new((rx*cos(i*tau/32)+ox,y,rz*sin(i*tau/32))) for i in range(32)]
    def nextAngle(r,i):
        if i+1>=len(r):return tau
        return atan2(r[i+1].co.z,r[i+1].co.x)%tau
    i=0;j=0
    while i<len(prev) or j<len(row):
        a=prev[i%len(prev)];b=row[j%len(row)]
        if i<len(prev) and (j>=len(row) or nextAngle(prev,i)<nextAngle(row,j)):
            i+=1;c=prev[i%len(prev)]
        else:
            j+=1;c=row[j%len(row)]
        bm.faces.new([a,b,c])
    prev=row
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bmesh.ops.triangulate(bm,faces=list(bm.faces))
bm.normal_update();bm.to_mesh(hero.data);bm.free()
mesh=hero.data
for p in mesh.polygons:p.use_smooth=True
pts=[v.co.copy() for v in mesh.vertices]
tris=[tuple(f.vertices) for f in mesh.polygons]
tree=BVHTree.FromPolygons(pts,tris,all_triangles=True)
def clip(x):return min(1,max(0,x))
def curve(t):
    a=clip(t)
    return a*a*(3-2*a)
count=48
rays=[]
for i in range(count):
    t=(i+.5)/count;a=tau*i*.3819660113
    rays.append((cos(a)*sqrt(t),sin(a)*sqrt(t),sqrt(1-t)))
colors=mesh.color_attributes.new(name='Skin AO and nails',type='FLOAT_COLOR',domain='POINT')
raw=bytearray(struct.pack('<HH',len(pts),len(tris)))
for i,v in enumerate(mesh.vertices):
    p=v.co;n=v.normal.copy()
    hit,_,j,d=src.find_nearest(p)
    a,b,c=args['tri'][j]
    if (xyz[b]-xyz[a]).cross(xyz[c]-xyz[a]).length_squared>.00001:
        tonal,nail,_=barycentric_transform(hit,xyz[a],xyz[b],xyz[c],dye[a],dye[b],dye[c])
    else:tonal,nail=1,0
    seat=p+.075*n;U=n.orthogonal().normalized();V=n.cross(U)
    shade=0
    for x,y,z in rays:
        dist=tree.ray_cast(seat,x*U+y*V+n*z,25)[3]
        if dist is not None:shade+=(1-dist/25)**2
    contact=1 if walk else 1-.217*curve((20.54-hypot(p.x+.00237*p.z*p.z,p.y))/3.483)
    gain=(.531+tonal*.487)*(1-.67*shade/count)*contact
    if p.y>75:
        gain=.974-.004*curve((p.y-75)/14)
        nail=0
    if p.y>88.97:
        n=Vector((p.x/676,.0033,p.z/1089)).normalized()
    nail=curve((nail-.128)/.734)
    colors.data[i].color=(gain*.443,gain*.259,gain*.167,1)
    raw.extend(struct.pack('<hhhbbbBB',*(round(a*100) for a in p),*(round(a*127) for a in n),
      round(clip(gain*.667)*255),round(nail*255)))
for f in tris:raw.extend(struct.pack('<HHH',*f))
code=base64.b64encode(raw).decode('ascii')
source="Blender Studio's CC0 base hand" if walk else 'the in-house grip rig'
js=base.parent/'plugins'/'swimming'/'art'/'hand.js' if swimming else base/(stem+'.js')
js.write_text('// Generated by art/sg-people-grip.py from '+source+'.\nexport const gripMesh="'+code+'"\n')
hero.scale=(.001,.001,.001)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/(stem+'.blend')),compress=True)
print('Baked right hand',len(pts),'vertices',len(tris),'triangles',len(raw),'bytes')

