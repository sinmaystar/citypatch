"""Assemble editable Singapore scenes in metres, right handed ENU.
Run 'node test/sg-record.mjs empress' before opening this in Blender.
Blender -b --factory-startup -P cities/singapore/art/sg-island/stage.py -- empress --fine
"""
import bpy,sys,os,math,time
from pathlib import Path
import numpy as np
from mathutils import Matrix,Vector
sys.path.insert(0,str(Path(__file__).resolve().parent))
import wire,mesh,finish
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
name=next((x for x in args if not x.startswith('--')),'empress')
full='--fine' in args or '--4k' in args
country=name=='island'
save=full or '--save' in args or country
output=wire.folder
start=time.time()
def log(*message):
    print('STUDIO',round(time.time()-start,2),*message,flush=True)
def arg(param,default):
    return next((a[len(param)+1:] for a in args if a.startswith(param+'=')),default)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.render.engine='CYCLES'
sc.cycles.device='CPU'
sc.cycles.samples=int(arg('--samples',72 if '--4k' in args else 48 if full else 7))
sc.cycles.max_bounces=6 if full else 3
sc.cycles.diffuse_bounces=3 if full else 2
sc.cycles.glossy_bounces=3
sc.cycles.transparent_max_bounces=13 if full else 9
sc.cycles.transmission_bounces=4
sc.cycles.use_denoising=True
sc.cycles.use_adaptive_sampling=True
sc.cycles.adaptive_threshold=.018 if full else .11
sc.cycles.sample_clamp_indirect=4.4
sc.render.resolution_x=int(arg('--width',3840 if '--4k' in args else 2304 if full else 1152))
sc.render.resolution_y=round(sc.render.resolution_x*9/16)
sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGB'
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=float(arg('--ev',-.093))
def point(source):
    x,y,z=source;return Vector((x,-z,y))
def camera(title,a):
    data=bpy.data.cameras.new(title)
    c=mesh.linked(title,data,'Cameras')
    c.location=point(a[:3])
    target=point(a[3:6]);axis=target-c.location
    c.rotation_euler=axis.to_track_quat('-Z','Y').to_euler()
    data.lens=a[6];data.sensor_width=36.;data.clip_start=.08;data.clip_end=137000.
    data.dof.focus_distance=axis.length
    data.dof.aperture_fstop=8.
    if full and axis.length<130:data.dof.use_dof=True
    return c
def daylight():
    w=bpy.data.worlds.new('Maritime air')
    sc.world=w;w.use_nodes=True
    tree=w.node_tree
    sky=tree.nodes.new('ShaderNodeTexEnvironment')
    sky.image=finish.image(Path('test/output/material/'+('sky.hdr' if full else 'kloofendal_48d_partly_cloudy_puresky.hdr')).resolve())
    sky.location=(-695,0)
    bg=tree.nodes.get('Background');bg.inputs['Strength'].default_value=float(arg('--dome',.922))
    tree.links.new(sky.outputs['Color'],bg.inputs['Color'])
    sun=bpy.data.lights.new('Late morning','SUN')
    sun.color=(1.,.928,.804)
    sun.energy=float(arg('--sun',3.266));sun.angle=math.radians(1.453)
    ob=mesh.linked('Late morning',sun,'Sun and sea')
    ob.location=(-490,-390,750)
    ob.rotation_euler=Vector((49.,39.,-75.)).to_track_quat('-Z','Y').to_euler()
def sea():
    span=117200 if country else 67200
    water=mesh.newmesh('Straits',np.array([[-span,-span,0],[span,-span,0],[span,span,0],[-span,span,0]]),np.array([[0,1,2],[2,3,0]]))
    ob=mesh.linked('Singapore Strait and reservoirs',water,'Sun and sea')
    s=finish.Studio('Estuary / angle-dependent reflection')
    s.bsdf('Roughness',.091)
    s.bsdf('Metallic',.083)
    s.bsdf('IOR',1.337)
    s.bsdf('Coat Weight',.678)
    s.bsdf('Coat Roughness',.087)
    s.bsdf('Coat IOR',1.538)
    s.bsdf('Base Color',s.mix((.014,.031,.027),(.036,.064,.053),s.noise(.019,347),'MIX'))
    n=s.noise(2.372,-97,3)
    second=s.noise(.632,-678,3)
    s.grit(s.mix(second,n,.62,'MIX',-355,-392),.261,.854)
    water.materials.append(s.material)
    if country:
        sys.path.insert(0,str(Path.cwd()/'cities/singapore/geo'))
        from reservoirs import lake_surfaces
        for name,xyz,q in lake_surfaces():
            lake=mesh.newmesh(name,xyz,q)
            lake.materials.append(s.material)
            obj=mesh.linked(name,lake,'Artificial lakes • local water levels')
            obj['stage_metres']=round(float(xyz[0,2]),2)
def notes():
    note=bpy.data.texts.new('READ ME • Singapore')
    note.write((Path.cwd()/'cities/singapore/geo/RESERVOIRS.md').read_text().split('## Reproduce')[0]+'\\n')
    note.write("""CityPatch | Singapore    ·    投影原点 103.882 E  1.275 N
Metre grid, X east, Y north, Z up. Geolocated game geometry with varying
levels of detail. Edited landmarks and inferred heights are approximate.
No individual survey of façades or interiors is implied.

Map and building data © OpenStreetMap contributors, ODbL 1.0
https://www.openstreetmap.org/copyright
Includes derivative height information using Google Research Open Buildings
2.5D Temporal Dataset v1, 2023. Contains modified Copernicus Sentinel data.
Singapore public housing data © HDB, Singapore Open Data Licence.
Elevations from Mapzen terrain tiles. See the accompanying data notes.
CC0 materials and illumination courtesy of Poly Haven. Use the project
scripts to rebuild the scene. Input geography is bundled with the game.
""")
for i,(m,a) in enumerate(wire.load(name)):
    tag=m['tag']
    if tag=='survey':
        station=m['station'];log(name,'camera',station)
        if country:station=[4838,37271,37692,-6710,0,-6230,32]
        sc.camera=camera('Survey • '+name,station)
    elif tag=='mesh':mesh.add(m,a)
    elif tag=='country':country_info=m
    else:finish.table(m,a)
    if i and i%75==0:log(i,'items')
if country:
    import country_scene
    country_scene.populate(country_info,log,camera)
    if country_info.get('native'):
        import native
        native.install(country_info,log)
log(len(sc.objects),'objects')
daylight();sea();notes()
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        view=area.spaces.active
        view.clip_end=133000;view.clip_start=.173
        view.region_3d.view_perspective='CAMERA'
        view.region_3d.view_camera_zoom=6.
        view.overlay.show_overlays=False
        view.shading.color_type='VERTEX'
        view.shading.show_cavity=True
        view.shading.cavity_type='BOTH'
suffix=arg('--suffix','-4k' if '--4k' in args else '-fine' if full else '-preview')
sc.render.filepath=str((output/(name+suffix+'.png')).resolve())
if save:
    path=output/('Singapore.blend' if country else (name+'.blend'))
    bpy.ops.wm.save_as_mainfile(filepath=str(path.resolve()),compress=True)
    log('saved',path)
if '--assemble' not in args:
    log('rendering',sc.render.resolution_x,'px',sc.cycles.samples,'samples')
    bpy.ops.render.render(write_still=True)
    log('rendered',sc.render.filepath)
