"""Consolidate carved volumes into a continuous granite surface in Blender."""
from stonework import *
import bmesh
def join_stone(H):
  source=next(ob for ob in H.group.objects if ob.name.startswith('Dvarapala • natural'))
  stone=source.copy();stone.data=source.data.copy()
  H.group.objects.link(stone);stone.name='Gatekeepers • weathered stone'
  keep=['aeaa985','bcb59f5','9b98885','878474']
  for ob,invert in [(source,True),(stone,False)]:
    mesh=bmesh.new();mesh.from_mesh(ob.data)
    remove=[]
    for face in mesh.faces:
      isStone=ob.data.materials[face.material_index].name.split('.')[0] in keep
      if isStone==invert:remove.append(face)
    bmesh.ops.delete(mesh,geom=remove,context='FACES')
    mesh.to_mesh(ob.data);mesh.free()
  stone.data.materials.clear()
  stone.data.materials.append(material('aaa8995',H.cache))
  bpy.context.view_layer.objects.active=stone;stone.select_set(True)
  mod=stone.modifiers.new('Fuse the carving','REMESH')
  mod.mode='VOXEL';mod.voxel_size=.0135;mod.adaptivity=.0
  bpy.ops.object.modifier_apply(modifier=mod.name)
  mod=stone.modifiers.new('Weathering','SMOOTH')
  mod.factor=1.24;mod.iterations=4
  bpy.ops.object.modifier_apply(modifier=mod.name)
  mod=stone.modifiers.new('Game profile','DECIMATE')
  mod.ratio=min(1,34500/max(1,len(stone.data.polygons)*2));mod.use_collapse_triangulate=True
  bpy.ops.object.modifier_apply(modifier=mod.name)
  stone.data.polygons.foreach_set('use_smooth',[True]*len(stone.data.polygons))
  stone.select_set(False)

