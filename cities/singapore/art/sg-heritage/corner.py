"""An exposed party wall on a conserved row. Fit the side plane separately
from the shop's main volume. Both orientations share the same geometry."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent.resolve()))
from stonework import *
clear()
h=House('End-of-terrace')
f=h.frame()
milk='e8dabe5';mud='b9a284';iron='423d382';pine='48645b3'
for y,w,d in [(3.48,.12,.15),(3.67,.21,.21),(3.82,.069,.25),(7.25,.16,.126),(10.52,.19,.214),(10.7,.124,.271)]:
 f.use(1,'String courses')
 f.box(milk,0,y,d*.42,20.11,w,d,.019)
for j in range(7):
 x=-9.75+j*3.25
 f.box(milk,x,7.21,.072,.327,7.04,.145)
 for y in [4.008,7.143,10.337]:f.box(milk,x,y,.103,.405,.266,.213)
for j in range(6):
 x=-8.125+j*3.25
 for l in range(2):
  z=4.503+l*3.116
  f.use(1,'Timber shutters')
  f.box('504438',x,z+.98,.076,1.758,2.118,.149)
  f.box('3045441',x,z+.98,.141,1.647,2.064,.126)
  f.box(milk,x,z-.041,.167,2.076,.213,.334)
  f.box(milk,x,z+2.099,.174,2.011,.204,.371)
  f.arch('3747421',x,z+2.122,.094,.861,.444,.151,8,.086,True)
  f.arch(milk,x,z+2.125,.165,.964,.548,.174,9,.091)
  for s in [-1,1]:
   f.use(1,'Timber shutters')
   f.box(milk,x+s*.888,z+1.017,.13,.167,2.088,.254)
   u=x+s*.392
   f.box('354a453',u,z+1.011,.224,.759,1.939,.094)
   f.use(2,'Ventilated reveals')
   for k in range(15):
    y=z+.152+k*.114
    f.face(['506d603','5773673','556b5e3'][k%3],[(u-.308,.313,y),(u+.308,.313,y),(u+.308,.257,y+.089),(u-.308,.257,y+.089)])
   for d in [-1,1]:f.box(pine,u+d*.352,z+.995,.269,.071,1.992,.114)
   for y in [.092,1.043,1.944]:f.box(pine,u,z+y,.279,.751,.082,.099)
  f.use(2,'Sunburst')
  for a in range(1,6):
   ang=a*pi/6
   f.rod(milk,(x,.21,z+2.112),(x+cos(ang)*.941,.21,z+2.134+sin(ang)*.511),.029,6)
  for u in [-.489,0,.489]:
   f.box(milk,x+u,z-.347,.069,.352,.245,.141)
   f.box(mud,x+u,z-.347,.145,.231,.172,.064)
 if j in [0,5]:continue
 f.use(1,'Ground-level display')
 f.box('42382f3',x,1.611,.071,2.983,3.241,.139)
 f.box('3a4f501',x,1.846,.151,2.769,2.067,.061)
 f.box('763f313',x,3.227,.253,3.244,.283,.488)
 f.box(milk,x,.457,.147,3.225,.914,.23)
 for k in [-1,0,1]:
  f.box('6a43353',x+k*.976,1.838,.189,.093,2.133,.109)
  f.box(mud,x+k*.919,.427,.245,.792,.604,.077)
 # A shallow corrugated awning, clear of head height.
 f.use(2,'Maroon valance')
 for k in range(12):
  u=x-1.62+k*.27
  c='8e4234' if k%2 else '853f35'
  p=[(u,.287,3.231),(u+.275,.287,3.231),(u+.275,1.39,2.783),(u,1.39,2.783)]
  f.face(c,p);f.face(c,p[::-1])
  f.box(c,u+.138,2.671,1.39,.276,.246,.051)
 for t in [-1,1]:f.rod('a394842',(x+t*1.554,.17,2.293),(x+t*1.554,1.344,2.781),.041,7)
for u in [-6.541,6.543]:
 f.use(1,'Gutters')
 f.rod('a189715',(u,.266,0),(u,.266,10.949),.079,8)
 for z in [.431,2.606,3.962,6.811,10.08]:
  f.use(2,'Gutters')
  f.lathe(iron,u,.266,[(z,.1),(z+.061,.1)],9)
for x in [-4.843,4.843]:
 f.use(2,'Air conditioners')
 f.box('d9d4c8',x,4.511,.594,1.261,.721,.664,.062)
 f.rod('4c514f2',(x-.129,.919,4.52),(x-.129,.953,4.52),.293,17)
 for z in range(10):
  f.box('acaea92',x-.129,4.264+z*.056,.966,.661,.019,.038)
 for s in [-1,1]:
  f.box(iron,x+s*.474,4.123,.487,.064,.081,.96)
  f.rod(iron,(x+s*.474,.24,3.89),(x+s*.474,.717,4.12),.024,5)
h.bake();h.geo(HOME/'corner.gz')
f.use(0,'Study wall').box('dfbf92',0,5.39,-.99,20.0,10.78,1.98)
f.part.apply()
studio(h,[('elevation',(12,-17,4.8),(1,.0,5.21),35)],'final' if '--fine' in sys.argv else 'preview')

