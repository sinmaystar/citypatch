"""Compact metadata matched to existing 125 mm SG road centrelines.

Source: the same OpenStreetMap extract as cities/singapore/geo/bake.py. The result is
indexed against that build; no source geometry or geodetic data are edited.
"""
import pathlib, gzip, base64, collections, json
import osmium
import numpy as np
D=pathlib.Path('test/output/geo')
table=np.fromfile(D/'lane-keys.i32','<i4')
nf,np0=map(int,table[:2])
ways=table[2:2+nf*6].reshape((-1,6))
points=table[2+nf*6:].reshape((-1,3))
lookup=collections.defaultdict(list)
for i,row in enumerate(ways):
 if row[4]<=18: lookup[tuple(row[:4])].append(i)
nodes={tuple(row[:2]):i for i,row in enumerate(points) if row[2] in (25,26)}
info=np.zeros((4,nf),np.uint8)
turns=np.zeros((2,nf),'<u2')
mark=np.zeros(np0,np.uint8)
arrow_table={():0}
stats=collections.Counter()
actions={'through':1,'left':2,'right':4,'slight_left':8,'slight_right':16,
         'merge_to_left':32,'merge_to_right':64,'reverse':128,'sharp_right':4,'sharp_left':2}
def number(s):
 try:return int(s)
 except (ValueError,TypeError):return 0
def arrows(key):
 if not key:return 0
 row=[]
 for lane in key.split('|'):
   code=0
   for s in lane.split(';'):code|=actions.get(s.strip().lower(),0)
   row.append(code)
 if not any(row):return 0
 return arrow_table.setdefault(tuple(row),len(arrow_table))
def loc(o):
 return round((o.location.lon-103.882)*890320),round((1.275-o.location.lat)*884600)
for o in osmium.FileProcessor(str(D/'city.osm.pbf')).with_locations():
 t=o.tags
 h=t.get('highway')
 if not h:continue
 if o.is_node() and h in ('traffic_signals','crossing'):
   i=nodes.get(loc(o))
   if i is None:continue
   crossing=t.get('crossing');paint=t.get('crossing:markings')
   controlled=crossing in ('traffic_signals','pedestrian_signals') or t.get('crossing:signals')=='yes' or t.get('crossing_ref')=='pelican'
   if h=='traffic_signals':controlled=True
   if crossing in ('no','unmarked','informal') or paint=='no':kind=4
   elif crossing=='zebra' or paint=='zebra' or t.get('crossing_ref')=='zebra':kind=1
   elif paint=='lines':kind=3
   elif controlled or paint in ('dots','dashes'):kind=2
   elif paint=='yes' or crossing in ('marked','uncontrolled'):kind=1
   else:kind=0
   mark[i]=kind+8*int(controlled)
   stats['nodes']+=1;stats['crossing_'+str(int(mark[i]))]+=1
 elif o.is_way() and h not in ('service','track','cycleway','footway','path','pedestrian','steps','construction','bus_stop','corridor','raceway'):
   if len(o.nodes)<2:continue
   a,b=o.nodes[0],o.nodes[-1]
   if not a.location.valid() or not b.location.valid():continue
   reverse=t.get('oneway')=='-1'
   if reverse:a,b=b,a
   indices=lookup.get(loc(a)+loc(b))
   if not indices:
      stats['unused']+=1;continue
   n=number(t.get('lanes'))
   i=indices[0] if len(indices)==1 else min(indices,key=lambda i:abs(int(ways[i,5])-(n*32+11)))
   if len(indices)>1:stats['ambiguous']+=1
   speed=number(t.get('maxspeed'))
   if 10<=speed<=100:info[0,i]=speed
   forward=number(t.get('lanes:forward'))
   back=number(t.get('lanes:backward'))
   one=t.get('oneway') in ('yes','true','1','-1') or h=='motorway'
   if one:forward=n;back=0
   elif n and forward:back=back or max(0,n-forward)
   elif n and back:forward=forward or max(0,n-back)
   elif n and n%2==0:forward=back=n//2
   a=arrows(t.get('turn:lanes:forward'))
   b=arrows(t.get('turn:lanes:backward'))
   if reverse:a,b=b,a
   if not a and one:a=arrows(t.get('turn:lanes'))
   info[1,i]=min(15,forward)+16*min(15,back)
   # Retain the trunk versus motorway distinction. Singapore's
   # named Highways include at-grade streets with traffic lights.
   road_class=32 if h=='motorway' else (16 if h=='trunk' else 0)
   info[2,i]=min(15,n)+road_class
   if road_class:stats[h]+=1
   if number(t.get('lanes:bus'))>0 or t.get('bus:lanes','').startswith('designated'):
      # Reserve the four low bits for the LTA lane type and side.
      # A single unsigned lane with no conditional uses normal bus hours.
      when=t.get('lanes:bus:conditional') or t.get('busway:left:conditional') or ''
      rule=2 if '23:00' in when else 1
      if not one and (number(t.get('lanes:bus'))==2 or t.get('busway:right')=='lane'):
         rule+=4
      info[3,i]=rule
      stats['bus_rule_'+str(rule)]+=1
   turns[0,i]=a;turns[1,i]=b
   stats['ways']+=1
   if a or b:stats['turns']+=1
   if info[3,i]:stats['bus']+=1
   if info[0,i]:stats['speed']+=1
   if info[1,i]:stats['lanes']+=1
data=turns.tobytes()+info.tobytes()+mark.tobytes()
packed=base64.b64encode(gzip.compress(data,compresslevel=9,mtime=0)).decode()
out=dict(ways=nf,points=np0,arrows=list(arrow_table),bytes=packed)
pathlib.Path(__file__).with_name('lanes.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print(stats)
print(len(data),'bytes compressed and encoded to',len(packed),'lane combinations',len(arrow_table))

