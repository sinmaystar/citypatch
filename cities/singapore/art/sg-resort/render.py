"""Cycles verification views, modelled from the same metre-space cameras as the client."""
from workshop import *

# Instanced imports of the same district canopy/leaf UVs used in-game.
def planting(jewel=False):
    shapes=out/'plants.json'
    data=json.loads(shapes.read_text()) if shapes.exists() else {}
    valley=data.pop('jewel',None)
    if not data or (jewel and not valley):
        raise RuntimeError('Run node cities/singapore/art/sg-resort/canopy.mjs before rendering the verification views')
    if jewel:data.update(valley)
    def texture(name,file,alpha=False):
        m=bpy.data.materials.new(name);m.use_nodes=True
        g=m.node_tree;links=g.links
        wall=g.nodes['Principled BSDF']
        sample=g.nodes.new('ShaderNodeTexImage')
        sample.image=bpy.data.images.load(str(folder.parents[3]/'art'/'sg-flora'/file),check_existing=True)
        sample.image.pack()
        tint=g.nodes.new('ShaderNodeVertexColor');tint.layer_name='Tint'
        mul=g.nodes.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY'
        mul.inputs[0].default_value=1.
        links.new(sample.outputs['Color'],mul.inputs[1]);links.new(tint.outputs['Color'],mul.inputs[2])
        links.new(mul.outputs[0],wall.inputs['Base Color'])
        wall.inputs['Roughness'].default_value=.69
        if alpha:
            test=g.nodes.new('ShaderNodeMath');test.operation='GREATER_THAN';test.inputs[1].default_value=.318
            links.new(sample.outputs['Alpha'],test.inputs[0]);links.new(test.outputs[0],wall.inputs['Alpha'])
            links.new(mul.outputs[0],wall.inputs['Emission Color'])
            wall.inputs['Emission Strength'].default_value=.172
        return m
    wood=texture('Rain tree • bark','bark.jpg')
    leaves=texture('Rain tree • articulated fronds','leaves.webp',True)
    def understorey(label,rough,speckle,vein=False):
        m=bpy.data.materials.new(label);m.use_nodes=True
        g=m.node_tree;wall=g.nodes['Principled BSDF']
        tint=g.nodes.new('ShaderNodeVertexColor');tint.layer_name='Tint'
        grain=g.nodes.new('ShaderNodeTexNoise')
        grain.inputs['Scale'].default_value=speckle
        grain.inputs['Detail'].default_value=3.2
        bump=g.nodes.new('ShaderNodeBump')
        bump.inputs['Distance'].default_value=.028 if vein else .049
        bump.inputs['Strength'].default_value=.19 if vein else .433
        g.links.new(grain.outputs['Fac'],bump.inputs['Height'])
        g.links.new(bump.outputs['Normal'],wall.inputs['Normal'])
        g.links.new(tint.outputs['Color'],wall.inputs['Base Color'])
        wall.inputs['Roughness'].default_value=rough
        if vein:
            g.links.new(tint.outputs['Color'],wall.inputs['Emission Color'])
            wall.inputs['Emission Strength'].default_value=.081
        return m
    if jewel:
        leaves3D=understorey('Broad-leaved plants',.363,36,True)
        stones=understorey('Volcanic cobbles',.796,24)
    coll=bpy.data.collections.new('Context / same planting as real-time')
    scene.collection.children.link(coll)
    for label,(xyz,uv,growth,tint,ix) in data.items():
        kind=int(label)
        mesh=bpy.data.meshes.new(('Forest Valley ' if jewel else 'SkyPark tree ')+label)
        pts=[(xyz[i],-xyz[i+2],xyz[i+1]) for i in range(0,len(xyz),3)]
        mesh.from_pydata(pts,[],[ix[k:k+3] for k in range(0,len(ix),3)])
        mesh.materials.append(wood);mesh.materials.append(leaves)
        if jewel:mesh.materials.append(leaves3D);mesh.materials.append(stones)
        for f in mesh.polygons:
            k=round(growth[f.vertices[0]*2+1])
            f.material_index=k if jewel else min(k,1)
            f.use_smooth=f.material_index!=1
        coords=mesh.uv_layers.new(name='UVMap')
        for l in mesh.loops:
            j=l.vertex_index*2
            coords.data[l.index].uv=(uv[j],uv[j+1])
        colors=mesh.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
        for j in range(len(pts)):
            rgb=tint[j*3:j*3+3]
            colors.data[j].color=(.636*rgb[0],.774*rgb[1],.696*rgb[2],1)
        mesh.update()
        def R(n):
            t=sin(n*213.7569)*7255.366
            return t-floor(t)
        for j,(idx,(x,y,z,k,w,h)) in enumerate(t for t in enumerate(palms) if t[1][3]==kind):
            i=idx if jewel else j
            ob=bpy.data.objects.new(('Forest • ' if jewel else 'Roof • ')+label+' • '+str(i),mesh)
            coll.objects.link(ob)
            ob.location=(x,-z,y);ob.scale=(w,w*(.85+.24*R(i+81)),h);ob.rotation_euler.z=R(i+kind*293)*tau
