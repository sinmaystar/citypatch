import {offset} from './campus.js'
import {counter} from './shops.js'

const {PI,min,max}=Math
const y=432.21
const place=(x,z,angle=0)=>({x,y,z,angle})

// The stair descends north to the plaza. From the same landing the
// accessible route descends west, parallel to the stone façade.
function slope(q){
  q.deck(place(-6835.17,13512.06),2.18,2.16,y)
  const s=q.place('accessSlope',place(-6842.33,13512.06,PI/2),2.16,12.14)
  const height=(x,z)=>{
    const t=max(0,min(1,(-6836.26-x)/s.d))
    return y+(q.grade(-6848.4,z)-y)*t
  }
  s.height=height
  const ramp=q.block(s,0,0,s.w,s.d,0,-3)
  ramp.noLens=ramp.platform=true
  ramp.roofY=height
  q.plot(s,s.w,s.d,height)
  for(const sign of [-1,1]){
    const rail=q.block(s,sign*1.04,0,.088,s.d,1.074,-2)
    rail.roofY=(x,z)=>height(x,z)+1.074
  }
}

function terrace(q){
  const rail=(x,z,w,angle=0)=>{
    const s=q.place('bleacherRail',place(x,z,angle),w,.091)
    q.block(s,0,0,w,.091,1.09)
  }
  q.deck(place(-6828.02,13531.65),16.48,37.02,y,'mosaic')
  q.deck(place(-6825.25,13562.395),22.02,24.47,y,'mosaic')
  q.flight(place(-6826.945,13512.22,PI),13.21,1.84,y,1,6).finish='unionStep'
  q.flight(place(-6826.48,13575.74),14.46,2.22,y,1,6)
  slope(q)
  rail(-6835.17,13511.02,2.18)
  rail(-6836.19,13568.45,12.25,PI/2)
  rail(-6835.215,13574.56,1.95)
}

function wing(q,x,z,u,v,faces,level=0){
  const w=u-x,d=v-z
  const s=q.place('unionWing',place((x+u)/2,(z+v)/2),w,d,{faces,level})
  const low=level||-1.77
  q.solid(s,0,low,0,w,11.89-low,d,'limestone',!!level)
  return s
}

function wings(q){
  const west=wing(q,-6869.12,13513.95,-6836.26,13553.24,[1,2])
  west.jamb=1
  west.signs=[
    [1,-10.595,'mcdonalds','red',-.974],
    [1,13.405,'cotti','maroon',-.965],
    [2,.31,'dumplings','jade',-.923]
  ]
  wing(q,-6819.78,13513.95,-6780.85,13532.53,[0,2,3]).jamb=-1
  const east=wing(q,-6819.78,13532.53,-6795.75,13553.54,[3])
  east.signs=[[3,1.035,'faculty','limestone',-.559]]
  wing(q,-6814.24,13553.54,-6786.94,13579,[0,3])
  wing(q,-6818.74,13553.54,-6814.24,13574.63,[1],4.29)
  wing(q,-6816.75,13574.63,-6814.24,13579,[1])
  const curve=[[-6877.125,13553.25],[-6876.875,13567],[-6870.75,13573.625],
    [-6864.875,13577.25],[-6857.125,13578.875],[-6849.125,13578.125],
    [-6839.625,13572.125],[-6834.5,13564.625],[-6834.125,13556.875],
    [-6836,13550.125],[-6836.26,13553.25]]
  q.place('studentServices',place(-6855.61,13557.46),43.01,29.11,{curve})
  q.data.obstacle(curve.flat(),y,11.89,-1.77)
}

