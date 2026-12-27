"""The two register pavilions, star paving and memorial stone.
Modelled from the steps and turning area in street-level panoramas."""
from kranji_wing import *
def wall(f,x,b,y,w,d,H,layer='Masonry',tint=stone,units=.71,st=.326):
 f.use(1,layer+' • backing').box(col(tint,.855),x,y+H/2,b,w-.015,H,d-.013)
 ny=max(1,round(H/st));h=H/ny
 nw=max(1,round(w/units))
 f.use(2,layer+' • sawn granite')
 for j in range(ny):
   xs=[0]+[w*(i+(.5 if j%2 else 1))/nw for i in range(nw-1+j%2)]+[w]
   for a,v in zip(xs,xs[1:]):
     f.box(col(tint,[.969,1,1.028,.994,1.063,.974][rng.randrange(6)]),x-w/2+(a+v)/2,y+h*(j+.5),b,v-a-.011,h-.012,d+.021,.008)
def landing(f,x,b,w,d,z):
 f.use(0,'Terrace slabs')
 f.box('a29d91',x,z-.447,b,w,.836,d)
 rows=max(1,round(d/.486));n=round(w/.893)
 f.use(1,'Riven granite • paving')
 for j in range(rows):
    xs=[0]+[w*(i+(.5 if j%2 else 1))/n for i in range(n-1+j%2)]+[w]
    for a,v in zip(xs,xs[1:]):
      f.box(rng.choice(['bbb5a68','b4b2a28','cdc5b68','bdb8ae8','afaba08','bdbbae8']),x-w/2+(a+v)/2,z-.038,b+d*((j+.5)/rows-.5),v-a-.009,.076,d/rows-.008)
def flights(f):
 for i,(b,n,h,d,w,top) in enumerate(site['steps']):
   for j in range(n):
     y=top-(n-j-1)*h
     f.use(0,'Stairs')
     f.box('959388',0,y-.145,b-d*(j+.5),w,.239,d+.017)
     e=f.sub(0,b-d*j)
     e.use(1,'Stair tread and projecting nosing')
     num=round(w/.933)
     for k in range(num):
      x=w*((k+.5)/num-.5)
      e.box(['c6c5b98','c5c2b38','bab7ab8','b4b3a88','b8b4a88'][(k+j)%5],x,y-.023,-d*.5+.015,w/num-.011,.046,d+.027)
      e.use(2,'Stair joints and drip grooves')
      e.box('aba99e',x,y-.096,.009,w/num-.012,.088,.031)
      e.box('747366',x,y-.046,.015,w/num-.014,.014,.041)
      e.use(1,'Stair tread and projecting nosing')
 for m,n,w,y in site['terraces']:
    if n-m>.05:landing(f,0,(m+n)*.5,w*2,n-m,y)
 # Coped retaining walls on the long axis. Each pair is set to the
 # height of the adjacent landing so the exits remain step-free.
 for s in (-1,1):
   for b,t,y,H,w,x in [(104.946,107.947,-5.763,1.012,.336,3.963),(108.741,111.67,-5.933,1.022,.336,3.963),
      (135.7,139.04,-8.285,2.381,.446,3.827),(13.834,19.29,-.484,1.878,.334,3.017),
      (19.289,23.6,-1.084,1.651,.336,3.017)]:
     g=f.sub(s*x,(t+b)*.5,pi/2)
     wall(g,0,0,y,t-b,w,H,'Coped walls')
     g.use(1,'Granite cap').box('a19d928',0,y+H+.047,0,t-b+.054,.094,w+.091)
   for b,w,z,height,d,x in [(103.684,1.593,-4.448,.484,2.282,3.662),(33.472,1.47,-.594,.552,2.412,3.592),
      (118.97,1.187,-5.891,.396,2.356,4.561)]:
      H=height+1.174
      wall(f,x*s,b,z-1.183,w,d,H,'Stair planters')
      f.use(1,'Planter • granite edge')
      f.box(shade,x*s,z+height+.018,b,w+.084,.112,d+.116)
      f.box('3a3929',x*s,z+height+.078,b,w-.275,.025,d-.261)
      for a in [-1,1]:
       f.box(face,(x+a*(w/2-.071))*s,z+height+.137,b,.194,.124,d+.09)
       f.box(face,x*s,z+height+.137,b+a*(d/2-.063),w-.193,.124,.183)
def grille(f,y):
 for k in [-1,1]:
   for j in range(6):
    x=k*.358
    z=y+.478+.717*j
    R=.383
    t=[(x+cos(a)*R,z+sin(a)*R) for a in [pi*(i+.5)/4 for i in range(8)]]
    for (a,b),(u,h) in zip(t,t[1:]+t[:1]):
     f.use(1,'Octagonal tracery')
     rake(f,'c4bda7',a,b,.018,u,h,.086,.164)
     f.use(2,'Tracery • arris')
     rake(f,'d4cdb7',a,b,.122,u,h,.047,.036)
 for x in [-.77,.77]:
  f.use(1,'Lattice reveals').box(shade,x,y+2.204,.056,.097,4.476,.388)
