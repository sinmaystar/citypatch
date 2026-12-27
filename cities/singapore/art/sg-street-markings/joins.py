"""Confirm OSM topology before adding missing one-way exit links.
Run index.mjs then joins.mjs, then this script from the project root.
Data © OpenStreetMap contributors, ODbL, same extract as cities/singapore/geo/bake.py.
"""
import base64, collections, gzip, json, pathlib
import numpy as np
import osmium
D=pathlib.Path('test/output/geo')
keys=np.fromfile(D/'lane-keys.i32','<i4')
n=int(keys[0])
ways=keys[2:2+6*n].reshape(-1,6)
rows=json.loads((D/'branch-keys.json').read_text())
by_key=collections.defaultdict(set)
for source,target,vertex in rows:
 for i in (abs(source)-1,target):
   by_key[tuple(ways[i,:4])].add(i)
def pos(a):
 return round((a.location.lon-103.882)*890320),round((1.275-a.location.lat)*884600)
paths=collections.defaultdict(list)
for o in osmium.FileProcessor(str(D/'city.osm.pbf')).with_locations():
 if not o.is_way() or not o.tags.get('highway') or len(o.nodes)<2:continue
 a,b=o.nodes[0],o.nodes[-1]
 if not a.location.valid() or not b.location.valid():continue
 reverse=o.tags.get('oneway')=='-1'
 if reverse:a,b=b,a
 candidates=by_key.get(pos(a)+pos(b))
 if not candidates:continue
 sequence=[c.ref for c in o.nodes]
 if reverse:sequence.reverse()
 for i in candidates:paths[i].append(sequence)
matches=[]
for start,target,vertex in rows:
 i=abs(start)-1
 # Several records may share endpoints. A match must be on an
 # interior OSM node, never just a proximity to a geometric crossing.
 if any(e[-1 if start>0 else 0] in p[1:-1] for e in paths[i] for p in paths[target]):
   matches.append([start,target,vertex])
table=np.array(matches,dtype='<i4').tobytes()
packed=base64.b64encode(gzip.compress(table,compresslevel=9,mtime=0)).decode()
pathlib.Path(__file__).with_name('joins.json').write_text(json.dumps(dict(count=n,bytes=packed),separators=(',',':'))+'\n')
print('Candidates',len(rows),'verified',len(matches),collections.Counter(int(ways[abs(i)-1,4]) for i,_,_ in matches))
print('Upper Serangoon',next((r for r in matches if r[0]==144645),None))
