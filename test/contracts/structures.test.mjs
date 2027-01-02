import assert from 'node:assert/strict'
import test from 'node:test'
import {Raycaster,Scene} from 'three'
import {Player} from '../../src/client/player.js'
import {V} from '../../src/engine/math.js'
import {Space} from '../../src/engine/space.js'
import {damageWorld,scaledDamage} from '../../src/engine/damage.js'
import {Survey} from '../../src/engine/survey/data.js'
import {surveySurface} from '../../src/engine/survey/surface.js'
import {destructionSolids} from '../../src/engine/destruction/solids.js'
import {intactRoof} from '../../src/engine/destruction/structure-slabs.js'
import {structures} from '../../src/models/destruction/structures.js'
import {drawStructure} from '../../src/models/destruction/structure-art.js'
import {blocks} from '../../src/models/survey/blocks.js'

function district(){
  const data=new Survey(new Uint8Array(8200),{grid:{x:-256,z:-256,width:64,height:64,step:8},projection:{}})
  data.land=()=>2
  const solids=destructionSolids(data),scene=new Scene(),space=new Space(surveySurface({},data))
  const effects=[],refreshes=[],shocks=[]
  const world=damageWorld((...args)=>space.trace(...args))
  let structure
  const explode=event=>{world.blast(event);structure.explode(event)}
  structure=structures({data,space,scene,solids,
    emit:(kind,point)=>effects.push({kind,point:point.clone()}),
    blast:event=>{shocks.push(event);explode(event)},
    refresh:(x,z)=>refreshes.push([x,z])})
  data.destruction={structures:structure,solids}
  const building=(name,pts,height,props={})=>{
    const f=data.obstacle(pts,2,height,props.bot??0)
    f.x=(f.left+f.right)*.5;f.z=(f.top+f.bottom)*.5
    Object.assign(f,{name,type:1,flags:0,...props})
    data.buildings.push(f)
    return f
  }
  const fire=(origin,direction,kind='rifle',length=80)=>{
    const distance=space.trace(origin,direction,length),position=origin.clone().addScaledVector(direction,distance)
    if(distance>=length)return {position,handled:false}
    const hit=solids.contact(position)
    const damage=scaledDamage(kind,{bullet:22,rifle:143,cannon:14}[kind],distance)
    const handled=structure.impact({kind,position,direction,damage,distance,force:0,...hit})
    return {position,handled}
  }
  const frames=(count,eye=V(-1.4,3.7,-5))=>{
    for(let n=0;n<count;n++){
      structure.step(1/60,eye);world.step(1/60)
    }
    scene.updateMatrixWorld()
  }
  return {data,space,world,scene,structure,building,fire,frames,explode,effects,refreshes,shocks}
}

test('a blast leaves a feathered imprint on the surviving wall, never in a new opening',()=>{
  const {scene,space,building,frames,explode,fire}=district()
  const lot=building('Soot on the sill',[-7,0,7,0,7,10,-7,10],8.7)
  const front=V(0,0,1),level=2.56
  explode({kind:'frag',position:V(0,level,-.08),radius:7,damage:96})
  frames(1)
  // Sample the opacity seen from the street, including the transition
  // from charred concrete to the unburnt paint underneath.
  function imprint(x){
    const ray=new Raycaster(V(x,level,-2),front,0,2)
    return ray.intersectObject(scene.getObjectByName(lot.name))[0]
  }
  function sample(){
    return Array.from({length:201},(_,i)=>{
      const hit=imprint((i-100)*.01)
      if(!hit)return 0
      const {map,opacity}=hit.object.material
      if(!map)return opacity
      const {width,height,data}=map.image
      const {x,y}=map.transformUv(hit.uv.clone())
      return data[4*(Math.floor(y*(height-1))*width+Math.floor(x*(width-1)))+3]/255*opacity
    })
  }
  const profile=sample()
  assert(profile[100]>.74&&profile[0]===0&&profile[200]===0)
  assert(new Set(profile.filter(a=>a>.05&&a<.86)).size>=20,'the scorch should fade into the facade')
  assert.equal(space.trace(V(0,level,-2),front,6),2)
  frames(2,V(-5600,2,3100))
  assert(!scene.getObjectByName(lot.name))
  frames(2)
  assert.deepEqual(sample(),profile)
  for(const kind of ['bullet','rifle'])assert(fire(V(1.31,level,-2),front,kind).handled)
  frames(1)
  let open=0
  const ink=imprint(0).object
  for(let i=1;i<=85;i++){
    const p=V(i*.01,level,-2)
    if(space.trace(p,front,6)<3)continue
    open++
    assert.equal(new Raycaster(p,front,0,2.1).intersectObject(ink).length,0,'no soot hanging over a breach')
  }
  assert(open>10)
})

test('an explosion near the eaves only stains the roof inside its footprint',()=>{
  const {scene,building,frames,explode}=district()
  const lot=building('Roof edge',[-7,0,7,0,7,10,-7,10],8.7)
  explode({kind:'frag',position:V(-6.85,10.75,3),radius:7,damage:92})
  frames(1)
  const roof=scene.getObjectByName(lot.name)
  const hit=x=>new Raycaster(V(x,12,3),V(0,-1,0),0,2).intersectObject(roof)
  assert(hit(-6.85).length)
  assert.equal(hit(-7.1).length,0)
})

