"""Fast, table-driven Blender mesh creation with preserved instancing."""
import bpy, numpy as np
from mathutils import Matrix
import finish
C=np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1]],dtype='f')
collections={}
def bucket(group):
    if group not in collections:
        layer=bpy.data.collections.new(group)
        bpy.context.scene.collection.children.link(layer)
        collections[group]=layer
    return collections[group]
def newmesh(title,p,tri):
    me=bpy.data.meshes.new(title)
    me.vertices.add(len(p))
    me.vertices.foreach_set('co',np.ascontiguousarray(p,dtype='f').reshape(-1))
    me.loops.add(tri.size)
    me.loops.foreach_set('vertex_index',np.ascontiguousarray(tri,dtype='i').reshape(-1))
    me.polygons.add(len(tri))
    me.polygons.foreach_set('loop_start',np.arange(0,tri.size,3,dtype='i'))
    me.update(calc_edges=True)
    return me
def foreground(me,tri,code,typ,i):
    labels,seq=np.unique(code,return_inverse=True)
    for k in labels:
        me.materials.append(finish.shader(typ,int(k),i))
    me.polygons.foreach_set('material_index',seq.reshape(-1).astype('i'))
def paint(me,color):
    # Store linear colours independently of the face finish. Small stone and
    # shutter surfaces remain editable with Blender's vertex-paint tools.
    tint=me.color_attributes.new('Pigment',type='FLOAT_COLOR',domain='POINT')
    rgba=np.ones((len(color),4),dtype='f')
    rgba[:,:3]=color
    tint.data.foreach_set('color',rgba.reshape(-1))
def uvmap(me,uv):
    attr=me.uv_layers.new(name='Metric setting out',do_init=False)
    attr.uv.foreach_set('vector',np.ascontiguousarray(uv,dtype='f').reshape(-1))
def tiled(xyz,tri,idx):
    uv=np.zeros((len(tri),3,2),dtype='f')
    select=(idx==7)|(idx==8)
    if not select.any():return None
    p=xyz[tri[select]]
    n=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0])
    n/=np.maximum(1e-12,np.linalg.norm(n,axis=1)[:,None])
    t=np.stack((n[:,1],-n[:,0],np.zeros(len(n),dtype='f')),axis=1)
    lens=np.linalg.norm(t,axis=1)
    t/=np.maximum(1e-12,lens[:,None])
    t[lens<.0001]=[1.,0.,0.]
    co=np.stack((t,np.cross(n,t)),axis=2)
    uv[select]=(p@co)/np.where(idx[select]==7,2.6,2.)[:,None,None]
    return uv
def linked(name,mesh,category):
    ob=bpy.data.objects.new(name,mesh)
    bucket(category).objects.link(ob)
    return ob
