"""Architectural finish and near-field visibility baking for custom models."""
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from math import cos,sin,sqrt
def surface_material(m,p,k,rgb):
 if k in [4,6]:return
 nodes=m.node_tree.nodes;link=m.node_tree.links.new
 def node(t,x,y):
   node=nodes.new(t);node.location=x,y;return node
 co=node('ShaderNodeTexCoord',-1100,60)
 def noise(y,s,bands=4):
   n=node('ShaderNodeTexNoise',-835,y)
   link(co.outputs['Object'],n.inputs['Vector'])
   n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=bands;n.inputs['Roughness'].default_value=.635
   return n.outputs['Fac']
 coarse=noise(188,1.33,4)
 fine=noise(-177,47.134,3)
 bump=node('ShaderNodeBump',-270,-219)
 link(fine,bump.inputs['Height'])
 bump.inputs['Distance'].default_value=[.0024,.00021,.00042,.0014,.0,.0015][k]
 bump.inputs['Strength'].default_value=[.658,.12,.343,.389,.1,.526][k]
 link(bump.outputs['Normal'],p.inputs['Normal'])
 ramp=node('ShaderNodeValToRGB',-412,140)
 link(coarse,ramp.inputs[0])
 c=.57 if k==0 else .196 if k in [1,2] else .37
 for j,el in enumerate(ramp.color_ramp.elements):
   el.position=.212+.552*j
   el.color=(*(max(.001,min(1,u*(1-c*.72+c*j))) for u in rgb),1)
 link(ramp.outputs['Color'],p.inputs['Base Color'])
 grain=node('ShaderNodeMath',-450,-35);grain.operation='MULTIPLY_ADD'
 link(fine,grain.inputs[0]);grain.inputs[1].default_value=.276;grain.inputs[2].default_value=m.roughness-.129
 link(grain.outputs[0],p.inputs['Roughness'])
# Bake only a short-range product at the face level. Long distance shadows
# must stay live to follow the daylight direction in the game. One sample
# per polygon avoids diagonals across triangulated rectangular panels.
def visibility(objects):
 verts=[];faces=[]
 for ob in objects:
   m=ob.data;m.calc_loop_triangles()
   offset=len(verts)
   verts.extend([ob.matrix_world @ v.co for v in m.vertices])
   faces.extend([(a+offset,b+offset,c+offset) for a,b,c in (t.vertices for t in m.loop_triangles)])
 bvh=BVHTree.FromPolygons(verts,faces,all_triangles=True,epsilon=.0001)
 del verts,faces
 def rays(n):return [Vector((cos(i*2.39996323)*sqrt((i+.51)/n),sin(i*2.39996323)*sqrt((i+.51)/n),sqrt(1-(i+.51)/n))) for i in range(n)]
 big,small=rays(24),rays(7)
 def sample(m):
   shades=[]
   for f in m.polygons:
      n=f.normal
      if n.length_squared<.6:shades.append(1.);continue
      mat=n.to_track_quat('Z','Y').to_matrix()
      o=f.center+.009*n
      length=1.76 if f.area>.12 else .658
      kernel=big if f.area>.121 else small
      occ=0.
      for ray in kernel:
       _,_,_,d=bvh.ray_cast(o,mat @ ray,length)
       if d is not None:occ+=(1-d/length)**1.38
      shade=1.058-min(.464,.582*occ/len(kernel))
      shades.append(.886*shade+.114)
   return shades
 return sample

def finish_uv(me):
 # The planar basis follows each slope even at the hipped ends. UVs are
 # generated on the actual face and stay editable in each Blender file.
 uv=me.uv_layers.new(name='Metric setting out')
 for poly in me.polygons:
  tag=me.materials[poly.material_index].name.split('.')[0]
  if len(tag)<7 or tag[6] not in '78':continue
  scale=2.6 if tag[6]=='7' else 2.
  n=poly.normal;t=Vector((n.y,-n.x,0.))
  if t.length_squared<.00055:t=Vector((1.,0.,0.))
  t.normalize();v=n.cross(t)
  for j in poly.loop_indices:
   p=me.vertices[me.loops[j].vertex_index].co
   uv.data[j].uv=(t.dot(p)/scale,v.dot(p)/scale)
def measured_finish(m,p,k,c):
 from pathlib import Path
 import bpy
 root=Path(__file__).resolve().parents[1]/'sg-ground'
 name='clay_roof_tiles_03' if k==7 else 'granite_tile_04'
 nodes=m.node_tree.nodes;link=m.node_tree.links.new
 def image(suffix,y):
  node=nodes.new('ShaderNodeTexImage');node.location=(-795,y)
  img=bpy.data.images.load(str(root/(name+suffix+'.jpg')),check_existing=True)
  if suffix:img.colorspace_settings.name='Non-Color'
  if not img.packed_file:img.pack()
  node.image=img;return node.outputs['Color']
 mix=nodes.new('ShaderNodeMixRGB');mix.location=(-362,188)
 mix.blend_type='MULTIPLY';mix.inputs['Fac'].default_value=.94
 corr=[.214,.067,.037] if k==7 else [.139,.115,.103]
 mix.inputs[2].default_value=(*[v/a for v,a in zip(c,corr)],1)
 link(image('',208),mix.inputs[1]);link(mix.outputs[0],p.inputs['Base Color'])
 relief=nodes.new('ShaderNodeNormalMap');relief.location=(-367,-176)
 relief.inputs['Strength'].default_value=.91 if k==7 else .76
 link(image('_normal',-121),relief.inputs['Color'])
 link(relief.outputs['Normal'],p.inputs['Normal'])

