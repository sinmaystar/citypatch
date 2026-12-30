import {random} from '../../../src/engine/sampling.js'

// The north and south limits of the lawn follow Luan Tree Avenue and
// the curve of Lixing Road. The narrower eastern end meets Library West.
const boundary=[
  [-6775.51,13493.23,13617.65],[-6743.25,13493.04,13623.14],
  [-6721.51,13492.9,13618.46],[-6668.34,13492.74,13606.28],
  [-6610.72,13492.37,13602.86],[-6577.75,13492.24,13603.52],
  [-6574.83,13492.22,13549.92],[-6564.19,13492.16,13520.91],
  [-6548.14,13492.13,13500.63],[-6534.77,13492.05,13492.06]
]
const {min,max,hypot,atan2,abs}=Math

function inGrove(x,z,r=0){
  if(x<boundary[0][0]+r||x>boundary.at(-1)[0]-r)return false
  for(let i=1;i<boundary.length;i++){
    const [l,a,b]=boundary[i-1],[u,c,d]=boundary[i]
    if(x>u)continue
    const t=(x-l)/(u-l)
    return z>=a+t*(c-a)+r&&z<=b+t*(d-b)-r
  }
  return false
}

function paths(q){
  const segments=[]
  for(const z of [13555,13591]){
    for(const way of q.data.tile(-6700,z).ways){
      if(way.type!==20)continue
      const {pts}=way
      const main=pts[0]===-6770.875
      if(!main&&![-6753.75,-6715.125,-6696.875].includes(pts[0]))continue
      for(let i=2;i<pts.length;i+=2){
        const a=pts[i-2],b=pts[i-1],u=pts[i],v=pts[i+1]
        const d=hypot(a-u,b-v),x=(a+u)/2,z=(b+v)/2
        const angle=atan2(a-u,v-b)
        const p=q.add('pavers',x,z,{d,angle,main,inside:inGrove})
        p.height=q.grade
        const dx=(u-a)/d,dz=(v-b)/d
        segments.push((x,z)=>{
          const t=max(0,min(d,(x-a)*dx+(z-b)*dz))
          return hypot(x-a-t*dx,z-b-t*dz)
        })
        if(d>6)q.path([a,b],[u,v],main?11.29:15.6).social=main
      }
    }
  }
  return (x,z)=>min(...segments.map(distance=>distance(x,z)))
}

function seats(q){
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const z=13507+i*24.95,x=-6770.875+(z-13488.625)*.2445
      const pos={x:x+3.344*side,z,angle:Math.PI*.5*side-.239}
      if(!inGrove(pos.x,z,2))continue
      const s=q.place('bench',pos,2.48,.71,{y:q.grade(pos.x,z)})
      q.block(s,0,0,2.48,.71,.91)
      q.lamp({x:pos.x+.51,z:z+2.44})
    }
  }
}

export function promenade(q){
  const grove=q.add('grove',-6660,13557,{boundary,height:q.grade})
  q.plot(grove,252,134,(x,z)=>inGrove(x,z)?q.grade(x,z):-Infinity)
  const clearance=paths(q)
  seats(q)
  const r=random(291574908)
  for(let i=0;i<26;i++)for(let j=0;j<15;j++){
    const x=-6772.36+i*8.53+r()*2.28,z=13495.56+j*8.47+r()*2.42
    if(!inGrove(x,z,2.08))continue
    if(x> -6620&&x< -6581&&z>13576&&z<13600)continue
    if(abs(x+6770.875-(z-13488.625)*.2445)<5.51)continue
    const distance=clearance(x,z)
    if(distance<2.38||distance>8.23&&r()<.64)continue
    const y=q.grade(x,z)
    const kind=r()<.44?'plane':r()<.77?'scholar':'poplar'
    const h=kind==='poplar'?12+r()*3.76:7.17+r()*4.14
    q.plant({x,z},h,kind,y,[.84,.94,.89])
    if(kind==='plane'&&distance<8.3)q.add('limewash',x,z,{y,h})
    if(j%3===0)q.plant({x:x+.45,z:z-.74},.34+r()*.59,'grass',y)
  }
}