def add(m,a):
    name=m['key']
    typ=m['kind']
    if name.startswith('Pagoda Street • laid pavers'):typ='Herringbone'
    if name.endswith('herringbone brick'):typ='Mortar'
    verts=a['p'].reshape(-1,3).astype('f')
    xyz=verts[:,[0,2,1]]
    xyz[:,1]*=-1.
    n=m['N']
    faces=m['faceN']
    if 'i' in a: tri=a['i'][:3*faces].reshape(-1,3).astype('i')
    else:tri=np.arange(faces*3,dtype='i').reshape(-1,3)
    if (tri>=n).any() or not np.isfinite(xyz).all():raise ValueError(name)
    valid=(tri[:,0]!=tri[:,1])&(tri[:,0]!=tri[:,2])&(tri[:,1]!=tri[:,2])
    if not valid.all():tri=tri[valid]
    if not len(tri):return
    col=np.ones((n,3),dtype='f')
    if 'c' in a:
        col=a['c'].reshape(n,m['slots'])[:,:3].astype('f')
        if m['normalised'] and a['c'].dtype=='u1':col/=255.
        elif m['normalised'] and a['c'].dtype=='uint16':col/=65535.
    code=np.zeros(len(tri),dtype='i')
    tex=None
    if 'uv' in a:
        tex=a['uv'].reshape(-1,2)[tri]
    me=newmesh(name,xyz,tri)
    if 'trade' in a:
        trade=a['trade'].reshape(n,-1)
        col=trade[:,:3].astype('f')/255.
        code=trade[tri[:,0],3]
        tex*=.5
    elif 'finish' in a:
        code=a['finish'][tri[:,0]];tex=tiled(xyz,tri,code)
    elif 'surface' in a:
        code=a['surface'][tri[:,0]].round()
        tex=tiled(xyz,tri,np.where(np.isin(code,[12,13]),8,0))
    elif 'duxton' in a:
        attr=a['duxton'].reshape(-1,3)
        code=np.rint(attr[tri[:,0],2]).astype('i')
        tex=attr[tri,:2]
    elif 'station' in a:
        anchor=a['station'].reshape(-1,4)
        cross=a['section'].reshape(-1,4)
        code=np.rint(anchor[tri[:,0],3]).astype('i')
        along=anchor[:,0]
        across=np.where(anchor[:,3]==8,anchor[:,2],cross[:,0])
        tex=np.stack((along*.152,across*.653),axis=1)[tri]
        pal=np.array([[.198,.111,.071],[.145,.067,.038],[.774,.762,.68],[.36,.344,.301],
           [.439,.49,.512],[.044,.048,.053],[.137,.142,.127],[.81,.761,.558],[.216,.113,.074],
           [.531,.519,.463],[.364,.039,.013],[.386,.218,.097],[.489,.454,.408]])
        kind=anchor[:,3].round().astype('i')
        col=pal[np.where((kind>=0)&(kind<len(pal)),kind,2)]
    elif 'coverClass' in a:
        t=a['coverClass'].reshape(n,-1).astype('f')
        t=t[tri].mean(axis=1)
        code=np.where(t[:,3]>101,3,np.where(t[:,2]>116,2,np.where(t[:,1]>117,1,0)))
        tex=xyz[tri,:2]*np.take([.366,.456,.275,.491],code)[:,None,None]
        me.polygons.foreach_set('use_smooth',np.ones(len(tri),dtype=bool))
    elif 'roadData' in a:
        rd=a['roadData'].reshape(n,-1)
        code=np.floor(rd[tri[:,0],3])
        tex=rd[tri,:2]
        tex[code>=4]*=.63
        attr=me.attributes.new('Clearance','FLOAT','POINT')
        attr.data.foreach_set('value',np.ascontiguousarray(rd[:,2],dtype='f'))
    elif 'swatch' in a:
        code=a['swatch'][tri[:,0]]
        me.polygons.foreach_set('use_smooth',np.ones(len(tri),dtype=bool))
    elif 'growth' in a:
        code=np.clip(np.rint(a['growth'].reshape(n,-1)[tri[:,0],1]),0,2)
    if tex is not None:uvmap(me,tex)
    if typ=='Herringbone':
        # Match the physical joints to the game's rounded bevels. Faces
        # are deliberately split across the flat top and the sloped edge.
        me.polygons.foreach_set('use_smooth',np.zeros(len(tri),dtype=bool))
    paint(me,col)
    foreground(me,tri,code,typ,m['id'])
    # A single bough, window or roof can appear many times. Keep a single
    # underlying mesh and the original hierarchical world matrices.
    tr=a['matrices'].reshape(-1,4,4).transpose(0,2,1)
    transforms=C@tr@C.T
    for j,matrix in enumerate(transforms):
        ob=linked(name,me,typ)
        ob.matrix_world=Matrix(matrix.tolist())
        if 'tints' in a and typ in ('Terraced shophouses','Trees and gardens'):
            ob.color=(*a['tints'][j*3:j*3+3],1.)
        ob['source']=name
    return me
