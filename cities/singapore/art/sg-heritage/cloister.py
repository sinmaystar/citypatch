"""Caldwell House, the convent cloisters and the restaurant courts."""
from lancet import *
from math import atan2

def walkbay(e,d,storefront):
 # A free column, a wall respond, the deeply set arch in between and
 # paired lancets over a low pierced breast wall on the upper walk.
 r=(d-.446)*.5
 z=2.536;rise=min(1.576,r*1.271)
 e.use(0,'Cloister arch')
 spandrel(e,0,0,z,r,rise,4.433,.639,n=7)
 for a in [-1,1]:
  e.use(0,'Cloister arch')
  e.box(lime,a*(r+.133),3.482,0,.283,1.904,.644)
  for s in [-1,1]:
   e.use(1,'Archivolt surrounds')
   if a>0:lancet(e,lime,0,.326*s,z,r+.079,rise+.092,.217,.092,7)
   if a<0:lancet(e,dress,0,.381*s,z,r+.149,rise+.185,.147,.054,8)
   foil(e,a*(r-.226),.339*s,4.036,.136,3,wall,'b8b6ad',2)
 x=-d/2
 e.use(0,'Cloister piers')
 e.box(lime,x,1.353,0,.468,2.513,.59,.119)
 e.box('c9c8bf8',x,.268,0,.717,.336,.833,.081)
 for s in [-1,1]:
  colonette(e,x,.277*s,.391,z,.146)
  e.use(0,'Abaci')
  if s>0:e.box(dress,x,z-.013,0,.674,.152,.934,.048)
  if s>0:e.box(lime,x,2.418,0,.55,.087,.826,.033)
  e.use(1,'Bench course')
  e.box(dress,0,4.38,s*.22,d,.176,.438)
  e.box('d0cdc45',0,4.282,s*.287,d,.052,.436)
 if storefront:
  e.use(0,'Walk shops')
  e.box('d9d5c95',0,2.227,-3.048,d,4.106,.334)
  sash(e,0,-2.784,.245,d*.699,3.13,'e5dcca3','3742471',3,1,1)
  e.use(1,'Walk shops').box('d7d6cd5',0,3.606,-2.741,d*.84,.211,.426)
  e.lathe('6968612',0,-1.379,[(3.829,.114),(4.132,.093),(4.293,.038)],8)
  e.lathe('f7e8c44',0,-1.379,[(3.662,.041),(3.728,.167),(3.963,.117)],7)
 e.use(0,'Upper walk fields').part.ambient_bake=.24
 e.box('f0ece25',0,6.453,0,d,3.948,.516)
 e.box('f0ece25',0,8.667,0,d,.673,.489)
 e.use(0,'Upper walk')
 e.box(dress,0,9.019,0,d,.147,.637)
 for s in [-1,1] if not storefront else [1]:
  e.use(0,'Upper walk')
  e.box(lime,x,6.37,.373*s,.322,3.98,.366,.092)
  e.box(lime,x,8.672,.261*s,.405,.861,.269)
  e.box(chalk,x,9.046,.281*s,.498,.099,.346)
  e.use(1,'Hood moulds')
  for z0 in [4.567,7.821,8.313]:e.box(dress,x,z0,.442*s,.435,.107,.32)
  e.box(dress,0,8.247,.313*s,d,.183,.455)
  e.box(dress,0,5.404,.319*s,d,.111,.361)
  for j in [-1,0,1]:foil(e,j*d*.266,.29*s,8.701,.153)
  for j in [-1,1]:
   X=d*.214*j;V=.287*s
   e.use(1,'Paired gallery windows')
   R=(d-.642)/4-.081
   e.box('3741461',X,6.247,V,R*2,1.633,.081)
   lancet(e,'3643461',X,V,7.044,R,.686,.082,n=6,fill=True)
   lancet(e,dress,X,.373*s,7.039,R+.086,.816,.192,.094,7)
   for i in [-1,1]:
    e.box(lime,X+i*(R+.048),6.212,.354*s,.106,1.657,.204)
    e.box(dress,X+i*(R+.049),6.966,.386*s,.171,.133,.236)
   for i in [-1,0,1]:
    u=X+i*.307
    e.use(2,'Walk parapet')
    e.box('b6b9b45',u,4.827,.281*s,.183,.561,.067)
    lancet(e,lime,u,.312*s,5.012,.131,.23,.142,.043,4)
 if not storefront:
  e.use(0,'Covered walkway')
  e.box('e6e1d114',0,.106,-1.331,d,.146,3.471)