test('the displayed lean and each falling roof section block shots and support feet on that same tick',()=>{
  const {space,scene,building,fire,frames,data}=district()
  const owner=building('Leaning block',[-7,0,7,0,7,10,-7,10],8.7)
  const forward=V(0,0,1),down=V(0,-1,0)
  const blast=(x,y=3.24)=>fire(V(x,y,-5),forward)
  for(const x of [-1.4,4.2,-5.52])blast(x)
  let sections=0
  for(let i=-22;i<96;i++){
    if(i===0)for(const x of [5.65,1.44,2.82,-4.2])blast(x,4.62)
    frames(1)
    const faces=[]
    scene.getObjectByName(owner.name).traverse(m=>{if(m.geometry?.attributes.bay)faces.push(m)})
    const check=(origin,direction)=>{
      const hit=new Raycaster(origin,direction,0,25).intersectObjects(faces)[0]
      if(!hit)return
      const distance=space.trace(origin,direction,25)
      assert(Math.abs(distance-hit.distance)<.002,'shot diverged on frame '+i)
      const contact=data.destruction.solids.contact(hit.point)
      assert.equal(contact?.owner,owner)
      assert(contact.normal.dot(direction)<0)
      if(direction===down){
        assert(Math.abs(space.ground(origin.x,origin.z)-hit.point.y)<.002)
        if(hit.object.isBatchedMesh)sections++
      }
    }
    if(i<40)check(V(.21,9.23,-5),forward)
    check(V(-3.5,20,5.31),down)
  }
  assert(sections>30)
})

test('resolved street shots breach a low-rise, bring it down, and leave a solid and explorable ruin',()=>{
  const {space,world,scene,structure,building,fire,frames,effects,refreshes,shocks}=district()
  const original=building('Low-rise',[-7,0,7,0,7,10,-7,10],8.7)
  const neighbour=building('Building beyond the shock',[-4,14,4,14,4,21,-4,21],5.6)
  const actor={},heard=[]
  world.register({
    each:visit=>visit(actor,V(-1.1,2,12.8),0,[{part:'body',x:0,y:.85,z:0,width:.43,height:1.7,length:.32}]),
    receive:(_,event)=>heard.push(event)
  })
  const forward=V(0,0,1),entry=-1.4,street=(x=entry,y=3.24)=>V(x,y,-5)
  const front=fire(street(),forward,'bullet')
  assert(front.handled)
  assert.equal(front.position.z,0)
  assert(!structure.hides(original))
  assert.equal(space.ground(0,5),10.7)
  frames(1)
  const facade=scene.getObjectByName(original.name)
  assert(facade.getObjectByName('Bullet strikes, radial cracks and scorch'))
  assert(!facade.getObjectByName('Exposed structure, broken concrete and steel'))

  assert(fire(street(),forward).handled)
  frames(2)
  assert(structure.hides(original))
  assert(!structure.hides(neighbour))
  assert.deepEqual(refreshes,[[128,128]])
  assert.ok(Math.abs(space.trace(street(),forward,38)-14.71)<.01)
  assert.equal(space.trace(street(entry+2.75),forward,38),5)
  assert.equal(space.trace(street(entry,6),forward,38),5)
  const lobby=space.ground(entry,2,4)
  assert(lobby>2&&lobby<2.25,'the exposed floor is within a single step of the pavement')
  assert(Math.abs(space.trace(V(entry,4,2),V(0,-1,0),4)-(4-lobby))<.01)
  assert(space.ground(entry,2,7)>4.7)
  assert(facade.getObjectByName('Exposed structure, broken concrete and steel'))
  frames(2,V(0,46,-420))
  assert(facade.getObjectByName('Survey facade and roof over surviving walls'))
  assert(!facade.getObjectByName('Bullet strikes, radial cracks and scorch'))
  assert.ok(Math.abs(space.trace(street(),forward,38)-14.71)<.01)
  frames(2)
  const pedestrian=V(entry,2,-1)
  for(let n=0;n<40;n++)space.move(pedestrian,0,.13,.33,1.76,.40)
  assert(pedestrian.z>3,'the struck bay has standing headroom and room for a player capsule')
  const blocked=V(entry+2.75,2,-1.5)
  for(let n=0;n<25;n++)space.move(blocked,0,.13,.33,1.76,.40)
  assert(blocked.z<-.25)

  assert(fire(street(4.2),forward).handled)
  assert(fire(street(-5.52),forward).handled)
  frames(22)
  assert(effects.some(e=>e.kind==='creak'))
  const skin=facade.getObjectByName('Survey facade and roof over surviving walls')
  assert(skin.matrixWorld.elements[6]>.003,'the roof leans away from the shooter before it falls')
  assert.equal(space.ground(entry,2,4),lobby,'the lobby is anchored while the walls lean')
  assert.equal(shocks.length,0)
  for(const x of [5.65,1.44,2.82,-4.2])assert(fire(street(x,4.62),forward).handled)
  frames(65)
  assert(facade.getObjectByName('Falling building section'),'wall and slab sections fall independently')
  assert.equal(space.ground(entry,2,4),lobby,'the base stays beneath the falling slabs')
  frames(450)
  assert(!facade.getObjectByName('Falling building section'))
  assert(effects.some(e=>e.kind==='debris'&&e.point.y>5),'upper walls shed fragments before reaching the ground')
  assert.equal(shocks.length,1)
  assert.equal(heard.filter(e=>e.kind==='collapse').length,1)
  assert(structure.hides(neighbour),'the collapse shock also shatters the neighboring building’s exposed pane')
  assert.equal(space.trace(street(entry,7),forward,38),19)
  let coverage=0,passage=0
  const sample=[]
  for(let z=.2;z<10;z+=.2)for(let x=-6.85;x<6.9;x+=.18){
    const y=space.ground(x,z)
    if(Math.abs(x-entry)<.60)passage=Math.max(passage,y-2)
    coverage++
    if(y>2.39&&y<3.8)sample.push({x,y,z})
  }
  assert(sample.length/coverage>.20,'broken masonry covers a substantial part of the site above step height')
  assert(passage<.25,'loose chips in the 1.2 m approach are passable without jumping')
  const {x,y,z}=sample[0]
  assert.ok(Math.abs(space.trace(V(x,9,z),V(0,-1,0),10)-(9-y))<.005)
  const plate=sample.find(({x,y,z})=>{
    const a=space.ground(x-.12,z),b=space.ground(x+.12,z)
    return Math.abs(a-b)>.03&&Math.abs(a+b-2*y)<.0001
  })
  assert(plate,'some of the wreckage rests on a slope')
  for(const dx of [-.12,0,.12]){
    const probe=V(plate.x+dx,8,plate.z)
    const mark=space.trace(probe,V(0,-1,0),10)
    assert.ok(Math.abs(8-mark-space.ground(probe.x,probe.z))<.002)
  }
  const explorer=V(entry,2,-1.5)
  for(let n=0;n<108;n++){
    space.move(explorer,0,.12,.32,1.75,.40)
    explorer.y=space.ground(explorer.x,explorer.z,explorer.y+.4)
  }
  assert(explorer.z>10.2,'the ruin has a continuous path through the footprint')
  const rubble=()=>scene.getObjectByName(original.name).getObjectByName('Exposed structure, broken concrete and steel')
  const close=rubble().geometry.index.count
  frames(2,V(0,5,-57))
  const across=rubble().geometry.index.count
  assert(across<close,'tiny loose grit and exposed rebar retire before the broken masonry')
  assert.equal(space.ground(x,z),y)
  frames(2,V(0,5,-131))
  assert(rubble().geometry.index.count<close*.66,'small loose chips and rebar are culled first')
  assert(rubble().geometry.index.count<across)
  assert.equal(space.ground(x,z),y)
  frames(4,V(2200,3.6,2200))
  assert(!scene.getObjectByName(original.name))
  assert.equal(space.ground(x,z),y)
  frames(4)
  assert.equal(rubble().geometry.index.count,close)
  assert.equal(shocks.length,1)
})

