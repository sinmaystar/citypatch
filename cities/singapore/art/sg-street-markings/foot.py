"""Pedestrian access and original intersections. Use the same PBF, with
lane-keys.i32 prepared by index.mjs. Data © OpenStreetMap contributors.
No online queries or additional geometry downloads are needed at runtime.
"""
from pathlib import Path
from collections import defaultdict, Counter
import json, gzip, base64, struct
import numpy as np, osmium
D=Path('test/output/geo')
buf=np.fromfile(D/'lane-keys.i32','<i4')
n=int(buf[0])
ways=buf[2:2+n*6].reshape(-1,6)
def pos(v):
    return round((v.location.lon-103.882)*890320),round((1.275-v.location.lat)*884600)
index=defaultdict(list)
for i,(x,z,u,v,t,w) in enumerate(ways):
    if t in (18,19,20):index[(x,z,u,v)].append(i)
rank=bytearray(n)
usage=Counter()
links={}
stats=Counter()
for obj in osmium.FileProcessor(str(D/'city.osm.pbf')).with_locations():
    if not obj.is_way() or len(obj.nodes)<2:continue
    h=obj.tags.get('highway')
    if h not in ('footway','path','pedestrian','steps','living_street','track','cycleway',
                  'service','bridleway') and obj.tags.get('man_made')!='pier':continue
    t=obj.tags
    if t.get('foot',t.get('access')) in ('no','private','use_sidepath','customers','agricultural','delivery','permit','military','forestry'):continue
    if t.get('indoor') in ('yes','room','corridor') or t.get('area')=='yes':continue
    if t.get('oneway:foot','no') not in ('no','false','0'):continue
    if not (obj.nodes[0].location.valid() and obj.nodes[-1].location.valid()):continue
    a,b=pos(obj.nodes[0]),pos(obj.nodes[-1])
    if a==b and t.get('man_made')=='pier':continue
    rev=t.get('oneway')=='-1'
    key=b+a if rev else a+b
    kind=19 if h=='service' else 18 if h=='living_street' else 20
    matches=[i for i in index.get(key,[]) if not rank[i] and ways[i,4]==kind]
    if not matches:continue
    i=matches[0]
    if not all(v.location.valid() for v in obj.nodes):continue
    rank[i]=5 if h in ('living_street','service') else 4 if h in ('track','cycleway','bridleway') else 3 if h=='steps' else 2 if t.get('footway')=='crossing' else 1
    seq=[(v.ref,*pos(v)) for v in obj.nodes]
    if rev:seq.reverse()
    links[i]=seq
    usage.update(v[0] for v in seq)
    stats[h]+=1
# Restore OSM nodes removed by the city simplifier. At a true intersection
# the ways share a reference. Two paths crossing on different decks do not.
rows=bytearray()
joins=0
for i,path in sorted(links.items()):
    rest=[(x,z) for ref,x,z in path[1:-1] if usage[ref]>1]
    if not rest:continue
    rows.extend(struct.pack('<IH',i,len(rest)))
    x0,z0=path[0][1:]
    for x,z in rest:
        rows.extend(struct.pack('<ii',x-x0,z-z0))
        x0,z0=x,z
        joins+=1
binary=rank+rows
data={'count':n,'bytes':base64.b64encode(gzip.compress(binary,compresslevel=9,mtime=0)).decode()}
Path(__file__).with_name('foot.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
print('Ways',len(links),'vertices',len(usage),'junctions',joins,'bytes',len(data['bytes']),stats)