def arcade(e,w,n,shops=False):
 for j in range(n):
  g=e.sub(w*((j+.5)/n-.5),0)
  walkbay(g,w/n,shops)
 e.use(0,'Arcade ends')
 e.box(wall,w/2,2.391,0,.526,4.343,.641)
 e.box(chalk,w/2,.254,0,.671,.394,.859)
 e.box('c3bfb88',0,.094,-1.531,w,.131,3.487)
 if shops:
  e.box('efeade14',0,.119,-1.418,w,.153,3.021)
  e.box(lime,0,4.338,-1.476,w,.421,3.417)
  e.box('c8c5bc5',0,6.488,-1.637,w,4.177,2.841)
  e.box('7d70622',0,8.675,-1.501,w,.194,2.871)
 else:
  e.box(lime,0,4.328,-1.457,w,.309,3.414)
  e.box('c5c4bb5',0,6.315,-1.443,w,3.949,2.743)
  e.box('8176702',0,8.351,-1.429,w,.189,2.953)
  for j in range(n):
   # The opposite side of the cloister faces the frangipani court.
   g=e.sub(w*((j+.5)/n-.5),-2.818,pi)
   g.use(0,'Rear cloister arch')
   r=(w/n-.437)/2
   spandrel(g,0,0,2.529,r,min(1.556,r*1.27),4.415,.493,n=6)
   g.box(wall,-w/(2*n),2.254,0,.45,4.332,.469,.089)
   g.box(wall,-w/(2*n),6.25,0,.447,4.262,.581)
   g.box(lime,0,8.571,0,w/n,.757,.557)
   g.box(dress,0,8.981,0,w/n,.147,.607)
   for k in [-1,1]:
    x=w/n*.21*k;r=(w/n-.641)/4-.086
    g.box('38454b1',x,6.25,.143,r*2,1.631,.087)
    lancet(g,'38454b1',x,.142,7.04,r,.686,.085,n=6,fill=True)
    lancet(g,lime,x,.201,7.04,r+.087,.822,.193,.097,7)
   for k in [-1,0,1]:foil(g,k*w/n*.261,.328,8.647,.153)
def sidewing(e,w,d,H,N,roof=True,c='be79647'):
 e.use(0,'Convent wing')
 e.box('e4e2dc5',0,H/2,0,w,H,d)
 e.box(dress,0,H-.17,0,w+.68,.336,d+.717)
 e.box(lime,0,H*.503,0,w+.462,.248,d+.49)
 for g,W,n in [(e.sub(0,d/2),w,N),(e.sub(0,-d/2,pi),w,N),
             (e.sub(w/2,0,pi/2),d,round(d/3.961)),(e.sub(-w/2,0,-pi/2),d,round(d/3.961))]:
  for j in range(n):
   x=W*((j+.5)/n-.5)
   g.use(1,'Returned pilasters')
   g.box(lime,x+.5*W/n,H/2,.028,.361,H,.38)
   for y in [.297,H*.527]:
    g.use(1,'Convent windows')
    g.box('a7a79f5',x,y+.441*H/2,.102,2.266,H*.421,.234)
    g.box('ddd7c83',x,y+.441*H/2,.229,2.022,H*.41,.096)
    g.box('4c57591',x,y+.425*H/2,.293,1.863,H*.375,.076)
    for s in [-1,1]:
     g.box('e2dbcb3',x+s*.761,y+.448*H/2,.38,.412,H*.427,.139)
     g.use(2,'Verandah shutters').box('c1b9a610',x+s*.762,y+.43*H/2,.467,.334,H*.36,.064)
    for t in [.14,.25,.37]:g.box(shutter,x,y+t*H,.363,1.323,.057,.088)
    g.box(shutter,x,y+.217*H,.371,.07,.399*H,.095)
    g.box(lime,x,y+.086,.151,2.431,.14,.568)
 if roof:
  hipped(e,0,0,H,w+.724,d+.82,min(4.126,.373*d),max(1.,w-d),.247,c)


def caldwell(f):
 # The projecting central fan on the north-west front wraps the upstairs
 # living room. The inner, Gothic return meets the chapel's public arcade.
 e=f.sub(-34.209,15.944,.057)
 sidewing(e.sub(-1.613,0),20.773,22.267,9.023,5,False)
 hipped(e,-1.619,0,8.946,21.7,22.946,3.479,.476,2.136,'b27558')
 sidewing(e.sub(-16.101,-7.084),10.726,9.021,8.46,3)
 arc=e.sub(0,10.427)
 for level in [0,1]:
  y=.243+level*4.366
  arc.use(0,'Caldwell bow')
  arc.lathe(wall,0,0,[(y,4.656),(y+.163,4.656),(y+.263,4.16),(y+4.172,4.16),(y+4.304,4.657)],30)
  for j in range(7):
   a=(j-3)*pi/7
   g=arc.sub(0,0,a)
   if level:
    shutters(g,0,4.239,y+.651,1.426,2.915)
    g.box(dress,0,y+3.673,4.206,1.607,.133,.247)
   else:sash(g,0,4.127,y+.183,1.331,3.479,'6056433','3340451',4,1)
   column(g,.875,4.242,y,4.211,.143,lime,False,'doric')
 arc.use(0,'Bay roof')
 arc.lathe('a26d557',0,0,[(8.954,4.914),(9.203,4.647),(11.327,.276)],30)
 # Ten paired-window bays at the edge of the red-tiled court.
 arcade(f.sub(-21.874,15.902,pi/2+.057),23.253,10,True)
