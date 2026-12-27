"""Assemble the same local craft models at their signed world transforms.
Keep meshes linked within an airport apron. No screen backdrops or proxy
neighbourhoods enter the surveyed scene.
"""
from pathlib import Path
import bpy,json
import numpy as np
from mathutils import Matrix,Vector
import mesh,wire

source=Path('test/sg-build-output/resort')
maps=Path(__file__).resolve().parent.parent/'sg-resort'

def install(info,log):
    directory=json.loads((maps/'district-assets.json').read_text())
    removed=set(info['skip']) | set(info.get('replaced',[]))
    checks=[]
    for key in ('finance','beach'):
        data=json.loads((maps/(key+'-register.json')).read_text())
        drops=set(data['remove'])
        absent=drops-removed
        if absent:
            raise ValueError('Unreplaced survey towers '+str(sorted(absent)))
        checks.append((data['file'],len(drops)))
    log('verified OSM substitutions',checks)
    report={}
    for segment in directory['sites']:
        path=(source/segment['file']).resolve()
        proxies=segment.get('proxy',{})
        extra=set(segment.get('extraReplacements',[]))
        if extra-removed:raise ValueError('Unreplaced '+path.name+' '+str(extra-removed))
        names=segment['objects']
        keys=list(dict.fromkeys(names+list(proxies.values())))
        title=path.stem
        anchor=Matrix.Translation(segment['xyz'])@Matrix.Rotation(segment['yaw'],4,'Z')
        group=mesh.bucket('Landmarks / '+title)
        group['Projection']=directory['units']
        group['Source assembly']=path.name
        with bpy.data.libraries.load(str(path),link=False) as (src,dest):
            bad=set(keys)-set(src.objects)
            if bad:raise ValueError(path.name+' missing '+str(bad))
            dest.objects=list(keys)
        obmap=dict(zip(keys,dest.objects))
        for name in names:group.objects.link(obmap[name])
        bpy.context.view_layer.update()
        # Capture current transforms before removing any parent relationship.
        poses={name:obmap[name].matrix_world.copy() for name in names}
        points=[]
        triangles=0
        for name in names:
            ob=obmap[name]
            if ob.type!='MESH':raise ValueError((path,name,ob.type))
            ob.parent=None
            ob.animation_data_clear()
            ob.matrix_world=anchor@poses[name]
            ob['asset']=title;ob['description']=name
            ob.hide_render=False;ob.hide_viewport=False
            if name in proxies:
                original=obmap[proxies[name]]
                ob.data=original.data
                ob['prototype']=proxies[name]
            points.extend(tuple(ob.matrix_world@Vector(p)) for p in ob.bound_box)
            triangles+=len(ob.data.loops)-2*len(ob.data.polygons)
        p=np.array(points)
        bbox=np.round([p.min(axis=0),p.max(axis=0)],3)
        if not np.isfinite(bbox).all():raise ValueError(path.name+' bounds')
        report[title]=dict(objects=len(names),triangles=triangles,proxies=len(proxies),
                         envelope=bbox.tolist(),file=path.name)
        log(title,len(names),'objects',triangles,'triangles',bbox.tolist())
    bpy.context.view_layer.update()
    for image in bpy.data.images:
        if image.source=='FILE' and image.users and not image.packed_file:
            if not Path(bpy.path.abspath(image.filepath)).is_file():raise ValueError(image.filepath)
            image.pack()
    (wire.folder/'landmarks.json').write_text(json.dumps(report,indent=2))
    return report

