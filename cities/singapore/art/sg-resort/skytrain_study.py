"""Small Cycles studio for the Changi airside cabin.

The canonical full export is still jewel.py. Use --refresh to replace
only its car, glazing and marker light payloads between local iterations.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from jewel_apm import *
buildCar()
out=Path('test/sg-build-output/resort')
out.mkdir(parents=True,exist_ok=True)
coaches=(car,windows,signal,baggage)
for kit in coaches:kit.finish()
if '--refresh' in sys.argv:
    source=folder/'skytrain.js'
    raw=source.read_text()
    lines=raw.splitlines()
    def field(name):
        i=next(j for j,k in enumerate(lines) if k.startswith('export const '+name+'='))
        return i,json.loads(lines[i].partition('=')[2])
    pi0,pal=field('palette')
    gi,geos=field('parts')
    for kit in coaches:
        row=kit.pack()
        stream=bytearray(zlib.decompress(base64.b64decode(row[-1])))
        for j in range(9,row[5]*10,10):
            mat=palette[stream[j]]
            if mat not in pal:pal.append(mat)
            stream[j]=pal.index(mat)
        row[-1]=base64.b64encode(zlib.compress(stream,6)).decode()
        k=next((i for i,r in enumerate(geos) if r[0]==kit.name),None)
        if k is None:geos.append(row)
        else:geos[k]=row
    for i,key,record in [(pi0,'palette',pal),(gi,'parts',geos)]:
        lines[i]='export const '+key+'='+json.dumps(record,separators=(',',':'),ensure_ascii=False)
    assert source.read_text()==raw
    tmp=source.with_suffix('.car')
    tmp.write_text('\n'.join(lines)+'\n')
    os.replace(tmp,source)

if '--pack-only' in sys.argv:sys.exit(0)
from jewel_cab_lights import installCabin
from mathutils import Matrix
sheet=next((Path(arg.split('=',1)[1]) for arg in sys.argv if arg.startswith('--display=')),None)
sc=bpy.context.scene
baggage.ob.location=to_blender((.982,.936,-.709))
installCabin(sc.collection,[Matrix.Identity(4)],sheet)
world=sc.world=bpy.data.worlds.new('Midday')
world.use_nodes=True
nt=world.node_tree
bg=nt.nodes.get('Background')
bg.inputs[0].default_value=(.538,.67,.82,1)
bg.inputs[1].default_value=.822
cam=bpy.data.cameras.new('Boarding')
cam.lens=20.2
cam.clip_start=.021
eye=bpy.data.objects.new('Aisle',cam)
sc.collection.objects.link(eye)
sc.camera=eye
sc.render.engine='CYCLES'
sc.cycles.samples=37 if '--fine' in sys.argv else 6
sc.cycles.max_bounces=6;sc.cycles.use_denoising=True
sc.render.resolution_percentage=100
sc.render.resolution_x=2200 if '--fine' in sys.argv else 1032
sc.render.resolution_y=sc.render.resolution_x*3//4
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=-.21
for i,(name,start,target) in enumerate([
    ('saloon',(-1.111,2.387,.272),(4.372,2.123,-.048)),
    ('moulding',(2.4,2.418,.677),(4.469,1.785,-.871)),
    ('access',(4.343,2.071,-.782),(-.086,2.124,.73))]):
    eye.location=to_blender(start)
    eye.rotation_euler=(Vector(to_blender(target))-eye.location).to_track_quat('-Z','Y').to_euler()
    if not i:bpy.ops.wm.save_as_mainfile(filepath=str((out/'CrystalMover.blend').resolve()),compress=True)
    sc.render.filepath=str((out/('coach-'+name+('-fine' if '--fine' in sys.argv else '')+'.png')).resolve())
    bpy.ops.render.render(write_still=True)