test('a breach through the foundation stays at the same world coordinates after the frame breaks away',()=>{
  const {building,fire,space,scene,frames,shocks,data}=district()
  const f=building('Footing',[-7,0,7,0,7,10,-7,10],8.7)
  const forward=V(0,0,1),down=V(0,-1,0)
  const wall=(x,y)=>fire(V(x,y,-5),forward).handled
  assert(wall(-1.4,3.24)&&wall(-1.4,3.24))
  const hole=V(-1.4,3.3,5)
  assert(fire(hole,down).handled&&fire(hole,down).handled)
  function anchored(){
    const floor=scene.getObjectByName('Street foundation')
    assert(floor)
    const at=point=>new Raycaster(point,down,0,1.24).intersectObject(floor)[0]
    assert(!at(hole),'the opening is still empty')
    assert.equal(data.destruction.solids.contact(V(hole.x,2.15,hole.z))?.solid?.foundation,undefined)
    for(const z of [1,9]){
      const above=V(-1.4,3.3,z)
      assert(Math.abs(at(above).point.y-2.15)<.001)
      const hit=data.destruction.solids.contact(V(above.x,2.15,z))
      assert(hit?.solid.foundation&&hit.owner===f)
    }
  }
  frames(32)
  assert.equal(space.ground(hole.x,hole.z,3),2)
  anchored()
  for(const x of [4.2,-5.52,1.3,-2,5.5])assert(wall(x,4.64))
  frames(49)
  anchored()
  frames(350)
  assert.equal(shocks.length,1)
  anchored()
  frames(2,V(2000,50,2100))
  frames(2)
  anchored()
})

test('the narrow end of a broken floor plate still covers the matching solid',()=>{
  const {space,data,scene}=district()
  const part={kind:'rubble',x:0,z:0,w:1.2,d:.2,y:2,top:2.58,plate:true,variant:.41,
    pts:[-.6,-.1,.6,-.1,.6,.1,-.6,.1]}
  data.destruction.solids.set({},[part])
  drawStructure(scene,{style:{}},[part])
  const eye=V(-1,2.24,0),direction=V(1,0,0)
  const trace=space.trace(eye,direction,2)
  assert.ok(Math.abs(trace-.4)<.001)
  const hit=new Raycaster(eye,direction).intersectObjects(scene.children)[0]
  assert.ok(hit&&Math.abs(hit.distance-trace)<.01)
})

