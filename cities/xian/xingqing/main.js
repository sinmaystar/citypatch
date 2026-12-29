import {P,lettering} from './finish.js'

// E tower. The crown frames a drum and a catwalk.
export function main(batch,s){
  const g=batch.facade(s)
  g.box(0,-6.71,0,38.43,75.7,29.61,P.plinth)
  for(const sign of [-1,1])g.box(sign*14.42,68.88,0,5.51,9.31,25.77,P.glazing)
  for(const i of [0,2]){
    const f=batch.facade(s,i)
    f.wall(-19.21,0,19.21,68.96,14.833,P.cobalt,[0,0,24,21])
    f.box(0,0,15.46,19.25,61.04,1.28,P.granite)
    f.wall(-9.47,0,9.47,61.08,16.12,P.cobalt,[0,0,10,19])
    for(const sign of [-1,1]){
      const x=sign*12.11
      f.box(x,-6.51,15.01,3.13,89.95,3.09,P.ivory)
      f.box(sign*19.04,-6,14.81,1.52,74.66,2,P.limestone)
      f.box(sign*8.49,0,16.39,.48,62.75,.26,P.ivory)
      f.box(sign*15.98,68.73,12.21,3.1,9.71,2.09,P.cobalt)
      f.box(sign*6.24,62.66,14.81,.51,17.54,.69,P.ivory)
    }
    for(const sign of [-1,1])f.box(sign*12.11,64.29,10.1,3.11,15.93,7.31,P.ivory)
    f.box(0,80.14,14.61,27.35,3.31,3.92,P.ivory)
    f.box(0,60.78,15.07,21.33,3.89,2.63,P.limestone)
    f.wall(-8.02,61.47,8.02,63.61,16.453,P.glass,[0,2,7,3])
    f.wall(-2.94,8.49,2.94,61.04,16.287,P.sky,[1,0,5,25])
    if(g.level<0)continue
    for(let j=0;j<6;j++){
      const y=10.36+j*8.72
      for(const sign of [-1,1]){
        f.box(sign*15.33,y,14.95,7.27,1.52,.47,P.joint)
        for(let k=0;k<3;k++)f.box(sign*6.51,y+k*2.91,16.11,6.83,1.32,.32,P.plinth)
      }
      f.box(0,y,16.36,6.04,.83,.19,P.cobalt)
      if(g.level>0)for(let k=0;k<4;k++)f.box(0,y+.08+k*.18,16.51,6.25,.083,.11,P.iron)
    }
    f.box(0,7.38,16.56,22.22,.86,1.42,P.limestone)
    f.box(0,11.43,16.51,22,.74,1.09,P.ivory)
    for(let k=-4;k<=4;k++)f.box(k*2.29,7.96,16.51,.19,3.51,.33,P.ivory)
    f.box(0,0,16.18,18.72,5.63,.34,P.recess)
    for(const sign of [-1,1]){
      f.box(sign*3.25,0,16.41,1.27,7.3,.69,P.granite)
      f.box(sign*8.2,0,16.41,.57,7.36,.71,P.limestone)
      f.beam(sign*3.35,6.78,sign*4.36,4.16,17.12,.31,.72,P.steel)
    }
    f.box(0,4.19,18.31,12.41,.28,4.12,P.steel)
    f.box(0,3.96,19.62,10.72,.24,.33,P.fluorescent)
    f.box(0,64.41,16.23,21.97,.48,.77,P.ivory)
    lettering(f,'e',0,62.32,16.72,1.46,1.87,P.white)
    for(let j=0;j<9;j++)f.box(0,79.99,16.41-.41*j,21.64,.26,.12,P.frame)
  }
  for(const i of [1,3]){
    const f=batch.facade(s,i)
    f.wall(-14.51,.68,14.51,68.3,19.28,P.cobalt,[4,0,21,25])
    for(let j=0;j<5;j++)f.box((j-2)*6.9,.1,19.32,.91,68.76,.77,P.ivory)
    for(let j=0;j<6;j++)f.box(0,10.41+j*8.74,19.44,29.31,1.52,.47,P.joint)
    f.wall(-12.81,69.24,12.81,77.83,17.17,P.glass,[0,0,9,3])
  }
  g.rod([0,68.91,0],[0,81.44,0],9.42,P.glazing,18)
  if(g.level>=0){
    for(let i=0;i<4;i++)g.rod([0,71.42+i*.84,0],[0,71.58+i*.84,0],9.59,P.steel,18,9.59,false)
  }
  g.rod([0,72.67,0],[0,73.82,0],10.72,P.iron,18)
  g.box(0,82.32,0,27.16,1.16,29.89,P.plinth)
  g.box(0,83.49,0,14.31,2.2,12.04,P.steel)
  for(const sign of [-1,1]){
    g.box(sign*7.1,83.41,0,.52,3.02,20.12,P.limestone)
    g.box(sign*12.43,83.41,0,.41,2.69,20.12,P.frame)
  }
  if(g.level>=0){
    for(let j=-12;j<=12;j++)g.box(0,85.93,j*1.17,32.04,.28,.29,P.steel)
    for(const i of [0,2]){
      const f=batch.facade(s,i)
      for(let j=-7;j<=7;j++)f.box(j*1.88,83.42,14.58,.14,2.99,.15,P.steel)
      for(let j=0;j<4;j++)f.box(0,84.44+.54*j,14.58,32.11,.13,.16,P.frame)
    }
  }
}
