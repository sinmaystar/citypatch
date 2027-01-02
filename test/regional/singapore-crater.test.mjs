import assert from 'node:assert/strict'
import test from 'node:test'
import {PerspectiveCamera,Scene} from 'three'
import {sg} from '../sg-data.mjs'
import {singaporeSurface} from '../../cities/singapore/surface.js'
import {layer} from '../../cities/singapore/layers/street-network.js'
import {cityPeople} from '../../cities/singapore/people/people.js'
import {V} from '../../src/engine/math.js'
import {Space} from '../../src/engine/space.js'
import {damageWorld} from '../../src/engine/damage.js'
import {terrainTools} from '../../src/client/world-queries.js'
import {installDestruction} from '../../src/client/destruction.js'
import {Effects} from '../../src/models/effects.js'
import {roadBlocked} from '../../src/engine/hulls.js'
import {carSpec} from '../../src/models/vehicles/fleet/cars.js'
import {parkingFooting,roadStance,sweepContact} from '../../plugins/driving/contact.js'
import {response} from '../../plugins/driving/powertrain.js'
import {utility} from '../../plugins/driving/fleet.js'

function street(){
  const map=singaporeSurface(sg),space=new Space(map),scene=new Scene()
  const player={map,space,scene,p:V(),fx:new Effects(scene),audio:{play(){}}}
  player.damage=damageWorld((...args)=>space.trace(...args),event=>player.destruction.hit(event))
  player.destruction=installDestruction(player)
  return player
}

test('an Altis can cross a single grenade cut on Bedok North Avenue 4 with suspension travel and drag',()=>{
  const player=street(),{space,damage}=player,{ground}=terrainTools(player)
  const x=6184.125,z=-6339.625
  const level=ground(x,z)
  assert.equal(sg.road(x,z).f.name,'Bedok North Avenue 4')
  const spec=carSpec('altis'),step=response(spec).threshold
  const p=player.p.set(x,level,z+6)
  damage.blast({kind:'frag',position:V(x+.301,level+.061,z),radius:8.7,damage:152})
  player.destruction.step(1/60,p)
  const from=p.clone()
  let pitch=0,drop=0,rise=0
  for(let i=0;i<75;i++){
    p.z-=.16
    const footing=sweepContact(ground,spec,from,0,p,0)
    assert(footing,'loose fragments form a vertical barrier')
    assert(!roadBlocked(space,{p,spec,yaw:0},step,spec.height+.026),'fragment grounds the chassis')
    p.y=footing.height
    pitch=Math.max(pitch,Math.abs(roadStance(ground,spec,p,0,0).along))
    drop=Math.max(drop,level-p.y)
    rise=Math.max(rise,footing.rise)
    from.copy(p)
  }
  assert(drop>.12&&pitch>.08&&rise>.055)
  assert(Math.abs(p.y-level)<.02)
})

test('a shell on Cecil Street changes four tyre contacts, parking and the next drive across the street',()=>{
  const player=street(),{space}=player
  const x=-3549.4375,z=-830.625
  const road=layer(sg),way=road.street(x,z,8).f
  assert.equal(sg.road(x,z).f.name,'Cecil Street')
  const p=player.p.set(x,space.height(x,z),z)
  const people=cityPeople({...player,camera:new PerspectiveCamera(),t:0,save:{quality:true},
    plugins:{query(){},bodies:()=>[]}},sg)
  people(0)
  const walker=people.crowd.find(w=>!w.path.pier&&!(w.path.f.flags&1))
  assert(walker)
  const walking=walker.floorAt(x,z)
  const {ground}=terrainTools(player)
  const tyres=()=>roadStance(ground,utility,p,0,0).levels
  const across=()=>{
    const from=V(x,p.y,z+4)
    for(let i=0;i<60;i++){
      const to=V(x,from.y,from.z-.14)
      const hit=sweepContact(ground,utility,from,0,to,0)
      if(!hit)return false
      from.copy(to);from.y=hit.height
    }
    return true
  }
  const before=tyres()
  const grade=road.roadY(way,x,z)
  const blocked=()=>road.laneBlocked?.(way,{x,y:road.roadY(way,x,z),z,fx:0,fz:-1},1.8,4.3,1.7)??false
  const approaching=()=>road.laneHazards(x-1,z-2,x+1,z+48)
  assert(!blocked())
  assert(!approaching())
  assert(parkingFooting(ground,utility,p,0))
  assert(across())
  player.damage.blast({kind:'shell',position:V(x,p.y+.199,z),radius:10.75,damage:230})
  player.destruction.step(1/60,p)
  const floor=space.height(x,z)
  assert(floor<p.y-1.5)
  assert(road.roadY(way,x,z)<grade-1.5,'bus and taxi tyres no longer ride the intact street')
  assert(walker.floorAt(x,z)<walking-1.5,'a walker also samples the broken surface')
  assert(Math.abs(walker.floorAt(x,z)-floor)<.002)
  assert(blocked(),'drivers should brake before the crater')
  assert(approaching())
  assert(!road.laneHazards(x-1,z+300,x+1,z+349))
  const ray=V(x,p.y+1,z)
  assert(Math.abs(ray.y-space.trace(ray,V(0,-1,0),8)-floor)<.002)
  const after=tyres()
  assert(after.every((height,i)=>height<before[i]-.5))
  assert(!parkingFooting(ground,utility,p,0))
  assert(!across(),'the broken lip or steep drop now interrupts the wheel sweep')
  player.destruction.step(1/60,V(4100,9,-6500))
  player.destruction.step(1/60,p)
  assert.deepEqual(tyres(),after)
  assert(blocked())
  assert(approaching())
})
