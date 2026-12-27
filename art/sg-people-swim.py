"""Pool clothing fit. Bake the neutral lower leg using the CC0 human kit.
Use Blender in background mode with --disable-autoexec and the file named
in test/sg-people-head.py. The shin-to-foot transition is one continuous mesh.
"""
from pathlib import Path
from math import *
import bpy,struct,base64,bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

root=Path(__file__).resolve().parent
src=bpy.data.objects['GEO-body_male_realistic']
src.modifiers.clear()
sub=src.modifiers.new('Smooth toe pads','SUBSURF')
sub.levels=1
mesh=src.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
mesh.calc_loop_triangles()
pts=[src.matrix_world @ v.co for v in mesh.vertices]
center=(min(p.x for p in pts)+max(p.x for p in pts))*.5
ground=min(p.z for p in pts)
def curve(t):
    a=min(1,max(0,t))
    return a*a*(3-2*a)
# Remove the standing pose's outward leg splay in the bind frame.
stations=[(.092,-2.091,.052,.119),(.137,-2.093,.054,.16),
          (.182,-2.096,.058,.205),(.297,-2.106,.036,.312),
          (.382,-2.11,.032,.392),(.422,-2.119,.02,.43),
          (.467,-2.131,.016,.47),(.506,-2.141,.006,.525),
          (.563,-2.144,.0,.578),(.593,-2.149,-.005,.611),
          (.638,-2.155,-.008,.65),(.682,-2.159,-.015,.698)]
def fit(a):
    h=a.z-ground
    left,right=stations[0:2]
    if h>=.092:
        for i in range(1,len(stations)):
            left,right=stations[i-1:i+1]
            if h<=right[0]:break
    t=(h-left[0])/(right[0]-left[0]) if h>=.092 else 0
    _,x,z,y=[u*(1-t)+v*t for u,v in zip(left,right)]
    if h<.092:y=.119*h/.092
    ankle=1-curve((h-.031)/.129)
    top=curve((h-.56)/.097)
    U=a.x-x+ankle*.229*(a.y-.057)
    V=a.y-z-ankle*.244*(a.x-x)
    return 1.012*U*(1-.149*top),y-.923,(1+.049*ankle-.14*top)*V
nodes={i:fit(p) for i,p in enumerate(pts) if p.x>center and p.z-ground<.651}
idx={i:k for k,i in enumerate(nodes)}
faces=[list(reversed([idx[i] for i in f.vertices])) for f in mesh.loop_triangles if all(i in idx for i in f.vertices)]
m=bpy.data.meshes.new('Right foot • toes, calcaneus and calf')
m.from_pydata(list(nodes.values()),[],faces)
obj=bpy.data.objects.new('Pool stroke • bare foot',m)
bpy.context.scene.collection.objects.link(obj)
sub=obj.modifiers.new('Contour-aware collapse','DECIMATE')
sub.ratio=min(1,6240/len(faces));sub.use_collapse_triangulate=True
m=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
m.calc_loop_triangles()
tree=BVHTree.FromPolygons([v.co for v in m.vertices],[list(f.vertices) for f in m.loop_triangles],all_triangles=True)
rays=[]
for i in range(56):
    a=2.3999632*i;r=sqrt((i+.5)/56)
    rays.append(Vector((r*cos(a),r*sin(a),sqrt(1-r*r))))
out=bytearray(struct.pack('<H',len(m.vertices)))
for v in m.vertices:
    p=v.co;n=v.normal
    A=n.to_track_quat('Z','Y').to_matrix()
    block=0
    for r in rays:
        d=tree.ray_cast(p+n*.00023,A@r,.047)[3]
        if d is not None:block+=((1-d/.047)**2)/len(rays)
    f=1-.688*block
    out.extend(struct.pack('<hhhB',*(round(v*32766) for v in p),round(224*f)))
for f in m.loop_triangles:out.extend(struct.pack('<HHH',*f.vertices))
(root.parent/'plugins'/'swimming'/'art'/'foot.js').write_text("// Derived from Blender Studio Human Base Meshes v1.4.1 (CC0).\nexport const strokeFoot='"+base64.b64encode(out).decode('ascii')+"'\n")
print('Baked pool foot',len(m.vertices),'vertices',len(m.loop_triangles),'triangles',len(out),'bytes')

