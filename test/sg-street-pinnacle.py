"""Cycles review of a Blender landmark and linked vegetation without game lights.
Load cities/singapore/art/sg-street-pinnacle/Duxton.blend and pass --python thisfile -- [width] [shots].
"""
import bpy,sys,os
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
width=int(argv[0]) if argv else 896
out=Path(__file__).resolve().parent/'output/sg-street'/('duxton-cycles-'+str(width))
out.mkdir(exist_ok=True,parents=True)
s.render.engine='CYCLES'
s.cycles.samples=24 if width>1200 else 8
s.cycles.adaptive_threshold=.037 if width>1200 else .062
s.cycles.seed=913
s.cycles.transparent_max_bounces=48
s.cycles.max_bounces=3;s.cycles.diffuse_bounces=2;s.cycles.use_denoising=True
s.cycles.use_adaptive_sampling=True
s.render.resolution_x=width;s.render.resolution_y=round(width*.607)
s.render.resolution_percentage=100
s.render.threads_mode='FIXED';s.render.threads=min(3,os.cpu_count())
s.render.image_settings.file_format='PNG'
s.render.use_persistent_data=True
s.view_settings.exposure=.46
s.world=bpy.data.worlds.new('Clear afternoon')
s.world.use_nodes=True
bg=next(n for n in s.world.node_tree.nodes if n.type=='BACKGROUND')
bg.inputs[0].default_value=(.635,.814,1.,1.)
bg.inputs[1].default_value=.674
# Gradient atmosphere for windows and sky, plus a neutral, continuous
# studio base. Keep the model in its surveyed coordinates.
nodes=s.world.node_tree.nodes
links=s.world.node_tree.links
tc=nodes.new('ShaderNodeTexCoord')
xyz=nodes.new('ShaderNodeSeparateXYZ')
mix=nodes.new('ShaderNodeMixRGB')
mix.blend_type='MIX'
ramp=nodes.new('ShaderNodeMapRange')
ramp.inputs[1].default_value=-.691
ramp.inputs[2].default_value=.03
ramp.clamp=True
mix.inputs[1].default_value=(.174,.472,.771,1.)
mix.inputs[2].default_value=(.769,.896,1.,1.)
links.new(tc.outputs['Generated'],xyz.inputs[0])
links.new(xyz.outputs[2],ramp.inputs[0])
links.new(ramp.outputs[0],mix.inputs[0])
links.new(mix.outputs[0],bg.inputs[0])
sun=bpy.data.lights.new('Tropical sun','SUN')
sun.energy=3.684;sun.angle=.063;sun.color=(1.,.869,.726)
light=bpy.data.objects.new('Tropical sun',sun)
s.collection.objects.link(light)
light.rotation_euler=(.493,-.613,-.213)
# Grey context base intentionally leaves the site object readable.
mesh=bpy.data.meshes.new('Survey')
mesh.from_pydata([(x,z,1.997) for x,z in [(-6840,-1412),(-2150,-1412),(-2150,1711),(-6840,1711)]],[],[(0,1,2,3)])
material=bpy.data.materials.new('Studio base');material.diffuse_color=(.314,.353,.376,1)
mesh.materials.append(material)
s.collection.objects.link(bpy.data.objects.new('Survey',mesh))
s.camera=cam=bpy.data.objects.new('Architectural datum',bpy.data.cameras.new('Camera'))
s.collection.objects.link(cam)
cam.data.clip_start=.087;cam.data.clip_end=1400.
shots={
 'site':((-4843,80,203),(-4533,173,83),28),
 'sky':((-4530.47,75.52,159.698),(-4535.978,103.37,158.88),29),
 'track':((-4536,99,82.698),(-4543.9,122.123,81.877),24),
 'court':((-4542.64,233.97,10.76),(-4541.461,256.89,11.13),25),
 'courtAerial':((-4581,220,45),(-4536,253,12.7),44),
 'forecourt':((-4554.6,53.8,3.822),(-4541,48.66,4.818),29),
 'window':((-4505,79,68.3),(-4538,71,68.86),49),
 'stair':((-4551,58,4.11),(-4548.6,43.9,8.481),28)
}
for name in (argv[1:] or ['site','sky']):
 eye,aim,lens=shots[name]
 cam.location=eye;cam.data.lens=lens
 cam.rotation_euler=(Vector(aim)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(out/(name+'.png'))
 bpy.ops.render.render(write_still=True)
 print('Reviewed',name,s.render.filepath,flush=True)

