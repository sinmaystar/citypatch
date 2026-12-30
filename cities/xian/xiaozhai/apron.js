import {rectangle} from '../modern/plan.js'

const {sin,PI,ceil}=Math

// Stagger rows behind the piers. Keep the paired turn arcs, cycle lanes,
// stair landings and the F entrance open. Individual bikes are illustrative.
const rows=[
  [-48.52,4041.55,10,.93],[-28.37,4043.62,7,.917],
  [-38.61,4074.72,9,.928],[-48.37,4082.39,13,.913],
  [-144.82,4045.37,7,.934],[-144.19,4074.63,8,.927]
]
const racks=['hard','seat','rack','seat','parcel','seat','hard','rack','seat']
const rails=[
  [-39.06,-29.68,4047.61],[-21.88,-4.72,4047.61],
  [-39.17,-30.71,4072.85],[-16.1,-4.57,4072.85],
  [-144.63,-136.43,4047.54],[-144.43,-136.47,4073.08]
]

export function apron(data){
  const bikes=[],fences=[]
  const height=(x,z)=>data.surface(x,z,data.land(x,z)+.29)
  for(const [start,cz,n,pitch] of rows){
    for(let j=0;j<n;j++){
      const t=start+2.87*j
      const x=start+j*pitch+.034*sin(t*1.79),z=cz+.108*sin(t*3.66)
      const i=Math.floor((1+sin(t*91.71))*49)
      const bicycle=i%7<3,reverse=i%4===1
      const angle=((cz<4060)!==reverse?1:-1)*PI/2+.117*sin(t*3.72)
      const rack=racks[(j+Math.abs(Math.round(start)))%racks.length]
      const s={kind:'parked',x,z,angle,i:bicycle&&i%3===1?13:i,bicycle,rack,y:height(x,z),w:bicycle?1.74:1.72,d:.61}
      data.obstacle(rectangle(x,z,s.w,s.d,angle).flat(),s.y,bicycle?1.05:1.25,-.05)
      bikes.push(s)
    }
  }
  for(const [a,b,z] of rails){
    const n=ceil((b-a)/2.86)
    const posts=Array.from({length:n+1},(_,i)=>{
      const x=a+(b-a)*i/n
      return {x,z,y:height(x,z)}
    })
    const y=height((a+b)/2,z)
    data.obstacle([a,z-.071,b,z-.071,b,z+.071,a,z+.071],y,1.042,-.087)
    fences.push(posts)
  }
  return {bikes,fences}
}