test('upper-storey damage preserves the shops below and a breach cuts through the actual shopfront',()=>{
  const {data,building,fire,frames,scene,space,structure}=district()
  const owner=building('Shops',[-7.5,0,7.5,0,7.5,10,-7.5,10],9.3)
  const original=new Scene(),forward=V(0,0,1)
  blocks(original,data,[owner],2,false)
  original.updateMatrixWorld()
  const ray=(x,y)=>new Raycaster(V(x,y,-5),forward,0,6)
  const depth=(root,x,y)=>ray(x,y).intersectObject(root)[0]?.distance
  const probes=[[-2.65,3.57,.08],[-3,3.5,.109],[-2.65,4.81,.43],[3.6,3.57,.08]]
  const check=(root,index)=>{
    const [x,y,offset]=probes[index],intact=depth(original,x,y)
    assert(Math.abs(intact+offset-5)<.001)
    assert(Math.abs(depth(root,x,y)-intact)<.001,'lost ground-floor trim at '+[x,y])
  }
  assert(fire(V(0,6.65,-5),forward,'bullet').handled)
  frames(2)
  assert(structure.hides(owner))
  const rebuilt=scene.getObjectByName(owner.name)
  for(const i of probes.keys())check(rebuilt,i)
  assert(fire(V(-4.25,3.55,-5),forward,'bullet').handled)
  frames(1)
  const mark=ray(-4.25,3.55).intersectObject(rebuilt)[0]
  assert.equal(mark.object.name,'Bullet strikes, radial cracks and scorch')
  assert(mark.distance<4.92&&mark.distance>4.87,'a strike on the door must sit on its outer face')
  for(const [x,y] of [[-3.95,4.81],[3.6,5.14]]){
    assert(fire(V(x,y,-5),forward,'bullet').handled)
    frames(1)
    const impact=ray(x,y).intersectObject(rebuilt)[0]
    assert.equal(impact.object.name,mark.object.name)
    const protrusion=depth(original,x,y)-impact.distance
    assert(protrusion>.01&&protrusion<.04,'place the chip on the awning or lintel')
  }
  const eye=V(-2.65,3.57,-5)
  assert(fire(eye,forward,'bullet').handled)
  frames(2)
  assert(space.trace(eye,forward,12)>6)
  assert.equal(depth(rebuilt,eye.x,eye.y),undefined,'the old shop door must not cover the broken pane')
  check(rebuilt,3)
})

test('compact survey tiles retain their lintels without adding full-detail doors on damage',()=>{
  const {data,building,fire,frames,scene}=district()
  data.compact=true
  const owner=building('Shop row',[-7.5,0,7.5,0,7.5,10,-7.5,10],9.3)
  const forward=V(0,0,1)
  assert(fire(V(0,6.65,-5),forward,'bullet').handled)
  frames(2)
  const row=scene.getObjectByName(owner.name)
  const at=y=>new Raycaster(V(-2.65,y,-5),forward,0,6).intersectObject(row)[0].distance
  assert(Math.abs(at(3.57)-5)<.001)
  assert(Math.abs(at(4.81)-5)<.001)
  assert(Math.abs(at(5.14)-4.665)<.001)
})

test('small interior details stream independently of the aperture and its solid floor',()=>{
  const {building,scene,fire,space,frames}=district()
  building('Workshop',[-7,0,7,0,7,10,-7,10],8.7)
  const eye=V(-1.4,3.24,-5),forward=V(0,0,1)
  assert(fire(eye,forward,'bullet').handled)
  assert(fire(eye,forward).handled)
  frames(1)
  const geometry=()=>scene.getObjectByName('Exposed structure, broken concrete and steel').geometry
  const close=geometry().index.count
  const trace=()=>space.trace(eye,forward,32)
  const distance=trace(),floor=space.ground(eye.x,2,4)
  assert(distance>12&&floor>2&&floor<2.25)
  frames(1,V(1,4,-115))
  assert(geometry().index.count<close)
  assert.equal(trace(),distance)
  assert.equal(space.ground(eye.x,2,4),floor)
  assert(scene.getObjectByName('Survey facade and roof over surviving walls'))
  frames(1)
  assert.equal(geometry().index.count,close)
  assert.equal(trace(),distance)
})

test('a roof strike alone cannot place travellers and pedestrians inside a sealed ground floor',()=>{
  const {space,building,fire,data,explode,structure}=district()
  const warehouse=building('Warehouse',[-7,0,7,0,7,10,-7,10],8.7)
  const centre=V(1,2.15,5)
  const canLand=p=>Player.prototype.clearLanding.call({space},p)
  explode({kind:'bomb',position:V(0,10.75,6),radius:21,damage:336})
  assert(structure.hides(warehouse))
  assert(space.trace(V(0,12,6),V(0,-1,0),14)>3)
  assert.equal(data.inside(1,5),warehouse,'keep the lot occupied for ambient pedestrians')
  assert(!canLand(centre))
  assert(canLand(V(1,2,-2)))
  assert(!space.move(centre.clone(),.1,0,.34,1.8,.19),'a player who enters from above can still move')
  const hit=()=>fire(V(1,3.13,-4),V(0,0,1))
  assert(hit().handled)
  if(space.trace(V(1,3.13,-4),V(0,0,1),8)<5)assert(hit().handled)
  assert.equal(data.inside(1,5),null)
  assert(canLand(centre),'an actual street entrance makes the lobby reachable')
})

