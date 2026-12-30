import {destructionSolids} from '../engine/destruction/solids.js'
import {asphalt} from '../models/destruction/asphalt.js'
import {destructionEffects} from '../models/destruction/impacts.js'
import {streets} from '../models/destruction/streets.js'
import {structures} from '../models/destruction/structures.js'

export function installDestruction(player){
  const {space,scene,damage}=player
  const data=space.map.data
  if(!data?.walls)return
  // A detached impact camera can watch a street long after the pilot has
  // flown past it. A travel cut has no current camera until the next pose.
  const eye=(p=player.p)=>player.cameraCut?p:player.camera?.position??p
  const solids=destructionSolids(data),effects=destructionEffects(player,eye)
  const dirty=new Set()
  const shared={data,space,scene,solids,emit:effects.emit,blast:damage.blast,
    refresh(x,z){dirty.add(data.tile(x,z).id)}}
  const buildings=structures(shared),fixtures=streets(shared)
  const roads=asphalt({...shared,undercut(x,z,reach){
    fixtures.undercut(x,z,reach)
    buildings.undercut(x,z,reach)
  }})
  data.destruction={solids,dirty,structures:buildings,streets:fixtures,asphalt:roads}

  function hit(event){
    if(event.blast){
      fixtures.explode(event)
      roads.explode(event)
      buildings.explode(event)
      return
    }
    if(event.kind==='ram')return fixtures.ram(event)
    const contact=solids.contact(event.position)
    if(contact)Object.assign(event,contact)
    return fixtures.impact(event)||buildings.impact(event)||roads.impact(event)
  }

  // Slow frames can contain twelve fixed steps. Resolve contacts, supports
  // and shocks on each one, then draw just the pose the camera will see.
  function advance(dt,p){
    buildings.advance(dt)
    fixtures.step(dt,p)
    effects.step(dt,eye(p))
  }
  function present(p){
    const view=eye(p)
    buildings.present(view)
    roads.step(0,view)
  }
  function step(dt,p){
    advance(dt,p)
    present(p)
  }
  return {hit,advance,present,step,tremor:effects.tremor}
}
