import {rgb,tau} from '../../../src/models/structures/kit.js'

const body=0xe4ded1,lip=0xf4eee2,blue=0x204673
const steel=0xa7a8a0,rim=0xd2d1c7,soot=0x37332e
const bamboo=0xc38c4d,reed=0xe5b66b,tea=0x652717
const {sin,cos}=Math

// Share each ring around the whole vessel. The profile is in millimetres.
// The underside of one bowl never seals the opening of the next.
function turn(k,x,y,z,n,rows){
  const at=k.c.length
  k.skin(body,n,rows.length-1,(a,t,j)=>{
    const [r,h]=rows[j]
    return [x+.001*r*cos(a),y+.001*h,z+.001*r*sin(a)]
  })
  let i=at
  for(const [,,tone,light=1] of rows){
    const c=rgb(tone)
    for(let a=0;a<n;a++){
      k.c[i++]=c.r*light
      k.c[i++]=c.g*light
      k.c[i++]=c.b*light
    }
  }
}

export function porcelain(k,rand,coarse=false){
  for(const [x,count] of [[-.227,6],[.12,3]]){
    const z=-.42
    if(coarse){
      const height=83.6+(count-1)*24
      turn(k,x,.93,z,12,[[51,0,body,.64],[96,80,body],[95,height-12,body],
        [96,height-10,blue],[97,height,lip],[.002,height-36,body,.56]])
      continue
    }
    for(let j=0;j<count;j++){
      const rows=j?[[86,58,body,.45]]:[
        [48,0,body,.29],[49,6,body,.55],[64,14,body,.72],[78,32,body,.93]
      ]
      rows.push([91.1,63,body],[93.3,69,lip],[93.7,70,blue],[95.1,74,blue],
        [95.4,75,lip],[97.2,80,body],[97.4,82,lip],[96.6,83.1,lip],[94,83.6,lip])
      if(j===count-1){
        rows.push([92,81,body],[90.2,76,lip],[89.9,75,blue],[89.3,73,blue],
          [88.9,72,body],[78,45,body,.84],[64,24,body,.71],[48,14,body,.63],[.001,12,body,.71])
      }else rows.push([89,81,body,.47],[86,78,body,.26])
      turn(k,x+rand()*.003-.0015,.93+j*.024,z,36,rows)
    }
  }
  if(coarse){
    k.rod(bamboo,[-.227,1.124,-.42],[-.227,1.289,-.42],.03,.057,7)
    return
  }
  for(let i=0;i<25;i++){
    const a=i*2.4,d=.011+.037*rand(),x=d*sin(a),z=d*cos(a)
    const p=[-.227+x,1.067,-.42+z],q=[-.227+x*1.56,1.266+.052*rand(),-.42+z*1.56]
    k.rod(i%3?bamboo:reed,p,q,.0024,.0032,5)
  }
}

function steamPot(k,x,z,coarse){
  k.box(soot,x,.957,z,.552,.052,.528)
  turn(k,x,.98,z,coarse?14:32,[[195,0,soot],[243,21,soot],[243,27,steel,.61],
    [247,86,steel],[251,87,rim],[251,94,rim],[240,96,steel],[.001,96,steel,.74]])
  for(const side of [-1,1]){
    const u=x+.244*side,v=x+.291*side
    for(const p of [z-.048,z+.048])k.rod(steel,[u,1.038,p],[v,1.055,p],.009)
    k.rod(soot,[v,1.055,z-.053],[v,1.055,z+.053],.015,.015,9)
  }
  for(let i=0;i<16;i++){
    const a=i*tau/(i<6?6:10)
    const u=x+(i<6?.088:.183)*sin(a),v=z+(i<6?.088:.183)*cos(a)
    const h=48*(i<6?3:i%3===0?1:2)
    if(coarse){
      turn(k,u,1.076,v,7,[[40,0,tea],[40,h-4,bamboo],[37,h,body],[.001,h,body]])
      continue
    }
    const rings=[]
    for(let j=0;j<h;j+=48){
      const patina=(i+j/48)%3!==0?0x985a2e:0xbc8040
      rings.push([40,j,soot],[40,j+4,patina],[39.3,j+44,patina],[40,j+47,reed])
    }
    rings.push([32,h,reed],[31,h-6,tea],[30,h-6,body],[26,h-3,lip],[.001,h-3,lip])
    turn(k,u,1.076,v,12,rings)
    for(let j=0;j<3;j++){
      const x=u+sin(a+j*2.1)*.014,z=v+cos(a+j*2.1)*.014
      const y=1.073+h*.001
      k.rod([0x9e322a,0x6f902a,0xc98c21][j],[x,y,z],[x,y+.004,z],.006,0,6)
    }
  }
}

function topping(k,x,z,tone,rand,coarse){
  if(coarse){
    turn(k,x,.932,z,9,[[49,0,steel],[89,86,rim],[81,69,tone],[.002,68,tone]])
    return
  }
  turn(k,x,.932,z,18,[[49,0,soot],[76,24,steel,.72],[87,80,steel],
    [91,87,rim],[89,92,rim],[84,89,steel],[81,70,steel,.39],[80,67,tone],[.002,67,tone]])
  k.rod(steel,[x-.014,.988,z],[x+.046,1.104,z+.053],.006,.008)
  for(let j=0;j<30;j++){
    const a=rand()*tau,d=rand()*.074
    const c=tone===reed?(j%2?bamboo:0xe6c184):tone
    k.face(c,[x+d*cos(a),1.002,z+d*sin(a)],[x+d*cos(a)-.007,.999,z+d*sin(a)],
      [x+d*cos(a),.999,z+d*sin(a)-.006])
  }
}

export function riceCakes(k,rand,coarse=false){
  steamPot(k,.786,-.476,coarse)
  for(const [i,tone] of [0x802024,0x44322e,reed,0x866326].entries()){
    topping(k,-1.083+i*.201,-.336,tone,rand,coarse)
  }
  k.box(steel,-.782,.981,-.64,.779,.104,.382)
  k.box(rim,-.782,1.038,-.64,.784,.012,.388)
  for(let j=0;j<3;j++)for(let i=0;i<7;i++){
    const x=-1.099+i*.105+rand()*.008,z=-.763+j*.115+rand()*.008
    const jam=i>4?0xb57a21:0x84202b
    if(coarse){
      turn(k,x,1.044,z,7,[[27,0,body],[30,28,body],[24,31,jam],[.002,32,jam]])
      continue
    }
    turn(k,x,1.044,z,12,[[27,0,body,.69],[30,5,body],[30,27,lip],
      [26,29,body],[25,30,jam],[21,32,jam],[.001,32,jam]])
    for(let j=0;j<7;j++){
      const a=rand()*tau,d=.021*rand(),u=x+d*cos(a),v=z+d*sin(a)
      k.face(j%4?reed:tea,[u,1.079,v],[u-.004,1.076,v],[u,1.076,v-.004])
    }
  }
}
