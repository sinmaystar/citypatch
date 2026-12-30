import {closest,key} from '../../../src/engine/survey/data.js'

// The survey imports width in metres. Keep the lane paint and wheel tracks
// together even where the source omits an explicit lane count.
export function laneCount(f){
  if(f.arc)return 5
  const n=Math.round(f.h/3.6)
  return f.flags&4?Math.max(1,n):Math.max(2,2*Math.floor(n/2))
}

export function signalOffset(x,z,yaw){
  // A travelling wave along the avenues. A 1 s all-red interval separates
  // perpendicular phases on the two sides of a wide crossing.
  const shift=6*Math.sin(x/620)+5*Math.sin(z/550)
  return shift+(Math.abs(Math.sin(yaw))>Math.SQRT1_2?18:0)
}

export function signalPhase(x,z,yaw,time){
  const phase=(time+signalOffset(x,z,yaw)+36)%36
  return phase<14?'green':phase<17?'amber':'red'
}

// The five entries under the Xiaozhai bridge share the same paved area.
// Take their limits from the painted stop lines, including the oblique
// slip lane which has no separate traffic-light node in the survey.
export function junctions(data){
  const lights=data.crossings.get(data.tile(-88,4060)).lights.filter(a=>a.overpass)
  const arms=lights.map(({x,z,yaw,stop})=>Object.freeze({x,z,yaw,stop}))
  const junction=Object.freeze({arms:Object.freeze(arms)})
  const x=lights.map(a=>a.x-a.ux*a.stop),z=lights.map(a=>a.z-a.uz*a.stop)
  const west=Math.min(...x),east=Math.max(...x),north=Math.min(...z),south=Math.max(...z)
  return (x,z,pad=0)=>x>west-pad&&x<east+pad&&z>north-pad&&z<south+pad?junction:null
}

const usable=new WeakMap()
const {abs,ceil,floor,hypot,min}=Math

// On a divided street the two surveyed widths can overlap. Keep the kerb
// lane fixed and drop an inside lane along the way instead of steering a
// car across the median. A different deck is not opposing traffic.
export function usableLanes(data,f){
  const n=laneCount(f)
  if(!(f.flags&4)||f.arc||n<2)return n
  if(usable.has(f))return usable.get(f)
  const a=f.pts,near={}
  let lanes=n
  for(let i=2;i<a.length&&lanes>1;i+=2){
    const dx=a[i]-a[i-2],dz=a[i+1]-a[i-1],length=hypot(dx,dz)
    const steps=ceil(length/32)
    for(let j=0;j<steps&&lanes>1;j++){
      const t=(j+.5)/steps,x=a[i-2]+dx*t,z=a[i-1]+dz*t
      const px=x+dz*f.h/(2*length),pz=z-dx*f.h/(2*length)
      const streets=data.lines.get(key(floor(px/64),floor(pz/64)))
      if(!streets)continue
      for(const g of streets){
        if(g===f||g.type>18||g.arc||!(g.flags&4)||g.flags&2)continue
        if(!closest(g,x,z,(f.h+2.5)**2,false,near))continue
        const u=g.pts[near.i]-g.pts[near.i-2],v=g.pts[near.i+1]-g.pts[near.i-1]
        if(dx*u+dz*v>-.966*length*hypot(u,v))continue
        const d=((near.x-x)*dz-(near.z-z)*dx)/length
        if(d<0||abs((near.x-x)*dx+(near.z-z)*dz)>length*2.5)continue
        if(abs(data.roadY(f,x,z)-data.roadY(g,near.x,near.z))>2.5)continue
        const opposite=g.h*(.5-.5/laneCount(g))
        while(lanes>1){
          const offset=f.h*((lanes-.5)/n-.5)
          if(offset+min(offset,opposite)+2.5<=d)break
          lanes--
        }
      }
    }
  }
  usable.set(f,lanes)
  return lanes
}
