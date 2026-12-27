"""Match HDB blocks to OSM by intersection. Reject ambiguous street/block pairs."""
from read_sg import *
import csv,json,re,collections
def norm(s):
 table=dict(zip('Road Street Boulevard Avenue Crescent Drive Close Place North South Central Heights Upper Lane Terrace Jalan Circle Lorong Market Common Gardens Court Walk View Park East West Bukit Square Tanjong Kampong New Industrial Reservoir Mount'.upper().split(),'RD ST BLVD AVE CRES DR CL PL NTH STH CTRL HTS UPP LANE TER JLN CIRCLE LOR MKT CRES GDNS CT WALK VIEW PK EAST WEST BT SQ TG KG NEW IND RESERVOIR MT'.split()))
 return ' '.join(table.get(x,x) for x in re.findall(r'[A-Z0-9]+',s.upper()))
def housing():
 bykey={(r['blk_no'].upper(),norm(r['street'])):r for r in csv.DictReader((D/'hdb.csv').open())}
 fs=json.loads((D/'hdb.geojson').read_text())['features']
 props=[f['properties'] for f in fs]
 pol=project([shapely.from_geojson(json.dumps(f['geometry'])).wkb for f in fs])
 tree=shapely.STRtree(pol)
 blocks=collections.defaultdict(set)
 for p in props:blocks[p['ST_COD']].add(p['BLK_NO'])
 byroad=collections.defaultdict(set)
 for b,s in bykey:byroad[s].add(b)
 # Learn street-code concordance from *actual addresses*, never guess solely from a block number.
 votes=collections.defaultdict(Counter)
 used=set()
 matches={}
 for i,(k,t,b) in enumerate(vectors()):
  if k!='A' or 'building' not in t:continue
  a=project([b])[0]
  if a.area<55:continue
  js=tree.query(a)
  if not len(js):continue
  if not a.is_valid:a=shapely.make_valid(a)
  areas=shapely.area(shapely.intersection(pol[js],a))
  for j,d in zip(js,areas):
   if d>25 and d>.1*pol[j].area:used.add(j)
  j=js[np.argmax(areas)]
  if areas.max()<.48*min(pol[j].area,a.area) or areas.max()<.31*a.area:continue
  p=props[j];s=norm(t.get('addr:street',''))
  if (p['BLK_NO'],s) in bykey:votes[p['ST_COD']][s]+=1
  matches[i]=j
 concordance={}
 for c,v in votes.items():
  s,num=v.most_common(1)[0]
  if num>sum(v.values())*.65 and (num>=2 or len(blocks[c])<=3):concordance[c]=s
 def record(j):
  p=props[j];num,s=p['BLK_NO'],concordance.get(p['ST_COD'])
  r=bykey.get((num,s))
  if not r:return {}
  return {'building:levels':r['max_floor_lvl'],'building':'apartments' if r['residential']=='Y' else 'parking' if r['multistorey_carpark']=='Y' else 'commercial'}
 info={i:record(j) for i,j in matches.items() if record(j)}
 extra=[]
 for j,g in enumerate(pol):
  if j not in used and g.area>80 and record(j):
   extra.append((record(j),g.wkb))
 print('HDB records',len(pol),'street codes matched',len(concordance),'of',len(blocks),'footprints identified',len(matches),'floor records',len(info),'extra blocks',len(extra))
 with (D/'housing').open('wb') as f:pickle.dump((info,extra),f)
if __name__=='__main__':housing()