def courts(f):
 # Through cloisters at either end of the west screen.
 arcade(f.sub(-15.659,28.189),13.727,5)
 arcade(f.sub(18.828,28.179),20.394,8)
 # Outside blocks. Keep the inner courtyards and access to the street open.
 sidewing(f.sub(32.783,16.854,-pi/2+.062),78.385,10.159,9.072,21)
 sidewing(f.sub(22.63,49.982,-.094),14.851,9.772,8.88,4)
 sidewing(f.sub(-60.876,-29.245,-pi/2-.036),122.163,6.584,8.944,32)
 sidewing(f.sub(-20.568,-92.06,.016),85.49,10.134,9.252,22)
 sidewing(f.sub(-43.512,-32.189,-pi/2-.011),57.603,16.615,9.977,15)
 sidewing(f.sub(-15.372,-68.394,.01),74.447,16.623,10.118,19)
 # Cream shutters and colonnades in the former convent on two sides.
 for g,w,n in [(f.sub(-33.391,-31.751,pi/2),53.79,14),(f.sub(-5.623,-58.744),54.714,14)]:
  g.use(0,'Former dormitories')
  g.box(dress,0,4.7,-.83,w,.348,2.711)
  g.box(lime,0,9.901,-.752,w,.33,2.934)
  for j in range(n):
   a=g.sub((j+.5-n/2)*w/n,0)
   X=w/n/2
   for y in [0,4.813]:
    a.use(0,'Dormitory piers')
    a.box(wall,-X,y+2.218,0,.64,4.571,.641,.083)
    a.box(lime,-X,y+.538,0,.757,1.017,.838)
    a.box(dress,-X,y+3.481,0,.79,.173,.78)
    arc(a,0,0,y+3.419,X-.294,.55,wall,y+4.793,1.145,lime,False,False)
   balusters(a,0,0,4.845,w/n-.382,1.132,lime,.291,2,True)
 # Forecourt and landings are separate from the walking route behind.
 f.use(0,'West forecourt')
 f.box('484848',.557,.018,42.485,47.976,.178,27.716)
 f.box('7474798',-32.15,.014,40.517,17.459,.169,18.133)
 f.box('a1614e13',-.232,.014,-16.996,58.883,.181,84.742)
 f.box('a3634b13',-26.348,.017,-33.755,12.361,.186,49.454)
 for j in [-1,1]:
  g=f.sub(j*11.576,10.787)
  g.use(0,'Garden beds')
  g.box('aaa89f8',0,.312,0,3.166,.489,25.902,.217)
  g.box('504332',0,.543,0,2.853,.086,25.511,.179)
  for i in range(6):
   x=1.26*j;b=-10.44+i*4.086
   g.use(1,'Garden spotlights')
   g.box('5958552',x,.749,b,.267,.282,.247)
   g.box('d1c39b4',x,.899,b,.181,.048,.159)
 f.use(0,'South lawn')
 f.box('7f84748',3.351,.132,-36.46,32.712,.165,24.381,.901)
 f.box('6a824320',3.351,.213,-36.46,32.151,.065,23.858,.736)
 for i in range(2):
  f.use(1,'Steps at south arcade')
  f.box('a5a1988',16.715,.136,-7.489+2.426*i,4.737,.086,2.277)
 # Light frames in the garden. There are no photographs on the walls.
 for j in [0,1]:
  g=f.sub(-25.374+46.436*j,-14.111)
  for k in range(9):
   b=-26.27+3.499*k
   g.use(1,'Garden pergolas')
   for side in [-1,1]:
    g.box(lime,side*1.309,1.741,b,.191,3.392,.191)
    g.box('d9d7cf5',side*1.309,.373,b,.327,.48,.327)
   g.box('b1aaa35',0,3.502,b,3.367,.231,.197)
   for d in range(6):g.use(2,'Pergola slats').box(dress,0,3.689,b+.574*d,3.145,.142,.085)
  for side in [-1,1]:g.box(lime,side*1.309,3.546,-10.813,.193,.197,31.79)

