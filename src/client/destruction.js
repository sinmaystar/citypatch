import {destructionSolids} from '../engine/destruction/solids.js'
import {asphalt} from '../models/destruction/asphalt.js'
import {destructionEffects} from '../models/destruction/impacts.js'
import {streets} from '../models/destruction/streets.js'
import {structures} from '../models/destruction/structures.js'
import {destructibleTrees} from '../models/destruction/trees.js'

export function installDestruction(player){
  const {space,scene,damage}=player
  const data=space.map.data
  if(!data?.walls)return
  if(data.bystanderDamage)damage.register(data.bystanderDamage)
  // A detached impact camera can watch a street long after the pilot has
  // flown past it. A travel cut has no current camera until the next pose.
  const eye=(p=player.p)=>player.cameraCut?p:player.camera?.position??p
  const solids=destructionSolids(data),effects=destructionEffects(player,eye)
  const dirty=new Set(),dirtyCanopy=new Set()
  const shared={data,space,scene,solids,emit:effects.emit,blast:damage.blast,dirtyCanopy,
    refresh(x,z){dirty.add(data.tile(x,z).id)}}
  const buildings=structures(shared),fixtures=streets(shared),trees=destructibleTrees(shared)
  const roads=asphalt({...shared,undercut(x,z,reach){
    fixtures.undercut(x,z,reach)
    trees.undercut(x,z,reach)
    buildings.undercut(x,z,reach)
  }})
  const rubbleExtras={
    get craterRevision(){return roads.revision},
    get fixtureRevision(){return fixtures.downVersion},
    craters:(view,radius)=>roads.deepCraters(view,radius),
    fixtures:(view,radius)=>fixtures.downedBases(view,radius),
    ground:(x,z)=>roads.grade(x,z),
    depression:(x,z)=>roads.depression(x,z),
    surface:(x,z,upTo)=>space.map.surface(x,z,upTo)
  }
  data.destruction={solids,dirty,dirtyCanopy,structures:buildings,streets:fixtures,asphalt:roads,trees}

  function hit(event){
    if(event.blast){
      fixtures.explode(event)
      trees.explode(event)
      roads.explode(event)
      buildings.explode(event)
      return
    }
    if(event.kind==='ram'){
      const fixtureHit=fixtures.ram(event)
      const treeHit=trees.ram(event)
      return fixtureHit||treeHit
    }
    const contact=solids.contact(event.position)
    if(contact)Object.assign(event,contact)
    return fixtures.impact(event)||trees.impact(event)||buildings.impact(event)||roads.impact(event)
  }

  // Slow frames can contain twelve fixed steps. Resolve contacts, supports
  // and shocks on each one, then draw just the pose the camera will see.
  function advance(dt,p){
    buildings.advance(dt)
    fixtures.step(dt,p)
    trees.advance(dt)
    effects.step(dt,eye(p))
  }
  function present(p,force=false){
    const view=eye(p)
    const budget=force||player.cameraCut?Infinity:(data.compact||data.software?2.0:3.5)
    buildings.present(view,rubbleExtras,budget)
    trees.present(view)
    roads.step(0,view)
  }
  function step(dt,p){
    advance(dt,p)
    present(p,true)
  }
  return {hit,advance,present,step,tremor:effects.tremor}
}
