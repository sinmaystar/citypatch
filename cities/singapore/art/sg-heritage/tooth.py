"""Buddha Tooth Relic Temple. Four projecting wings, the middle gallery,
the rooftop dharma wheel pavilion, twin gate towers and mountain gate.
Dimensions follow the OSM way segments, not a rectified street image.
References and limitations in design/SG-RESEARCH.md.
"""
from pathlib import Path
import sys,random
sys.path.insert(0,str(Path(__file__).parent.resolve()))
from stonework import *
clear()
H=House('South-Bridge-Temple',dict(x=-4203,z=-717,pts=[],ground=2))
R=Edge(H,(0,0),(.477,.879))
song=Path('/System/Library/Fonts/Supplemental/Songti.ttc')
font=bpy.data.fonts.load(str(song)) if song.is_file() else None
random.seed(827)
pit='332723';umber='5227243';red='8e2f2a3';red2='7723243';red3='9c332d3'
wash='e7e1d0';jade='184b403';dark='193f3a1';gold='dba84c2';brass='b98c452';marble='cec6b6';granite='716e68'
slate='4649475';rib='5b605f5';plate='393c3b5';brim='ccaa652';shadow='3a2c27'
# Sine-curve camber in elevation, corner lift and an upturned rake.
# Adjacent tessellated faces share all hip vertices in world space.
def roof(frame,u,b,y,w,d,rise,ridge=None,lip=.61,tile=True,small=False,spires=False):
 base=frame.sub(u,b)
 if ridge==None:ridge=max(.035,(w-d)*.5)
 else:ridge*=.5
 leg=[[(-w*.5,d*.5),(w*.5,d*.5),(-ridge,0),(ridge,0)],
      [(w*.5,d*.5),(w*.5,-d*.5),(ridge,0),(ridge,0)],
      [(w*.5,-d*.5),(-w*.5,-d*.5),(ridge,0),(-ridge,0)],
      [(-w*.5,-d*.5),(-w*.5,d*.5),(-ridge,0),(-ridge,0)]]
 def point(k,s,t):
   a,b,c,d=leg[k]
   x=(a[0]*(1-s)+b[0]*s)*(1-t)+(c[0]*(1-s)+d[0]*s)*t
   z=(a[1]*(1-s)+b[1]*s)*(1-t)+(c[1]*(1-s)+d[1]*s)*t
   e=abs(s*2-1)
   h=y+rise*(.46*t+.54*t*t)+lip*e**3.1*(1-t)**2
   return x*(1+.036*e**3*(1-t)),z*(1+.038*e**3*(1-t)),h
 # Gutters and soffits belong to the main silhouettes. The small ribs
 # are individual ridged ceramic profiles, omitted above street distance.
 for k in range(4):
   length=w if k%2==0 else d
   steps=max(6,round(length/1.03))
   rows=6
   top=[base.p(*point(k,a/steps,j/rows)) for j in range(rows+1) for a in range(steps+1)]
   m=steps+1
   faces=[(r*m+i,r*m+i+1,(r+1)*m+i+1,(r+1)*m+i) for r in range(rows) for i in range(steps)]
   base.use(0,'Swept ceramic hip roofs').part.piece(top,faces,slate)
   base.part.piece([(x,y,z-.202) for x,y,z in top],[tuple(reversed(q)) for q in faces],umber)
   for i in range(steps):
    a=point(k,i/steps,0);c=point(k,(i+1)/steps,0)
    base.face(red2,[(a[0],a[1],a[2]-.203),(c[0],c[1],c[2]-.203),c,a])
    base.use(1,'Eave flashings')
    base.rod(brim,a,c,.051,5)
    base.rod(red,(a[0],a[1],a[2]-.191),(c[0],c[1],c[2]-.191),.081,5)
    base.use(0,'Swept ceramic hip roofs')
   # Bed tiles run back from the overhang, with their ridges projecting
   # at the gutter and a terra-cotta underside of exposed rafter tails.
   if tile:
    base.use(2,'Tong and ban pan tiles')
    count=round(length/(.222 if small else .278))
    for i in range(count):
     s=(i+.5)/count;arr=[];ff=[]
     for j in range(5):
      t=j*.25
      r=(.053 if small else .064)*min(1,.08+(1-t)*1.8+ridge/length)
      x,z,h=point(k,s,t)
      for n in range(3):
       a=pi*.5*n
       arr.append(base.p(x+cos(k*pi*.5)*cos(a)*r,z-sin(k*pi*.5)*cos(a)*r,h+.017+sin(a)*r))
      if j:
        f=(j-1)*3;ff.extend([(f+1,f,f+3,f+4),(f+2,f+1,f+4,f+5)])
     ff.append((0,1,2))
     base.part.piece(arr,ff,random.choice([rib,plate,rib,'666a695']))
     if i%2==0:
      x,z,h=point(k,s,0)
      X,Z,H=point(k,s,.295)
      base.use(3,'Carved rafter tails')
      base.rod(red,(x,z,h-.181),(X,Z,H-.271),.067,4)
      base.rod(gold,(x,z,h-.181),(x*1.008,z*1.008,h-.181),.056,6)
      base.use(2,'Tong and ban pan tiles')
   base.use(1,'Fired ridgelines')
   for j in range(rows):
    a=point(k,0,j/rows);c=point(k,0,(j+1)/rows)
    base.rod(col(rib,1.11),a,c,.116,7)
   a=point(k,0,0)
   base.lathe(gold,a[0],a[1],[(a[2],.062),(a[2]+.157,.127),(a[2]+.269,.063),(a[2]+.38,.01)],7)
 if ridge>.081:
   base.use(1,'Fired ridgelines')
   base.box(rib,0,y+rise+.098,0,ridge*2+.19,.248,.313,.12)
   for sign in [-1,1]:
     x=sign*ridge
     a0=(x,0,y+rise)
     for h,o,r in [(.21,.026,.193),(.43,.087,.164),(.578,.19,.134),(.62,.287,.109),(.58,.392,.04)]:
       a=(x+sign*o,0,y+rise+h)
       base.rod(gold,a0,a,r,8,r*.86);a0=a
 else:
   y+=rise
   base.use(0,'Jewelled finials').lathe(gold,0,0,[(y-.12,.1),(y+.15,.242),(y+.23,.153),(y+.32,.185),(y+.49,.078),(y+.69,.084),(y+.94,.019)],10)
