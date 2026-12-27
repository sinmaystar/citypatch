# Read-only 1080p/2160p 4x4 Bayer dropout screen. Motion-agnostic, so
# confirm hot spots visually. Natural detail can also trigger this.
# Run from citypatch with test/output/geo/env/bin/python test/sg-cinema-grid.py test/output/sg-cinema/silkA/frames [test/output/.../sheetB]
import cv2 as cv, numpy as np, pathlib,sys
cv.setNumThreads(1)
def test(f):
    a=cv.imread(str(f),cv.IMREAD_GRAYSCALE)
    h,w=a.shape
    a=a[:h//4*4,:w//4*4]
    p=a[:,::2].astype(np.int16)-a[:,1::2].astype(np.int16)
    s=cv.resize(p[::2]-p[1::2],(w//4,h//4),interpolation=cv.INTER_AREA)
    mean=cv.boxFilter(np.abs(s),cv.CV_32F,(18,18))
    mx,ml=cv.minMaxLoc(mean[9:-9,9:-9])[1::2]
    return int(mx),ml[0]*4+36,ml[1]*4+36
for arg in sys.argv[1:]:
    d=pathlib.Path(arg)
    count=0; flagged=0;peak=(0,'',0,0)
    for f in sorted(d.glob('*.jpg')):
        if not f.stem[-3:].isnumeric():continue
        n,x,y=test(f)
        peak=max(peak,(n,f.name,x,y))
        if n>=40:
            flagged+=1
            print(f,n,x,y,flush=True)
        count+=1
    print(d,'checked',count,'flagged',flagged,'peak',peak,flush=True)