function atrium(q){
  const s=q.place('studentCentre',place(-6828.02,13513.95,PI),23.76,1.26)
  q.solid(s,0,10.706,-3.75,16.48,1.184,7.5,'limestone',true)
  q.solid(s,0,3.648,-21.855,16.48,8.242,28.71,'ivory',true)
  q.roof(s,-3.12,-8.13,91.12,20.32,14.986,14.226)
  q.solid(s,-3.37,0,-4.112,2.979,.644,.456,'iron')
  for(const x of [-4.67,2.29]){
    q.block(s,x,0,.737,.737,10.78)
    for(let i=0;i<5;i++){
      const v=-7.95-i*6.96
      q.solid(s,x,0,v,.527,3.648,.561,'warmMarble')
    }
  }
  const reader=q.place('drinksMachine',place(-6835.53,13520.52,-PI/2),1.26,1)
  q.solid(reader,0,.012,0,1.26,2.15,1,'indigo')
  const desk=q.place('cardOffice',place(-6834.45,13531.71,-PI/2),6.2,1.81)
  q.solid(desk,0,0,0,5.93,.954,.71,'indigo')
  q.solid(desk,0,.954,0,6.04,.071,.803,'beech')
  q.solid(desk,0,2.71,.023,6.01,.68,.432,'indigo')
  for(const sign of [-1,1]){
    q.solid(desk,sign*2.97,0,-.666,.128,3.648,2.15,'ivory')
    q.attendant(desk,sign*1.32,-1.07,8,18,sign<0?3:0)
  }
  const browse=q.path(q.point(desk,-2.12,1.26),q.point(desk,2.12,1.26),4.14,true)
  browse.browse=[desk.angle,desk.angle]
  browse.close=18
  for(let i=0;i<2;i++){
    const m=q.place('drinksMachine',place(-6820.36,13524.16+i*1.46,PI/2),1.26,1,{red:!i})
    q.solid(m,0,.012,0,1.26,2.15,1,i?'red':'indigo')
  }
}

function services(q){
  counter(q,-6818.74,13563.22,1,7.39,4.5,'lucky','ochre',8,21.5,y)
  for(const [business,z,w,trim] of [['store',13556.53,5.98,'jade'],['hotpot',13570.77,7.71,'vermilion']]){
    const shop=q.place('unionShop',place(-6816.49,z,PI/2),w,4.5,{trim,business})
    q.solid(shop,0,-1.23,0,w,5.52,4.5,'cream')
  }
  for(const [x,z,angle] of [[-6820.26,13539.52,PI/2],[-6835.89,13542.64,-PI/2]]){
    const news=q.place('noticeCase',place(x,z,angle),11.21,.48)
    q.solid(news,0,.61,0,11.21,2.68,.32,'walnut')
  }
  for(const [x,z] of [[-6835.52,13518.31],[-6820.61,13519.03],[-6821.26,13548.84],
    [-6834.88,13550.6],[-6834.29,13570.35]]){
    const s=q.place('pot',place(x,z),.656,.65)
    q.block(s,0,0,.642,.642,1.22)
  }
  q.path([-6827.25,13514.7],[-6827.25,13572.87],12.63,true).social=true
  q.path([-6831.87,13553.76],[-6831.87,13572.28],7.67)
}

function square(q){
  q.plot(place(-6828.02,13536.56),120.6,91)
  q.pad(place(-6825.01,13503.49),88.64,20.92,'mosaic')
  q.pad(place(-6828.1,13578.26),23.75,7.26,'mosaic')
  q.pad(place(-6879.42,13533.44),18.18,38.7,'paving')
  for(const x of [-6864.19,-6854.06,-6843.96,-6812.77,-6802.55,-6791.43]){
    const tree=place(x,13498.64)
    q.hedge(tree,3.78,3.41,.55)
    q.plant(tree,9.61+Math.sin(x)*.87,'scholar')
    const seat=q.place('bench',offset(tree,0,2.69),2.48,.71,{y:q.grade(x,13501.33)})
    q.block(seat,0,0,2.48,.71,.89)
  }
  for(const x of [-6834.1,-6827.1,-6815.5,-6805.44])q.plant({x,z:13588.53},10.47,'plane')
  for(const x of [-6841.71,-6837.75,-6831.11,-6823.93,-6819.68,-6810.76]){
    const z=13597.62+Math.cos(x)*2.41
    q.plant({x,z},7.13+Math.sin(x)*1.34,'scholar',q.data.land(x,z),[.89,.952,.773])
    q.plant({x:x+.812,z:z-2.51},2.71,'shrub')
  }
  for(let i=0;i<11;i++){
    const x=-6835.5+i*1.975,z=13592.17+Math.sin(i*1.51)
    q.plant({x,z},2.42+.482*Math.cos(i*2.98),'shrub')
  }
  q.path([-6888.09,13494.68],[-6789.6,13494.68],11.16).social=true
  q.path([-6861.43,13505.68],[-6791.72,13505.68],12.81)
  q.path([-6880.32,13516.59],[-6880.32,13565.88],13.28)
}

export function studentCentre(q){
  square(q)
  terrace(q)
  wings(q)
  atrium(q)
  services(q)
}
