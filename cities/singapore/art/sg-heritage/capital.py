"""Capital Tower, 168 Robinson Road, and the Cecil Street parking frontage."""
from curtain import *
porcelain='d7d8d55'
marble='c6c5be8'
shadow='343b40'
glass='3d52669'
louvers='6a71762'
def portal(q,x,half=2.814,into=False):
 # Through the opening the driveway falls away, below an illuminated soffit.
 q.use(0,'Parking apron')
 q.box('47494b',x,.027,-4.33,half*2,.161,9.47)
 q.box('504e49',x,4.883,-4.36,half*2,.153,9.72)
 for s in [-1,1]:
  u=x+half*s
  q.box('bcbcb9',u,2.43,-3.89,.196,4.92,8.114)
  q.box('5659612',u,2.43,.113,.234,4.876,.319)
  q.box('dad5ca8',u-s*.248,.15,-3.88,.395,.347,8.326,.041)
  for j in range(15):q.use(2,'Painted kerb').box('c09223' if j%2 else '2d2c2a',u-s*.317,.209,-.164-j*.538,.339,.312,.519)
 q.use(1,'Clearance grille')
 q.box('2434422',x,4.179,-.089,2*half-.146,1.219,.22)
 q.box('5e65692',x,4.85,.112,2*half+.308,.199,.316)
 q.box('34393d2',x,3.537,.11,half*2,.132,.376)
 if into:q.use(2,'Carpark direction').label('e1dec44','Carpark      IN',x,4.102,.112,half*1.77,.352,.067)
 else:q.use(2,'Carpark direction').label('e1dec44','Carpark    EXIT',x,4.102,.112,half*1.809,.352,.071)
 for j in range(2):
  u=x+(j-.5)*1.589*half
  q.rod('655e522',(u,-.549,3.889),(u,-.549,3.114),.026,5)
 for j in range(9):
  w=half*1.804/9
  q.rod('cf9728' if j%2 else '2d30312',(x+(j-4.5)*w,-.548,3.086),(x+(j-3.5)*w,-.548,3.086),.11,9)
 for j in range(3):
  q.box('f3eee04',x,4.715,-2.222-j*2.71,half*1.456,.135,.206)
 # Rear remains open into the playable parking deck.

