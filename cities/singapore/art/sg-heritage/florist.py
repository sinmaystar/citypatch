"""Install the game's instance transforms in the small standalone shop."""
import json
import numpy as np
from pathlib import Path
import bpy

def botanicals(h,f,path):
    if not path.exists():
        raise FileNotFoundError('Run node cities/singapore/art/sg-heritage/botanicals.mjs to export the petals first.')
    rows=json.loads(path.read_text())
    def point(x,y,z):
        return np.array(f.p(x,z,y))
    basis=np.array([point(1,0,0),point(0,1,0),point(0,0,1)])-point(0,0,0)
    # Batch each species in a separate object by placement: the shop rack,
    # trays and working table can be inspected or hidden independently.
    mats={}
    for row in rows:
        key=(row['r'],row['b'])
        if key not in mats:
            m=bpy.data.materials.new('Petal tint' if row['c'] else 'Counter finish')
            m.use_nodes=True
            sh=m.node_tree.nodes['Principled BSDF']
            node=m.node_tree.nodes.new('ShaderNodeVertexColor')
            node.layer_name='Tint'
            node.location=(-660,350)
            m.node_tree.links.new(node.outputs['Color'],sh.inputs['Base Color'])
            sh.inputs['Metallic'].default_value=key[1]
            sh.inputs['Roughness'].default_value=key[0]
            if row['c']:
                sh.inputs['Subsurface Weight'].default_value=.088
                sh.inputs['Subsurface Scale'].default_value=.00083
            mats[key]=m
        v=np.array(row['p']).reshape(-1,3)
        c=np.array(row['c']).reshape(-1,3) if row['c'] else np.array(row['base'])
        i=np.array(row['index']).reshape(-1,3)
        poses=np.array([a[0] for a in row['transforms']]).reshape(-1,4,4)
        tints=np.array([a[1] for a in row['transforms']])
        p=(np.matmul(v,poses[:,:3,:3])+poses[:,3:4,:3]) @ basis+point(0,0,0)
        idx=i+np.arange(len(p))[:,None,None]*len(v)
        rgba=np.ones((*p.shape[:2],4),dtype='f')
        rgba[:,:,:3]=tints[:,None,:]*c
        me=bpy.data.meshes.new(row['name'])
        me.vertices.add(p.size//3)
        me.vertices.foreach_set('co',p.ravel().astype('f'))
        me.loops.add(idx.size)
        me.loops.foreach_set('vertex_index',idx.ravel().astype('i'))
        me.polygons.add(idx.size//3)
        me.polygons.foreach_set('loop_start',np.arange(0,idx.size,3,dtype='i'))
        me.polygons.foreach_set('use_smooth',np.ones(idx.size//3,dtype=bool))
        me.update(calc_edges=True)
        color=me.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
        color.data.foreach_set('color',rgba.ravel())
        me.materials.append(mats[key])
        ob=bpy.data.objects.new('Live • '+row['name'],me)
        h.group.objects.link(ob)
        ob['instances']=len(p)
        ob['band']=3

