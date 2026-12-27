"""The joined frontage of 51, 49, 47 and 45 Pagoda Street.
Run from citypatch in Blender background mode with -t 3.
x toward South Bridge Road, b toward Temple Street, z up.
Only public massing, craft details and fixed counters live here.
The open leaf screens, painting, retail props and staff are game geometry.
"""
from pathlib import Path
import math,sys,random
sys.path.insert(0,str(Path(__file__).parent.resolve()))
from stonework import *
clear()
lot=House('Pagoda House')
f=lot.frame()
west=f.sub(0,0,-pi/2)
rng=random.Random(49345)
cream='f3ead45'
sill='e3d6b85'
cane='bd92543'
dark='412f233'
wood='7652353'
larch='9f764a3'
ink='302b27'
brass='ba925124'
verdigris='657f772'
frame='7350383'
bronze='7d6a482'
shadow='4a4e49'
pale='ece1c13'
shutter=['d3cca83','d8d2ad3','cac19c3','e3dbb83']
peach='d99f77'
darkpeach='b87956'
ridge='9155397'
copper='a675432'
glaze='23424a1'
lamp='ffeed04'
seams=[.027,5.919,10.636,15.138,20.444]
W,D=20.48,14.907
def cover():
 f.use(0,'Joined upper storey')
 # Bracketed eaves above a continuous recessed arcade. One upper storey
 # and an occupied loft instead of a third repetition of the louvres.
 f.box(peach,W/2,6.046,D/2,W,4.482,D)
 f.box('c1aa8f',W/2,3.722,D/2,W,.25,D)
 f.box('463b32',W/2,3.558,D/2,W-.13,.095,D-.159)
 f.box('ab8564',W/2,1.694,D-.12,W,3.936,.251)
 f.box('a37857',W-.096,1.76,D/2,.197,3.89,D)
 for x,y,w,h in [(.412,13.927,.831,1.894),(4.761,13.656,8.098,2.482),(14.127,13.823,12.635,2.144)]:
  f.box('997456',x,1.695,y,w,3.714,h)
 f.use(0,'Clay roof')
 f.taper(ridge,W/2,8.206,D/2,W+.14,2.202,D+1.471,W+.14,.192)
 f.box('6a4236',W/2,10.372,D/2,W+.277,.196,.321)
 f.box('6d5040',W/2,8.148,-.631,W+.184,.189,.326)
 for x in (0,W):
  f.taper(cream,x,8.152,D/2,.222,2.519,D+1.238,.222,.301)
 for v in (-1,1):
  f.use(1,'Capped party wall')
  f.rod(cream,(0,D/2,10.605),(0,D/2+v*(D/2+.615),8.305),.148,7)
  f.rod('8b4b33',(0,D/2,10.751),(0,D/2+v*(D/2+.615),8.46),.08,8)
  for x in (W,):
   f.rod('c8b28e',(x,D/2,10.628),(x,D/2+v*(D/2+.615),8.339),.111,7)
  f.use(2,'Task-fired clay rolls')
  for i in range(86):
   x=.228+i*.236
   f.rod(rng.choice(['b45f38','bb6b44','ac5b3d','b86947']),(x,D/2,10.437),(x,D/2+v*(D/2+.745),8.243),.052,6)
 f.use(1,'Rear service lane')
 for j in range(4):
  x=2.35+5.1*j
  for i in (-1,0,1):
   X=x+i*1.294
   f.box(glaze,X,5.761,D+.03,1.062,1.95,.064)
   f.box(cream,X,6.831,D+.076,1.211,.166,.161)
   f.box(cream,X,4.689,D+.07,1.211,.141,.189)
   for s in [-1,1]:f.box(cream,X+.549*s,5.73,D+.047,.086,1.969,.094)
  if j==1:continue
  f.box('b7b5ae',x+.658,4.611,D+.51,.826,.597,.457,.035)
  f.use(2,'Interior compressors')
  f.rod('555752',(x+.552,D+.724,4.61),(x+.552,D+.752,4.61),.217,12)
  for l in range(9):f.box('a8a9a5',x+.578,4.435+l*.045,D+.769,.465,.015,.019)
  f.use(1,'Rear service lane')