test('adjacent panes break independently, and bullet scars stay on the struck side of the wall',()=>{
  const {space,fire,building,frames,scene}=district()
  building('Lobby',[-8,0,8,0,8,10,-8,10],36,{type:3})
  const into=V(0,0,1)
  for(const x of [-.27,.27]){
    const eye=V(x,3.5,-1)
    assert.equal(space.trace(eye,into,12),1)
    assert(fire(eye,into,'bullet').handled)
    assert(space.trace(eye,into,12)>10)
  }
  assert.equal(space.trace(V(0,3.5,-1),into,12),1,'the mullion remains between the panes')
  const back=V(1.5,2.21,3)
  assert(fire(back,into,'bullet').handled)
  frames(2,back)
  const marks=scene.getObjectByName('Bullet strikes, radial cracks and scorch')
  assert(marks)
  const bounds=marks.geometry.boundingBox
  assert(bounds.min.z>9.68&&bounds.max.z<9.84,'shot from inside leaves the strike facing the lobby')
})

test('stripping a row of windows with light rounds leaves the supporting frame upright',()=>{
  const {space,fire,building,frames,shocks,effects}=district()
  building('Long facade',[-22.5,0,22.5,0,22.5,8,-22.5,8],9.45)
  const into=V(0,0,1)
  for(let storey=0;storey<3;storey++)for(let x=-21;x<=21;x+=3){
    const eye=V(x,3.55+storey*3.15,-4)
    assert(fire(eye,into,'bullet').handled)
    assert(space.trace(eye,into,14)>10)
  }
  frames(360)
  assert.equal(shocks.length,0)
  assert(!effects.some(e=>e.kind==='creak'))
  assert.equal(space.trace(V(1.5,3.55,-4),into,14),4,'the post between windows stays put')
  assert.equal(space.ground(0,4),11.45)
})

test('scattered pockmarks do not load the frame like concentrated fire through the supports',()=>{
  const {space,fire,building,frames,shocks,effects}=district()
  building('Long wall',[-22.5,0,22.5,0,22.5,8,-22.5,8],9.45)
  const into=V(0,0,1),eye=(x,n=0)=>V(x,3.55+n*3.15,-4)
  assert(fire(eye(0),into,'bullet').handled)
  assert.ok(space.trace(eye(0),into,14)>10)
  for(let n=0;n<3;n++)for(let x=-19.5;x<=19.5;x+=3){
    assert(fire(eye(x,n),into,'bullet').handled)
    assert.equal(space.trace(eye(x,n),into,14),4)
  }
  frames(340)
  assert.equal(shocks.length,0)
  assert(!effects.some(e=>e.kind==='creak'))
  for(const x of [-16.5,-7.5,4.5,13.5,19.5]){
    for(let i=0;i<7;i++)assert(fire(eye(x),into,'bullet').handled)
    assert.ok(space.trace(eye(x),into,14)>10)
  }
  frames(360)
  assert.equal(shocks.length,1)
})

test('grazing hits retain their incidence after a neighbouring pane has opened',()=>{
  const {space,fire,building}=district()
  building('Glass wing',[-8,0,8,0,8,10,-8,10],36,{type:3})
  const along=V(3,0,1).normalize(),through=V(0,0,1)
  const glance=x=>assert(fire(V(x-3,3.5,-1),along,'cannon').handled)
  const sealed=x=>space.trace(V(x,3.5,-1),through,8)===1
  glance(-.68)
  assert(sealed(-.68))
  assert(fire(V(-2.5,3.5,-1),through,'bullet').handled)
  assert(!sealed(-2.5))
  glance(.68)
  assert(sealed(.68))
  glance(-.68)
  glance(.68)
  assert(!sealed(-.68)&&!sealed(.68))
})

test('distant cannon rounds accumulate on one pane without shattering its neighbour',()=>{
  const {space,fire,building}=district()
  building('Atrium',[-8,0,8,0,8,10,-8,10],36,{type:3})
  const into=V(0,0,1),left=V(-.27,3.5,-147),right=V(.27,3.5,-147)
  const shoot=from=>assert(fire(from,into,'cannon',170).handled)
  const sealed=from=>space.trace(from,into,170)===147
  shoot(left)
  shoot(right)
  assert(sealed(left)&&sealed(right))
  shoot(left)
  assert(!sealed(left)&&sealed(right))
  shoot(right)
  assert(!sealed(right))
})

test('a long strafing run cannot make a fresh wall or roof immune to a direct blast',()=>{
  const {space,fire,building,explode}=district()
  building('Tower',[-18,0,18,0,18,24,-18,24],110)
  const into=V(0,0,1),down=V(0,-1,0)
  const first=V(-11,3.2,-5)
  explode({kind:'shell',position:V(-11,3.2,-.05),radius:10.75,damage:230,force:13})
  assert(space.trace(first,into,40)>10)
  for(let j=0;j<8;j++)for(let i=0;i<9;i++){
    assert(fire(V(-15+i*3,17+j*5,-147),into,'cannon',170).handled)
  }
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){
    assert(fire(V(-15+i*3,175,2+j*4),down,'cannon',80).handled)
  }
  const front=V(12,3.2,-5),roof=V(12,122,15)
  assert.equal(space.trace(front,into,40),5)
  assert.equal(space.trace(roof,down,40),10)
  explode({kind:'shell',position:V(12,3.2,-.05),radius:10.75,damage:230,force:13})
  assert(space.trace(front,into,40)>10,'a shell still opens the lobby')
  explode({kind:'bomb',position:V(12,112.05,15),radius:21,damage:336,force:13})
  assert(space.trace(roof,down,40)>12,'a bomb still penetrates the roof')
  assert(space.trace(first,into,40)>10,'cutting a new hole must not seal an old one')
})

