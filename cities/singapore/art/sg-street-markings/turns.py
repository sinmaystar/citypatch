"""Directional OSM turn restrictions for Singapore ambient traffic.
Input is the original ODbL OSM extract used by cities/singapore/geo/bake.py + index.mjs.
Store directed way strands, never inferred restrictions at nearby nodes.
"""
import pathlib, collections, gzip, base64, json
import osmium as osm
import numpy as np

D=pathlib.Path('test/output/geo')
P=D/'city.osm.pbf'
table=np.fromfile(D/'lane-keys.i32','<i4')
n=int(table[0])
ways=table[2:2+6*n].reshape(-1,6)
def pos(a):
 return round((a.location.lon-103.882)*890320),round((1.275-a.location.lat)*884600)
def typ(h):
 if h in ('trunk','motorway'):return 16
 if h in ('primary','secondary','tertiary'):return 17
 if h.endswith('_link') or h in ('residential','unclassified','living_street','road','busway','bus_guideway'):return 18
 if h in ('service','construction','escape','raceway','bus_stop'):return 19
 return 0

stats=collections.Counter()
required=set()
restrictions=[]
for r in osm.FileProcessor(str(P),osm.osm.RELATION):
 if r.tags.get('type')!='restriction':continue
 rule=r.tags.get('restriction') or r.tags.get('restriction:motor_vehicle') or ''
 if not rule.startswith(('only_','no_')):continue
 prior=[m.ref for m in r.members if m.role=='from' and m.type=='w']
 after=[m.ref for m in r.members if m.role=='to' and m.type=='w']
 turns=[m.ref for m in r.members if m.role=='via' and m.type=='n']
 links=[m.ref for m in r.members if m.role=='via' and m.type=='w']
 if len(prior)!=1 or len(after)!=1 or not (turns or links):continue
 if prior==after and not links:
    stats['same edge']+=1
    continue
 group=prior+links+after
 exceptions=set((r.tags.get('except') or '').lower().split(';'))
 flags=int(rule.startswith('only_'))+2*int(bool(exceptions&{'psv','bus'}))+4*int(bool(exceptions&{'psv','taxi'}))
 required.update(group)
 restrictions.append((r.id,rule,group,turns[0] if turns else None,flags))

lookup=collections.defaultdict(list)
for i,row in enumerate(ways):
 if row[4]<=19:lookup[tuple(row[:5])].append(i)
paths={}
for o in osm.FileProcessor(str(P)).with_locations():
 if not o.is_way() or o.id not in required:continue
 if len(o.nodes)<2:continue
 a,b=o.nodes[0],o.nodes[-1]
 if not a.location.valid() or not b.location.valid():continue
 reverse=o.tags.get('oneway')=='-1'
 if reverse:a,b=b,a
 h=o.tags.get('highway','')
 ids=lookup.get(pos(a)+pos(b)+(typ(h),),[])
 if len(ids)!=1:continue
 paths[o.id]=(ids[0],a.ref,b.ref)

records=set()
for id,rule,group,via,flags in restrictions:
 if any(o not in paths for o in group):
    stats['unmapped']+=1
    continue
 legs=[paths[o] for o in group]
 common=[set(a[1:])&set(b[1:]) for a,b in zip(legs,legs[1:])]
 if len(common)==1 and via is not None:
    common[0]&={via}
 if any(len(c)!=1 for c in common):
    stats['ambiguous endpoint']+=1
    continue
 joints=[next(iter(c)) for c in common]
 signed=[]
 for j,(k,a,b) in enumerate(legs):
    if j:
       direction=1 if a==joints[j-1] else -1
    else:
       direction=1 if b==joints[j] else -1
    if j+1<len(legs) and (b if direction>0 else a)!=joints[j]:break
    signed.append((k+1)*direction)
 if len(signed)!=len(legs):
    stats['disconnected']+=1
    continue
 records.add((flags,*signed))
 stats[rule]+=1
 if set(i for i,_,_ in legs)&{126491,126505,225271,225274,249575,249529,49213,65654,65686}:
    print(id,rule,signed)
rows=[]
for r in sorted(records,key=lambda a:(abs(a[-2]),a[-2],a[-1],len(a),a)):
 rows.append((len(r)-1)*8+r[0]);rows.extend(r[1:])
blob=gzip.compress(np.array(rows,dtype='<i4').tobytes(),compresslevel=9,mtime=0)
data=dict(ways=n,rules=len(records),bytes=base64.b64encode(blob).decode())
pathlib.Path(__file__).with_name('turns.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
print(len(records),len(blob),stats)

