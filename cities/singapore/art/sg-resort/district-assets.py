"""Export a national aerial shot selection, in final saved object names.
No renders and no writes to project files. Run Blender --background -t 1
--python cities/singapore/art/sg-resort/district-assets.py after changing the source .blends.
"""
from pathlib import Path
import bpy,math,json,sys
folder=Path(__file__).resolve().parent
blends=folder.parents[3]/'test/sg-build-output/resort'
sites=[
 ('Marina Bay Sands',-2376,-954,2,1.148),
 ('Financial District',-3400,-860,2,0),
 ('South Beach',-3000,-2250,2,0),
 ('Singapore Flyer',-2100.59375,-1593.40625,2,.663),
 ('ArtScience Museum',-2540.76,-1226.89,2,0),
 ('Supertree Grove',-2011,-768,2,0),
 ('Cooled Conservatories',-1900,-1000,2,0),
 ('Jewel Changi Airport',11986.86,-9412.2,0,-.40362),
 ('Changi Airside',11986.86,-9412.2,0,-.40362),
 ('The Helix',-2391,-1393,0,0),
 ('NS Square 2026',-2594,-1461,2,-math.pi/8)]
for a in json.loads((folder/'island-survey.json').read_text()).values():
    sites.append((a['name'],a['X'],a['Z'],0,0))

def choose(o):
    k=o.name
    if k=='Jewel / south entrance forecourt':return True
    if k.startswith(('unit load device ','electric tow tug ','luggage dolly ','apron mast ')):return False
    if o.type!='MESH' or o.hide_render:return False
    if k.startswith(('Central district /','Changi context /','Context /','Simulation ','Cabin /','Left gate /','Right gate /','Rain /','Support /','Cabins /','CarLights /','Carbody /')):return False
    if k.startswith(('Jewel / primary','Grove /','ArtScience /','Terminal / T1 arrivals','Land / T1','Skytrain / rubber','Water / free','Observatory /','OCBC Skyway /','Flower Dome /','Cloud Forest /','NS Square /','The Helix /','Raffles Avenue /')):return o.get('Detail range',0)==0 or o.get('Detail range',0)>=440
    if k.startswith(('Stores /','Glass /','Lamps /','Jet /','Axles /')):return False
    if ' / Jet / ' in k or ' / Axles / ' in k:return True
    if 'Detail range' not in o:return False
    return o['Detail range']==0 or o['Detail range']>=800

out={'projection':'Blender to Blender. For each named mesh keep its existing object matrix, pre-multiply by Translation(xyz) @ Rotation(yaw, Z). Unparent. Preserve shared mesh data. Never add Context, Changi context, Central district or hidden objects.','units':'metres and radians','sites':[]}
for name,x,z,y,yaw in sites:
    f=blends/(name+'.blend')
    if not f.is_file():continue
    bpy.ops.wm.open_mainfile(filepath=str(f),load_ui=False,use_scripts=False)
    chosen=[o for o in bpy.context.scene.objects if choose(o)]
    tris=sum(2*p.loop_total-4 for o in chosen for p in o.data.polygons)//2
    # Placed airplanes in Changi Airside already reference the same mesh
    # data. The optional proxies are for the national view only. Never
    # add a proxy as a visible object. Substitute the mesh in place.
    proxy={}
    for o in chosen:
        if ' / Jet / ' in o.name or ' / Axles / ' in o.name:
            other=o.name.split(' / ',1)[-1][:-1]+'0'
            if other in bpy.data.objects:proxy[o.name]=other
    entry=dict(file=f.name,xyz=[x,-z,y],yaw=yaw,triangles=tris,objects=sorted(o.name for o in chosen),proxy=proxy)
    if name=='Jewel Changi Airport':
        entry['extraReplacements']=[59817,59818,59828,59830,59832]
        if any('Crowne Plaza and Jewel Wing' in obj.name for obj in chosen):
            entry['extraReplacements']+= [59815,59821]
    out['sites'].append(entry)
    print(f.stem,len(chosen),'objects',tris,'triangles',flush=True)
target=folder/'district-assets.json'
tmp=target.with_suffix('.new')
tmp.write_text(json.dumps(out,indent=1,ensure_ascii=False)+'\n')
tmp.replace(target)
