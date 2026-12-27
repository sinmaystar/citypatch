"""Bundle the verified Blender scenes, retaining their project paths."""
from pathlib import Path
import json, zipfile, os
base=Path('test/output/sg-release')
scenes=json.loads((base/'blender.json').read_text())
assert len(scenes)>=56
docs=['design/SG-BLENDER.md','design/SG-LANDMARKS.md','cities/singapore/geo/SOURCES.md','Singapore-Data.zip',
      'art/SOURCES.md','design/SG-RESORT.md','design/SG-CARS.md','design/SG-FISHING.md']
name=Path('CityPatch-Blender.zip')
tmp=base/('Blender-'+str(os.getpid())+'.zip')
with zipfile.ZipFile(tmp,'w',allowZip64=True) as z:
    z.write('design/SG-BLENDER.md','README.md')
    for item in docs: z.write(item)
    for script in sorted([*Path('art').rglob('*.py'), *Path('cities/singapore/art').rglob('*.py')]): z.write(script,compress_type=zipfile.ZIP_DEFLATED)
    for s in scenes:
        source=Path(s['source'])
        if s['linkedImages'] or s['linkedLibraries']:
            packed=Path(s['packed'])
            assert packed.stat().st_mtime>=source.stat().st_mtime
            z.write(packed,source.as_posix())
        else: z.write(source)
    z.writestr('Scenes.json',json.dumps([{k:v for k,v in s.items() if k not in ('linkedImages','linkedLibraries','packed')} for s in scenes],indent=2))
with zipfile.ZipFile(tmp) as z:
    assert len([n for n in z.namelist() if n.endswith('.blend')])==len(scenes)
    damaged=z.testzip()
    if damaged: raise RuntimeError(damaged)
tmp.replace(name)
print(name,len(scenes),'Blender projects',round(name.stat().st_size/2**20),'MiB')
