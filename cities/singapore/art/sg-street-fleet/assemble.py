"""Final scene staging and packed runtime export. Invoked by sculpt.py."""
blob=bytearray()
parts={}
if bpy:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 scene=bpy.context.scene
 buses=bpy.data.collections.new('Lush green • public transport')
 trade=bpy.data.collections.new('Commercial fleet')
 scene.collection.children.link(buses);scene.collection.children.link(trade)
for i,data in enumerate(models):
 for n in (0,1,2):
  k=Body(data,n)
  if data['kind']=='bus':transit(data)
  elif 'commercial' in globals():commercial(data)
  else:continue
  if bpy and n==2:k.blender(buses if data['kind']=='bus' else trade,i)
  print(data['id'],n,len(k.points),len(k.indices))
  k.emit()
if bpy:
 bpy.context.scene.unit_settings.system='METRIC'
 for screen in bpy.data.screens:
  for ar in screen.areas:
   if ar.type=='VIEW_3D':
    ar.spaces.active.clip_end=2000
    ar.spaces.active.shading.color_type='MATERIAL'
    ar.spaces.active.region_3d.view_distance=38
    ar.spaces.active.region_3d.view_location=(0,-9,2)
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=str(OUT.resolve()/'Transit.blend'),compress=True)
packed=base64.b64encode(gzip.compress(blob,compresslevel=9,mtime=0)).decode()
def enc(a):return json.dumps(a,ensure_ascii=False,separators=(',',':'))
palette=[list(c) if isinstance(c,tuple) else [c,treatment.index(c) if c in treatment else 0] for c in palette]
source='// Body and running gear baked by Blender • cities/singapore/art/sg-street-fleet/sculpt.py\n'
for key,value in [('models',models),('parts',parts),('palette',palette),('bytes',packed)]:
 source+=f'export const {key}='+enc(value)+'\n'
(OUT/'parts.js').write_text(source)
print('Raw',len(blob),'encoded',len(packed),'palette',len(palette))