def bracket(F,u,b,y,size=1):
 # The projecting gong and shorter horizontal blocks make the shadow
 # underneath the roof visible even from directly below.
 F.use(2,'Interlocking red brackets')
 for i,(dz,w,d) in enumerate([(.71,.33,.38),(.58,.72,.53),(.41,.41,.67),(.29,1.08,.83),(.15,1.38,1.14)]):
   F.box(red if i%2==0 else red2,u,y-dz*size,b+d*size*.27,w*size,.176*size,d*size)
 F.use(3,'Mortises')
 for s in [-1,1]:
   F.box(red3,u+s*.45*size,y-.42*size,b+.27*size,.16*size,.24*size,.44*size)
   F.box(gold,u+s*.465*size,y-.428*size,b+.505*size,.086*size,.075*size,.039)
def balcony(F,u,b,h,w):
 F.use(1,'Plaster galleries').box(wash,u,h-.213,b+.482,w+.61,.426,1.373)
 F.box(marble,u,h-.45,b+.532,w+.55,.055,1.315)
 F.box(red2,u,h+.02,b+.61,w+.63,.126,1.238)
 F.box(red,u,h+.966,b+1.153,w+.658,.112,.125)
 F.use(2,'Lacquer balustrades')
 for j in range(3):F.box(red2,u,h+.29+.187*j,b+1.153,w+.632,.065,.06)
 n=round(w/1.39)
 for i in range(n+1):
   x=u+(i/n-.5)*(w+.61)
   F.box(red,x,h+.514,b+1.152,.158,1.079,.15)
   F.box(gold,x,h+1.031,b+1.152,.162,.064,.161)