def pavilion(g,u,b):
 s=1 if u>0 else -1
 f=g.sub(u,b)
 y=site['paver']
 f.use(0,'Register rooms')
 f.box('bdbbb08',0,y-.261,0,6,.491,6.19)
 f.box('b6b4a7',0,y+5.529,0,7.161,.171,7.322)
 f.box('5d5a52',0,y+5.661,0,7.283,.093,7.452)
 f.use(1,'Roof perimeter fillet')
 f.box('827d70',0,y+5.72,0,6.489,.091,6.713)
 f.box('c0bcae',0,y+5.405,0,6.339,.093,6.492)
 f.box('6c6558',0,y+5.324,0,6.094,.074,6.23)
 for k in [-1,1]:
   t=f.sub(0,2.887*k,0 if k==1 else pi)
   for r in [-1,1]:
      wall(t,r*1.913,0,y,2.168,.407,5.302,'Register')
   wall(t,0,0,y+4.477,1.66,.411,.825,'Window head')
   grille(t,y)
   t.use(1,'Window lintel')
   t.box('b7b3a5',0,y+4.517,.311,2.672,.24,.533,.033)
   t.box('838174',0,y+4.403,.266,2.477,.043,.493)
   t.box('928d80',0,y+.08,.136,1.841,.161,.422)
 # The inner elevation opens to the central stone. All window apertures
 # are cut all the way through so the shadows describe the lattice.
 o=f.sub(2.761*s,0,s*pi/2)
 wall(o,0,0,y,5.333,.449,5.351,'Outer wall')
 e=f.sub(-2.761*s,0,-s*pi/2)
 for k in (-1,1):
   wall(e,k*2.139,0,y,1.083,.447,5.332,'Door jambs')
   e.use(2,'Inset jambs')
   for j in (-1,1):e.box('c9c1af',k*(2.139+j*.376),y+1.681,.239,.137,3.352,.053)
 wall(e,0,0,y+3.209,3.196,.447,2.125,'Entrance lintel')
 q=f.sub(2.388*s,.027,-s*pi/2)
 q.use(1,'Register and seating')
 q.box('958e7d',0,y+1.268,.052,1.435,1.264,.241)
 q.box('d0cdc0',0,y+1.266,.182,1.305,1.154,.129)
 q.box('4d49412',0,y+1.196,.279,.778,.626,.127,.027)
 q.box('b691552',0,y+1.196,.356,.288,.174,.039)
 for k in [-1,1]:
    q.box('bcb6a78',k*1.792,y+.491,.118,1.599,.136,.656)
    for j in (-1,1):q.box('989589',k*1.792+j*.54,y+.213,.083,.145,.437,.456)
def arrival(f):
 flights(f)
 for u,b in site['gates']:pavilion(f,u,b)
 # Eight-point paving star inside an octagonal black granite surround.
 f.use(2,'Pavement inlay')
 y=site['paver']+.024
 f.lathe('534e468',0,114.472,[(y-.021,1.294),(y,1.294)],8)
 for i in range(8):
  a=pi*i/4
  f.face('e0dbcb5',[(r*cos(t),114.472+r*sin(t),y+.014) for r,t in [(1.112,a),(.482,a-pi/8),(0,a),(.482,a+pi/8)]])
 # Stone of Remembrance, carefully separated from the hilltop tablet.
 y=site['lower']
 for i in range(3):
  f.use(1,'Stone of Remembrance • steps')
  f.box('cabfaa5',0,y+.072+i*.14,126.367,7.451-.866*i,.145,4.161-.659*i,.024)
 f.use(0,'Stone of Remembrance • portland stone')
 f.box('d6d0bc5',0,y+.551,126.367,3.845,.273,1.513,.041)
 f.box('e6dfc95',0,y+1.075,126.367,3.696,.971,1.36,.045)
 f.use(2,'Incised face')
 for j,line in enumerate(['THEIR NAME LIVETH','FOR EVERMORE']):
   f.label('888476',line,0,y+1.179-.181*j,127.053,1.887-.421*j,.148,.009,1.112,serif())
 for s in [-1,1]:
   for x,z,h,w in [(4.697,135.634,2.797,1.216),(3.681,138.589,2.367,.866),(8.413,135.594,1.412,.502)]:
     wall(f,s*x,z,y-.317,w,w,h+.317,'Gate pier')
     f.use(1,'Stone caps')
     f.box('c3c1b2',s*x,y+h+.134,z,w+.126,.21,w+.126)
   wall(f,s*12.42,135.597,y-.389,13.252,.351,1.889,'Enclosure wall')
   f.use(1,'Boundary wall • caps')
   f.box('aaa795',s*12.42,y+1.581,135.597,13.439,.157,.466)
   q=f.sub(3.663*s,135.594,s*pi/2)
   q.use(1,'Open iron gates')
   q.box('383b362',1.406*s,y+1.326,0,2.875,.078,.089)
   q.box('383b362',1.406*s,y+.193,0,2.873,.076,.087)
   for j in range(21):q.box('3e41412',j*s*.142,y+.881,0,.03,1.55,.033)
 # Distant, tall open frame over the entrance road.
 f.use(0,'Woodlands Road • distant gate')
 for s in [-1,1]:
   f.box('c9c7bd',s*3.624,-5.421,190.273,.384,8.627,.541)
 f.box('dddcd25',0,-1.282,190.273,7.643,2.326,.542)

