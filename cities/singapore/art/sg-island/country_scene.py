"""National LoD scene. Each road face and each survey edge retains a register key."""
import bpy
import numpy as np
import wire,mesh,finish
def index(me,name,data,location):
    field=me.attributes.new(name,'INT',location)
    field.data.foreach_set('value',data.reshape(-1).astype('i'))
def mute(name):
    coll=mesh.bucket(name)
    coll.hide_render=True;coll.hide_viewport=True
def populate(info,log,camera):
    sc=bpy.context.scene
    sc['survey_origin']='1.275 N / 103.882 E'
    sc['survey_rows']=info['rows']
    sc['survey_ways']=info['ways']
    sc['projection']='east = (lon-103.882) × 111290 | north = (lat-1.275) × 110575'
    finish.materials[-101]={'colour':[1.,1.,1.],'image':-1,'opacity':1.,'light':[0.,0.,0.],'r':.868,'m':0}
    roads=[]
    for name,c in zip(['Expressway','Arterial','Local road','Access','Footpath','Runway','Rail','Cycleway','Steps','Pier'],
               [(65,69,73),(71,75,79),(83,84,87),(103,102,97),(169,163,149),(106,108,109),
                (73,64,57),(131,65,52),(141,130,113),(128,125,112)]):
        m=bpy.data.materials.new(name)
        m.diffuse_color=(*((x/255.)**2.2 for x in c),1.)
        m.roughness=.825
        roads.append(m)
    ground=finish.shader('District terrain',0,-101)
    group='Land relief'
    ts=0
    for path in sorted(wire.folder.glob('base_????_????.npz')):
        with np.load(str(path)) as arrays:
            p,q,col=arrays['points'],arrays['faces'],arrays['colour']
        name='Land %d  %d'%(p[:,0].min()//2048,p[:,1].min()//2048)
        me=mesh.newmesh(name,p,q)
        me.materials.append(ground);mesh.paint(me,col)
        me.polygons.foreach_set('use_smooth',np.ones(len(q),dtype=bool))
        mesh.linked(name,me,group)
        ts+=len(q)
    log('terrain',ts,'faces')
    extra=0
    for path in sorted(wire.folder.glob("border_?.npz")):
        with np.load(str(path)) as arrays:
            p,q,col=arrays['points'],arrays['faces'],arrays['colour']
        name='Johor Strait and archipelago / '+path.stem[-1]
        me=mesh.newmesh(name,p,q);me.materials.append(ground);mesh.paint(me,col)
        me.polygons.foreach_set('use_smooth',np.ones(len(q),dtype=bool))
        ob=mesh.linked(name,me,'Context / beyond playable survey')
        ob["Description"]="40–160 m terrain derived from Terrarium and ESA WorldCover 2021 RGBNIR"
        extra+=len(q)
    log('neighbouring land',extra,'faces')
    hidden='Survey / original building outlines'
    submerged='Ways / tunnels and covered passages'
    links='Ways / streets, paths and rail'
    point_cloud='Survey / stops, crossings, individual trees'
    for name in (hidden,submerged,point_cloud):mute(name)
    count=ways=0
    for rec,a in wire.load('network'):
        kind=rec['tag'];title='Block '+rec.get('key','')
        if kind=='plans':
            me=bpy.data.meshes.new(title)
            me.vertices.add(len(a['p'])//3);me.vertices.foreach_set('co',a['p'])
            me.edges.add(len(a['id']));me.edges.foreach_set('vertices',a['q'].astype('i'))
            me.update();index(me,'Footprint',a['id'],'EDGE')
            ob=mesh.linked(title+' / original plan',me,hidden)
            ob['footprints']=rec['plots'];count+=rec['plots']
        elif kind in ('links','subsurface'):
            me=mesh.newmesh(title,a['p'].reshape(-1,3),a['q'].reshape(-1,3))
            for mat in roads:me.materials.append(mat)
            me.polygons.foreach_set('material_index',a['code'].astype('i'))
            index(me,'Way',a['id'],'FACE')
            mesh.uvmap(me,a['uv'].reshape(-1,2)[a['q']])
            ob=mesh.linked(title+' / '+kind,me,links if kind=='links' else submerged)
            ob['ways']=rec['ways'];ways+=rec['ways']
        elif kind=='survey':
            names=['Bus stops','Traffic signals','Crossings','Stations','Trees']
            label=names[rec['type']-24]
            me=bpy.data.meshes.new(label);me.vertices.add(len(a['p'])//3)
            me.vertices.foreach_set('co',a['p'])
            me.update();mesh.linked(label,me,point_cloud)
    log('read',ways,'mapped ways and',count,'original plans')
    assert count==info['rows'] and ways==info['ways']
    for title,station in [('Changi', [15401,3369,-8766,11290,0,-9444,32]),
        ('Downtown',[-2404,1336,-2048,-3593,0,-861,29]),
        ('Reservoirs',[-11024,7305,-13035,-7920,8,-8437,33]),
        ('Harbour',[-7580,4062,7893,-7769,0,977,30]),
        ('East Coast',[9185,2807,1239,4069,0,-4521,35]),
        ('Orchard',[-4732,987,-1989,-5616,21,-3371,29]),
        ('West',[-27354,8170,2097,-21823,25,-8091,34]),
        ('Marina',[-2943,421,-1973,-2878,10,-1011,26]),
        ('Woodlands',[-16307,4742,-23092,-11376,0,-17748,31]),
        ('Punggol',[5658,3916,-20872,-3166,13,-11890,31])]:
        camera(title,station)