def level(F,u,b,width,y,h,n=3,bal=False,canopy=False,open=False):
 B=F.sub(u,b);W=width/n
 if bal:balcony(B,0,.002,y,width)
 B.use(0,'Vermilion frames')
 B.box(red2,0,y+h-.439,.074,width+.35,.435,.335)
 B.box(red,0,y+h-.12,.15,width+.368,.143,.626)
 B.box(red2,0,y+.136,.071,width+.349,.249,.331)
 if not open:
   B.box(umber,0,y+h*.695,.108,width,.147,.26)
 for j in range(n+1):
   x=(j-n*.5)*W
   B.use(1,'Vermilion pillars')
   B.lathe(red,x,.139,[(y-.061,.221),(y+.196,.223),(y+h-.394,.173)],10)
   if canopy:bracket(B,x,.161,y+h-.174)
   if j==n:break
   x+=W*.5
   if not open:
    B.use(1,'Jade casements')
    wh=h*.468;ww=W*.652
    B.box(red2,x,y+h*.429,.051,ww+.196,wh+.224,.203)
    B.box(dark,x,y+h*.429,.176,ww,wh,.094)
    B.use(2,'Window lacquer')
    B.box(red,x,y+h*.41,.257,ww,.124,.102)
    for s in [-1,1]:B.box(gold,x+s*ww*.493,y+h*.429,.233,.036,wh,.027)
    B.use(3,'Green latticework')
    for k in range(1,13):
     B.box(jade,x+ww*(k/13-.5),y+h*.429,.229,.056,wh,.052)
   if canopy:bracket(B,x,.103,y+h-.19,.8)
def block(u,b,w,d,h0,h1,layers,n=3):
 f=R.sub(u,b)
 f.use(0,'Plastered timber hall').box(wash,0,(h0+h1)/2,0,w,h1-h0,d)
 for a in range(4):
   side=f.sub(0,0,a*pi*.5)
   width,depth=(w,d) if a%2==0 else (d,w)
   for y,z,bal,canopy in layers:
    level(side,0,depth*.5,width,y,z-y,n if not isinstance(n,list) else n[a%2],bal,canopy)
def plaque(f,u,b,z,text,w,h):
 f.use(2,'Carved dedicatory tablets')
 f.box(brass,u,z,b,w+.17,h+.161,.192,.034)
 f.box('18453a3',u,z,b+.11,w,h,.088)
 if font:f.use(3,'Gold calligraphy').label('efc8784',text[::-1],u,z,b+.17,w*.836,h*.644,.028,1.12,font)
def steps(f,u,b,width,n,step=.148):
 f.use(1,'Hewn granite steps')
 for j in range(n):
   f.box(col(granite,1.1-j*.016),u,(j+1)*step*.5,b-.38*j,width,(j+1)*step,.393)
# Basement and four interlocking wings, aligned at ground truth plan corners.
R.box(granite,0,-.416,0,31.23,1.03,77.89)
R.box('a69987',0,.103,7.529,31.13,.085,62.43)
layers=[(.32,5.41,False,True),(5.41,10.3,True,True),(10.82,15.18,False,False),(15.18,19.89,True,True)]
for x in [-8.32,8.32]:
 for b in [-18.28,19.32]:
   block(x,b,10.32,10.88,.186,19.9,layers)
   roof(R,x,b,10.55,14.211,14.763,2.376,3.24,.62)
   roof(R,x,b,20.12,14.89,15.21,2.913,4.48,.72)
   block(x,b,5.83,5.96,21.51,23.834,[(21.93,23.84,False,True)],2)
   roof(R,x,b,24.03,9.12,9.56,2.024,2.86,.41)
   # White panels below the eaves on the towers are set deeper than
   # the extended, red-lacquered beams of the gallery.
# Hall and central recessed galleries
R.use(0,'Main hall').box(wash,0,9.816,.318,19.42,19.37,41.404)
R.box(red2,0,19.79,.318,19.733,.56,41.672)
for sign in [-1,1]:
 f=R.sub(0,.29,pi*(sign<0))
 for y,z,bal,canopy in layers:
   level(f,0,20.742,6.41,y,z-y,2,bal,canopy)
   level(R.sub(0,.17,sign*pi*.5),0,9.71,25.738,y,z-y,8,bal,canopy)
 for y in [5.56,10.61,19.96]:
   roof(f,0,21.024,y,11.38,5.042,1.306,6.32,.325,True)
   roof(R.sub(0,.17,sign*pi*.5),0,9.75,y,27.724,5.413,1.791,25.17,.439,True)
 plaque(f,0,21.45,9.482,'大雄寶殿',3.233,.762)
 plaque(f,0,21.45,19.046,'佛牙舍利',3.233,.762)
 roof(f,0,18.692,21.6,10.73,10.115,2.11,4.96,.53)
