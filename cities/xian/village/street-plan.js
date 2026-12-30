import {spotSeed} from '../../../src/engine/sampling.js'

const {atan2,hypot,round,min,sign}=Math

// Number the bays continuously along the edge. A pair of windows can
// share one shop at street level. The facade material uses the same pair.
export const phase=(id,i)=>(id+5*i)%113

function frontage(data,s,i,side){
  const j=(i+1)%s.starts[1]
  const px=s.pts[2*i],pz=s.pts[2*i+1],dx=s.pts[2*j]-px,dz=s.pts[2*j+1]-pz
  const w=hypot(dx,dz)
  if(w<3.91)return
  const c=side*dx/w,b=side*dz/w
  const angle=atan2(b,c),bays=round(w/3.29),pitch=w/bays
  const offset=phase(s.id,i)
  for(let bay=0;bay<bays;){
    const k=offset+bay
    const n=min(bays-bay,k%2?1:2)
    const width=pitch*n,t=(bay+n*.5)/bays
    const x=px+dx*t,z=pz+dz*t
    bay+=n
    const road=data.road(x,z,12)
    if(!road||(road.z-z)*c-(road.x-x)*b<.881*road.d)continue
    const seed=spotSeed(x,z)
    const retail=(k>>1)*17%31<10
    // An oblique street can pinch one end of the facade to a few
    // centimetres even when the centre has generous pavement.
    let reach=min(.934,road.d-road.f.h*.5-.094)
    if(reach<.113||data.inside(x-.55*b,z+.55*c))continue
    for(const u of [-width*.5,width*.5]){
      const ex=x+u*c,ez=z+u*b
      const end=data.road(ex,ez,12)
      if(end)reach=min(reach,end.d-end.f.h*.5-.094)
      if(data.inside(ex-.05*b,ez+.05*c)||data.inside(ex-reach*b,ez+reach*c))reach=0
    }
    if(reach<.113)continue
    s.addresses.push({x,z,y:s.y,angle,w:width,n,storeys:s.n,seed,retail,reach})
  }
}

export function addresses(area){
  for(const items of area.tiles.values())for(const s of items){
    if(s.kind!=='block')continue
    const {pts,starts}=s,m=starts[1]
    let winding=0
    for(let i=0,j=m-1;i<m;j=i++)winding+=(pts[2*i]-pts[2*j])*(pts[2*i+1]+pts[2*j+1])
    s.addresses=[]
    for(let i=0;i<m;i++)if(i!==s.shopEdge)frontage(area.data,s,i,sign(winding))
  }
}
