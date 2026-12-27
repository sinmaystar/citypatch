"""A small Cycles asset library for the Singapore streets and parks.
Generate with node art/sg-flora/grove.mjs, then Blender --background
--factory-startup --python art/sg-flora/grove.py. Scripts use repository paths.
"""
from pathlib import Path
import bpy,json,numpy as np
root=Path(__file__).resolve().parent
src=root.parents[1]/'test/output/sg-street/grove'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
names={0:'Samanea I',1:'Samanea II',2:'Dipterocarp',3:'Foxtail palm',4:'Fern',
5:'Hedge',7:'Alocasia',8:'Sapling',9:'Forest floor',13:'Emergent',14:'Veteran',
15:'Coconut',16:'Sea almond',17:'Pandanus',19:'Casuarina',20:'Licuala',
22:'Syzygium',23:'Spider lily',24:'Sedge',25:'Thalia',26:'Lotus pads',
27:'Water lily',28:'Willow',29:'Heliconia',30:'Traveller palm'}
def material(name,source=None,leaf=False):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    g=mat.node_tree; n=g.nodes; link=g.links.new
    bs=n.get('Principled BSDF')
    bs.location=(160,280)
    bs.inputs['Roughness'].default_value=.51 if leaf else .76
    if bs.inputs.get('Specular IOR Level'):bs.inputs['Specular IOR Level'].default_value=.256 if leaf else .228
    shade=n.new('ShaderNodeVertexColor');shade.layer_name='Patina';shade.location=(-670,-60)
    color=shade.outputs[0]
    if source:
        tex=n.new('ShaderNodeTexImage')
        tex.image=bpy.data.images.load(str(root/source),check_existing=True)
        if not tex.image.packed_file:tex.image.pack()
        tex.location=(-790,373)
        mix=n.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
        mix.location=(-339,295)
        link(color,mix.inputs[1]);link(tex.outputs[0],mix.inputs[2]);color=mix.outputs[0]
        if not leaf:
            bump=n.new('ShaderNodeBump');bump.location=(-131,-65)
            bump.inputs['Strength'].default_value=.326
            bump.inputs['Distance'].default_value=.044
            link(tex.outputs[0],bump.inputs['Height']);link(bump.outputs[0],bs.inputs['Normal'])
    link(color,bs.inputs['Base Color'])
    out=n.get('Material Output');out.location=(1210,274)
    final=bs.outputs[0]
    if leaf:
        translucent=n.new('ShaderNodeBsdfTranslucent');translucent.location=(159,-443)
        link(color,translucent.inputs['Color'])
        mix=n.new('ShaderNodeMixShader');mix.location=(558,245)
        mix.inputs[0].default_value=.225
        link(final,mix.inputs[1]);link(translucent.outputs[0],mix.inputs[2])
        final=mix.outputs[0]
        if source:
            clear=n.new('ShaderNodeBsdfTransparent');clear.location=(486,474)
            mask=n.new('ShaderNodeMath');mask.operation='GREATER_THAN'
            mask.location=(-351,613);mask.inputs[1].default_value=.399
            link(tex.outputs['Alpha'],mask.inputs[0])
            matte=n.new('ShaderNodeMixShader');matte.location=(923,265)
            link(mask.outputs[0],matte.inputs[0]);link(clear.outputs[0],matte.inputs[1]);link(final,matte.inputs[2])
            final=matte.outputs[0]
    link(final,out.inputs['Surface'])
    return mat
mats=[material('SG • bark','bark.jpg'),material('SG • frond scars','palm.webp'),
      material('SG • leaf clusters','leaves.webp',True),material('SG • folded leaflets',None,True)]
def values(a,n):return np.ascontiguousarray(a.reshape(-1),dtype=n)
for i,(n,fc) in json.loads((src/'index.json').read_text()).items():
    tag=int(i)
    with (src/(i+'.bin')).open('rb') as f:
        def read(ncol):
            return np.fromfile(f,'<f4',count=n*ncol).reshape(n,ncol)
        co,no,albedo,uv,growth=read(3),read(3),read(3),read(2),read(2)
        tri=np.fromfile(f,'<u4').reshape(-1,3)
    assert len(tri)==fc
    co=co[:,[0,2,1]].copy();co[:,1]*=-1
    no=no[:,[0,2,1]].copy();no[:,1]*=-1
    bark=growth[:,1]<.5;palm=bark&(growth[:,1]>.213);leaf=~bark&(growth[:,1]<1.5)
    mat=np.select([palm,bark,leaf],[1,0,2],default=3).astype(np.int32)
    # Palm cortex wraps on a slight rise to break identical longitudinal seams.
    u,v=uv[palm,0],uv[palm,1]
    uv[palm,0]=u+.141*np.sin(v*2.82)+.229*v
    uv[palm,1]=v+.012*np.cos(u*6.283)+.009*np.sin(v*4.727)
    albedo[leaf]*=[.846,.925,.792]
    albedo[palm]*=.814
    stalk=bark&(growth[:,1]>.181)&~palm
    albedo[stalk]*=[.874,1.203,.587]
    # The browser lights the two sides independently. Cycles needs each
    # geometric face in the hemisphere of its authored split normal.
    A,B,C=(co[tri[:,j]] for j in range(3))
    wrong=np.sum(np.cross(B-A,C-A)*no[tri].mean(axis=1),axis=1)<0
    tri[wrong]=tri[wrong][:,[0,2,1]]
    name='SG Grove %02d'%tag
    mesh=bpy.data.meshes.new(name+' • '+names[tag])
    mesh.from_pydata(co.tolist(),[],tri.tolist())
    mesh.update()
    for m in mats:mesh.materials.append(m)
    mesh.polygons.foreach_set('material_index',values(mat[tri[:,0]],'i'))
    mesh.polygons.foreach_set('use_smooth',np.ones(fc,dtype=bool))
    mesh.normals_split_custom_set_from_vertices(no.tolist())
    layer=mesh.uv_layers.new(name='Atlas')
    layer.data.foreach_set('uv',values(uv[tri],'f'))
    c=mesh.color_attributes.new(name='Patina',type='FLOAT_COLOR',domain='POINT')
    c.data.foreach_set('color',values(np.column_stack((albedo,np.ones(n))),'f'))
    obj=bpy.data.objects.new(name,mesh)
    obj['species']=names[tag];obj['kind']=tag;obj['height']=float(co[:,2].max())
    obj['span']=float(np.ptp(co[:,:2],axis=0).max())
    scene.collection.objects.link(obj)
    obj.asset_mark()
    obj.asset_data.description=names[tag]+' • Singapore urban landscape • %.1f m'%obj['height']
    col=list(names).index(tag)
    obj.location=(34*(col%5),34*(col//5),0)
    print(name,names[tag],round(obj['height'],2),round(obj['span'],2))
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Grove.blend'),compress=True)
