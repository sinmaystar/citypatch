"""Studio and pedestrian Cycles views of the actual 274 m bridge loft.
Usage: Blender -b cities/singapore/art/sg-street-henderson/Henderson.blend
       -t 3 --python test/sg-street-henderson.py -- 1792 profile shoulder bench
"""
from pathlib import Path
from mathutils import Vector
import bpy,sys,json,math
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'cities/singapore/art/sg-street-henderson'))
from forest import context
s=bpy.context.scene
context(root)
# Camera response follows weathered balau in humid sunlight.
for m in bpy.data.materials:
    if m.name.startswith(('Yellow balau','Balau','Bench • edge')):
        for n in m.node_tree.nodes:
            if n.type=='VALTORGB':
                for e in n.color_ramp.elements:
                    e.color=tuple(c*.436 for c in e.color[:3])+(1.,)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
width=int(args[0]) if args else 832
folder=root/'test/output/sg-street'/('ridge-cycles-'+str(width))
folder.mkdir(parents=True,exist_ok=True)
raw=(root/'cities/singapore/art/sg-street-henderson/parts.js').read_text()
axis=json.loads(raw.split('export const axis=')[1].split('\n')[0])
def p(u,v,y):
    i=max(0,min(len(axis)-2,math.floor(u*.5)))
    a,b=axis[i:i+2]
    t=u*.5-i
    x,z,h=[x*(1-t)+y*t for x,y in zip(a,b)]
    dx=b[0]-a[0];dz=b[1]-a[1];n=math.hypot(dx,dz)
    return x+7410+dz/n*v,-z-116+dx/n*v,h-30+y
s.render.engine='CYCLES'
s.render.threads_mode='FIXED';s.render.threads=3
s.cycles.samples=24 if width>1200 else 6
s.cycles.adaptive_threshold=.049 if width>1200 else .094
s.cycles.max_bounces=4;s.cycles.diffuse_bounces=2
s.cycles.transparent_max_bounces=24;s.cycles.use_denoising=True
s.cycles.use_adaptive_sampling=True;s.cycles.seed=229
s.render.resolution_x=width;s.render.resolution_y=round(width*.581)
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.use_persistent_data=True
s.view_settings.exposure=.084
s.world.use_nodes=True
bg=next(t for t in s.world.node_tree.nodes if t.type=='BACKGROUND')
bg.inputs[1].default_value=.778
nodes=s.world.node_tree.nodes;links=s.world.node_tree.links
tc=nodes.new('ShaderNodeTexCoord');split=nodes.new('ShaderNodeSeparateXYZ')
ramp=nodes.new('ShaderNodeMapRange')
ramp.inputs[1].default_value=-.531;ramp.inputs[2].default_value=.094
mix=nodes.new('ShaderNodeMixRGB')
mix.inputs[1].default_value=(.123,.382,.788,1.)
mix.inputs[2].default_value=(.716,.849,.917,1.)
links.new(tc.outputs['Normal'],split.inputs[0])
links.new(split.outputs[2],ramp.inputs[0]);links.new(ramp.outputs[0],mix.inputs[0])
links.new(mix.outputs[0],bg.inputs[0])
sun=next(o for o in s.objects if o.type=='LIGHT' and o.data.type=='SUN')
sun.rotation_euler=(.545,-.637,.541);sun.data.energy=3.221;sun.data.angle=.034
sun.data.color=(1.,.84,.675)
camera=s.camera
camera.data.clip_start=.087;camera.data.clip_end=1260.
views={
  'profile':((-104,-147,148),(-22,5.3,26),28),
  'shoulder':(p(146,-2.131,1.712),p(170,.251,2.664),22),
  'bench':(p(165,-1.976,1.414),p(169.233,2.41,1.772),18),
  'valley':(p(190,-.551,1.681),p(212,-.211,.317),25),
  'steel':(p(184,28.6,3.485),p(164,.683,1.736),28),
  'rib':(p(171,1.832,1.678),p(172.816,.521,5.763),22)
}
for key in (args[1:] or ['profile','shoulder']):
    eye,target,lens=views[key]
    sun.rotation_euler=(.373,-.667,2.446) if key=='steel' else (.545,-.637,.541)
    camera.location=eye;camera.data.lens=lens
    camera.rotation_euler=(Vector(target)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    s.render.filepath=str(folder/(key+'.png'))
    bpy.ops.render.render(write_still=True)
    print('Reviewed',key,s.render.filepath,flush=True)

