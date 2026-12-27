"""Build the compact face and hand crowd assets from Blender Studio's CC0
Human Base Meshes v1.4.1. Put the unpacked .blend under test/output, then
blender -b --disable-autoexec PATH/human_base_meshes_bundle.blend -P test/sg-people-head.py
from the project root. No rendering, textures or add-ons are needed.
"""
import base64
import math
from pathlib import Path
import struct

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

N = 84
rays = [Vector((math.cos(2.399963*z)*math.sqrt((z+.5)/N),
                math.sin(2.399963*z)*math.sqrt((z+.5)/N),
                math.sqrt(1-(z+.5)/N))) for z in range(N)]

def front(p):
    """Narrow neck to fit into the open collar, keep the jaw independent."""
    x, y, z = p
    tuck = min(max(0, (-y-.079)/.056),1)*max(0,min(1,(z+.059)/.025))
    return (x*(1-.29*tuck), y, z*(1-.275*tuck))

def bake(sex):
    name = 'GEO-body_'+sex+'_realistic'
    src = bpy.data.objects[name]
    eye = bpy.data.objects[name+'.eye.L']
    origin = eye.matrix_world @ (sum((Vector(p) for p in eye.bound_box),Vector())/8.)
    # Retain the eyelid rim and the creases at the alar and oral angles.
    # A single subdivision before mobile decimation removes planar cheeks.
    src.modifiers.clear()
    sub = src.modifiers.new('Street portrait','SUBSURF')
    sub.levels = 1
    mesh = src.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    mesh.calc_loop_triangles()
    verts = {}
    for v in mesh.vertices:
        a = src.matrix_world @ v.co
        if a.z > origin.z-.138:
            verts[v.index] = a.x, a.z-origin.z, a.y-origin.y-.072
    mid = sum(f(p[0] for p in verts.values()) for f in (max,min))*.5
    heads = [front((x-mid,y,z)) for x,y,z in verts.values()]
    lookup = {k:i for i,k in enumerate(verts.keys())}
    faces = [[lookup[i] for i in reversed(f.vertices[:])] for f in mesh.loop_triangles if all(i in lookup for i in f.vertices)]
    return export(heads,faces,sex,.238)

def palm():
    # Keep one neutral hand. Mirror and curl the individual digits after
    # loading, to cover phones, carrying a bag and a relaxed arm swing.
    src = bpy.data.objects['Hand  - Realistic']
    mesh = src.data
    mesh.calc_loop_triangles()
    vertices = {v.index:tuple(v.co) for v in mesh.vertices if v.co.z < .024}
    lookup = {k:i for i,k in enumerate(vertices.keys())}
    faces = [[lookup[i] for i in f.vertices] for f in mesh.loop_triangles if all(i in lookup for i in f.vertices)]
    return export(list(vertices.values()),faces,'hand',1.)

def export(heads,faces,sex,ratio):
    # Collapse the skull aggressively. The decimator naturally leaves more
    # samples for small features such as eyelids and nostrils.
    m = bpy.data.meshes.new('portrait')
    m.from_pydata(heads,[],faces)
    obj = bpy.data.objects.new('portrait',m)
    bpy.context.scene.collection.objects.link(obj)
    mod = obj.modifiers.new('mobile','DECIMATE')
    mod.ratio = ratio
    mod.use_collapse_triangulate = True
    m = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    m.calc_loop_triangles()
    tree = BVHTree.FromPolygons([v.co for v in m.vertices], [list(f.vertices) for f in m.loop_triangles],all_triangles=True)
    output = bytearray(struct.pack('<H',len(m.vertices)))
    for v in m.vertices:
        normal = v.normal
        mat = normal.to_track_quat('Z','Y').to_matrix()
        pos = v.co + .0002*normal
        occ = 0.
        for ray in rays:
            hit,_,_,distance = tree.ray_cast(pos,mat @ ray,.048)
            if hit is not None:
                occ += (1-distance/.048)**.71
        weight = max(.13,(1.-occ/N)**1.57)
        output.extend(struct.pack('<hhhB',*(round(d*16384) for d in v.co),round(weight*255)))
    for f in m.loop_triangles:
        output.extend(struct.pack('<HHH',*f.vertices))
    print('Portrait',sex,len(m.vertices),'vertices,',len(m.loop_triangles),'triangles,',len(output),'bytes')
    return base64.b64encode(output).decode('ascii')

if __name__=='__main__':
    with Path('art/sg-people-head.js').open('w',encoding='utf-8') as f:
        f.write('// Derived from Blender Studio Human Base Meshes v1.4.1 (CC0).\n')
        f.write('// Rebuild using test/sg-people-head.py. See design/SG-PEOPLE.md.\n')
        for sex in ('male','female'):
            f.write("export const "+sex+"='"+bake(sex)+"'\n")
        f.write("export const hand='"+palm()+"'\n")