def cornice(p,w):
 for h,a,d,c in [(3.629,.149,.107,darkpeach),(3.788,.165,.206,cream),(3.916,.097,.263,sill),(4.107,.267,.084,peach),(4.274,.087,.158,sill),(7.125,.159,.12,cream),(7.263,.095,.195,cream),(7.931,.274,.211,sill),(8.055,.086,.315,cream)]:
  p.use(1,'Raked cornice')
  p.box(c,w/2,h,d*.49,w+.098,a,d)
 for j in range(int(w/.185)):
  u=.21+j*.185
  if u>=w-.102:break
  p.use(2,'Dentil blocks')
  p.box('ede1c65',u,7.79,.116,.064,.143,.129)
def windows(p,x,w,shade):
 s=shutter[shade%len(shutter)]
 p.use(1,'Cream louvre rails')
 p.box(ink,x,5.606,.026,w+.04,2.348,.065)
 p.box(glaze,x,5.614,.062,w-.081,2.177,.067)
 p.box(cream,x,4.432,.121,w+.197,.174,.255,.021)
 p.box(cream,x,6.798,.151,w+.214,.177,.33,.02)
 p.box(sill,x,4.286,.102,w-.158,.123,.177)
 for t in [-1,1]:
  p.box(cream,x+t*(w/2+.034),5.595,.083,.115,2.327,.186)
  u=x+t*w*.231
  p.use(1,'Cream louvre rails')
  p.box(col(s,.53),u,5.639,.133,w*.446,2.184,.081)
  for d in (-1,1):p.box(pale,u+d*(w*.22-.041),5.641,.172,.071,2.194,.098)
  for j in [4.591,5.367,6.683]:p.box(s,u,j,.188,w*.433,.113,.12)
  p.use(2,'Raked louvre blades')
  for j in range(21):
   h=4.639+j*.095
   if j in (7,8):continue
   o=w*.221-.078
   p.face(col(s,.976+.083*rng.random()),[(u-o,.231,h),(u+o,.231,h),(u+o,.157,h+.093),(u-o,.157,h+.093)])
   p.use(3,'Louvre rebates')
   p.box(col(s,.71),u,h-.004,.228,o*2,.016,.037)
   p.use(2,'Raked louvre blades')
  p.use(3,'Bronze catches')
  for h in (4.978,6.408):p.box(bronze,u+t*(w*.216-.019),h,.242,.047,.126,.049)
  p.box(brass,u-t*.174,5.36,.264,.043,.144,.048)
def roll(p,w):
 for i in range(int(w/.437)):
  u=.319+i*.437
  p.use(1,'Sawn eaves')
  p.box('7b61463',u,8.037,.39,.115,.123,.778)
  p.use(2,'Joinery tails')
  p.box('60442f3',u,8.017,.721,.071,.13,.164)
  p.box(cream,u,7.994,.793,.048,.062,.028)
 p.use(1,'Cornice gutter')
 p.rod('665b4c2',(-.137,.777,8.187),(w+.133,.777,8.187),.086,8)
 for i in range(int(w/1.141)):p.rod('a295872',(i*1.141,.776,8.187),(.065+i*1.141,.776,8.187),.098,7)
def jamb(p,x):
 p.use(0,'Arcade piers')
 p.box(cream,x,1.741,.181,.382,3.658,.433,.021)
 p.use(1,'Pedestals')
 for z,w,h,d,c in [(.103,.503,.216,.571,sill),(.438,.445,.491,.461,peach),(.734,.484,.131,.526,sill),(.822,.454,.062,.481,cream),(2.778,.441,.116,.499,sill),(2.902,.512,.173,.559,cream),(3.071,.64,.176,.612,sill),(3.544,.726,.17,.721,cream)]:p.box(c,x,z,.162,w,h,d,.014)