def capital(f,plate,ctl):
 # Floor heights are anchored to the four tagged setbacks. The main
 # shaft is cruciform with an inset central volume between two wings.
 q=f.sub(-12.321,22.917,pi)
 plate(145700,'bcbeba8',5.081,29.332,'Parking and technical floors')
 q.use(0,'Carpark back')
 f.box(marble,10.519,2.617,68.681,11.536,5.411,28.331)
 f.box(marble,19.277,2.617,54.427,3.537,5.41,17.754)
 q.box('b0b2b28',7.916,16.799,-8.328,41.702,23.191,15.937,.367)
 q.box('737774',18.171,2.653,-13.549,20.606,5.617,9.331)
 q.box('565f5d',6.363,5.245,-6.223,46.299,.448,13.419)
 for u,b,w,d in [(-28.682,-3.773,1.052,8.721),(-19.256,-4.6,1.178,9.738),(-13.671,-3.854,.722,8.33),(-7.87,-3.703,.894,8.284),(28.794,-3.172,1.496,7.372)]:
  q.use(0,'Stone reveals').box(marble,u,2.623,b,w,5.416,d)
 portal(q,-24.368,3.719)
 portal(q,-10.997,2.216,True)
 q.use(0,'Dropoff pier')
 q.box('a3a29d8',-16.426,2.5,-3.33,5.19,5.422,3.628)
 grilles(q,-16.471,-1.43,3.83,4.361,.885,7,louvers)
 q.use(2,'Dropoff directory').label('e7e0c84','LOBBY',-15.661,2.219,-1.339,1.27,.282,.082)
 # Course the front with pale horizontal stone panels. The curved drum
 # sits in a deep rectangular opening to the left of the car park doors.
 q.use(0,'Front cladding')
 q.box('c6c8c58',0,5.403,.175,57.418,.779,.825)
 q.box('cacbc98',-20.83,8.449,.187,15.651,5.944,.841)
 q.box('c8cac78',7.948,8.472,.289,41.806,6.04,.684)
 q.box('8589872',-20.746,11.269,.513,15.718,.146,.363)
 for n in range(3):
  u=-26.392+n*5.451
  q.use(1,'Decorative brass clips')
  q.box('555c602',u,6.645,.664,4.078,.213,.162)
  q.box('a28a722',u,6.645,.795,.386,.463,.206)
 q.use(0,'Weather screen')
 q.box('343939',-20.765,16.846,.197,14.834,11.018,.532)
 q.box('bbbcb98',-28.016,16.85,.572,1.202,11.211,.963)
 q.box('cacbc78',-13.698,16.85,.482,1.226,11.219,1.231)
 q.lathe('282e31',-20.934,-2.619,[(11.381,4.746),(22.139,4.746)],32)
 for j in range(53):
  z=11.444+j*.203
  q.use(1,'Horizontal louvre blades').lathe('8a8c862',-20.934,-2.619,[(z,4.726),(z+.038,4.978),(z+.105,4.964)],33)
 # Six upper rows of recessed service bays and side blades.
 for j in range(10):
  u=-25.796+j*5.747
  start=4 if j<=2 else 0
  if j>2:
   lobby(q,u,.718,6.781,3.04,3.425,2,glass,3,anodised,False)
   for s in [-1,1]:
    grilles(q,u+s*1.913,.711,8.361,.93,1.763,14)
    q.use(1,'Ribbon windows').box('7077722',u+s*1.91,7.541,.766,.942,1.579,.156)
   q.use(1,'Decorative brass clips').box('ae947b2',u,6.651,.864,.345,.465,.129)
  for k in range(start,6):
   y=11.549+2.813*k
   q.use(0,'Parking bays').box('a8acaa8',u,y+1.287,.137,5.745,2.812,.894)
   q.use(1,'Recessed panels')
   q.box('3e4145',u,y+1.176,.571,2.591,2.044,.164)
   q.box('b5aaa28',u,y+1.179,.696,2.287,1.918,.146)
   q.box('988c832',u,y+1.164,.796,.212,.241,.085)
   for s in [-1,1]:grilles(q,u+s*1.84,.703,y+.168,1.081,2.036,14,louvers,.188)
  q.use(1,'Stone ribs').box('bfC1bd8',u-2.642,19.784 if j>2 else 25.633,.619,.621,16.925 if j>2 else 5.267,.238)
  if j<3:
   q.use(0,'Link over drum').box('afb0ad8',u,22.346,.26,5.741,.583,1.087)
 q.use(0,'Mechanical level')
 q.box('989f9f8',0,29.479,-3.757,57.322,2.729,8.914)
 grilles(q,0,.773,28.285,57.201,1.326,10,'9496932')
 lobby(q,0,.676,29.823,57.121,2.147,38,'485c729',1,aluminium,False)
 for i in range(5):grilles(q,-26.839+3.121*i,.632,32.639,2.839,5.042,32,'646b6b2')
 q.use(0,'Mechanical level').box('babcba8',-20.539,34.962,-3.977,16.143,6.561,9.036)
 q.box(marble,3.778,34.982,-3.561,32.141,6.484,8.827)
 grilles(q,3.561,.941,32.716,31.018,5.169,33,'656a692')
 # Multiple clear shop bays and recessed car park ramp.
 for j in range(6):
  u=-4.678+j*5.752
  q.use(0,'Retail pillars').box(marble,u+2.863,2.618,-1.028,.84,5.287,3.321)
  lobby(q,u,-2.127,.149,5.036,4.413,4,'45565c9',2,chrome)
  if j in (0,2,5):doors(q,u,-2.025,.126,3.483,3.432)
  q.use(1,'Valance').box('d0c7b84' if j in (1,4) else '4848492',u,4.127,-1.759,4.783,.565,.247)
  if j in (1,4):q.use(2,'Shop plates').label('3847572','DENTAL' if j==1 else 'KOPI',u,4.085,-1.601,2.468,.321,.065)
 # Tower elevations with pale vertical piers between paired blue windows.
 def shaft(path,y,t,n):
  for a,b in pairs(path):
   v,w=facet(f,a,b)
   m=max(1,round(w/5.186))
   for i in range(n):
    z=y+(t-y)*i/n;h0=(t-y)/n
    v.use(0,'Silver spandrels')
    v.face('c4c8c65',[(-w/2,0,z),(w/2,0,z),(w/2,0,z+h0*.347),(-w/2,0,z+h0*.347)])
    cassette(v,(-w/2,0),(w/2,0),(-w/2,0),(w/2,0),z+h0*.347,z+h0,n=m*3,h=0,vision='526a809',bars='606a752')
    v.use(1,'Window heads').box('717a822',0,z+h0*.333,.017,w,.128,.163)
   for j in range(m+1):
    v.use(0,'Limestone facade ribs').box('b8bcbe5',w*((j/m)-.5),(y+t)/2,.035,.976 if j and j<m else .549,t-y,.25)
 def sequence(i):
  p=ctl(i)
  if sum(x*B-X*b for (x,b),(X,B) in pairs(p))<0:p.reverse()
  return p
 shaft(sequence(145690),31.971,162.934,27)
 shaft(sequence(145691),162.934,190.048,6)
 shaft(sequence(145691),190.048,228.947,8)
 for z in [162.91,189.862,228.855]:
  plate(145690,'a9adb15',z,z+.44,'Fire separation and coping')
  for a,b in pairs(sequence(145690)):
   v,w=facet(f,a,b)
   v.use(0,'Transfer beams').box('94999d2',0,z+.098,.059,w,.855,.474)
   if z>225:continue
   grilles(v,0,.273,z+.583,w,1.96,12,'79838a2')
 # Slender illuminated rooftop crown.
 r=f.sub(-20.053,53.011)
 path=fillet(29.718,47.82,1.121,3)
 for a,b in pairs(path):
  for i in range(5):
   y=229.031+i*4.911
   cassette(r,a,b,a,b,y,y+4.911,h=.276,vision='5065789',opaque='3e50609',spacing=1.461,bars=chrome)
  v,w=facet(r,a,b)
  for n in range(1,round(w/1.57)):
   u=w*(n/round(w/1.57)-.5)
   v.use(0,'Crown fins').box('bebfbf2',u,241.612,.057,.151,24.962,.34)
 terrace(r,'949b9c2',29.977,48.04,1.159,253.44,.61)
 terrace(r,'aeb0b12',44.474,51.456,1.337,229.048,.429)
 r.use(1,'Rooftop equipment')
 r.box('8284832',0,254.626,0,15.691,1.346,25.941)
 # Fill the side and Robinson frontage of the contiguous podium.
 r.use(0,'Robinson Road core')
 r.box('a2a5a48',0,18.602,4.61,48.723,26.933,50.916)
 r.box('a2a5a48',-4.712,2.55,4.61,39.289,5.294,50.916)
 r.box('a2a5a48',19.619,2.551,15.916,9.485,5.302,28.304)
 for a,b in pairs(sequence(145690)):
  v,w=facet(f,a,b)
  if a[1]<23.15 and b[1]<23.15:continue
  if w<3.01:continue
  if max(a[0],b[0])< -4.92 or min(a[1],b[1])>54.396:lobby(v,0,.219,.083,w,8.49,max(2,round(w/1.617)),glass,3,chrome)
  for j in range(5):
   y=9.166+4.463*j
   cassette(v,(-w/2,.15),(w/2,.15),(-w/2,.15),(w/2,.15),y,y+4.454,h=.397,opaque='a9adac5',vision='465a739',bars=chrome)

