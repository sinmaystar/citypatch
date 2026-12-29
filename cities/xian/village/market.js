import {lane} from './plan.js'

export const bay=5.82
const count=10
export const eave=3.78,arch=.537
export const profile=t=>eave+arch*(1-t*t)

// The arcade runs down the centre of the gap, leaving two pedestrian
// lanes and the surveyed road at each end. The z axis points west.
function arcade(area){
  const w=4.64,d=count*bay
  const s=area.site('arcade',19.11+d/2,lane,w,d,Math.PI/2,{count})
  for(let i=0;i<=count;i++)area.block(s,0,d/2-i*bay,.297,.297,eave)
  const roof=area.block(s,0,0,w,d,profile(0),eave-.144)
  roof.roofY=(x,z)=>{
    const t=(Math.cos(s.angle)*(x-s.x)+Math.sin(s.angle)*(z-s.z))*2/w
    return s.y+profile(t)
  }
}

export function market(area){
  arcade(area)
  for(const sign of [-1,1]){
    area.route(4.25,lane+sign*2.81,81.16,lane+sign*2.32,2.95)
    area.paths.at(-1).social=true
  }
}
