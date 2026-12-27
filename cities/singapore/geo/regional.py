"""Fetch contiguous verified PBF source fragments for shoreline context.
Only natural=coastline and inland waters within the atlas are needed.
OSM France mirror. Input data © OpenStreetMap contributors, ODbL 1.0.
"""
import subprocess,re,concurrent.futures,hashlib,pathlib,time
from pathlib import Path
D=Path('test/output/geo')
def regional(country='malaysia'):
 url=f'https://download.openstreetmap.fr/extracts/asia/{country}.osm.pbf'
 def curl(*args):
  return subprocess.check_output(['curl','-fsSL','--retry','3','--connect-timeout','22','--max-time','95',*args])
 md5=curl(url+'.md5').decode().split()[0]
 header=curl('-D','-','-r','0-127','-o','/dev/null',url).decode()
 total=int(re.search(r'bytes 0-127/(\d+)',header).group(1))
 chunk=2*1024*1024
 dest=D/(country+'.osm.pbf')
 if dest.exists() and hashlib.md5(dest.read_bytes()).hexdigest()==md5:return
 src=D/(country+'-'+md5);src.mkdir(exist_ok=True)
 def read(i):
  a=i*chunk;b=min(total,(i+1)*chunk)-1
  path=src/str(i)
  for t in range(4):
   if path.exists() and path.stat().st_size==b-a+1:return path
   print('Fetching',country,i,flush=True)
   try:curl('-r',str(a)+'-'+str(b),'-o',str(path),url)
   except subprocess.CalledProcessError:time.sleep(2+t*2)
  if path.exists() and path.stat().st_size==b-a+1:return path
  raise IOError('Missing fragment '+str(i))
 digest=hashlib.md5()
 temp=src/(country+'.tmp')
 print(country,md5,total,flush=True)
 with concurrent.futures.ThreadPoolExecutor(5) as pool,temp.open('wb') as f:
  for path in pool.map(read,range((total+chunk-1)//chunk)):
   data=path.read_bytes()
   digest.update(data);f.write(data)
 assert md5==digest.hexdigest()
 temp.replace(dest)
 print(dest,'verified',md5)
if __name__=='__main__':regional()
