"""Neutral cove with overhead strips to reveal breaks in sheet-metal normals."""
import bpy
from mathutils import Vector
from skin import *
def render(units,groups,opts):
 scene=bpy.context.scene
 scene.render.engine='CYCLES'
 scene.cycles.samples=32 if '--final' in opts else 5
 scene.cycles.use_denoising=True;scene.cycles.max_bounces=4
 scene.cycles.use_adaptive_sampling=True
 scene.cycles.adaptive_threshold=.046 if '--final' in opts else .26
 scene.render.threads_mode='FIXED';scene.render.threads=3
 scene.render.resolution_x=2048 if '--final' in opts else 820
 scene.render.resolution_y=round(scene.render.resolution_x*.56)
 scene.render.resolution_percentage=100
 scene.render.image_settings.file_format='PNG'
 scene.render.film_transparent=False
 world=bpy.data.worlds.new('Ambient')
 world.use_nodes=True;sky=world.node_tree.nodes.get('Background')
 sky.inputs[0].default_value=(.357,.394,.433,1)
 sky.inputs[1].default_value=.763
 scene.world=world
 scene.view_settings.view_transform='AgX'
 scene.view_settings.look='AgX - Medium High Contrast'
 try:
    prefs=bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type='METAL'
    prefs.get_devices()
    if any(q.type=='METAL' for q in prefs.devices):
       for q in prefs.devices:q.use=q.type=='METAL'
       scene.cycles.device='GPU'
 except Exception as e:print('Cycles GPU unavailable',e)
 bpy.ops.mesh.primitive_plane_add(size=120,location=(0,0,.0002))
 floor=bpy.context.object
 concrete=bpy.data.materials.new('Matte cyclorama');concrete.use_nodes=True
 p=concrete.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(.168,.184,.198,1)
 p.inputs['Roughness'].default_value=.456
 floor.data.materials.append(concrete)
 def orient(ob,eye):
    ob.rotation_euler=(Vector(eye)-ob.location).to_track_quat('-Z','Y').to_euler()
 def strip(name,loc,size,intensity,c=(1,1,1)):
    l=bpy.data.lights.new(name,'AREA')
    l.shape='RECTANGLE';l.size=size[0];l.size_y=size[1];l.energy=intensity;l.color=c
    ob=bpy.data.objects.new(name,l);scene.collection.objects.link(ob)
    ob.location=loc;orient(ob,(0,0,.573));return ob
 strip('Key / left sweep',(-4.7,2.45,4.7),(5,1.1),822,(1,.907,.852))
 strip('High side',(4.62,-1.426,3.29),(7.98,.896),633,(.826,.896,1.))
 strip('Window seam',(-1.8,-4.7,2.46),(3.396,2.245),613)
 strip('Overhead soft box',(0,1.68,6.235),(3.41,5.568),534)
 strip('Frontal bounce',(1.67,6.33,1.697),(3.2,2.03),371,(1,.963,.878))
 fill=strip('Interior reflector',(0,0,1.2),(.798,.334),9.2,(1,.953,.887))
 fill.hide_render=True
 # Large flags keep the black finish and grazing reflections readable.
 dark=bpy.data.materials.new('Soft flag');dark.use_nodes=True
 p=dark.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(.009,.012,.016,1)
 for centre,sc in [((0,8.26,2.97),(8,.06,2.67)),((6.631,0,2.94),(.06,8.29,2.16)),
                       ((-5.261,0,2.01),(.04,6.8,1.931)),((0,-6.353,2.26),(6.8,.04,1.9))]:
    bpy.ops.mesh.primitive_cube_add(size=2,location=centre)
    flag=bpy.context.object
    flag.scale=sc;flag.data.materials.append(dark);flag.visible_camera=False
    flag.visible_shadow=False;flag.visible_diffuse=False
 camera=bpy.data.cameras.new('Product lens')
 cam=bpy.data.objects.new('Product lens',camera);scene.collection.objects.link(cam);scene.camera=cam
 camera.clip_start=.04
 folder=OUT/next((q[6:] for q in opts if q.startswith('--tag=')),'study')
 folder.mkdir(exist_ok=True,parents=True)
 # Continuous sweep behind the sitter. No hard horizon through a
 # cheek when comparing adjacent frames at eye height.
 import math
 points=[]
 for i in range(30):
    a=i/29*math.pi/2
    for k in (-1,1):points.append((k*6,-2.66-1.68*math.sin(a),.00021+1.68*(1-math.cos(a))))
 points.extend([(-6,-4.34,7),(6,-4.34,7)])
 studio=bpy.data.meshes.new('Graded cove')
 studio.from_pydata(points,[],[(i+1,i,i+2,i+3) for i in range(0,len(points)-2,2)],shade_flat=False)
 cove=bpy.data.objects.new('Graded cove',studio)
 scene.collection.objects.link(cove)
 cove.visible_shadow=False
 cove.visible_diffuse=False
 cove.data.materials.append(concrete)
 if '--pedestrian' in opts:
    import actors
    for g in groups:g.hide_render=True
    wide=scene.render.resolution_x
    tall=round(.756*wide)
    scene.render.resolution_x=tall;scene.render.resolution_y=wide
    shots=[
       ('portrait',14,(.674,1.451,1.618),(0,.035,1.539),89),
       ('profile',14,(-1.121,.526,1.715),(0,.053,1.601),85),
       ('full',14,(1.811,4.46,1.069),(0,0,.925),82),
       ('stroll',92,(-3.04,2.161,1.216),(0,.021,.945),60),
       ('run',164,(-3.421,-.376,.887),(0,.107,.92),55),
       ('kit',92,(1.771,-2.375,1.84),(0,.046,1.332),83),
       ('foot',92,(-1.201,1.946,.29),(0,.026,.26),68)
    ]
    wanted=next((q[8:].split(',') for q in opts if q.startswith('--views=')),[])
    # Narrow strips behind the actor give the profile a cool rim.
    strip('Nape',(-1.43,-.917,2.386),(.21,1.724),78,(.826,.949,1.))
    strip('Face',(.671,2.631,2.659),(1.79,1.094),48,(1,.943,.824))
    for name,t,loc,gaze,lens in shots:
       if wanted and name not in wanted:continue
       group,_=actors.actor('walker-'+str(t))
       cam.location=loc
       cove.rotation_euler.z=math.atan2(-loc[0],loc[1])
       camera.lens=lens
       scene.view_settings.exposure=-.731
       orient(cam,gaze)
       camera.dof.use_dof=True
       camera.dof.focus_distance=(cam.location-Vector(gaze)).length-.09
       camera.dof.aperture_fstop=10.4 if name in ('profile','portrait','foot') else 5.6
       scene.render.filepath=str(folder/(name+'.png'))
       bpy.ops.render.render(write_still=True)
       actors.remove(group)
    return
 cove.scale=(2,1.72,1.36)
 cove.visible_glossy=False
 for j,(m,b,t,p) in enumerate(units):
    for n,g in enumerate(groups):g.hide_render=n!=j
    for ob in groups[j].all_objects:
       if ob.parent is None:ob.location.x-=(j%5)*3.35;ob.location.y+=j//5*6.23
    if '--door' in opts:m.pivot.rotation_euler.z=1.149
    if '--left' in opts:m.leftPivot.rotation_euler.z=-1.149
    angles=[('front',(5.93,6.38,1.617),58),('rear',(-6.83,-5.68,1.912),56),('side',(10.97,.022,1.13),63),('wheel',(0,0,0),25)]
    if '--doors' in opts:
       angles=[('kerb',(-4.768,-1.661,1.259),37),('driver',(4.873,-1.231,1.327),38),('approach',(-3.981,8.132,1.817),47)]
       m.leftPivot.rotation_euler.z=-1.122
       m.pivot.rotation_euler.z=1.122
       fill.location=(0,.42,m.H-.152);orient(fill,(.2,.143,m.H*.5))
       fill.data.energy=4.331
    elif '--angles' not in opts:angles=angles[:1]
    if '--crew' in opts:angles.append(('drive',(2.27,1.316,1.334),49))
    if '--contacts' in opts:angles=[(name,(0,0,0),34)for name in ['latch','pull','release','rim','controls']]
    wanted=next((q[8:].split(',') for q in opts if q.startswith('--views=')),[])
    for name,campos,focal in angles:
       if wanted and name not in wanted:continue
       group=None
       if '--crew' in opts or '--contacts' in opts:
          import actors
          group,theta=actors.actor(m.id+'-'+('drive' if name=='controls' else name))
          m.pivot.rotation_euler.z=max(0.,theta)
          m.leftPivot.rotation_euler.z=min(0.,theta)
       fill.hide_render=name not in ('wheel','kerb','driver','drive')
       scene.view_settings.exposure=.427 if name=='wheel' else 0
       cam.location=campos
       orient(cam,(0,0,m.H*.487))
       camera.lens=focal*4.6/m.L
       if name in ('kerb','driver'):
          orient(cam,(.946 if name=='driver' else -.946,.257,m.H*.295+.349));camera.lens=focal
       if name=='drive':
          x,y,z=m.spec['eye']
          cam.location=(-.649,.084-z,y+.061);orient(cam,(x-.067,-z+.229,y-.16))
          camera.lens=26
          fill.data.energy=8.7
          fill.location=(x-.31,-z+.641,y+.038)
          orient(fill,(x,-z+.37,y-.276))
       if '--contacts' in opts:
          if name in ('latch','pull','release'):
             x,y,z=m.spec['handle' if name=='latch' else 'pull']
             a,h,b=m.spec['hinge']
             def loc(dx,dy,dz):
                return Vector((a+(x+dx-a)*cos(theta)+(z+dz-b)*sin(theta),
                   -b-(z+dz-b)*cos(theta)+(x+dx-a)*sin(theta),y+dy))
             target=loc(.028 if name=='latch' else -.053,.009,.004)
             cam.location=loc(*((.387,.176,-.163) if name=='latch' else (-.042,.15,-.373)))
             fill.location=loc(*((.235,.322,-.299) if name=='latch' else (-.321,.234,-.073)))
          elif name=='rim':
             x,y,z=m.spec['wheel']
             target=Vector((x+m.spec['wheelRadius']*.936,-z,y+.044))
             cam.location=target+Vector((.037,-.287,.19))
             fill.location=target+Vector((-.246,-.182,.299))
          else:
             x,y,z=m.spec['pull']
             target=Vector((x+.026,-z+.157,y-.061))
             if group:group.hide_render=True
             cam.location=target+Vector((-.214,-.158,.251))
             fill.location=target+Vector((-.113,-.162,.272))
          fill.hide_render=False
          fill.data.energy=7.6
          orient(fill,target)
          orient(cam,target)
          camera.lens=26
          camera.clip_start=.012
       if name=='wheel':
          x,y,z=m.spec['eye']
          cam.location=(x,-z,y+.026);orient(cam,(x,-z+1.7,y-.619))
          camera.lens=16
          fill.location=(x-.274,-z-.057,y+.071)
          orient(fill,(x-.18,-z+.47,y-.411))
       cove.rotation_euler.z=math.atan2(-cam.location.x,cam.location.y)
       scene.render.filepath=str(folder/(m.id+'-'+name+'.png'))
       bpy.ops.render.render(write_still=True)
       if group:actors.remove(group)

