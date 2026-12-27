"""Shared original geometry, Blender modifiers and indexed AO export.
Source unit is one metre, X right, Y up, Z aft.
"""
from pathlib import Path
import bpy,bmesh,math,base64,struct
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import sin,cos,pi,sqrt
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
out=Path('art')
bpy.context.preferences.filepaths.save_version=0
materials={}
groups={}
def select(name,x=0):
    global layer,offset
    layer=bpy.data.collections.new(name)
    scene.collection.children.link(layer)
    groups[name]=[]
    offset=x

def mat(color):
    if color not in materials:
        m=bpy.data.materials.new('%06x'%color)
        m.diffuse_color=tuple((k/255)**2.2 for k in color.to_bytes(3,'big'))+(1,)
        m.roughness=.27 if color in glossy else .62
        materials[color]=m
    return materials[color]

def model(name,vs,faces,color,edge=0,segments=3,soft=False):
    # Orthogonal map from the game's right-handed space to Blender Z-up.
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([(x,-z,y) for x,y,z in vs],[],[face for face in faces])
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    if type(color)==list:
        for shade in sorted(set(color)):mesh.materials.append(mat(shade))
        for poly,t in zip(mesh.polygons,color):poly.material_index=mesh.materials.find(mat(t).name)
    else:mesh.materials.append(mat(color))
    if soft or edge:
        for f in mesh.polygons:f.use_smooth=True
    obj=bpy.data.objects.new(name,mesh)
    obj.location.x=offset
    layer.objects.link(obj)
    groups[layer.name].append(obj)
    if edge:
        b=obj.modifiers.new('Tool radius','BEVEL')
        b.width=edge
        b.segments=segments
        b.limit_method='ANGLE'
        b.angle_limit=.433
        b.harden_normals=True
        b.use_clamp_overlap=False
        wn=obj.modifiers.new('Panel highlights','WEIGHTED_NORMAL')
        wn.keep_sharp=True
        wn.weight=72
    return obj
def loft(name,rows,c,edge=0,n=3,soft=False):
    m=len(rows[0])
    faces=[[i for i in range(m-1,-1,-1)]]
    for j in range(len(rows)-1):
        for i in range(m):
            v=j*m+i
            u=j*m+(i+1)%m
            faces.append([v,u,u+m,v+m])
    faces.append(list(range((len(rows)-1)*m,len(rows)*m)))
    return model(name,[p for r in rows for p in r],faces,c,edge,n,soft)
def profile(name,c,x1,x2,yz,r=.01,n=3):
    return loft(name,[[(x,y,z) for z,y in yz] for x in (x1,x2)],c,r,n)
def box(name,c,x,y,z,w,h,d,r=.01,n=3,tilt=0):
    return loft(name,[[(x+u*w/2,y+(v*h*cos(tilt)-l*d*sin(tilt))/2,z+(v*h*sin(tilt)+l*d*cos(tilt))/2) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]] for l in (-1,1)],c,r,n)
def curve(points,density):
    out=[]
    for i in range(len(points)-1):
        for j in range(density):
            u=j/density
            sect=[]
            for a,b,c,d in zip(points[max(0,i-1)],points[i],points[i+1],points[min(len(points)-1,i+2)]):
                sect.append(b+.5*u*((c-a)+u*(2*a-5*b+4*c-d+u*(3*b-a-3*c+d))))
            out.append(sect)
    return out+[points[-1]]

def squircle(x,z,a,b,n=28,p=.34):
    power=lambda t:math.copysign(abs(t)**p,t)
    return [(x+a*power(cos(pi*i*2/n)),z+b*power(sin(pi*i*2/n))) for i in range(n)]
def stacked(name,c,rings,p=.34,n=28):
    return loft(name,[[(u,y,v) for u,v in squircle(0,z,a,b,n,p)] for y,z,a,b in rings],c,soft=True)
def export(asset,distance=9,reach=.418,bias=.00176):
    # Retain editable modifiers, hidden finish normals and collections in the
    # source .blend, then pack scene-space data in a small deterministic blob.
    for area in [a for screen in bpy.data.screens for a in screen.areas if a.type=='VIEW_3D']:
        area.spaces.active.region_3d.view_distance=distance
        area.spaces.active.shading.color_type='MATERIAL'
    bpy.ops.wm.save_as_mainfile(filepath=str((out/(asset+'.blend')).resolve()),compress=True)
    graph=bpy.context.evaluated_depsgraph_get()
    rays=[]
    N=24
    for i in range(N):
        r=sqrt((i+.5)/N)
        rays.append((cos(2.399963*i)*r,sin(2.399963*i)*r,sqrt(1-r*r)))
    def bake(obs):
        verts=[]; idx=[]; keys={}; points=[]; faces=[]
        for ob in obs:
            mesh=ob.evaluated_get(graph).data
            mesh.calc_loop_triangles()
            n=len(points)
            points.extend([v.co.copy() for v in mesh.vertices])
            for f in mesh.loop_triangles:
                faces.append(tuple(n+i for i in f.vertices))
                shade=int(mesh.materials[f.material_index].name,16)
                for index in f.loops:
                    v=n+mesh.loops[index].vertex_index
                    normal=mesh.corner_normals[index].vector.copy()
                    if normal.length<.9:normal=f.normal.copy()
                    key=(v,tuple(round(a*127) for a in normal),shade)
                    if key not in keys:
                        keys[key]=len(verts)
                        verts.append((v,normal,shade))
                    idx.append(keys[key])
        tree=BVHTree.FromPolygons(points,faces,all_triangles=True)
        raw=bytearray()
        for v,n,c in verts:
            p=points[v];t=n.orthogonal().normalized();b=n.cross(t)
            count=0
            for u,w,h in rays:
                q=tree.ray_cast(p+n*bias,t*u+b*w+n*h,reach)[3]
                if q!=None:count+=.88*(1-q/reach)**1.6
            ao=max(.24,1-count/N)
            xyz=tuple(round(u*10000) for u in (p.x,p.z,-p.y))
            norm=tuple(round(u*127) for u in (n.x,n.z,-n.y))
            raw+=struct.pack('<3h3bB3B',*xyz,*norm,round(ao*255),*c.to_bytes(3,'big'))
        print('batch',obs[0].users_collection[0].name,len(verts),len(idx)//3)
        assert len(verts)<65536
        return len(verts),base64.b64encode(raw+struct.pack('<%dH'%len(idx),*idx)).decode('ascii')
    with open(out/(asset+'.js'),'w') as f:
        f.write(f'// Original editable geometry. Rebuild with test/{asset}.py in Blender 5.\n')
        for key,obs in groups.items():
            length,raw=bake(obs)
            f.write("export const %s=[%d,'%s']\n"%(key,length,raw))
