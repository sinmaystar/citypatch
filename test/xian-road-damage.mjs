import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Raycaster,Scene,ShaderLib,Vector3} from 'three'
import {index,Survey} from '../src/engine/survey/data.js'
import {surveySurface} from '../src/engine/survey/surface.js'
import {Space} from '../src/engine/space.js'
import {destructionSolids} from '../src/engine/destruction/solids.js'
import {asphalt} from '../src/models/destruction/asphalt.js'
import {layer} from '../cities/xian/layers/urban-roads.js'
import {drawPaving} from '../cities/xian/streets/paving.js'
import {drawRoundabout} from '../cities/xian/streets/plaza.js'
import {junctions} from '../cities/xian/streets/junctions.js'
import {crossingPlan} from '../cities/xian/streets/landings.js'
import {StreetLights} from '../cities/xian/streets/lighting.js'
import {terrain} from '../cities/xian/terrain/ground.js'
import {traffic} from '../plugins/road-transit/flow.js'

const down=new Vector3(0,-1,0)

function crossing(){
  const data=Object.create(Survey.prototype)
  Object.assign(data,{lines:new Map(),ways:[],blocks:new Map(),walls:new Map(),points:[],places:[],
    bounds:{west:0,east:512,north:0,south:512},land:()=>400,grade:()=>400,water:()=>0,
    cover:()=>2,zone:()=>3,shore:{signed:()=>30}})
  function road(left,top,right,bottom,flags,extra){
    const f={left,top,right,bottom,flags,h:10,type:17,bot:1,x:(left+right)/2,z:(top+bottom)/2,
      pts:[left,top,right,bottom],...extra}
    index(data.lines,f,6)
    data.ways.push(f)
  }
  road(270,320,490,320,0)
  road(384,265,384,485,1)
  // These roads are put back in the street index when a railway box opens.
  road(270,420,490,420,0,{bore:52014733,gate:true,boxLength:220})
  data.junctions=junctions(data)
  data.crossings=crossingPlan(data)
  const roads=layer({data})
  const space=new Space(surveySurface({},data)),scene=new Scene(),solids=destructionSolids(data)
  const damage=asphalt({data,space,scene,solids,emit(){}})
  data.destruction={asphalt:damage,solids}
  const blast=(x,z)=>damage.explode({kind:'shell',position:new Vector3(x,400.07,z),radius:12,damage:230})
  return {data,roads,damage,space,blast}
}

test('the road under an overpass shares its crater with traffic, feet and camera rays',()=>{
  const {roads,damage,space,blast}=crossing()
  const at=(id,x,z)=>roads.roadY(roads.way(id),x,z)
  const deck=at(1,384,320),surface=at(0,384,320)
  assert(deck>surface+3)
  blast(384,320)
  const floor=at(0,384,320)
  assert(floor<surface-1)
  assert.equal(floor,space.height(384,320,401))
  const footprint=(id,y)=>roads.laneBlocked(roads.way(id),{x:384,z:320,y,fx:1,fz:0},2,4,2)
  assert(footprint(0,floor))
  assert(!footprint(1,deck))
  assert.equal(at(1,384,320),deck)
  assert.equal(space.height(384,320),deck)
  assert.equal(damage.trace(new Vector3(384,401,320),down,8),401-floor)
  const position=new Vector3(340,at(2,340,420),420)
  assert.equal(damage.impact({kind:'rifle',damage:143,position,direction:down}),false)
  blast(340,420)
  assert.equal(damage.depression(340,420),0)
})

test('the street, kerb, terrain and Bell Tower paint all sample the active cut',()=>{
  const {data,damage,blast}=crossing()
  const root=new Group(),u={sgNight:{value:0},sgWet:{value:0}}
  drawPaving(root,data,data.tile(384,320),1,u)
  const lamps=new StreetLights()
  lamps.pool(data,384,320,400,9,0xffffff)
  lamps.draw(root,u)
  drawRoundabout(root,data,data.tile(-62,-1),1,u)
  data.region={biome:()=>0,meta:{size:1,overview:{step:1},backdrop:{size:1},biomes:{step:1,backdrop:1}},
    blocks:{overview:new Uint8Array(4),biomes:new Uint8Array(2)}}
  terrain(root,data,0,0,16,u)
  const layers=['Asphalt, tyre wear and lane paint','Granite kerbs and paths',
    'Pavements, earth and planting beds','Bell Tower roundabout','Island paving','Lamplight on sidewalks and lanes']
  const shaders=layers.map(name=>{
    const mesh=root.getObjectByName(name)
    assert(mesh,name)
    const shader=mesh.material.isShaderMaterial?{...mesh.material}:{...ShaderLib.lambert,uniforms:{}}
    mesh.material.onBeforeCompile(shader)
    return shader
  })
  blast(384,320)
  damage.step(0,{x:384,z:320})
  const atlas=shaders[0].uniforms.asphaltAtlas
  assert(atlas?.value)
  for(const s of shaders)assert.equal(s.uniforms.asphaltAtlas.value,atlas.value)
  const street=root.getObjectByName(layers[0])
  const ray=new Raycaster(new Vector3(384,430,320),down)
  const grade=hit=>street.geometry.attributes.asphaltGrade.getX(hit.face.a)
  const hits=ray.intersectObject(street)
  assert.equal(grade(hits[0]),0)
  assert(grade(hits.at(-1))>0)
  ray.ray.origin.set(340,430,420)
  assert.equal(grade(ray.intersectObject(street)[0]),0)
  damage.step(0,{x:960,z:320})
  assert.equal(atlas.value,null)
  damage.step(0,{x:384,z:320})
  assert(atlas.value)
})

test('a coach waits at a fallen barrier, resumes when clear and stops before a crater',()=>{
  const {roads,data,damage,blast}=crossing()
  const f=roads.way(0),path=[{x:270,z:320,s:0,f},{x:490,z:320,s:220,f}]
  const stop={s:155},line={path,stops:[stop]}
  const ctx={player:{x:400,y:400,z:330},time:0,vehicles:{nearby:()=>[]},physics:{bystanders:()=>[]},
    terrain:{land:data.land,inside:()=>null}}
  const service=traffic(ctx,roads,[],0)
  const bus=service.dispatch(line,stop)
  const advance=seconds=>{
    for(let i=0;i<seconds*60;i++){
      ctx.time+=1/60
      service.step(1/60)
    }
  }
  const rubble={}
  data.destruction.solids.set(rubble,[{x:395,z:320,w:2,d:2,y:400,top:402}])
  advance(5)
  assert(bus.p.x>378&&bus.p.x+bus.length/2<394)
  assert.equal(bus.speed,0)
  // A stationary coach must also settle when one of its wheels loses support.
  const {front,model}=bus,y=bus.p.y
  const position=new Vector3(front.x,400.065,front.z+model.track/2)
  assert(damage.impact({kind:'rifle',position,direction:down,damage:143}))
  advance(1)
  assert(bus.p.y<y-.01&&Math.abs(bus.roll)>.01)
  data.destruction.solids.set(rubble,[])
  const before=bus.p.x
  advance(2)
  assert(bus.p.x>before&&bus.speed>1)
  blast(411,320)
  advance(7)
  assert(bus.p.x>395&&bus.p.x+bus.length/2<411)
  assert.equal(bus.speed,0)
  assert(bus.brake&&!bus.served)
})
