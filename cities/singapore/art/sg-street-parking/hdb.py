"""HDB open-data surface lot register, projected SVY21 → our metre grid.
Data source d_23f946fa557947f93a8043bbef41dd09 on data.gov.sg.
The position given by HDB can refer to a gantry rather than a centroid.
"""
from survey import *
import json
from pyproj import Transformer
from urllib.request import urlopen
DATASET='d_23f946fa557947f93a8043bbef41dd09'
API='https://data.gov.sg/api/action/datastore_search?resource_id='+DATASET+'&limit=5000'
def register():
 cache=D/'hdb-parking.json'
 if not cache.exists():
  raw=urlopen(API,timeout=30).read()
  if not json.loads(raw).get('success'):raise ValueError('No HDB data')
  cache.write_bytes(raw)
 q=json.loads(cache.read_text())['result']
 if len(q['records'])!=q['total']:raise ValueError('Incomplete HDB register')
 project=Transformer.from_crs('EPSG:3414','EPSG:4326',always_xy=True)
 output=[]
 for d in q['records']:
   if d['car_park_type']!='SURFACE CAR PARK':continue
   lon,lat=project.transform(float(d['x_coord']),float(d['y_coord']))
   output.append((sh.Point(*ll(lon,lat)),d['car_park_no'],d['address'],d['type_of_parking_system']=='ELECTRONIC PARKING'))
 return output
if __name__=='__main__':
 h=register()
 print(len(h),h[:4])