def balcony():
 front=f.sub(W,0,pi)
 cornice(front,W)
 roll(front,W)
 # The painted upper panel by the junction carries its own print material.
 west.use(0,'West lime render')
 west.box('ddd2b9',D/2,6.181,.033,D,4.263,.078)
 west.box('ddd2b9',D/2,8.303,.071,D,.363,.129)
 for i in range(4):
  l,r=seams[i:i+2]
  k=3 if i in (1,2) else 4
  for j in range(k):
   x=l+.307+(r-l-.614)*(j+.5)/k
   windows(front,W-x,(r-l-.614)/k-.215,i+j)
 for x in seams:
  front.use(1,'Pier mouldings')
  front.box(cream,W-x,5.872,.102,.401,3.928,.258,.021)
  for y,h,w in [(4.479,.273,.497),(6.742,.113,.454),(6.885,.142,.489),(7.027,.103,.517)]:
   front.box(cream,W-x,y,.153,w,h,.283,.023)
  front.use(2,'Pier mouldings')
  front.box(sill,W-x,5.626,.223,.166,1.817,.086)
 # The upper west panel reflects the corner progression of fanlight,
 # paired smaller shutters and a tall fanlight above the canopied area.
 west.use(1,'Circular fanlight')
 west.arch(cream,1.562,5.82,.149,1.056,1.021,.221,19,.143)
 west.arch(glaze,1.562,5.82,.128,.941,.909,.116,19,.075,True)
 west.box(glaze,1.562,5.197,.137,1.864,1.249,.095)
 for d in (-1,1):west.box(cream,1.562+d*.993,5.148,.211,.138,1.359,.182)
 west.box(cream,1.562,4.443,.213,2.128,.166,.317)
 west.use(2,'Fanlight tracery')
 for j in range(9):
  a=j*pi/8
  west.rod(pale,(1.562,.233,5.832),(1.562+cos(a)*.943,.233,5.832+sin(a)*.917),.024,5)
 for j in range(-2,3):west.box(pale,1.562+j*.342,5.22,.22,.035,1.28,.076)
 for j,cent in enumerate([4.028,6.297,8.538,10.804,13.102]):windows(west,cent,1.241,j%2)
 for cent in [1.562,4.028,6.297,8.538,10.804,13.102]:
  west.use(1,'West sill')
  west.box(cream,cent,4.334,.221,1.754,.194,.326,.035)
 # Rendered flues and drainpipe collars at both returns.
 for x in [-.011,W+.012]:
  front.use(1,'Downpipes')
  front.rod('74736a2',(W-x,.297,.018),(W-x,.297,7.889),.064,9)
  front.rod('74736a2',(W-x,.297,7.889),(W-x,.743,8.073),.066,9)
  for h in [.413,2.91,4.22,6.318,7.71]:
   front.use(2,'Downpipes')
   front.lathe(ink,W-x,.297,[(h,.076),(h+.071,.076)],9)
 for x in seams:jamb(f,x)
 f.use(0,'Open timber beam')
 f.box(dark,W/2,3.32,.17,W,.516,.373)
 for u,v in zip(seams,seams[1:]):
  f.use(1,'Shop heads')
  f.box(cane,(u+v)/2,3.017,.015,v-u-.18,.048,.141)
  f.box(brass,(u+v)/2,3.541,.016,v-u-.25,.028,.11)
  f.box('5237213',(u+v)/2,3.336,-.05,v-u-.514,.384,.1,.023)
  for i in range(4):
   x=u+.65+(v-u-1.3)*i/3
   f.box(lamp,x,3.032,.141,.066,.054,.066)