def cecil_forecourt(f):
 # The two surveyed edges step apart at the access drive. Return the
 # stone backing and turn a splayed bay towards the pedestrian arcade.
 a,b=18.928,19.449
 width=hypot(5.674,6.814)
 e=f.sub(a,b,pi+atan2(6.814,5.674))
 e.use(0,'Chamfered car park return')
 e.box('797c7b8',0,16.145,-5.166,width+.083,23.496,9.481)
 e.box('5255568',0,2.224,-4.715,width-.37,4.576,4.188)
 e.box('817e748',0,4.247,-2.201,width+.32,.428,5.489)
 for s in [-1,1]:
  e.box('979b998',s*4.023,2.296,-1.43,.645,4.622,3.641)
  e.box('7479762',s*4.013,.371,-1.416,.763,.521,3.723)
 e.use(1,'Seating bay')
 lobby(e,0,-2.582,.147,7.598,3.823,5,'3441489',2,anodised)
 doors(e,-1.473,-2.413,.117,2.273,3.196)
 e.box('272f332',0,3.664,-.525,7.491,.732,1.156)
 e.box('71685b2',0,3.286,-.079,7.523,.069,.317)
 for x in [-2.641,0,2.641]:e.box('ffecbb4',x,3.262,.104,1.316,.018,.149)
 e.use(2,'Tenant sign')
 e.label('ede0bc4','168   ROBINSON',0,3.726,.129,3.704,.34,.052)
 for j in range(6):
  z=4.475+3.758*j
  e.use(0,'Plant enclosure')
  e.box('a8a9a68',0,z+.367,-.183,width+.322,.869,.698)
  if j<2:lobby(e,0,-.328,z+.787,width-.49,2.959,6,'525e669',2,anodised,False)
  else:
   e.box('383b3c10',0,z+2.168,-.212,width-.218,2.719,.622)
   for i in range(7):
    e.use(1,'Service grille posts').box('6267672',width*(i/6-.5),z+2.188,.084,.113,2.911,.224)
  for s in [-1,1]:
   e.use(0,'Return piers').box('b4b5b28',s*4.275,z+1.782,-.415,.571,3.781,1.556)
  e.use(1,'Return cornices').box('c7c9c52',0,z+.896,.084,width+.26,.125,.654)
 e.box('8b8e8b2',0,27.616,-.142,width+.477,.611,1.23)
 # Fall from the arcade across two carriage entrances to the asphalt.
 # Y-up corner heights also feed the game's foot and vehicle contact code.
 def strip(c,u,U,v,V,y,Y):
  f.face(c,[(u,v,y),(u,V,Y),(U,V,Y),(U,v,y)])
 f.use(0,'Continuous apron')
 f.box('8381788',6.552,.017,16.611,25.316,.213,12.688)
 strip('797a778',-6.09,19.183,7.352,10.49,.082,.148)
 f.box('908e868',19.615,.048,13.018,4.912,.174,10.561)
 for a,b in [(-4.137,1.425),(7.688,16.351)]:
  f.use(0,'Ramped surface')
  strip('5557538',a,b,10.37,23.24,.16,.136)
  strip('62625e8',a,b,7.294,10.37,.089,.16)
  for k in range(3):
   u=a+(b-a)*(k+.5)/3
   f.use(2,'Drainage channel').box('4346452',u,.192,20.269,(b-a)/3-.018,.054,.361)
   for j in range(17):
    f.box('7374712',u+(j-8)*(b-a)/52,.221,20.272,.046,.022,.327)
  for s in [a+.157,b-.157]:
   f.use(1,'White lane edges').box('d7d3c25',s,.174,16.023,.115,.022,11.218)
  for j in range(7):
   u=a+(j+.5)*(b-a)/7
   f.box('dbd5c55',u,.175,14.823,(b-a)*.58/7,.016,2.143)
  # Direction arrows are on the ramp, never across the footway.
  v=(a+b)*.5;d=1 if a<0 else -1
  f.box('dfddca5',v,.172,18.131-.329*d,.193,.021,1.739)
  f.face('dfddca5',[(v-.749*d,18.414,.189),(v,18.414+d*1.021,.189),(v+.749*d,18.414,.189)])
 for a,b in [(-8.147,-4.139),(1.417,7.671),(16.343,20.675)]:
  f.use(0,'Splitter islands')
  f.box('9999928',(a+b)*.5,.121,9.18,b-a,.174,3.355,.474)
  n=max(1,round((b-a)/.736))
  for j in range(n):
   x=(a+b)*.5+(j+.5-n*.5)*(b-a-.518)/n
   f.use(1,'Black and white curb').box('d6d3c75' if j%2 else '41423e',x,.175,7.504,(b-a-.518)/n-.011,.173,.233)
  f.use(1,'Low clipped planting').box('474730',(a+b)*.5,.223,9.171,b-a-.773,.059,2.249,.246)
 for x in [1.896,7.025,16.811]:
  f.use(1,'Vehicle crossing beacons')
  f.lathe('5e61622',x,10.549,[(.16,.131),(.41,.108),(.53,.072),(2.327,.064)],9)
  f.box('292e302',x,2.117,10.554,.278,.433,.372,.034)
  for j in [-1,1]:f.rod('f5a4314',(x,10.541,2.119),(x+.161*j,10.541,2.119),.087,11)
 # One long tapered lantern, from a plinth through a tangent arc, with
 # a two-part gasket, dimmable LED and a small bus lane time plate.
 x,b=10.714,-7.848
 f.use(0,'Cecil Street luminaire')
 f.lathe('a1a5a42',x,b,[(-.16,.216),(.413,.216),(.563,.152),(8.615,.092)],12)
 for k in range(12):
  r=2.525
  def elbow(t):
   a=pi*t/26
   return (x,b+r*(1-cos(a)),8.614+r*sin(a))
  f.rod('959a9a2',elbow(k),elbow(k+1),.095-.002*k,9,.093-.002*k)
 f.rod('979c9c2',elbow(12),(x,b+3.993,11.349),.072,9,.058)
 f.box('5b60602',x,11.364,b+4.228,.414,.129,1.064,.078)
 f.box('bfbeb42',x,11.446,b+4.229,.373,.044,.979,.063)
 f.box('f2e3c84',x,11.291,b+4.291,.324,.063,.689,.068)
 e=f.sub(x-.162,b+.372,-pi/2)
 e.use(2,'Lane operating hours')
 e.box('9299932',0,3.914,-.018,.861,1.233,.064,.039)
 e.box('24649a',0,3.914,.027,.837,1.211,.035,.033)
 for t,z,w,h in [('BUS LANE',4.321,.754,.137),('MON - FRI',4.033,.632,.091),('7.30 - 9.30',3.811,.688,.102),('5.00 - 8.00',3.573,.688,.102)]:
  e.label('e7e5dc5',t,0,z,.061,w,h,.02)


