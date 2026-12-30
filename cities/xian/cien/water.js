import {contains} from '../../../src/engine/survey/data.js'
import {basins} from './basins.js'
import {besidePool,southPond,onBridge} from '../geo/precinct.js'

// These are four separate water faces between the crossings. A single
// regional elevation leaves a high ledge at the uphill end of the garden.
function level(f,top){
  let high=-Infinity,low=Infinity
  for(const {pts} of [f,...f.innerRings??[]]){
    for(let i=0;i<pts.length;i+=2){
      const y=top(pts[i],pts[i+1])
      high=Math.max(high,y)
      low=Math.min(low,y)
    }
  }
  return Math.max(high-.384,low-.218)
}

export function pools(data,top){
  const basinsAtGate=basins(top)
  const levels=new Map(southPond.map(f=>[f,level(f,top)]))
  function water(x,z){
    if(!besidePool(x,z))return
    const f=southPond.find(f=>contains(f,x,z))
    if(f)return levels.get(f)
    return onBridge(x,z)?top(x,z)-.32:0
  }
  return {
    water:(x,z)=>basinsAtGate.water(x,z)??water(x,z),
    coping:basinsAtGate.support,
    waterY:Math.min(...levels.values()),pondLevel:f=>levels.get(f),
    land(x,z,y){
      const h=water(x,z)
      if(h===undefined)return y
      return h?h-.622:data.grade(x,z)
    }
  }
}