def bower():
 # Shade pavilion in the exact position of the covered, outdoor benches.
 # Its small pitched roof drains to a recessed metal gutter.
 west.use(0,'Trengganu verandah')
 for i,x in enumerate([.066,4.968,8.512,14.487]):
  for z in [3.002,.239]:
   if z<.3 and i==0:continue
   west.box(dark,x,1.581,z,.159,3.229,.166,.022)
   west.use(1,'Shoes')
   west.box('544a392',x,.128,z,.206,.243,.201)
   west.box(larch,x,1.783,z+.084,.081,2.965,.026)
   west.use(0,'Trengganu verandah')
  west.box(frame,x,3.114,1.55,.166,.213,3.204)
  west.use(1,'Knee braces')
  for d in (-1,1):
   if i==0 and d<0 or i==3 and d>0:continue
   west.rod(wood,(x,2.998,2.53),(x+d*.614,2.998,3.081),.059,4)
  west.use(0,'Trengganu verandah')
 west.box(wood,7.242,3.159,1.538,14.676,.084,3.242)
 west.box(frame,7.24,3.238,3.069,14.777,.338,.194)
 west.box(cane,7.24,3.446,3.086,14.82,.081,.248)
 west.box(ink,7.24,3.031,3.178,14.771,.031,.15)
 for x in [.051,14.448]:
  west.box(frame,x,3.248,1.55,.194,.371,3.15)
  west.box(cane,x,3.447,1.588,.253,.069,3.144)
 west.use(1,'Soffit rails')
 for i in range(39):
  x=.108+i*.374
  west.box(dark,x,3.051,1.495,.065,.134,3.044)
 for t in [.707,2.49]:
  west.box(lamp,7.24,2.997,t,14.13,.038,.054)
 for x in [.816,4.334,5.621,9.119,10.658,13.736]:
  west.rod('846a462',(x,1.712,3.088),(x,1.712,2.687),.023)
  west.lathe('ba90583',x,1.712,[(2.465,.199),(2.516,.226),(2.68,.087),(2.711,.063)],12)
  west.lathe('ffe9be4',x,1.712,[(2.465,.164),(2.47,.164)],12)
 # Genuine raised letters in the front fascias are lit by the narrow
 # opal diffuser. No copied brand wordmark or source imagery.
 west.use(1,'Individual brass letter returns')
 west.label('ffefd54','PAGODA HOUSE',4.417,3.902,3.108,6.224,.631,.096,1.145)
 for j in [.921,2.71,4.72,6.363]:
  west.rod(bronze,(j,3.096,3.403),(j,3.096,3.858),.031,6)
def entry():
 # Sliding leaf pairs and reflection planes are animated in the game.
 f.use(0,'Shop fronts and air curtains')
 for p,xs,b in [(f,[.204,1.528,4.342,5.961,6.997,8.455,10.666,11.846,14.653,16.144,18.086,19.32,20.379],1.667),(west,[.337,1.669,2.261,4.689,5.864,7.104,8.327,10.79,12.476,14.764],-.093)]:
  a=xs[0];e=xs[-1]
  for x in xs:
   p.box(wood,x,1.781,b,.084,3.562,.126,.012)
   p.box(larch,x,1.397,b+.074,.039,2.73,.024)
  p.box(wood,(a+e)*.5,2.808,b,e-a,.145,.168)
  p.box(wood,(a+e)*.5,3.433,b,e-a,.206,.169)
  p.use(1,'Fanlight lattice')
  for a1,a2 in zip(xs,xs[1:]):
   n=int((a2-a1)/.19)
   for j in range(n):p.box(larch,a1+(j+.5)*(a2-a1)/n,3.094,b,.036,.492,.075)
  p.use(0,'Shop fronts and air curtains')
 for x in [5.954,10.61,15.16]:
  f.use(0,'Carrying piers')
  for b in [6.608,12.686]:
   f.box(cream,x,1.795,b,.413,3.625,.421,.026)
   f.box(wood,x,.393,b,.458,.783,.466,.019)
   f.box(brass,x,.764,b,.481,.049,.486,.011)
   f.box(frame,x,3.394,b,.513,.409,.562)
 for b in [1.701,6.601,12.667]:
  f.box(wood,10.225,3.426,b,20.327,.324,.33)
 for x in seams:
  f.box(wood,x,3.468,7.419,.311,.294,14.711)
 f.use(1,'Matched ceiling battens')
 for j in range(96):
  x=.148+j*.2116
  f.box('6450363',x,3.505,7.375,.091,.107,14.447)
 for b in [1.105,2.07,6.187,7.049,12.19]:
  f.box(lamp,10.209,3.404,b,19.784,.049,.06)
 for x in [1.128,4.821,6.771,10.084,11.541,14.024,16.427,19.723]:
  for b in [3.24,5.621,8.194,10.679]:
   f.lathe('322f282',x,b,[(3.322,.092),(3.487,.092)],8)
   f.lathe('ffebcc4',x,b,[(3.307,.072),(3.334,.074)],9)
cover()
balcony()
bower()
entry()
lot.bake()
lot.geo(HOME/'pagoda.gz')
out=Path.cwd()/'cities/singapore/art/sg-heritage/Pagoda-House.blend'
if '--save' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=str(out),compress=True)

