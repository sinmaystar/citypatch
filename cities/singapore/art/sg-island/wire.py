"""Stream time-of-capture geometry and surface attributes, never screen pixels."""
import struct, json
from pathlib import Path
import numpy as np
folder=Path('test/output/sg-island')
types={'Float32Array':'<f4','Float64Array':'<f8','Int16Array':'<i2','Uint8Array':'u1',
       'Uint8ClampedArray':'u1','Uint32Array':'<u4','Int8Array':'i1','Uint16Array':'<u2'}
def load(name):
    with (folder/(name+'.wire')).open('rb') as source:
        while True:
            header=source.read(4)
            if not header: return
            rec=json.loads(source.read(struct.unpack('<I',header)[0]))
            data={}
            for key,kind,n in rec.pop('fields'):
                arr=np.fromfile(source,dtype=types[kind],count=n)
                if len(arr)!=n: raise IOError('Incomplete geometry in '+name)
                data[key]=arr
            yield rec,data
if __name__=='__main__':
    import sys
    seen=set()
    for m,arr in load(sys.argv[1]):
        if m['tag']=='mesh':
            if (m['kind'],m['id']) in seen: continue
            seen.add((m['kind'],m['id']))
            print(m['kind'],m['id'],m['key'],m['N'],[(k,a.dtype.str,len(a)//m['N'],round(float(a.min()),3),round(float(a.max()),3)) for k,a in arr.items() if k not in ('p','matrices','i','n')])
        elif m['tag']=='layers':print(m)
