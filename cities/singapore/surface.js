import {coveredDrive} from './driving/carpark.js'
import {wave} from './render/waves.js'
import {seaFloor} from './map/bathymetry.js'
import {inPool} from './activities/swim/pool-sites.js'
import {indoor} from './world/basement.js'
import {limits} from './map/data.js'

// The two lanes and their alternating heights match the flights in beach_books.py.
const brasCos=Math.cos(.667),brasSin=Math.sin(.667)
function brasBasahStairs({x,y,z}){
  const dx=x+3192.125,dz=z+2416.6625
  if(Math.abs(dx)>50||Math.abs(dz)>33)return false
  const u=dx*brasCos+dz*brasSin,v=dz*brasCos-dx*brasSin
  // Engage the stair solver before a sprint crosses the first nosing.
  const from=-14.787,to=-5.211,entry=.16
  if(v<from-entry||v>to+entry)return false
  const west=Math.abs(u-37.117)<=1.213
  if(!west&&Math.abs(u-40.114)>1.213)return false
  const slope=Math.max(0,Math.min(1,(v-from)/(to-from))),rise=3.968
  const support=2.142+rise*(west?2-slope:slope)
  // Each lane serves a second flight two storeys above the first.
  const tread=rise/24+.02
  return Math.abs(y-support)<tread||Math.abs(y-support-2*rise)<tread
}

// Resolve multi-storey areas here. The solver only knows about metres, floors,
// footprints and ray lengths. The local survey knows which storey is open.
export function singaporeSurface(sg) {
  const land = (x,z) => sg.land(x,z)
  return {
    bounds:limits,
    enclosed:p=>indoor(sg,p),
    level:p=>inPool(p)?.water??sg.water(p.x,p.z),
    walkSpeed:p=>indoor(sg,p)||sg.galleryBoom?.(p)>.31||sg.isletBoom?.(p)>.31?3.59:4.52,
    runSpeed:9.1,
    stairs:p=>indoor(sg,p)&&sg.canopyStairs?.(p)||sg.airportStairs?.(p)||
      sg.centreStairs?.(p)||sg.isletStairs?.(p)||brasBasahStairs(p),
    ceiling({x,y,z},inside){
      const terminal=x>11000&&x<12190&&z< -6770&&z> -9650
      return (inside?sg.jewelCeiling?.(x,z,y):null)??(terminal?sg.airportCeiling?.(x,z,y):null)??(!inside?sg.soffit?.(x,z,y):null)
    },
    land,wave,data:sg,coveredDrive,
    get weather(){return sg.weather},
    get landing(){return sg.landing},
    seaFloor:(x,z)=>seaFloor(sg,x,z),
    water:(x,z)=>sg.water(x,z),
    ground:(x,z,upTo)=>sg.ground(x,z,upTo),
    surface:(x,z,upTo)=>sg.surface(x,z,upTo),
    push:(...args)=>sg.push(...args),
    trace:(...args)=>sg.trace(...args),
    underpass:(x,z,y)=>sg.inT4Tunnel?.(x,z,y),
    occluded(x,y,z) {
      if (x>11870 && x<12105 && sg.inJewel?.(x,z)) {
        const deck=sg.jewelFloor?.(x,z,y+.26)
        const ceiling=sg.jewelCeiling?.(x,z,y-.733)
        return deck!=null&&y<deck || ceiling!=null&&y>ceiling
      }
      if (x>11000 && x<12190 && z< -6770 && z> -9650) {
        const deck=sg.airportY?.(x,z,y+.26)
        const ceiling=sg.airportCeiling?.(x,z,y-.733)
        if (deck!=null&&y<deck || ceiling!=null&&y>ceiling) return true
        if (deck!=null) return false
      }
      const raw=land(x,z),h=sg.destruction?.asphalt?.elevation(x,z,raw)??raw
      if(y<Math.max(sg.water(x,z)-.07,h))return true
      if(y>raw+32)return false
      // At Palawan the overhanging gallery has its own surveyed underside.
      if(x> -6771&&x< -6730&&z>2966&&z<3004&&sg.isletStairs)return y<sg.surface(x,z,y+.177)
      const pavement=sg.surface(x,z)
      return y<pavement && y>pavement-.8
    }
  }
}
