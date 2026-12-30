import {random,spotSeed} from '../../../src/engine/sampling.js'
import {station} from './trails.js'

const {sin,cos,hypot}=Math

export function brush(area,x,z,kind,h,width=1){
  area.trees.push({x,z,kind,h,y:area.soil(x,z)-.065,width,tint:[.83,.88,1.06]})
}

// The stair is a cut through the understorey. Low growth reaches the
// steps, with taller stems and mountain pine behind the outer rail.
export function thickets(area){
  for(const sites of area.tiles.values())for(const run of sites){
    if(run.style!=='ridge'||run.w<.8)continue
    const seed=random(spotSeed(run.x*32,run.z*32))
    for(const k of [-1,1]){
      const side=run.d*.5
      function at(t){return area.point(run,...station(run,t,k*side))}
      // A second row of low shrubs covers the wider cuts on long flights.
      if(run.n>8){
        const grass=random(spotSeed(run.x*11,run.z*25+k))
        for(let u=.55+grass();u<run.w;u+=2.2+grass()*3.1){
          const [a,b]=at(u/run.w),v=1.65+grass()*1.61
          const x=a-k*run.s*v,z=b+k*run.c*v
          if(!area.clear(x,z,.94)||area.data.road(x,z,4))continue
          const drop=run.y+run.rise*u/run.w-area.soil(x,z)
          if(drop>3.32)continue
          brush(area,x,z,'shrub',1.03+grass()*1.42+Math.max(0,drop)*.57,.93)
        }
      }
      for(let u=seed();u<run.w;u+=.92+seed()*.99){
        const [a,b]=at(u/run.w),v=.31+seed()*.81
        const x=a-k*run.s*v,z=b+k*run.c*v
        if(!area.clear(x,z,.17))continue
        const d=hypot(x-5490.375,z-30817.625)
        if(d<4)continue
        const height=run.y+run.rise*u/run.w-area.soil(x,z)
        if(height>2.76)continue
        const h=(.66+seed()*.98)+Math.max(0,height)*.76
        brush(area,x,z,'shrub',h,Math.min(.83,(v+.17)/h))
        if(seed()<.53)brush(area,x-k*.27*run.s,z+k*.27*run.c,'grass',.37+seed()*.65)
        if(d<27||x>5446&&x<5511&&z>30976&&z<31027||seed()<.71)continue
        const p=a-k*run.s*3.26,q=b+k*run.c*3.26
        if(!area.clear(p,q,1.74)||area.data.road(p,q,2))continue
        brush(area,p,q,seed()<.28?'pine':'scholar',4.3+seed()*5.3,.86)
      }
    }
  }
  const seed=random(5513)
  for(let i=0;i<80;i++){
    const angle=seed()*6.28,radius=3.75+seed()*8.21
    const x=5490.375+radius*cos(angle),z=30817.625+radius*sin(angle)
    if(!area.clear(x,z,.56))continue
    brush(area,x,z,'shrub',1.24+seed()*1.53)
  }
}
