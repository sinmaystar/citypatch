from PIL import Image
from pathlib import Path
import gzip,shutil
D=Path('test/output/geo')
tmp=D/'sg-complete.gz'
with tmp.open('wb') as raw,gzip.GzipFile(fileobj=raw,mode='wb',compresslevel=6,mtime=0,filename='') as f:
 for name in ['depth','class']:f.write(Image.open(D/(name+'.png')).tobytes())
 shutil.copyfileobj((D/'vector.bin').open('rb'),f)
tmp.replace('cities/singapore/survey.bin.gz')
with open('cities/singapore/geo/distant.gz','wb') as raw,gzip.GzipFile(fileobj=raw,filename='',mode='wb',mtime=0,compresslevel=6) as f:
 for name in ['aerial','footprints']:f.write(Image.open(D/(name+'.png')).tobytes())