def render_context():
    planting()
    if '--isolated' in sys.argv:return
    ctx=Kit('Context / bay and street alignment',export=False)
    ctx.box(steel,0,-1.679,0,34000,.04,34000)
    ctx.box(pebble,0,-.66,990,6400,1.22,2450)
    site=[[-419,-386],[-281,-308],[-215,-278],[-98,-268],[-61,-274],
          [-29,-266],[31,-253],[59,-262],[86,-253],[119,-249],[154,-232],[211,-222],
          [335,-209],[413,-122],[-416,-94]]
    ctx.shaft(bone,site,-3.87,-.023,slate)
    ctx.box(grate,0,-.025,-43,1360,.031,24.55)
    for i in range(7):
        s=i*3.35-53.3
        for k in range(67):
            ctx.box(pearl,-326+k*10,-.004,s,3.6,.011,.082)
    ctx.finish()
def photography():
    world=scene.world=bpy.data.worlds.new('Humid equatorial morning')
    world.use_nodes=True
    nodes=world.node_tree.nodes;links=world.node_tree.links
    bg=nodes.get('Background')
    env=nodes.new('ShaderNodeTexSky')
    try: env.sky_type='MULTIPLE_SCATTERING'
    except TypeError: env.sky_type='NISHITA'
    env.sun_elevation=radians(47);env.sun_rotation=radians(132)
    env.sun_disc=False
    if hasattr(env,'air_density'):env.air_density=1.16
    if hasattr(env,'dust_density'):env.dust_density=1.14
    if hasattr(env,'ozone_density'):env.ozone_density=1.14
    links.new(env.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.138
    bpy.ops.object.light_add(type='SUN',location=(232,72,447))
    sun=bpy.context.object
    sun.rotation_euler=Vector((-.734,-.63,-1.08)).to_track_quat('-Z','Y').to_euler()
    sun.data.energy=3.724;sun.data.angle=.0477
    sun.data.color=(1,.947,.843)
    scene.render.engine='CYCLES';scene.render.threads_mode='FIXED';scene.render.threads=3
    full='--final' in sys.argv
    scene.render.resolution_x=2304 if full else 912;scene.render.resolution_y=scene.render.resolution_x*9//16
    scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG'
    scene.cycles.samples=20 if full else 4;scene.cycles.max_bounces=3
    scene.cycles.diffuse_bounces=2
    scene.cycles.use_denoising=True
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=.16
    scene.render.use_persistent_data=True
def camera(name,eye,aim,vertical):
    data=bpy.data.cameras.new(name);cam=bpy.data.objects.new(name,data)
    scene.collection.objects.link(cam);cam.location=to_blender(eye)
    cam.rotation_euler=(Vector(to_blender(aim))-cam.location).to_track_quat('-Z','Y').to_euler()
    data.lens=36*9/16/(2*tan(radians(vertical)*.5))
    data.clip_end=32000
    return cam
def photograph():
    render_context();photography()
    combos=[
      ('hull',(167,34,-542),(0,104,0),29),
      ('event',(-72,13,-322),(-49,9,-217),42),
      ('atrium',(-254,123,266),(-21,102,0),38),
      ('pools',(-194,239,-35),(-67,197,.6),29),
      ('infinitySteps',(-2.1,208.82,1.59),(-4,207.126,-1.705),51),
      ('infinityEdge',(-72.34,207.449,-12.67),(-57.263,207.263,-13.897),51),
      ('prow',(171,219,-59),(114,207.5,-8),24),
      ('front',(-12,94,-442),(-4,96,0),31),
      ('lobby',(-68,3.1,-63),(-90,31,0),56),
      ('esplanade',(-349,69,-473),(-55,64,-92),32),
      ('mall',(116,14,-246),(24,14,-205),41),
      ('aerial',(170,356,-397),(-61,53,-97),57),
    ]
    combo={k:camera(k,*a) for k,*a in combos}
    scene.camera=combo['hull']
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Marina Bay Sands.blend'),compress=True)
    shotList=next((s.split('=')[1].split(',') for s in sys.argv if s.startswith('--views=')),['hull','atrium','pools','mall'])
    for name in shotList:
        scene.camera=combo[name]
        scene.render.filepath=str(out/('cycles-'+name+'.png'))
        bpy.ops.render.render(write_still=True)

