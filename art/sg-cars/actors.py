"""Read world-space snapshots from test/sg-cars-profiles.mjs.
They are the captured skinning and hinge transforms, not replacement
posed bodies. Preserve the profile, finish IDs and lamp colour spaces.
"""
import bpy, gzip, json
from array import array
from functools import lru_cache
from skin import OUT

@lru_cache(None)
def textile(code,face=False):
    title={0:'Rubber',1:'Cotton twill',2:'Enamel',3:'Hardware',4:'Hide',5:'Lens',6:'Indicator',7:'Skin',10:'Hair',11:'Lash',12:'Eyes'}
    mat=bpy.data.materials.new('Walkwear • '+title.get(code,'Cloth'))
    mat.use_nodes=True
    shader=mat.node_tree.nodes.get('Principled BSDF')
    link=mat.node_tree.links.new
    def node(id,x,y):
        a=mat.node_tree.nodes.new('ShaderNode'+id)
        a.location.x=x;a.location.y=y
        return a
    def bind(name,value):
        if name in shader.inputs:shader.inputs[name].default_value=value
    albedo=node('Attribute',-420,440)
    albedo.attribute_name='Garment'
    link(albedo.outputs['Vector'],shader.inputs['Base Color'])
    bind('Roughness',{1:.732,2:.317,3:.246,4:.513,5:.184,7:.572,10:.473,11:.496,12:.159}.get(code,.485))
    bind('Metallic',{2:.213,3:.776}.get(code,0))
    bind('Specular IOR Level',.312 if code==7 else .273 if code==10 else .393)
    if code==7:
       bind('Subsurface Weight',.125)
       bind('Subsurface Scale',.00092)
       bind('Subsurface Radius',(1.,.434,.246))
    if code==7 and face:
       film=OUT.parent/'sg-people'/'Profile'/'skin.png'
       if film.exists():
          sample=node('Attribute',-1000,348)
          sample.attribute_name='Cornea'
          shade=node('TexImage',-640,717)
          shade.image=bpy.data.images.load(str(film),check_existing=True)
          link(sample.outputs['Vector'],shade.inputs['Vector'])
          link(shade.outputs['Color'],shader.inputs['Base Color'])
    if code==12:
       iris=node('Attribute',-1000,332)
       iris.attribute_name='Cornea'
       radius=node('VectorMath',-716,284)
       radius.operation='LENGTH'
       link(iris.outputs['Vector'],radius.inputs[0])
       ramp=node('ValToRGB',-420,281)
       cr=ramp.color_ramp
       cr.elements.remove(cr.elements[1])
       cr.elements[0].color=(.002,.0019,.0014,1.)
       for p,rgb in [(.234,(.002,.0019,.0014)),(.251,(.038,.016,.005)),(.464,(.064,.031,.012)),
                     (.548,(.017,.009,.004)),(.584,(.028,.014,.007)),(.61,(.218,.184,.167)),(.95,(.189,.131,.117))]:
           v=cr.elements.new(p);v.color=(*rgb,1.)
       link(radius.outputs['Value'],ramp.inputs['Fac'])
       link(ramp.outputs[0],shader.inputs['Base Color'])
       bind('Coat Weight',.4);bind('Coat Roughness',.093)
    if code in (1,4,7,10):
       coord=node('TexCoord',-978,-118)
       yarn=node('TexNoise',-761,-119)
       yarn.inputs['Scale'].default_value={1:964.,4:772.,7:1330.,10:1179.}[code]
       yarn.inputs['Detail'].default_value=2.23
       link(coord.outputs['Object'],yarn.inputs['Vector'])
       bump=node('Bump',-394,-143)
       bump.inputs['Strength'].default_value=.38 if code in (1,4) else .173
       bump.inputs['Distance'].default_value=.000291 if code in (1,4) else .000127
       link(yarn.outputs['Fac'],bump.inputs['Height'])
       link(bump.outputs['Normal'],shader.inputs['Normal'])
       bind('Sheen Weight',.092 if code==1 else .123 if code==10 else 0.)
    return mat
def triples(src):return list(zip(*[iter(src)]*3))
def actor(id):
    data=json.loads(gzip.decompress((OUT/'Profiles'/(id+'.gz')).read_bytes()))
    group=bpy.data.collections.new('Actual pose • '+id)
    bpy.context.scene.collection.children.link(group)
    for entry in data['sections']:
        label=entry['name']
        mesh=bpy.data.meshes.new(label)
        mesh.from_pydata(triples(entry['V']),[],triples(entry['indices']),shade_flat=False)
        codes=entry['jaw']
        materials={c:i for i,c in enumerate(sorted(set(codes)))}
        for code in materials:mesh.materials.append(textile(code,code==7 and bool(entry['focus'])))
        mesh.polygons.foreach_set('material_index',array('i',(materials[codes[v]] for v in entry['indices'][::3])))
        mesh.update()
        mesh.normals_split_custom_set_from_vertices(triples(entry['normals']))
        for label,source in [('Garment','C'),('Cornea','focus')]:
           if not entry[source]:continue
           attr=mesh.attributes.new(label,'FLOAT_VECTOR','POINT')
           attr.data.foreach_set('vector',array('f',entry[source]))
        obj=bpy.data.objects.new(entry['name'],mesh)
        group.objects.link(obj)
    return group,data['angle']
def remove(group):
    for o in list(group.objects):
        mesh=o.data
        bpy.data.objects.remove(o,do_unlink=True)
        bpy.data.meshes.remove(mesh)
    bpy.data.collections.remove(group)