def garage(f):
 # A playable interpretation within the measured plinth (no as-built plan).
 # Leave a 10 m turning aisle in front of the six parking bays.
 beige='aba89e';blue='264f60';chalk='e0ded05';dusk='45494a'
 f.use(0,'Carpark enclosure')
 f.box('827f7a11',6.291,.019,42.297,22.764,.228,24.483)
 f.box('61605d',6.291,4.966,42.297,22.764,.761,24.483)
 f.box(beige,6.234,2.409,54.286,22.021,4.826,.394)
 for u,b,d in [(17.085,40.966,27.836),(-4.769,41.862,25.796)]:
  f.box('a6a69f',u,2.411,b,.363,4.816,d)
  f.use(1,'Safety bands')
  for y,h,c in [(.527,.961,blue),(1.101,.044,blue),(2.137,.119,'d69c27')]:
   f.box(c,u,y,b,.404,h,d)
  for j in range(4):
   f.box('91918a8',u,2.333,33.355+j*6.483,1.083,4.641,.427)
 f.use(1,'Headroom beams')
 f.box('84847e8',4.718,2.356,30.198,6.71,4.942,3.714)
 f.box('777a74',6.396,4.231,31.079,22.316,.771,.636)
 for j in range(3):
  f.box('9b9b95',6.271,4.365,35.581+6.405*j,22.153,.548,.417)
 for u in [4.137,12.765]:
  f.box('a7a89f',u,2.376,48.719,.525,4.804,.563,.038)
  f.box(blue,u,1.081,48.719,.554,1.93,.591,.037)
  for z in [1.776,1.917]:f.box(chalk,u,z,48.719,.576,.061,.617,.042)
 # Luminaires, suspension wire, sprinkler main and conduit.
 for b in [32.152,38.41,44.84,50.61]:
  for u in [-1.311,5.461,12.816]:
   f.use(1,'Ceiling luminaires')
   f.box('4144432',u,4.291,b,3.688,.189,.332)
   f.box('d4ded94',u,4.165,b,3.556,.081,.266)
   for s in [-1,1]:f.use(2,'Suspension wires').box('6669672',u+1.487*s,4.467,b,.035,.318,.033)
 for u,c,r in [(15.706,'9f3e2a2',.091),(-3.473,'8e422f2',.079),(-3.044,anodised,.058)]:
  f.rod(c,(u,31.319,3.923),(u,54.224,3.923),r,9)
  for j in range(6):
   b=32.333+j*3.947
   f.rod('6f6f6b2',(u,b,3.88),(u,b,4.617),.033,6)
   f.rod('464a482',(u,b-.061,3.923),(u,b+.061,3.923),r+.027,8)
 # Distinct directional signage on either side of the portal.
 for u,span,word in [(12.042,6.633,'EXIT    ↑'),(-1.351,3.899,'P   →')]:
  f.use(1,'Parking wayfinding')
  f.box('2636392',u,3.638,32.053,span,.724,.133)
  e=f.sub(u,32.053,pi if u<0 else 0)
  e.label('d3eedf4',word,0,3.621,.094,span*.54,.423,.071)
  for s in [-1,1]:f.box('5156562',u+span*.386*s,4.311,32.053,.054,.764,.057)
  f.box('d7d3be5',u,.157,34.273,span-.386,.026,.247)
  for s in [-1,1]:
   x=u+s*(span/2-.103)
   f.box('4e55562',x,.577,30.257,.293,.944,.387,.056)
   f.box('adb1ad2',x,1.13,30.248,.339,.358,.449,.05)
   f.box('103437',x,1.139,30.251,.276,.251,.487)
   f.box('66e1844',x,1.161,30.267,.191,.032,.502)
 # Paint and signs for bays C01 to C06.
 e=f.sub(4.137,54.067,pi)
 e.use(1,'End wall')
 e.box(blue,0,1.169,.004,17.259,1.319,.075)
 e.box('d09a2d',0,1.91,.004,17.243,.097,.073)
 for j in range(7):
  x=(j-3)*2.862
  e.box('e6e1cc5',x,.161,3.03,.082,.031,5.432)
  if j==6:break
  x+=1.431
  e.use(1,'Bay numbers')
  e.label('f1edda5','C0'+str(j+1),x,1.379,.093,1.278,.447,.052)
  for s in [-1,1]:
   e.box('313434',x+s*.689,.216,1.16,.758,.161,.243,.042)
   e.box('cc97315',x+s*.689,.306,1.138,.537,.051,.189,.023)
   e.box('e1dcc55',x+s*1.233,.165,5.662,.446,.031,.126)
 # Lift lobby with a framed call panel and industrial guard rail.
 e=f.sub(14.632,48.972,pi)
 e.use(0,'Parking lift')
 e.box('6877752',0,2.315,-2.61,3.661,4.719,5.232)
 e.box('343c3e2',0,1.509,.082,2.933,2.926,.192)
 for s in [-1,1]:
  e.box('afb0aa2',s*.641,1.378,.205,1.239,2.601,.076)
 e.box('557872',0,3.471,.074,3.584,.861,.177)
 e.use(1,'L1 signs')
 e.label('e2efd94','L1    LIFTS',0,3.451,.211,2.124,.38,.061)
 e.box('c3c5be2',-1.624,1.626,.108,.174,.441,.047)
 for k in range(2):e.box('f9c75c4',-1.624,1.716-k*.163,.148,.075,.055,.033)
 for b in [47.941,48.259]:
  f.rod('b5aca52',(12.041,b,.108),(12.041,b,.959),.06,9)

