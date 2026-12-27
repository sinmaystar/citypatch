"""Plot survey geometry used by the interactive model and offline build."""
import json
from PIL import Image,ImageDraw,ImageFont
import pathlib
root=pathlib.Path('test/output/sg-street/pinnacle')
s=json.load((root/'osm.json').open())
def xy(x,z):return round(3.4*(x+4664)),round(3.4*(z+374))
im=Image.new('RGB',(922,1300),'white')
d=ImageDraw.Draw(im)
def lab(x,z,str,color='black'):
 d.text(xy(x,z),str,font=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',12),fill=color,anchor='mm')
def pts(f):return [xy(*p) for p in zip(f['pts'][::2],f['pts'][1::2])]
for f in s['w']:
 if f['type']<19:d.line(pts(f),'#c9d6de',int(3.4*f['h']))
for f in sorted(s['b'],key=lambda f:f['h']):
 if f['bot']>=100:continue
 d.polygon(pts(f),('#f19472' if f['h']==150 else '#90ada0' if f['i']==145379 else '#96dafa' if f['bot'] else '#dfd2c1'),'#826f6b')
for f in s['w']:
 if f['type']>=19:d.line(pts(f),'#258e4a',1)
 if -4634<f['x']<-4420:
  lab(f['x'],f['z'],str(f['i']),'#21754f' if f['type']>=19 else '#627491')
for f in s['b']:
 if f['bot']>=100:continue
 lab(f['x'],f['z'],str(f['i']),'#9c460e')
im.save(root/'plan.png')

