import labels from './geo/labels.json' with {type:'json'}
import {districtSpace} from '../../src/engine/district.js'
import {Survey} from '../../src/engine/survey/data.js'
import {surveySurface} from '../../src/engine/survey/surface.js'
import {region,overview} from './geo/region.js'
import {plain} from './geo/grade.js'
import {gates} from './geo/gates.js'
import {bridges,bridgeLevel} from './geo/bridges.js'
import {plaza,roundabout} from './geo/roundabout.js'
import {claimsHeritage,installHeritage} from './heritage/layout.js'
import {claimsRamparts,installRamparts} from './ramparts/layout.js'

class Xian extends Survey{
  constructor(bytes,description,extra){
    super(bytes,description)
    this.grade=plain(this)
    const area=this.region=region(extra,this.grade)
    this.bounds=area.bounds
    this.grade=area.grade
    this.zone=area.zone
    this.readVectors(bytes)
    this.readVectors(area.blocks.routes,0)
    this.places=JSON.parse(new TextDecoder().decode(area.blocks.places))
    Object.assign(this.dest,labels.destinations)
  }
  cover(x,z){return super.cover(x,z)||this.region.cover(x,z)}
  overview(){return this.chart??=overview(this)}
  land(x,z){return this.grade(x,z)}
  roadY(f,x,z){return f.profile?bridgeLevel(this,f,x,z):super.roadY(f,x,z)}
  surface(x,z,upTo=Infinity){
    let y=super.surface(x,z,upTo)
    if(x>=-127&&x<=4&&z>=-66&&z<=66)y=Math.max(y,plaza(x,z,this.land(x,z)))
    if(this.ramparts)y=this.ramparts.surface(x,z,upTo,y)
    if(this.platforms)y=this.platforms.surface(x,z,upTo,y)
    return y
  }
}

function reserve(data){
  // Preserve source geometry for data inspection, remove replaced
  // footprints from both the collision bins and the render stream.
  const claimed=new Set(data.buildings.filter(f=>claimsRamparts(f)||claimsHeritage(f)))
  const free=f=>!claimed.has(f)
  for(const tile of data.blocks.values()){
    if(tile.buildings.some(f=>claimed.has(f)))tile.buildings=tile.buildings.filter(free)
  }
  for(const [id,walls] of data.walls){
    if(walls.some(f=>claimed.has(f)))data.walls.set(id,walls.filter(free))
  }
  return f=>claimed.has(f)
}

export function layoutSurface(bytes,description,extra){
  const data=new Xian(bytes,description,extra)
  const reserved=reserve(data)
  gates(data)
  roundabout(data)
  bridges(data)
  installRamparts(data)
  data.platforms=installHeritage(data)
  const surface=surveySurface({},data)
  return {...surface,reserved,createSpace:plan=>districtSpace(plan,data,surface)}
}
