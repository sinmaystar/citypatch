"""Optional HDB source files. See SOURCES.md for licences and identifiers."""
from pathlib import Path
import json,subprocess
D=Path('test/output/geo')
def fetch(name,code):
 link='https://api-open.data.gov.sg/v1/public/api/datasets/d_'+code+'/poll-download'
 data=json.loads(subprocess.check_output(['curl','-fsSL','--max-time','30',link]))['data']
 if 'url' in data:
  subprocess.run(['curl','-fsSL','--max-time','70',data['url'],'-o',str(D/name)],check=True)
  print(name,(D/name).stat().st_size)
 else:print(data.get('status'))
if __name__=='__main__':
 fetch('hdb.csv','17f5382f26140b1fdae0ba2ef6239d2f')
 fetch('hdb.geojson','16b157c52ed637edd6ba1232e026258d')
