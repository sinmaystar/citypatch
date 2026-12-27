"""Link editable Singapore tree meshes to any Blender scene."""
from pathlib import Path
import bpy
LIBRARY=Path(__file__).resolve().with_name('Grove.blend')
class Grove:
    def __init__(self,kinds=(0,1,3,7,14,15,16,20,22,23,29),link=True):
        ids=list(dict.fromkeys(kinds))
        with bpy.data.libraries.load(str(LIBRARY),link=link) as (_,used):
            used.objects=['SG Grove %02d'%k for k in ids]
        self.sources=dict(zip(ids,used.objects))
    def plant(self,kind,x,y,z,angle=0,s=1,h=None,collection=None):
        """x,y,z in game coordinates, metres. Angle in radians, +Y up.
        s and h multiply the unscaled width and height respectively.
        """
        template=self.sources[kind]
        target=collection or bpy.context.scene.collection
        obj=bpy.data.objects.new(template['species'],template.data)
        obj.location=(x,-z,y);obj.rotation_euler.z=angle
        obj.scale=(s,s,s if h is None else h)
        target.objects.link(obj)
        return obj
