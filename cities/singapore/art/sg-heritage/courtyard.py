"""Gate, courts and bronze fittings for the Singapore temple."""
from stonework import *
from carving import guardian,Sculpt
def furnish(R,main):
 red='8d30283';red2='68231f3';red3='9d37323';gold='e3b4622';wash='d5cdbd';stone='968f81';iron='31473a2';granite='797672';dark='37201b';jade='1852403'
 for sign in [-1,1]:
   guardian(R,6.288*sign,37.138,.594,sign)
   for x in [7.794*sign,12.83*sign]:
    # Street planters are individual octagonal wells with double rails.
    R.use(2,'Tree wells')
    R.lathe('443e31',x,40.91,[(.033,1.39),(.19,1.31)],8)
    R.lathe('575b36',x,40.91,[(.191,1.26),(.328,1.11),(.442,.551)],8)
    for j in range(8):
     a=tau*j/8
     F=R.sub(x,40.91,a)
     F.box(red2,0,.635,1.326,1.17,.075,.087)
     F.box(red2,0,.14,1.326,1.16,.081,.082)
     F.box(red,-.548,.433,1.326,.081,.823,.085)
     F.box(gold,-.548,.843,1.326,.085,.038,.092)
     for t in range(3):F.box('577257',0,.221+t*.112,1.317,1.079,.051,.049)
   # A bronze door knocker on each open leaf.
   for x,length in [(1.948,1.93),(2.724,1.061),(4.901,1.073)]:
    frame=main.sub(sign*x,.903,-sign*pi*.5)
    frame.use(2,'Open studded doors')
    frame.box(red3,sign*length*.5,2.534,.007,length,3.626,.125)
    for j in [0,1]:
     frame.box(red2,sign*length*.5,2.536+j*1.678-1.677,.079,length+.074,.18,.096)
    for j in range(2):
     frame.box(red2,sign*(.101+j*(length-.2)),2.533,.079,.158,3.558,.095)
    for j in range(1,8):
     for t in range(1,5):
      xx=sign*length*t/5
      frame.use(3,'Gilded studs').rod(gold,(xx,.767+j*.43,.073),(xx,.767+j*.43,.132),.038,7,.021)
    xx=sign*(length-.287)
    frame.box('af80452',xx,2.33,.111,.272,.354,.081,.018)
    S=Sculpt(frame,xx,.143,2.375)
    S.bulb(gold,0,0,.04,.143,.086,.137)
    S.torus('745a302',0,.104,-.131,.136,.143,.028)
    S.bulb(gold,0,.093,-.031,.062,.083,.047)
  # Verdigris bronze incense burner with curved handles.
 F=R.sub(0,24.884)
 patina='5360572';brass='97835b2'
 F.use(2,'Bronze incense cauldron')
 F.lathe(granite,0,0,[(.133,.947),(.246,.948),(.292,.817)],8)
 for i in range(3):
   x=.467*cos(tau*i/3);b=.467*sin(tau*i/3)
   F.lathe(patina,x,b,[(.286,.148),(.39,.172),(.551,.088),(.726,.124),(.926,.062)],10)
 F.lathe(patina,0,0,[(.619,.339),(.756,.624),(.927,.765),(1.136,.811),(1.276,.741),(1.42,.653),(1.571,.834)],24)
 F.lathe(brass,0,0,[(1.232,.762),(1.311,.741)],24)
 F.lathe(brass,0,0,[(1.564,.831),(1.642,.822),(1.668,.757)],24)
 F.lathe('8c7768',0,0,[(1.659,.738),(1.67,.736)],24)
 F.use(3,'Cauldron handles and incense')
 for s in [-1,1]:
   for j in range(9):
    q=j*pi/9;t=q+pi/9
    F.rod(patina,(s*(.689+.348*sin(q)),0,1.392-.346*cos(q)),(s*(.689+.348*sin(t)),0,1.392-.346*cos(t)),.066,7)
 for j in range(17):
   c=j*2.41;r=sqrt(j/17)*.43
   x=r*sin(c);z=r*cos(c)
   F.rod(red,(x,z,1.663),(x*1.21,z*1.21,2.091+.076*cos(j*3.43)),.012,5)
 # A recessed central entry, with glazed screen, dim amber sconces
 # and door reveals visible through the mountain gate.
 F=R.sub(0,21.02)
 F.use(1,'Main portal')
 F.box(dark,0,2.519,.534,6.137,4.504,.271)
 F.box('2319151',0,2.57,.719,5.975,4.193,.168)
 F.box(red,0,4.372,.931,6.218,.384,.417)
 for j in range(6):
   x=(j-2.5)*.951
   F.use(2,'Double folding doors')
   F.box(red2,x,1.11,.872,.864,.857,.107)
   F.box('9c6d432',x,1.11,.936,.621,.56,.032)
   F.box('642b1c3',x,1.105,.961,.563,.502,.038)
   for s in [-1,1]:F.box(red,x+s*.452,2.405,.889,.073,3.611,.104)
   for k in range(9):F.box(red2,x,1.566+k*.291,.87,.898,.059,.069)
   for k in range(5):F.box('6b39283',x+(k-2)*.15,2.858,.873,.038,2.552,.073)
   for k in range(3):F.box('6535164',x+(k-1)*.263,3.395,.817,.064,.22,.041)
 for s in [-1,1]:
  F.use(1,'Inner courtyard lamps')
  for j in range(4):
   x=s*(2.844+j*.126);b=2.342+j*1.97
   F.lathe('3327202',x,b,[(3.54,.047),(5.386,.034)],6)
   F.lathe('c242194',x,b,[(3.032,.153),(3.142,.324),(3.442,.42),(3.589,.357),(3.792,.121)],12,.041)
   F.lathe(gold,x,b,[(3.012,.143),(3.103,.163)],12)
   F.lathe(gold,x,b,[(3.737,.223),(3.849,.151)],12)
   F.lathe('a12119',x,b,[(2.718,.081),(3.042,.032)],7)
   for k in range(8):
    a=k*tau/8
    F.use(3,'Lamp fittings')
    F.rod('942821',(x+.161*cos(a),b+.161*sin(a),3.052),(x+.465*cos(a),b+.465*sin(a),3.409),.018,5)
    F.rod('942821',(x+.217*cos(a),b+.217*sin(a),3.735),(x+.465*cos(a),b+.465*sin(a),3.409),.018,5)
 for j in range(5):
   y=.711-.124*j
   F.use(1,'Inner steps').box('736f67',0,y*.49,1.139+.326*j,6.948,y,.33)
 # Pedestrian paving, service cabinets, gate floor joints.
 for j in range(15):
   R.use(3,'Stone joints').box('605e59',0,.739,32.139+j*.364,11.916,.017,.021)
 for j in range(19):R.box('66625e',.617*(j-9),.736,34.619,.019,.018,5.743)
 for sign in [-1,1]:
   R.use(2,'Courtyard perimeter')
   R.box('adaaa0',sign*9.013,.199,37.384,4.526,.071,2.958)
   for x in [7.634,10.17]:
    R.box('a19781',sign*x,1.679,36.133,1.843,2.485,.082)
    R.box('d6d0bd',sign*x,1.681,36.193,1.719,2.389,.072)
   # Freestanding red and cream service counter behind the side porch.
   R.box(red2,sign*4.168,1.015,27.305,1.829,1.437,3.127)
   R.box('cbab72',sign*4.168,1.764,27.305,1.902,.117,3.235)
   R.box(wash,sign*4.168,1.247,28.871,1.525,.61,.081)