# Garden on the roof and central axial prayer wheel pagoda.
R.use(1,'Rooftop cloister')
R.box('a29181',0,20.085,0,17.792,.217,29.37)
for s in [-1,1]:
 for i in range(13):
   x=random.uniform(5.83,7.9)*s;b=random.uniform(-12,12)
   R.lathe('667549',x,b,[(20.18,.52),(20.42,.78),(20.72,.43),(21.025,.175)],6)
block(0,-.435,8.53,8.62,20.18,23.47,[(20.18,23.47,False,True)],3)
for i,(w,y) in enumerate([(12.46,23.71),(10.22,25.67),(8.22,27.19),(6.61,28.56),(4.86,29.864)]):
 if i:R.use(0,'Five-tier pavilion').box(red,0,y-1.061,-.43,w*.62,2.07,w*.62)
 roof(R,0,-.43,y,w,w,1.76 if i<3 else 1.34,0,.356,i<3,False,True)
# Bell and drum towers flanking the court.
for sign in [-1,1]:
 x=8.76*sign
 R.use(0,'Courtyard enclosure').box(wash,sign*11.904,1.923,30,1.4,3.742,13.11)
 R.box(wash,x,1.914,27.05,6.965,3.752,5.197)
 block(x,32.53,5.8,5.81,.153,8.452,[(4.137,8.452,True,True)],2)
 roof(R,x,32.53,4.21,8.376,8.573,1.496,3.379,.471,True,True)
 roof(R,x,32.53,8.658,9.349,9.406,2.254,3.11,.47,True,True)
 R.use(0,'Court walls').box(wash,x,1.88,35.419,7.36,3.574,.83)
 R.box(granite,x,.228,36.041,7.549,.392,.438)
# Mountain gate. The three bays and flight of steps are walkable.
main=R.sub(0,34.6)
main.use(0,'Gate stone')
main.box(granite,0,.351,0,12.089,.753,5.78)
for x in [-5.44,-2.318,2.318,5.44]:
 for b in [-2.34,2.39]:
   main.use(1,'Entrance colonnade')
   main.lathe('91877a',x,b,[(.723,.51),(.901,.51),(.967,.409),(1.15,.36)],12)
   main.lathe(red2,x,b,[(1.109,.364),(4.124,.296),(4.223,.35),(5.444,.328)],16)
   main.lathe(brass,x,b,[(1.158,.369),(1.33,.369)],16)
   main.box(red,x,4.64,b*.55,.389,.23,3.057)
   bracket(main,x,b,5.467,1.33)
for b in [-2.34,2.39]:
 main.use(1,'Carved gate beams').box(red2,0,4.35,b,11.744,.32,.428)
 main.box(umber,0,4.765,b,12.256,.522,.314)
 main.box(red,0,5.44,b,13.173,.326,1.28)
 for j in range(-5,6):bracket(main,.941*j,b,5.448,.987)
roof(main,0,0,5.75,15.251,8.364,2.177,8.04,.649,True,True)
plaque(main,0,3.525,4.779,'佛牙寺',2.37,.939)
for j in range(20):
 x=(j-9.5)*.5
 main.use(2,'Buddhist banner').box(['2e2b63','e5e0ce','ac3426','da9e41','548258'][j%5],x,3.596,2.713,.49,.95,.037)
steps(main,0,4.039,10.815,4,.18)
steps(main.sub(0,0,pi),0,4.056,10.815,4,.18)
# Rear service wall and gate
R.use(0,'West lantern porch')
R.box(wash,0,2.32,-30.39,24.23,4.45,15.631)
R.box(red2,0,4.641,-30.39,24.5,.312,16.118)
roof(R,0,-30.4,4.936,26.405,17.748,2.719,17,.432)
level(R.sub(0,0,pi),0,38.234,24.26,.218,4.369,7,False,True)
from courtyard import furnish
furnish(R,main)
H.bake()
from sculptfinish import join_stone
join_stone(H)
H.geo(HOME/'tooth.gz')
def at(u,b,h):return R.p(u,b,h)
studio(H,[('street',at(.54,56.6,2.291),at(0,24.78,12.282),17.65),
 ('tiers',at(-49.15,73.36,38.4),at(0,6.5,13.99),34.22),
 ('roof',at(38.7,-36.4,82),at(0,0,14),31.2),
 ('guardian',at(-3.874,42.341,1.692),at(-6.246,37.12,2.122),35.1),
 ('gate',at(3.831,46.11,1.911),at(-.132,35.113,3.68),20.9)],'final' if '--fine' in sys.argv else 'preview')

