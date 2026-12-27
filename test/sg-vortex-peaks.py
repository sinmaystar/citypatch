"""Check actual captured frames for high-energy flashes, with no re-render."""
import argparse, pathlib, json
import cv2, numpy as np
cv2.setNumThreads(2)
p=argparse.ArgumentParser()
p.add_argument('tag')
p.add_argument('--reference',action='store_true')
args=p.parse_args()
d=pathlib.Path('test/output/sg-rain')/args.tag
report=json.loads((d/'report.json').read_text())
metrics={}
for name,q in report['takes'].items():
    images=sorted(d.glob(name+'-[0-9][0-9][0-9].jpg'))
    prev=None; peak=0;star=0; peakframe=None; worst=0; result=[]
    for path in images:
        image=cv2.imread(str(path),0)
        h,w=image.shape
        y=image[:,round(w*.3):round(w*.7)]
        if prev is not None:
            # Nearly clipped highlights which appeared in one tick.
            delta=cv2.absdiff(prev,y)
            flash=((delta>78)&(np.maximum(prev,y)>219)).astype('uint8')
            large=cv2.erode(flash,np.ones((4,4),'uint8'))
            count=cv2.countNonZero(large)
            if count>peak:
                peak=count;peakframe=path.name
            # Count isolated, saturated samples separately. Mask out
            # the sky away from the waterfall when mounted on the floor.
            if name in ('day','night','rail','lip','below'):
                star=max(star,cv2.countNonZero((y>248).astype('uint8')))
            result.append([path.name,round(float(delta.mean()),3),count])
        prev=y
    peak_ratio=peak/y.size
    metrics[name]=dict(peak=peak,ratio=peak_ratio,peakframe=peakframe,stars=star,frames=result)
    print(name,len(images),'frames','peak flash area',peak,'at',peakframe,'over 248',star)
(d/'flash-check.json').write_text(json.dumps(metrics,indent=2))
if not args.reference:
    assert not report['errors'] and metrics and all(len(m['frames'])>=45 for m in metrics.values())
    assert all(m['ratio']<.00023 for m in metrics.values())