test('individual pane hits and vertical roof strikes respect a concave footprint and its neighboring prisms',()=>{
  const {space,building,fire,frames,structure,effects}=district()
  const glass=building('Glazing',[-8,0,8,0,8,8,2,8,2,17,-8,17],36,{type:3})
  const extension=building('Extension',[2,8,11,8,11,17,2,17],5.1)
  const look=V(0,0,1),down=V(0,-1,0)
  const at=V(-5.6,3.8,-4)
  assert(fire(at,look,'bullet').handled)
  frames(2)
  assert(structure.hides(glass),'a hard strike on glazing opens a pane')
  assert(effects.some(e=>e.kind==='glass'))
  assert(space.trace(at,look,32)>4.1)
  assert.equal(space.trace(V(-5.6,2.12,-4),look,32),4)
  assert.equal(space.ground(5,11),7.1)
  assert(!structure.hides(extension))
  const roof=V(-2,48,11)
  assert.equal(space.trace(roof,down,55),10)
  assert(fire(roof,down).handled)
  assert(fire(roof,down).handled)
  const throughRoof=space.trace(roof,down,55)
  assert(throughRoof>12.6)
  assert(fire(roof,down).handled)
  assert(fire(roof,down).handled)
  assert(space.trace(roof,down,55)>throughRoof+3,'the next hit slab opens while the other decks still support movement')
  assert.equal(space.ground(-6,14),38)
  assert.equal(space.ground(5,11),7.1)
})

test('a shot clears the eave and a blast below the ridge cuts the roof at the actual impact',()=>{
  const {space,data,building,fire,explode,frames,effects}=district()
  const ridge={ax:0,az:0,bx:0,bz:12,run:8,rise:2,ends:[2,6]}
  const f=building('Tiles',[-8,0,8,0,8,12,-8,12],9)
  const roof=intactRoof(f,11,ridge)
  data.roofProfile=()=>roof
  data.destructionBuildingStyle=()=>({color:0xd7cbc1,roofColor:0x877365,material:'stone',floors:2,bayWidth:3,windows:0,ridge})
  const across=V(-1,0,0),down=V(0,-1,0)
  assert.equal(space.trace(V(12,10,6),across,7),7)
  assert.equal(space.trace(V(6,10,6),across,3),2)
  assert.equal(space.ground(4,6),10)
  assert(!data.push(V(6,9.5,6),9.5,.32,1.8,.24))
  const {position,handled}=fire(V(12,10,6),across,'bullet')
  assert(handled)
  assert(position.distanceTo(V(4,10,6))<1e-6)
  assert(effects.at(-1).point.distanceTo(position)<1e-6)
  explode({kind:'bomb',position:V(4,10.04,6),radius:21,damage:336})
  frames(1)
  assert(space.trace(V(4,14,6),down,12)>6)
  assert.equal(space.ground(-6,6),9.5)
})

test('a skewed gable keeps its slopes, headroom and eaves around a new roof hole',()=>{
  const {space,building,fire,frames,scene,data,effects}=district()
  const ridge={ax:0,az:0,bx:1,bz:12,run:8,rise:2,ends:[2,6]}
  data.destructionBuildingStyle=()=>({color:0xd7cbc1,roofColor:0x877365,material:'stone',bayWidth:3,floors:2,windows:0,ridge})
  building('Gables',[-8,0,8,0,6,12,-4,12],9)
  const down=V(0,-1,0),eye=V(.45,14,6)
  assert(fire(V(4.9,14,9.6),down,'bullet').handled)
  assert(Math.abs(effects.at(-1).point.y-9.6)<.001,'first impact dust lands on the tiles')
  for(let i=0;i<2;i++)assert(fire(eye,down).handled)
  frames(1)
  const house=scene.getObjectByName('Gables')
  assert(space.trace(eye,down,12)>5,'rifle shots open the ridge')
  function check(x,z,y){
    const start=V(x,14,z)
    const contact=new Raycaster(start,down).intersectObject(house)
    const surface=contact.find(h=>h.object.name==='Exposed structure, broken concrete and steel').point.y
    assert(Math.abs(surface-y)<.001,'unexpected height on the visible slope at '+[x,z,surface,y])
    assert(Math.abs(space.ground(x,z,14)-y)<.001)
    assert(Math.abs(14-space.trace(start,down,9)-y)<.001)
    assert(Math.abs(space.trace(V(x,y-2.6,z),V(0,1,0),3)-2.32)<.001)
  }
  // The intact coat uses the eave-to-opposite-ridge diagonal on each side.
  check(4.9,9.6,9.6)
  check(-4.4,3.6,9.6)
  frames(1,V(1200,14,6))
  frames(1)
  check(4.9,9.6,9.6)
})

