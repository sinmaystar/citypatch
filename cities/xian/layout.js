import labels from './geo/labels.json' with {type:'json'}
import {districtSpace} from '../../src/engine/district.js'
import {Survey} from '../../src/engine/survey/data.js'
import {surveySurface} from '../../src/engine/survey/surface.js'
import {plain} from './geo/grade.js'

class Xian extends Survey{
  constructor(bytes,description){
    super(bytes,description)
    this.grade=plain(this)
    this.readVectors(bytes)
    Object.assign(this.dest,labels.destinations)
  }
  land(x,z){return this.grade(x,z)}
}

function reserve(data){
  // The source stores the outer ring without the inner courtyard. Keep
  // the original for attribution and reservation checks, never as a solid.
  const claimed=new Set(data.buildings.filter(f=>f.name===labels.wall&&f.left<-1900&&f.right>1900))
  if(claimed.size!==1)throw Error('Expected the historic city perimeter')
  const free=f=>!claimed.has(f)
  for(const tile of data.blocks.values()){
    if(tile.buildings.some(f=>claimed.has(f)))tile.buildings=tile.buildings.filter(free)
  }
  for(const [id,walls] of data.walls){
    if(walls.some(f=>claimed.has(f)))data.walls.set(id,walls.filter(free))
  }
  return f=>claimed.has(f)
}

export function layoutSurface(bytes,description){
  const data=new Xian(bytes,description)
  const reserved=reserve(data)
  const surface=surveySurface({},data)
  return {...surface,reserved,createSpace:plan=>districtSpace(plan,data,surface)}
}
