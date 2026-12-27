"""Conservative visual matches to the two HDB releases used in cities/singapore/geo/housing.py.

Reuse that module's street naming rules and the parent bake's spatial matches.
Store no household records or postal addresses. Public block ID, construction
year, level count and a commercial flag select a fascia and typology.
"""
from pathlib import Path
import csv, json, re, struct, sys, collections, base64

sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'geo'))
from read_sg import *
from housing import norm

with (D/'housing').open('rb') as fp:
    blocks,extra=pickle.load(fp)
official=json.loads((D/'hdb.geojson').read_text())['features']
data=[f['properties'] for f in official]
areas=project([shapely.from_geojson(json.dumps(f['geometry'])).wkb for f in official])
block_tree=shapely.STRtree(areas)
by_address={(r['blk_no'],norm(r['street'])):r for r in csv.DictReader((D/'hdb.csv').open())}
votes=collections.defaultdict(Counter)
matched={}
def add(t,outline,idx):
    if not outline.is_valid:outline=shapely.make_valid(outline)
    hits=block_tree.query(outline)
    if not len(hits) or outline.area<55:return
    overlaps=shapely.area(shapely.intersection(areas[hits],outline))
    j=hits[np.argmax(overlaps)]
    if overlaps.max()<.48*min(areas[j].area,outline.area) or overlaps.max()<.31*outline.area:return
    prop=data[j]
    code,number=prop['ST_COD'],prop['BLK_NO']
    street=norm(t.get('addr:street',''))
    if (number,street) in by_address:votes[code][street]+=1
    if idx in blocks or idx<0:matched[idx]=(j,outline,street)
for idx,(k,t,b) in enumerate(vectors()):
    if k=='A' and t.get('building') and (idx in blocks or t.get('addr:street')):
        add(t,project([b])[0],idx)
for idx,(t,b) in enumerate(extra):
    add(t,shapely.from_wkb(b),-idx-1)
best={}
for code,v in votes.items():
    road,n=v.most_common(1)[0]
    if n/sum(v.values())>.65:best[code]=road
def ring_key(a):
    return ((int(a[0,0])*73856093)^(int(a[0,1])*19349663)^(int(a[1,0])*83492791)^(int(a[1,1])*37935191)^(len(a)*937619))&0xffffffff
rows={}
for idx,(j,g,s) in matched.items():
    prop=data[j]
    number=prop['BLK_NO']
    road=best.get(prop['ST_COD'])
    r=by_address.get((number,road))
    if not r or r['residential']!='Y':continue
    if int((blocks[idx] if idx>=0 else extra[-idx-1][0])['building:levels'])!=int(r['max_floor_lvl']):continue
    V=re.fullmatch(r'([0-9]+)([A-Z]?)',number)
    if not V:continue
    block=int(V[1])+1024*(ord(V[2])-64 if V[2] else 0)
    year=max(0,min(255,int(r['year_completed'])-1940))
    floor=int(r['max_floor_lvl'])+(128 if r['commercial']=='Y' or r['market_hawker']=='Y' else 0)
    elements=shapely.simplify(g,.21,preserve_topology=False)
    for poly in (elements.geoms if hasattr(elements,'geoms') else [elements]):
        if not hasattr(poly,'exterior') or poly.area<100:continue
        a=np.rint(np.asarray(poly.exterior.coords)[:-1]*8).astype('int32')
        if len(a)<3:continue
        key=ring_key(a)
        value=(block,year,floor)
        if key in rows and rows[key]!=value:rows[key]=None
        else:rows[key]=value
out=bytearray()
for k,val in sorted(rows.items()):
    if val:out.extend(struct.pack('<IHBB',k,*val))
print('matched HDB footprints',len(out)//8,'size',len(out))
Path('cities/singapore/art/sg-build/estates.js').write_text('// OSM contributors • ODbL 1.0, HDB • Singapore Open Data Licence. Regenerate via estates.py.\n'+
    "export const blocks='"+base64.b64encode(out).decode()+"'\n")
