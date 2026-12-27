"""Compile consecutive renders in take order, measure motion within each cut.
Run using a Python environment with OpenCV. Example
node test/sg-cinema.mjs silkA 1920 1
node test/sg-cinema.mjs silkB 1920 1 bridge
python3 test/sg-reel.py silkA silkB
"""
from pathlib import Path
import sys, json, os, math, subprocess, cv2 as cv, numpy as np
root=Path('test/output/sg-cinema')
runs=sys.argv[1:] or ['silkA']
base=root/runs[0]
stills=base/'frames'
stills.mkdir(exist_ok=True)
clips={}
for key in runs:
    report=json.loads((root/key/'report.json').read_text())
    if not clips:
        width,height=report['width'],report['height']
        assert width in (1920,3840)
    assert (report['width'],report['height'],report['interval'],report['errors'])==(width,height,1,[])
    for take in report['takes']:
        assert len(take['frames'])==take['n']
        clips[take['id']]=(root/key,take)
total=0
report=[]
cv.setNumThreads(2)
for id,(source,take) in clips.items():
    length=take['n']
    start=total
    l1=[]; flips=[]; jumps=[]; eyes=[]; diffs=[]
    prev=delta=None
    for i,f in enumerate(take['frames']):
        assert f['gl']==0 and i==f['i']
        if i: assert abs(f['t']-take['frames'][i-1]['t']-1/30)<.0001
        src=source/f'{id}-{i:03d}.jpg'
        path=stills/f'{total:05d}.jpg'
        if not path.exists() or not os.path.samefile(src,path):
            tmp=path.with_suffix('.tmp')
            os.link(src,tmp)
            tmp.replace(path)
        total+=1
        a=cv.imread(str(path),cv.IMREAD_REDUCED_GRAYSCALE_4 if width==1920 else cv.IMREAD_REDUCED_GRAYSCALE_8)
        assert a.shape==(270,480)
        a=cv.resize(a,(384,216),interpolation=cv.INTER_AREA).astype(np.float32)
        if prev is not None:
            curr=a-prev
            l1.append(float(np.abs(curr).mean()))
            jumps.append(float(abs(curr.mean())))
            eyes.append(float(math.dist(f['eye'],take['frames'][i-1]['eye'])))
            if delta is not None:
                rev=((np.minimum(abs(delta),abs(curr))>=34)&(np.sign(delta)!=np.sign(curr)))
                flips.append(float(rev.mean()*100))
            delta=curr
        prev=a
    def dist(col,offset=1):
        return [round(float(np.median(col)),4),round(max(col),4),int(np.argmax(col))+offset]
    row=dict(id=id,render=source.name,start=start,length=length,delta=dist(l1),bias=dist(jumps),rev=dist(flips,2),eye=dist(eyes))
    print(id,start,length,'change',row['delta'],'lift',row['bias'][1],'flip',row['rev'],'eye',row['eye'][1],flush=True)
    report.append(row)
assert len(clips)==18
print('frames',total,total/30,'seconds',flush=True)
(base/'reel.json').write_text(json.dumps(report,indent=1))
movie='gallery/Singapore'+('-4K' if width==3840 else '')+'.mp4'
subprocess.run(['ffmpeg','-v','error','-framerate','30','-i',str(stills/'%05d.jpg'),'-frames:v',str(total),
  '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
  '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-c:v','libx264','-crf','17' if width==3840 else '16','-threads','9','-preset','fast','-movflags','+faststart','-an','-y',movie],check=True)
stream=cv.VideoCapture(movie)
for n in range(total):
    ok,im=stream.read()
    assert ok and im.shape==(height,width,3)
    if n in {int(q['start']+q['length']/2) for q in report}:
        orig=cv.imread(str(stills/f'{n:05d}.jpg'))
        print(n,'psnr',round(cv.PSNR(im,orig),2))
        cv.imwrite(str(base/f'check-{n}.jpg'),im,[cv.IMWRITE_JPEG_QUALITY,97])
assert not stream.grab()
stream.release()

if width==3840:
    # Share a lightweight playback master. The original 4K encodes
    # every source frame, and both streams play the exact same edit.
    target='gallery/Singapore-HD.mp4'
    subprocess.run(['ffmpeg','-v','error','-framerate','30','-i',str(stills/'%05d.jpg'),'-frames:v',str(total),
     '-vf','scale=1920:1080:flags=lanczos:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
     '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
     '-c:v','libx264','-crf','17','-threads','7','-preset','fast','-movflags','+faststart','-an','-y',target],check=True)
    stream=cv.VideoCapture(target)
    for n in range(total):
        ok,im=stream.read()
        assert ok and im.shape==(1080,1920,3)
    assert not stream.grab()
    stream.release()
    Path(target).replace('gallery/Singapore.mp4')
    print('Verified two deliveries of',total,'frames')

