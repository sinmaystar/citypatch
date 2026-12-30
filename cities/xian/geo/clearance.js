import {index} from '../../../src/engine/survey/data.js'
import {refineWing} from '../blocks/layout.js'
import {ringAt} from './courts.js'
import {blockFor} from './lanes.js'
import records from './clearance.json' with {type:'json'}

const [passages,...work]=records

export function reopen(data){
  for(const j of passages){
    const road=data.ways[j]
    if(!(road.flags&2))throw Error('Building passage off the surveyed tunnel at '+j)
    road.flags&=~2
    road.gate=true
    index(data.lines,road,road.h*.5+.4)
  }
}

function wing(f,[p,...holes],name,h){
  const part=ringAt(f.pts,p,1/32,f)
  const {pts}=part
  let x=0,z=0
  for(let k=0;k<pts.length;k+=2){
    x+=pts[k]
    z+=pts[k+1]
  }
  Object.assign(part,{x:x*2/pts.length,z:z*2/pts.length,name,h,baseY:f.baseY,flags:f.flags,profile:f.profile})
  if(holes.length)part.innerRings=holes.map(ring=>ringAt(f.pts,ring,1/32,part))
  return part
}

function groundFloor(data,f,soffit,parts){
  // The survey stores height above the foundation. Keep a single datum
  // for the upper floors, the jambs, the soffit and both sides of a lane.
  const clearance=Math.max(soffit,data.grade(f.x,f.z)+soffit-data.base(f))
  const ground=[]
  for(const part of parts){
    const g=wing(f,part,'',clearance)
    index(data.walls,g,2.4)
    ground.push(g)
  }
  f.bot=clearance
  if(f.innerRings)for(const hole of f.innerRings)hole.bot=clearance
  if(ground.length){
    f.arcade=ground
    f.h=Math.max(f.h,clearance+1.15)
  }else{
    f.type=5
    f.h=clearance+.68
  }
}

// Divide ground-level passages after height estimation. The source index
// and the residential group remain stable when a street separates two wings.
export function prepareCuts(data,claimed){
  const split=new Set()
  for(const [i,kind] of work){
    const f=data.buildings[i]
    if(claimed.has(f)||f.bot)continue
    f.rebuilt=true
    if(kind==='wings'||kind==='clear')split.add(f)
  }
  return {
    split,
    install(){
      for(const [i,kind,soffit,...parts] of work){
        const f=data.buildings[i]
        if(!f.rebuilt)continue
        if(!split.has(f)){
          groundFloor(data,f,soffit,parts)
          continue
        }
        for(let j=0;j<parts.length;j++){
          const g=wing(f,parts[j],j?'':f.name,f.h)
          g.baseY=-Infinity
          blockFor(data,g.x,g.z).buildings.push(g)
          index(data.walls,g,2.4)
          refineWing(data,g)
        }
      }
    }
  }
}
