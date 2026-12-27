"""Cycles reference plates for the example house. No changes to the source file."""
import bpy
import sys
from pathlib import Path
from mathutils import Vector

args=sys.argv[sys.argv.index('--')+1:]
folder=Path(args[0] if args else 'test/output/blender/tide-house').resolve()
quality=args[1] if len(args)>1 else 'preview'
bpy.ops.wm.open_mainfile(filepath=str(folder/'house.blend'),load_ui=False,use_scripts=False)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=10 if quality=='preview' else 48
scene.cycles.use_denoising=True
scene.cycles.max_bounces=5
scene.cycles.diffuse_bounces=3
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.view_settings.view_transform='AgX'
world=bpy.data.worlds.new('Daylight')
world.use_nodes=True
bg=world.node_tree.nodes['Background']
bg.inputs['Color'].default_value=(.67,.804,1.,1.)
bg.inputs['Strength'].default_value=.79
scene.world=world
bpy.ops.mesh.primitive_plane_add(size=240,location=(0,0,-.011))
pavement=bpy.data.materials.new('Footpath')
pavement.diffuse_color=(.333,.327,.295,1.)
bpy.context.active_object.data.materials.append(pavement)
def look(obj,p):
    obj.rotation_euler=(Vector(p)-obj.location).to_track_quat('-Z','Y').to_euler()
def light(kind,pos,target,power,c):
    bpy.ops.object.light_add(type=kind,location=pos)
    obj=bpy.context.active_object
    obj.data.energy=power
    obj.data.color=c
    look(obj,target)
    return obj.data
sun=light('SUN',(-7,-11,14),(0,0,0),3.82,(1,.851,.66))
sun.angle=.044
for y in (2.3,7.65):
    panel=light('AREA',(0,y,3.39),(0,y,.4),81,(1,.786,.59))
    panel.shape='DISK'
    panel.size=2.7
lamp=light('POINT',(1.605,2.918,1.404),(1,2,1),13,(1.,.639,.327))
lamp.shadow_soft_size=.124
bpy.ops.object.camera_add()
cam=bpy.context.active_object
scene.camera=cam
cam.data.clip_start=.04
poses=[
    ('front',(.244,-15.21,3.47),(0,-2.07,4.362),42,900,1100,0.12),
    ('workshop',(-.29,.317,1.573),(.385,4.334,1.368),17,1280,830,1.25),
    ('terrace',(3.28,-8.017,3.911),(.266,-2.144,5.44),51,1080,844,.14)
]
for name,position,at,lens,width,height,exposure in poses:
    if len(args)>2 and name not in args[2:]:
        continue
    cam.location=position
    cam.data.lens=lens
    look(cam,at)
    scene.view_settings.exposure=exposure
    scene.render.resolution_x=width*(1 if quality=='preview' else 2)
    scene.render.resolution_y=height*(1 if quality=='preview' else 2)
    scene.render.filepath=str(folder/(quality+'-'+name+'.png'))
    bpy.ops.render.render(write_still=True)
