"""Open each authored project independently, without running embedded scripts.
Blender -b --factory-startup --disable-autoexec -P test/sg-blend-check.py
"""
import bpy, pathlib, sys, json
root=pathlib.Path.cwd()
out=root/'test/output/sg-release'
def geometry():
    # Check every instantiated mesh. Unused datablocks may be purged on save.
    return {o.name:(o.type, o.data.name,len(o.data.vertices),len(o.data.polygons)) for o in bpy.context.scene.objects if o.type=='MESH'}

if '--unpacked' in sys.argv:
    # Check the contents of a clean extraction, with no symlinks to the source tree.
    archive=out/'reopened'
    rows=json.loads((archive/'Scenes.json').read_text())
    for row in rows:
        filename=archive/row['source']
        bpy.ops.wm.open_mainfile(filepath=str(filename),load_ui=False,use_scripts=False)
        scene=bpy.context.scene
        assert not any(not lib.packed_file for lib in bpy.data.libraries),filename
        assert not any(im.source in ('FILE','TILED','SEQUENCE') and im.filepath and not im.packed_file for im in bpy.data.images),filename
        assert len(scene.objects)==row['objects'] and len(bpy.data.meshes)==row['meshes'],filename
        assert len(bpy.data.lights)==row['lights'] and len(bpy.data.cameras)==row['cameras'],filename
        print('PORTABLE',filename.name,flush=True)
    print('Verified',len(rows),'packed projects',flush=True)
else:
    out.mkdir(exist_ok=True,parents=True)
    results=[]
    models=[root/'test/sg-build-output/Wave Bloom.blend']
    for rel in ['test/sg-build-output/resort','test/output/sg-heritage','test/output/sg-island','test/sg-fish-output']:
        models+=sorted((root/rel).glob('*.blend'))
    models+=sorted((root/'art').rglob('*.blend'))
    for file in models:
        bpy.ops.wm.open_mainfile(filepath=str(file),load_ui=False,use_scripts=False)
        images=[]
        for im in bpy.data.images:
            if im.source in ['FILE','SEQUENCE','TILED'] and not im.packed_file and im.filepath:
                path=pathlib.Path(bpy.path.abspath(im.filepath))
                images.append([path.name,path.is_file(),im.users])
        scene=bpy.context.scene
        record=dict(source=str(file.relative_to(root)),objects=len(scene.objects),meshes=len(bpy.data.meshes),
           lights=len(bpy.data.lights),cameras=len(bpy.data.cameras),linkedImages=images,linkedLibraries=len(bpy.data.libraries))
        if images or record['linkedLibraries']:
            original=geometry()
            target=out/'models'/record['source']
            target.parent.mkdir(parents=True,exist_ok=True)
            bpy.context.preferences.filepaths.save_version=0
            if record['linkedLibraries']:
                bpy.ops.file.pack_libraries()
            bpy.ops.file.pack_all()
            bpy.ops.wm.save_as_mainfile(filepath=str(target),compress=True,copy=True)
            bpy.ops.wm.open_mainfile(filepath=str(target),load_ui=False,use_scripts=False)
            assert len(bpy.context.scene.objects)==record['objects']
            fresh=geometry()
            assert fresh==original,(len(original),len(fresh),list(set(original)-set(fresh))[:20])
            if record['meshes']!=len(bpy.data.meshes):
                print('SAVE',file.name,record['meshes'],'to',len(bpy.data.meshes),len(fresh),'mesh objects unchanged',flush=True)
                record['meshes']=len(bpy.data.meshes)
            still_external=[im.name for im in bpy.data.images if im.source in ('FILE','SEQUENCE','TILED') and im.filepath and not im.packed_file]
            assert not still_external,still_external
            assert all(lib.packed_file for lib in bpy.data.libraries)
            record['packed']=str(target.relative_to(root))
        results.append(record)
        (out/'blender.json').write_text(json.dumps(results,indent=1))
        print('CHECK',file.name,record['objects'],'images',len(images),'missing',len([i for i in images if not i[1]]),flush=True)
        assert record['objects'] and record['meshes']
    print('Opened',len(results),'editable scenes')
    
