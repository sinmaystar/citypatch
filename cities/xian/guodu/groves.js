import {offset} from './campus.js'

const {PI,sin,cos,hypot,atan2}=Math
const square={x:-4957,z:11410,angle:PI+.039}
const sides=[-1,1]

// Cross sections of the garden between Shushan Road and Xuehai Road.
// Each row records distance north and the two edges of the mapped arc.
const edge=[
  [-45,-72.7,83.4],[-40,-85.4,94.08],[-31,-90.66,98.4],[-21,-88.4,97.6],
  [-15,-87,96],[0,-78.6,88],[10,-73,82.5],[20,-63.9,72.5],
  [29,-54,63.3],[37,-39.6,47.4],[43,-27.5,36.2],[49.65,5.2,5.4]
]

function green(q){
  const s=q.add('fan',square.x,square.z,{...square,edge})
  const c=cos(s.angle),b=sin(s.angle)
  s.height=(x,z)=>q.grade(x,z)-.048
  q.plot(offset(s,4,2.33),190.8,94.66,(x,z)=>{
    const dx=x-s.x,dz=z-s.z
    const u=dx*c+dz*b,v=dz*c-dx*b
    for(let i=1;i<edge.length;i++){
      const [a,l,r]=edge[i-1],[h,p,t]=edge[i]
      if(v<a||v>h)continue
      const k=(v-a)/(h-a)
      if(u>=l+k*(p-l)&&u<=r+k*(t-r))return s.height(x,z)
    }
    return -Infinity
  })
}

function pool(q,u,v,w,d,spill=false){
  const at=offset(square,u,v)
  const s=q.place('pool',at,w,d,{y:q.grade(at.x,at.z)+.457,spill})
  q.block(s,0,0,w,d,.19,-1.13)
}

function path(q,a,b,w,spacing){
  const [x,z]=a,[u,v]=b
  const t=atan2(x-u,v-z)
  q.pad(offset(square,(x+u)*.5,(z+v)*.5,t),w,hypot(x-u,z-v)+.12,'granite',.012)
  if(spacing)q.path(q.point(square,x,z),q.point(square,u,v),spacing)
}

function monument(q,at,w,d,h,inscription){
  const s=q.place('boulder',at,w,d,{h,inscription})
  q.block(s,0,0,w,d,h,-.82)
}

export function fountainSquare(q){
  green(q)
  q.plot(offset(square,1.8,48),109,19)
  q.plot(offset(square,0,-54),73,22)
  pool(q,0,-16.35,21.64,22.42,true)
  pool(q,0,2.22,21.64,14.71,true)
  pool(q,0,19.25,21.64,18.51)
  q.pad(offset(square,1.38,36.54),32.49,15.86,'striped',.021)
  q.pad(offset(square,4.51,46.81),19.89,5.17,'striped',.021)
  const date=q.place('stoneBook',offset(square,1.33,39.9),11.7,3.45)
  q.block(date,0,0,11.7,3.45,1.04,-.42)
  q.pad(offset(square,1.34,-36.13),62.8,17.22,'paving',.023)
  for(const side of sides){
    const u=side===1?13.61:-12.91
    const exit=side===1?29.62:-29.21
    path(q,[u,43.92],[u,-14.24],3.89,9.41)
    path(q,[u,-14.24],[u+(exit-u)*.81,-44.97],4.76,8.12)
    pool(q,side*25.55,11.29,18.39,33.88)
    pool(q,side*45.28,14.03,20.35,14.11)
    pool(q,side*45.28,.6,20.35,12.15)
    pool(q,side*31.05,-11.62,18.97,11.47)
    q.hedge(offset(square,side*38.65,2.14),21.36,1.83,1.19)
    for(const [x,z] of [[47,17.11],[24.5,-22.47],[37.9,-10.4],[51.8,9.86]]){
      const at=offset(square,side*x,z)
      const s=q.place('islet',at,3.69,3.69)
      q.block(s,0,0,3.69,3.69,1.465,-.6)
      q.plant(at,3.65,'shrub',s.y+1.04)
    }
    for(const [x,z] of [[41,-24],[58,-13],[67,-26],[72,-34],[79,-21]]){
      q.plant(offset(square,x*side,z),7.35+1.62*sin(x),'plane')
    }
    for(const [x,z] of [[35,-35],[62,12],[81,-29],[76,-13]]){
      q.plant(offset(square,x*side,z),8.69+1.82*cos(x),'pine')
    }
    path(q,[29*side,-38],[70*side,-38],3.12,10.64)
    path(q,[70*side,-38],[70*side,2],3.12,10.64)
    path(q,[70*side,2],[40*side,-23],2.61)
    path(q,[40*side,-23],[25*side,-23],2.61)
    for(const x of [32,46,62])q.lamp(offset(square,x*side,-41.16))
    for(const v of [-10.61,.5,11.61,22.72])q.lamp(offset(square,side*15.77,v))
    for(let j=0;j<4;j++){
      const at=offset(square,side*(21.19+j*7.52),34.7-j*1.47)
      q.hedge(at,4.67,3.33,.61)
    }
  }
  q.path(q.point(square,-45.4,-33.46),q.point(square,45.4,-33.46),10.16)
}

export function alumni(q){
  const lawn={x:-4960.28,z:11526.47,angle:PI+.0397}
  q.pad(lawn,193.62,112.74,'lawn')
  const stone=offset(lawn,0,48.13)
  monument(q,stone,9.91,2.17,2.25,'maxim')
  for(const sign of sides){
    const u=sign===1?31.04:-29.17
    q.pad(offset(lawn,u,0),4.71,117.72,'granite',.013)
    q.path(q.point(lawn,u,-57.3),q.point(lawn,u,57.21),12.78).social=true
    for(const x of [42.1,57.4,78.89])q.pad(offset(lawn,x*sign,0),1.46,110.83,'paving',.009)
    for(const v of [-44.52,-21.21,2.26,27.23]){
      q.pad(offset(lawn,64.01*sign,v),61.7,1.72,'paving',.02)
      q.path(q.point(lawn,sign*34,v),q.point(lawn,sign*94,v),19.55)
    }
    for(let i=-8;i<=8;i++){
      const v=i*6.34
      if(i%2===0)q.lamp(offset(lawn,u-sign*2.67,v))
      if(i===-7||i===-3||i===4||i===0)continue
      q.plant(offset(lawn,sign*36.6,v),16.81+1.93*cos(i),'pine')
      q.plant(offset(lawn,sign*39.48,v+.86),11.89+1.58*sin(i*3.32),'pine')
      for(let k=0;k<4;k++){
        const x=sign*(48.61+k*13.56+1.9*sin(i+sign*3*k))
        const h=10.84+2.34*sin(i*3.11+k*2.2)+.49*k
        q.plant(offset(lawn,x,v),h,k===1||i%3===0?'ginkgo':'pine')
      }
    }
    for(const v of [-33,13,37]){
      const at=offset(lawn,sign*34.29,v,sign*PI/2)
      const bench=q.place('bench',at,2.6,.72)
      q.block(bench,0,0,2.6,.72,.86)
    }
    monument(q,offset(lawn,sign*85.6,7.41),3.33,1.13,1.32,'alumni')
  }
}
