"""Cycles viewport checks for the shared Palm Court library.
Blender -b --factory-startup --python test/sg-street-grove.py
"""
import bpy,sys
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'art/sg-flora'))
from trees import Grove
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.render.threads_mode='FIXED';s.render.threads=3
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
width=int(argv[0]) if argv else 1136
s.cycles.samples=20 if width>1300 else 12
s.cycles.adaptive_threshold=.046
s.render.use_persistent_data=True
s.cycles.max_bounces=4;s.cycles.diffuse_bounces=2
s.cycles.transparent_max_bounces=48;s.cycles.use_denoising=True
s.render.resolution_x=width;s.render.resolution_y=round(width*.66197);s.render.resolution_percentage=100
s.view_settings.exposure=.23
s.render.image_settings.file_format='PNG'
s.world=bpy.data.worlds.new('Clear sky')
s.world.use_nodes=True
bg=s.world.node_tree.nodes.get('Background')
bg.inputs['Color'].default_value=(.612,.787,1.,1.)
bg.inputs['Strength'].default_value=.553
bpy.ops.object.light_add(type='SUN',location=(1,2,15))
light=bpy.context.object
light.data.energy=4.32;light.data.angle=.053
light.data.color=(1.,.843,.68);light.rotation_euler=(.632,.46,.69)
bpy.ops.mesh.primitive_plane_add(size=411)
lawn=bpy.data.materials.new('Test turf')
lawn.diffuse_color=(.074,.152,.036,1.)
lawn.use_nodes=True
nodes=lawn.node_tree.nodes;links=lawn.node_tree.links
p=nodes.get('Principled BSDF')
t=nodes.new('ShaderNodeTexCoord')
noise=nodes.new('ShaderNodeTexNoise')
noise.inputs['Scale'].default_value=9
noise.inputs['Detail'].default_value=4
links.new(t.outputs['Object'],noise.inputs['Vector'])
mix=nodes.new('ShaderNodeMixRGB')
mix.inputs[1].default_value=(.024,.047,.014,1.)
mix.inputs[2].default_value=(.127,.231,.046,1.)
links.new(noise.outputs['Fac'],mix.inputs[0]);links.new(mix.outputs[0],p.inputs['Base Color'])
p.inputs['Roughness'].default_value=.902
bpy.context.object.data.materials.append(lawn)
g=Grove(kinds=(0,1,3,7,14,15,16,20,22,23,29))
g.plant(0,-10,0,-2,.34,.74)
g.plant(3,3,0,1,-.792,.87,1.087)
g.plant(3,6,0,-3,1.351,.703,.776)
g.plant(20,1.75,0,1.69,.211,.86)
g.plant(23,1.1,0,2.64,2.31,.83)
g.plant(29,-.21,0,2.54,.74,.764)
g.plant(7,-1.342,0,2.54,1.72,.752)
from math import sin,cos
for j in range(19):
   x=-2.43+.366*j
   k=(29,7,20,29,23,7)[j%6]
   g.plant(k,x,0,1.983-1.215*cos(j*.44),j*.349,.684+.239*sin(j*2.46))
for i in range(7):
   g.plant(23,-1.81+i*.872,0,3.148+.24*cos(i*.83),i*.617,.697+.066*sin(i))
for j in range(13):
   g.plant([14,0,3,1][(j+2)%4],-51+j*8,0,-37+3*cos(2*j),j*.57,.638+.223*sin(j*.61))

bpy.ops.object.camera_add()
s.camera=cam=bpy.context.object
cam.data.lens=42.
out=root/'test/output/sg-street'/('grove-'+str(width) if argv else 'grove')
out.mkdir(exist_ok=True,parents=True)
for key,eye,look,lens in [('sample',(2,-32,7),(-4,0,8),34),('fronds',(-2,-9,10),(3,0,11.51),46),('bed',(-1,-8,1.05),(.682,-1,1.278),49)]:
    if len(argv)>1 and key not in argv[1:]:continue
    cam.location=eye;cam.data.lens=lens
    cam.rotation_euler=(Vector(look)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    s.render.filepath=str(out/(key+'.png'))
    bpy.ops.render.render(write_still=True)