test('a bomb punches an irregular roof hole with matching sightlines and a burnt lip on surviving concrete',()=>{
  const {space,building,fire,explode,frames,scene}=district()
  building('Warehouse',[-7,0,7,0,7,12,-7,12],8.7)
  const down=V(0,-1,0)
  for(const x of [.31,2.91])assert(fire(V(x,15,6),down,'bullet').handled)
  explode({kind:'bomb',position:V(0,10.75,6),radius:21,damage:336})
  frames(2)
  const lot=scene.getObjectByName('Warehouse')
  const mark=lot.getObjectByName('Bullet strikes, radial cracks and scorch')
  assert(mark&&mark.geometry.boundingBox.min.x>2.7,'discard the hit over air and preserve the one on the deck')
  function burnedRim(){
    const ring=lot.getObjectByName('Exposed structure, broken concrete and steel').geometry.attributes
    let dark=0
    for(let i=0;i<ring.position.count;i++){
      const x=ring.position.getX(i),z=ring.position.getZ(i)
      if(ring.position.getY(i)>10.70&&Math.hypot(x,z-6)<3.3&&ring.color.getX(i)<.12)dark++
    }
    return dark
  }
  const dark=burnedRim()
  assert(dark>12,'exposed edges are charred')
  const distances=[]
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,at=r=>V(r*Math.cos(a),14,6+r*Math.sin(a))
    let r=0
    while(r<4&&space.trace(at(r),down,10)>4)r+=.05
    distances.push(r)
    for(const delta of [-.45,.45]){
      const eye=at(r+delta)
      const visible=new Raycaster(eye,down).intersectObject(lot)[0].distance
      assert.equal(visible>4,space.trace(eye,down,10)>4)
    }
  }
  assert(Math.max(...distances)<2.9&&Math.min(...distances)>1.65)
  assert(Math.max(...distances)-Math.min(...distances)>.24)
  const through=V(0,14,6),distance=space.trace(through,down,10)
  frames(1,V(0,14,-126))
  const distant=burnedRim()
  assert(distant>12&&distant<dark/2,'distant roof keeps the scorch outline without individual splinters')
  assert.equal(space.trace(through,down,10),distance)
  assert(new Raycaster(through,down).intersectObject(lot)[0].distance>4)
  frames(1)
  assert.equal(burnedRim(),dark)
})

test('ceiling debris rests on a solid floor and clears when a second blast opens it',()=>{
  const {space,building,explode,frames,scene}=district()
  building('Tower',[-9,0,9,0,9,18,-9,18],24)
  const down=V(0,-1,0),eye=V(0,28,9)
  const strike=y=>{
    explode({kind:'bomb',position:V(0,y+.04,9),radius:12,damage:318})
    frames(2)
    return eye.y-space.trace(eye,down,30)
  }
  const fragments=(floor,top)=>{
    const lot=scene.getObjectByName('Tower')
    const pos=lot.getObjectByName('Exposed structure, broken concrete and steel').geometry.attributes.position
    let count=0
    for(let i=0;i<pos.count;i++){
      if(Math.hypot(pos.getX(i),pos.getZ(i)-9)<1.52&&pos.getY(i)>floor+.015&&pos.getY(i)<top)count++
    }
    return count
  }
  const upper=strike(26)
  assert(upper<24&&upper>16)
  assert(fragments(upper,upper+.12)>3,'dust and concrete collect below the hole')
  const lower=strike(upper)
  assert(lower<upper-2)
  assert.equal(fragments(lower+.12,upper+.16),0,'nothing floats in the shaft')
  assert(fragments(lower,lower+.12)>3)
})

test('blast damage respects cover and custom render opt-outs',()=>{
  const {data,building,structure,explode,scene,frames}=district()
  const custom=building('Authored',[-7,0,7,0,7,4,-7,4],8)
  const shielded=building('Behind a wall',[-3,6,3,6,3,11,-3,11],6)
  const exposed=building('Around the corner',[8,1,12,1,12,5,8,5],7)
  const style={color:0xbcb7a7,roofColor:0xb2a598,material:'stone',bayWidth:3,floors:2,windows:0}
  data.destructionBuildingStyle=f=>f===custom?null:style
  explode({kind:'shell',position:V(2.5,3.15,-6),radius:14,damage:215,force:16})
  frames(12)
  assert(!structure.hides(custom))
  assert(!scene.getObjectByName(custom.name))
  assert(!scene.getObjectByName(shielded.name))
  assert(scene.getObjectByName(exposed.name)?.getObjectByName('Soot and spalled masonry'))
})

test('a roof breach in a tall tower leaves the top floor and the original lobby ceiling in place',()=>{
  const {data,space,scene,building,fire,frames}=district()
  const floors=60,firstHeight=4.5,rise=3.8,height=firstHeight+(floors-1)*rise
  data.destructionBuildingStyle=()=>({floors,firstHeight,color:0xcdcfc7,roofColor:0x858173,
    material:'stone',bayWidth:3,windows:0})
  const owner=building('Tower',[-9,0,9,0,9,13,-9,13],height)
  const roof=height+2,down=V(0,-1,0),above=V(2.3,roof+5,6)
  assert(fire(above,down).handled)
  assert(fire(above,down).handled)
  frames(1,above)
  const level=roof-rise
  assert(Math.abs(space.ground(above.x,above.z)-level)<.002,'the fall should stop one floor below the roof')
  const hits=new Raycaster(above,down,0,24).intersectObject(scene.getObjectByName(owner.name))
  assert(hits.some(hit=>Math.abs(hit.point.y-level)<.002),'the top floor should be visible through the hole')
  const lobby=V(-2.3,3.6,6)
  assert(Math.abs(space.trace(lobby,V(0,1,0),24)+lobby.y-(2+firstHeight-.22))<.002)
  frames(1,V(8000,3,100))
  frames(1,lobby)
  assert(Math.abs(space.trace(above,down,24)-5-rise)<.002)
})

