"""Plate of the completed forest using the authored Cycles materials and cameras.
Render after jewel.py, without overwriting its compressed Blender file."""
import bpy
from pathlib import Path
import sys
root=Path.cwd()/'test/sg-build-output/resort'
bpy.ops.wm.open_mainfile(filepath=str(root/'Jewel Changi Airport.blend'))
scene=bpy.context.scene
def arg(name,default):
 return next((x.split('=',1)[1] for x in sys.argv if x.startswith('--'+name+'=')),default)
scene.render.resolution_x=int(arg('width',3840))
scene.render.resolution_y=scene.render.resolution_x*9//16
scene.render.resolution_percentage=100
scene.render.engine='CYCLES'
scene.cycles.samples=int(arg('samples',47))
scene.cycles.use_denoising=True
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.021
scene.cycles.adaptive_min_samples=8
scene.cycles.max_bounces=5
scene.render.threads_mode='FIXED'
scene.render.threads=7
for name in ['Rain / return mist']+['Rain / fog bowl '+str(i) for i in range(1,5)]:
 if name in bpy.data.objects:bpy.data.objects[name].hide_render=True
key=arg('camera','rainVortex')
scene.camera=bpy.data.objects[key]
scene.view_settings.exposure+=float(arg('ev',0))
scene.render.filepath=str(root/(key+'-'+arg('suffix','print')+'.png'))
print('FOREST',scene.render.filepath,flush=True)
bpy.ops.render.render(write_still=True)

