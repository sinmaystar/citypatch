"""Quantify consecutive game captures at native resolution. A bright
one-frame excursion is a review cue, never proof of a rendering error.
Use the first component for large motion and the second for reversals.
"""
from pathlib import Path
from PIL import Image
import argparse,json,re
import numpy as np
ap=argparse.ArgumentParser()
ap.add_argument('folder',type=Path)
ap.add_argument('pattern')
ap.add_argument('--cut',type=int,default=48)
ap.add_argument('--output',default='flicker.json')
args=ap.parse_args()
files=sorted(args.folder.glob(args.pattern),key=lambda x:[int(n) if n.isnumeric() else n for n in re.split(r'(\d+)',x.name)])
assert len(files)>2
rows=[]
prev=last=None
for file in files:
    with Image.open(file) as src:
        y=np.asarray(src.convert('L'),np.int16)
    if prev is not None:
        assert prev.shape==y.shape
        delta=y-prev
        step=np.abs(delta)
        area=int((step>=args.cut).sum())
        row={'to':file.name,'frameLuma':round(float(y.mean()),4),'mean':round(float(step.mean()),4),'diff':area}
        if last is not None:
            blink=((last>args.cut)&(delta< -args.cut))|((last< -args.cut)&(delta>args.cut))
            row['spike']=int(blink.sum())
            row['spikeRatio']=round(float(blink.mean()),7)
            strip=blink[:y.shape[0]//32*32,:y.shape[1]//32*32].reshape(y.shape[0]//32,32,y.shape[1]//32,32).sum((1,3))
            z,x=np.unravel_index(strip.argmax(),strip.shape)
            row['peakBlock']=[int(x)*32,int(z)*32,int(strip[z,x])]
        rows.append(row)
        last=delta
    prev=y
summary={'n':len(files),'size':[int(y.shape[1]),int(y.shape[0])],'cut':args.cut,'median':float(np.median([p['mean'] for p in rows])),
    'max':max(rows,key=lambda p:p['mean']),'min':min(rows,key=lambda p:p['mean']),'spike':max(rows[1:],key=lambda x:x['spike'])}
print(json.dumps(summary,ensure_ascii=False))
(args.folder/args.output).write_text(json.dumps(dict(summary=summary,rows=rows),indent=2,ensure_ascii=False))