test('an opened tower remains on the skyline for as long as its survey tile',()=>{
  const {data,scene,building,fire,frames}=district()
  building('Tall glass',[-8,0,8,0,8,8,-8,8],120,{type:3})
  assert(fire(V(-5.6,3.8,-4),V(0,0,1),'bullet').handled)
  frames(1)
  const distant=V(3200,3.6,100)
  frames(1,distant)
  assert(scene.getObjectByName('Tall glass'))
  assert(!scene.getObjectByName('Bullet strikes, radial cracks and scorch'))
  frames(2,V(6600,3,100))
  assert(!scene.getObjectByName('Tall glass'))
  data.compact=true
  frames(1,distant)
  assert(!scene.getObjectByName('Tall glass'))
  frames(1,V(3200,650,100))
  assert(scene.getObjectByName('Tall glass'))
})

test('melee strikes shatter glass panes without breaching load-bearing walls or collapsing the structure',()=>{
  const {data,space,structure,building,frames,effects,shocks}=district()
  building('Corner shop',[-7,0,7,0,7,10,-7,10],8.7)
  const forward=V(0,0,1)
  const hit=(x,y,damage=20,force=3)=>{
    const origin=V(x,y,-3)
    const distance=space.trace(origin,forward,10),position=origin.clone().addScaledVector(forward,distance)
    const contact=data.destruction.solids.contact(position)
    return structure.impact({kind:'melee',position,direction:forward,damage,distance,force,...contact})
  }
  // Strike an intact window pane with melee: shatters glass and opens the pane.
  assert.equal(hit(0,6.35,20,3),true)
  frames(1)
  assert(effects.some(e=>e.kind==='glass'))
  assert(space.trace(V(0,6.35,-3),forward,12)>8,'the shattered glass pane opens cleanly')
  // Repeated heavy melee strikes on solid concrete wall masonry cannot breach or collapse the building.
  for(let i=0;i<40;i++)assert.equal(hit(-1.4,3.1,28,5),true)
  frames(60)
  assert.equal(space.trace(V(-1.4,3.1,-3),forward,12),3,'solid masonry wall stays intact under melee')
  assert.equal(shocks.length,0)
  assert.equal(space.ground(0,5),10.7,'roof height stays unchanged with zero structural stress')
})

test('a tall building collapse triggers a two-stage shock that domino-collapses a weakened neighbour without avalanching intact blocks',()=>{
  const {space,structure,building,explode,frames,shocks}=district()
  building('Tower A',[-8,0,8,0,8,12,-8,12],28)
  building('Weakened B',[-11,17,-1,17,-1,27,-11,27],9.3)
  building('Intact C',[1,17,11,17,11,27,1,27],9.3)
  const distantD=building('Distant D',[-7,36,7,36,7,46,-7,46],9.3)
  // Pre-weaken B on its far side into straining phase while leaving symmetric neighbour C intact.
  for(const x of [-9,-6,-3])explode({kind:'shell',position:V(x,3.2,27.15),radius:6.5,damage:145,force:10})
  frames(60)
  assert.equal(shocks.length,0,'weakened B stands before A falls')
  assert(space.ground(-6,22)>10.5,'weakened B remains upright (straining) before A falls')
  assert.equal(space.ground(6,22),11.3,'symmetric neighbour C is intact before A falls')
  // Bring Tower A down toward +z (onto the street facing both B and C).
  for(const x of [-5,-2,1,4,-4,0,4])explode({kind:'bomb',position:V(x,3.4,-.15),radius:11,damage:270,force:16})
  frames(520)
  // Tower A (height 28 >= 24) emits a two-stage shock, and weakened B domino-collapses as well.
  assert(shocks.length>=3,'expected two-stage shock from tall A plus domino collapse shock from B, got '+shocks.length)
  assert(shocks.some(s=>(s.chain??0)===0)&&shocks.some(s=>(s.chain??0)===1),'domino collapse tracks chain depth')
  assert(space.ground(0,6)<8,'Tower A reduced to ruin')
  assert(space.ground(-6,22)<6,'pre-damaged neighbour B domino-collapsed')
  // Intact symmetric neighbour C and distant D must not avalanche uncontrollably.
  assert(space.ground(6,22)>10.5,'intact neighbour C survives the collapse shock without avalanching')
  assert.equal(space.ground(0,41),11.3,'distant intact D stays standing')
  assert(!structure.hides(distantD),'distant D unaffected by bounded collapse chain')
  // Single ordinary shell on intact D cannot topple intact structures.
  const before=shocks.length
  explode({kind:'shell',position:V(0,3.2,35.85),radius:10.75,damage:230,force:13})
  frames(240)
  assert.equal(shocks.length,before,'a single shell must not topple an intact building')
  assert(space.ground(0,41)>10.5)
})
