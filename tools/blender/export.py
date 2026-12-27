"""Export a self-contained CityPatch place from the currently open edit scene."""
import bpy
from pathlib import Path
import sys


def export_glb(output):
    path = Path(output).resolve()
    if path.suffix != '.glb':
        raise ValueError('Give a .glb destination')
    path.parent.mkdir(exist_ok=True, parents=True)
    if abs(bpy.context.scene.unit_settings.scale_length - 1.0) > 1e-6:
        raise ValueError('Work at 1 Blender unit per metre and apply object scale')
    for obj in bpy.context.scene.objects:
        if obj.type not in ('MESH', 'EMPTY', 'CAMERA', 'LIGHT'):
            raise ValueError(f'Convert {obj.name} to a static mesh before export')
    result = bpy.ops.export_scene.gltf(
        filepath=str(path), export_format='GLB', use_active_scene=True,
        export_yup=True, export_apply=True, export_animations=False,
        export_skins=False, export_morph=False, export_cameras=False,
        export_lights=False, export_extras=False, export_materials='EXPORT',
        export_image_format='AUTO', export_draco_mesh_compression_enable=False,
        export_texcoords=True, export_normals=True,
    )
    if 'FINISHED' not in result or not path.is_file():
        raise RuntimeError('Blender did not finish exporting')
    print(f'GLB {path} · {path.stat().st_size:,} bytes')


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]
    if len(args) != 1:
        raise ValueError('Expected -- path/to/model.glb')
    export_glb(args[0])
