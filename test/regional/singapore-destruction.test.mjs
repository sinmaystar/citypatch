import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {Group,Raycaster,Scene} from 'three'
import {sg} from '../sg-data.mjs'
import {buildBlock,buildIcons} from '../../cities/singapore/places/buildings/index.js'
import {estate} from '../../cities/singapore/places/buildings/survey.js'
import {WALL} from '../../cities/singapore/places/buildings/texture.js'
import {installPlatforms,streetLayout} from '../../cities/singapore/streets/layout.js'
import {layer as habitat} from '../../cities/singapore/layers/habitat.js'
import {V} from '../../src/engine/math.js'
import {Space} from '../../src/engine/space.js'
import {surveySurface} from '../../src/engine/survey/surface.js'
import {destructionSolids} from '../../src/engine/destruction/solids.js'
import {structures} from '../../src/models/destruction/structures.js'
import {streets} from '../../src/models/destruction/streets.js'

test.before(()=>{
  buildIcons(new Group(),sg)
  installPlatforms(sg)
})

function site(){
  const scene=new Scene(),space=new Space(surveySurface({},sg))
  const solids=destructionSolids(sg),events=[]
  const buildings=structures({data:sg,scene,space,solids,
    refresh(){},emit:kind=>events.push(kind),blast:event=>events.push(event.kind)})
  sg.destruction={solids,structures:buildings}
  return {scene,space,solids,buildings,events}
}

async function streetTools(t){
  const textures=registerHooks({load(url,context,next){
    if(url.endsWith('?texture'))return {format:'module',shortCircuit:true,source:'export default import.meta.url'}
    return next(url,context)
  }})
  t.after(()=>textures.deregister())
  const {infrastructure,singaporeStreetFixtures}=await import('../../cities/singapore/streets/hardware.js')
  const {Paving}=await import('../../cities/singapore/streets/paving.js')
  return {infrastructure,singaporeStreetFixtures,Paving}
}

test('North Bridge Road poles take the sighted shot even with nearby walking obstacles loaded',async t=>{
  const {infrastructure,Paving}=await streetTools(t)
  const {space,solids}=site()
  const fixtures=sg.destruction.streets=streets({space,solids,emit(){}})
  const tile=sg.tile(-3390,-1950),root=new Group()
  const {posts}=streetLayout(sg,tile)
  const before=sg.streetTrees
  t.after(()=>{sg.streetTrees=before})
  sg.streetTrees=posts
  infrastructure(root,sg,tile,2,new Paving())
  fixtures.attach(root)
  const {treesNear}=habitat(sg)
  for(const [kind,X,Z] of [['lamp',-3390.414,-1950.530],['sign',-3391.825,-1948.228],['signal',-3384.883,-1792.014]]){
    const post=posts.find(q=>Math.hypot(X-q.x,Z-q.z)<.01)
    assert(post,kind)
    const {x,y,z}=post
    const blocked=()=>sg.push({x:x+.08,z},y+.72,.25,1.6,.28)
    const origin=V(x,y+1.33,z+3.2),direction=V(0,0,-1)
    const trace=()=>space.trace(origin,direction,4)
    assert(blocked()&&treesNear(x,z,.1))
    const distance=trace(),position=origin.clone().addScaledVector(direction,distance)
    const contact=solids.contact(position)
    assert.equal(contact?.owner.kind,kind)
    assert(fixtures.impact({...contact,kind:'rifle',damage:143,force:8,direction,position}))
    for(let i=0;i<180;i++)fixtures.step(1/60)
    assert(fixtures.isDown(tile,kind,post))
    assert(!blocked()&&!treesNear(x,z,.1))
    assert(trace()>3.7)
  }
})

test('a tank ramming a Singapore street lamp clears its standing post obstacle and switches off its night light',async t=>{
  const {infrastructure,Paving}=await streetTools(t)
  const {space,solids}=site()
  const fixtures=sg.destruction.streets=streets({space,solids,emit(){}})
  const tile=sg.tile(-3390,-1950),root=new Group()
  const {posts}=streetLayout(sg,tile)
  const before=sg.streetTrees
  t.after(()=>{sg.streetTrees=before})
  sg.streetTrees=posts
  infrastructure(root,sg,tile,2,new Paving())
  fixtures.attach(root)
  const post=posts.find(q=>Math.hypot(-3390.414-q.x,-1950.530-q.z)<.01)
  assert(post)
  const blocked=()=>sg.push({x:post.x+.08,z:post.z},post.y+.72,.25,1.6,.28)
  assert(blocked())
  assert.equal(fixtures.lightVersion,0)
  // Low-speed car graze does not fell the lamp.
  assert.equal(fixtures.ram({position:V(post.x,post.y,post.z),yaw:0,width:1.85,length:4.6,height:1.5,
    speed:4.5,mass:1600,dt:1/60,direction:V(0,0,-1)}),false)
  assert(!fixtures.isDown(tile,'lamp',post))
  assert(blocked())
  for(let i=0;i<35;i++)fixtures.step(1/60)
  // Tank ramming fells the lamp immediately, clearing the upright obstacle and incrementing lightVersion.
  assert.equal(fixtures.ram({position:V(post.x,post.y,post.z),yaw:0,width:3.18,length:5.09,height:2.5,
    speed:9,mass:42000,dt:1/60,direction:V(0,0,-1)}),true)
  assert(fixtures.isDown(tile,'lamp',post))
  assert.equal(fixtures.lightVersion,1)
  assert(!blocked(),'upright street-post cylinder disables immediately on ramming')
  for(let i=0;i<200;i++)fixtures.step(1/60)
  assert(!root.getObjectByName('Falling street lamp'))
  fixtures.drop(root)
  const returned=new Group()
  infrastructure(returned,sg,tile,2,new Paving())
  fixtures.attach(returned)
  assert(fixtures.isDown(tile,'lamp',post))
  assert(!blocked())
})

test('flight hits at street and bridge height stay down when the player first arrives',async t=>{
  const {infrastructure,singaporeStreetFixtures,Paving}=await streetTools(t)
  const {attachQuays}=await import('../../cities/singapore/streets/quays.js')
  attachQuays(sg)
  const {space,solids}=site()
  const fallen=[]
  const indexed={set(owner,pieces){
    solids.set(owner,pieces)
    if(pieces.length&&!pieces[0].traceOnly)fallen.push(owner)
  }}
  const fixtures=sg.destruction.streets=streets({data:sg,space,solids:indexed,emit(){}})
  sg.destructionStreetFixtures=(tile,layer)=>singaporeStreetFixtures(sg,tile,layer)
  t.after(()=>{delete sg.destructionStreetFixtures})
  const hits=[]
  for(const [kind,x,z] of [
    ['lamp',-3390.414,-1950.530],['sign',-3391.825,-1948.228],
    ['signal',-3384.883,-1792.014],['rail',-2835.083,-1526.523]
  ]){
    const tile=sg.tile(x,z)
    let post
    singaporeStreetFixtures(sg,tile,{add(q){
      if(q.kind===kind&&Math.hypot(q.x-x,q.z-z)<.02)post=q
    }})
    assert(post,kind)
    const position=post.parts[0].center.clone()
    fixtures.explode({kind:'bomb',position,damage:336,force:13,radius:1.1})
    assert(fixtures.isDown(tile,kind,post),kind)
    assert(!solids.contact(position))
    hits.push({tile,kind,post})
  }
  for(let i=0;i<180;i++)fixtures.step(1/60)
  assert.equal(fallen.length,0)
  for(const tile of new Set(hits.map(h=>h.tile))){
    const root=new Group()
    infrastructure(root,sg,tile,1,new Paving())
    fixtures.attach(root)
    for(const {kind,post} of hits.filter(h=>h.tile===tile)){
      const above=V(post.x,post.y+1.1,post.z)
      if(kind!=='rail')assert(space.trace(above,V(0,1,0),1)>.99)
      assert(fallen.some(f=>f.kind===kind&&Math.hypot(post.x-f.origin.x,post.z-f.origin.z)<.01))
    }
    assert(!root.getObjectByName('Falling street rail'))
    fixtures.drop(root)
  }
})

test('a bomb through a long industrial roof leaves the loading doors unchanged',t=>{
  const compact=sg.compact
  sg.compact=true
  t.after(()=>{sg.compact=compact})
  // The tile centres are 259 and 377 m away, but the doors are only 11 m away.
  loadingDoors(sg.inside(-14714,-6610),-14714,-6525)
  loadingDoors(sg.inside(-16649,-4399),-16427,-4317)
})

function loadingDoors(shed,x,z){
  const {scene,space,buildings}=site()
  const eye=V(x,sg.base(shed)+1.7,z),forward=V(0,0,-1)
  const look=root=>new Raycaster(eye,forward).intersectObject(root)[0]
  const doors=[0,1,2].map(level=>{
    const root=new Group()
    buildBlock(root,sg,[shed],level)
    return look(root)
  })
  const above=V(shed.x,sg.base(shed)+shed.h+3,shed.z),down=V(0,-1,0)
  const distance=()=>space.trace(above,down,12)
  assert(Math.abs(distance()-3)<.01)
  buildings.explode({kind:'bomb',position:above.clone().addScaledVector(down,2.96),radius:21,damage:336})
  buildings.step(1/60,eye)
  assert(distance()>8)
  for(const hit of [...doors,look(scene)]){
    assert(hit.distance>10&&hit.distance<12)
    assert.equal(hit.object.geometry.attributes.trade.getW(hit.face.a),WALL.service)
    assert(hit.uv.distanceTo(doors[0].uv)<.002)
    assert(Math.abs(hit.distance-space.trace(eye,forward,20))<.01)
  }
}

test('stacked roofs at the airfreight terminals shield each landing until the next blast',()=>{
  const {space,buildings}=site()
  const above=V(12502,20,-10990),down=V(0,-1,0)
  const floor=()=>space.ground(above.x,above.z,above.y)
  // A second survey volume starts just 30 cm below the outer roof.
  for(const [y,next] of [[16.3,16],[16,10],[10,8.4],[8.4,4.15]]){
    assert(Math.abs(floor()-y)<.01)
    const position=V(above.x,y+.04,above.z)
    buildings.explode({kind:'bomb',position,radius:21,damage:336})
    buildings.step(1/60,above)
    assert(Math.abs(floor()-next)<.01)
    assert(Math.abs(above.y-space.trace(above,down,20)-next)<.01)
  }
})

test('Jalan Molek breaks the visible pane, keeps both jambs and streams back with its street',()=>{
  const {scene,space,buildings,events}=site()
  const house=sg.inside(84.125,-4048),original=new Group()
  buildBlock(original,sg,[house],2)
  const base=sg.base(house),forward=V(0,0,-1)
  const eye=(x,h)=>V(x,base+h,-4037)
  const look=(group,x,h)=>new Raycaster(eye(x,h),forward).intersectObject(group)[0]
  const through=(x,h)=>space.trace(eye(x,h),forward,20)>11
  const origin=eye(85,2.5)
  const {point,object,face,uv}=look(original,85,2.5)
  assert.equal(object.geometry.attributes.trade.getW(face.a),WALL.residence)
  assert(uv.y>.75&&uv.y<.76)
  assert(!through(85,2.5))
  assert(buildings.impact({kind:'bullet',direction:forward,position:point,damage:22,distance:origin.distanceTo(point)}))
  buildings.step(1/60,origin)
  assert(events.includes('glass'))
  assert(through(85,2.5))
  assert(through(85.5,1.2))
  assert(!through(85,.85))
  assert(!through(85,2.9))
  assert(!through(83,1.8))
  assert(!through(86,1.8))
  assert(!through(85,4.5))
  assert(look(scene,85,1.8).distance>11)
  const neighbor=look(original,87,1.5),retained=look(scene,87,1.5)
  assert(retained.uv.distanceTo(neighbor.uv)<.002)
  assert(Math.abs(space.ground(84,-4049,base+4)-base-3.304)<.01)
  buildings.step(1/60,V(-6500,5,-5900))
  assert.equal(scene.getObjectByName('Singapore • built fabric 2'),undefined)
  assert(Number.isFinite(sg.surface(84,-4047)))
  buildings.step(1/60,origin)
  assert(look(scene,85,1.8).distance>11)
  assert(through(85,1.8))
})

test('a bomb on Genting Centre leaves the finish aligned across the surviving flat roof',()=>{
  const {scene,buildings}=site()
  const x=-4419,z=184,house=sg.inside(x,z),original=new Group()
  assert.equal(house.name,'Genting Centre')
  buildBlock(original,sg,[house],2,true)
  const roof=sg.base(house)+house.h
  buildings.explode({kind:'bomb',position:V(x,roof+.06,z),radius:21,damage:336})
  buildings.step(1/60,V(x,roof+4,z))
  const cap=(root,dx)=>new Raycaster(V(x+dx,roof+.04,z),V(0,-1,0),0,.08).intersectObject(root)[0]
  assert(!cap(scene,0))
  for(const dx of [-28,-11,11,28]){
    const before=cap(original,dx),after=cap(scene,dx)
    assert(before?.uv&&after?.uv)
    assert(after.uv.distanceTo(before.uv)<.002,'surface shifted '+dx+' metres from impact')
  }
})

test('a bomb retains the visible grade of a tapered terrace roof, including its narrow end',()=>{
  const {scene,space,buildings}=site()
  const x=-13425.6875,z=-21017.3125,down=V(0,-1,0)
  const house=sg.inside(x,z),original=new Group()
  buildBlock(original,sg,[house],2,true)
  const above=sg.base(house)+house.h+3
  const center=V(x,above,z)
  const probes=[V(-13432.75,above,-21014.75),V(-13419.75,above,-21020)]
  const surface=(group,p)=>new Raycaster(p,down).intersectObject(group)[0]
  const look=(group,p)=>surface(group,p).point.y
  const before=probes.map(p=>look(original,p))
  assert(before.every(y=>y<above-3.5))
  for(const [i,p] of probes.entries()){
    assert(Math.abs(above-space.trace(p,down,12)-before[i])<.002,'first shot should hit the tiles')
    assert(Math.abs(space.ground(p.x,p.z,above)-before[i])<.002,'feet should rest on the same tiles')
    const direction=V(.34,-1,.18).normalize()
    const origin=V(p.x,before[i],p.z).addScaledVector(direction,-3)
    assert(Math.abs(space.trace(origin,direction,6)-3)<.002,'inclined shot drifted from the tiles')
  }
  buildings.explode({kind:'bomb',position:V(x,above-2.94,z),radius:21,damage:336})
  buildings.step(1/60,center)
  assert(space.trace(center,down,12)>5)
  assert(look(scene,center)<above-5)
  for(const [i,p] of probes.entries()){
    const y=before[i]
    assert(Math.abs(look(scene,p)-y)<.002)
    const old=surface(original,p),cut=surface(scene,p)
    assert.equal(cut.object.material.name,old.object.material.name)
    assert(cut.uv.distanceTo(old.uv)<.002,'tile coordinates changed outside the hole')
    const finish=hit=>hit.object.geometry.attributes.trade.getW(hit.face.a)
    assert.equal(finish(cut),finish(old))
    assert(Math.abs(space.ground(p.x,p.z,above)-y)<.002)
    assert(Math.abs(above-space.trace(p,down,12)-y)<.002)
  }
  const p=probes[1]
  buildings.explode({kind:'shell',position:V(p.x,before[1]+.05,p.z),radius:10.75,damage:230})
  buildings.step(1/60,center)
  assert(space.trace(p,down,12)>above-before[1]+1.8)
})

test('the raised roof of an attached building stays hittable above the surveyed height',()=>{
  const {space,buildings}=site()
  const house=sg.inside(-6729.15625,-18706.90625),original=new Group()
  buildBlock(original,sg,[house],2,true)
  const y=sg.base(house)+house.h
  const eye=V(house.x,y+3,house.z),down=V(0,-1,0)
  const cap=new Raycaster(eye,down).intersectObject(original)[0].point
  assert(cap.y>y+.02)
  assert(Math.abs(space.ground(cap.x,cap.z)-cap.y)<.002)
  const shot=V(-6726.859375,y+.016,-18701.546875)
  const direction=V(cap.x-shot.x,0,cap.z-shot.z).normalize()
  const hit=new Raycaster(shot,direction).intersectObject(original)[0]
  assert(Math.abs(space.trace(shot,direction,6)-hit.distance)<.002)
  buildings.explode({kind:'bomb',position:cap.clone().addScaledVector(down,-.04),radius:21,damage:336})
  buildings.step(1/60,eye)
  assert(space.trace(eye,down,12)>5)
})

test('a low roof beneath another survey volume only supports queries below the upper roof',()=>{
  const {space}=site()
  const x=-5921.90625,z=-19515.71875
  const eye=V(x,30,z),down=V(0,-1,0)
  const high=space.ground(x,z),low=space.ground(x,z,23)
  assert(Math.abs(low-22.49767)<.002)
  assert(high>low+3)
  assert(Math.abs(space.trace(eye,down,16)-(eye.y-high))<.002)
})

test('Block 91 loses a pier without filling in the open gallery or the neighbouring lift core',()=>{
  const {scene,space,buildings,events}=site()
  const house=sg.buildings.find(f=>Math.hypot(f.x+3718,f.z+6998)<13&&estate(f)?.number==='91')
  assert(house)
  buildBlock(new Group(),sg,[house],2)
  const {ceiling,obstacles}=house.voidDeck
  const [lift,pier,next]=obstacles
  assert(lift.w>1&&pier.w<.3&&next.w<.3)
  const y=sg.land(pier.x,pier.z)+1.42
  const direction=V(pier.ux,0,pier.uz)
  const origin=V(pier.x,y,pier.z).addScaledVector(direction,-.88)
  const distance=space.trace(origin,direction,2)
  assert(Math.abs(distance-(.88-pier.w))<.001)
  const position=origin.clone().addScaledVector(direction,distance)
  const round={kind:'rifle',direction,position,distance,damage:143}
  assert(buildings.impact(round))
  assert(!buildings.hides(house))
  assert(buildings.impact(round))
  buildings.step(1/60,origin)
  assert(buildings.hides(house))
  assert(events.includes('breach'))
  assert(scene.getObjectByName('Exposed structure, broken concrete and steel'))
  assert(space.trace(origin,direction,1.5)>1.24)
  const blocked=q=>sg.push({x:q.x+.012,z:q.z},sg.land(q.x,q.z)+.018,.28,1.78,.27)
  assert(!blocked(pier))
  assert(blocked(next))
  assert(blocked(lift))
  const eye=V(-3750,20.8,-6994),up=V(0,1,0)
  assert(!sg.push(eye.clone(),19.15,.28,1.78,.27))
  assert(Math.abs(space.trace(eye,up,12)-(ceiling-eye.y))<.001)
  assert(space.trace(eye,V(1,0,0),72)>4)
  buildings.step(1/60,V(4500,25,1100))
  buildings.step(1/60,origin)
  assert(!blocked(pier))
  assert(blocked(next))
  buildings.explode({kind:'shell',position:V(next.x,sg.land(next.x,next.z)+.62,next.z),radius:6.8,damage:230})
  buildings.step(1/60,origin)
  assert(!blocked(next))
  assert(blocked(lift))
})

test('felling a real Singapore street tree updates canopy impostor counts and persists across tile reload',async t=>{
  const textures=registerHooks({load(url,context,next){
    if(url.endsWith('?texture'))return {format:'module',shortCircuit:true,source:'export default import.meta.url'}
    return next(url,context)
  }})
  t.after(()=>textures.deregister())
  const {plantTile,singaporeTrees}=await import('../../cities/singapore/places/plants/flora.js')
  const {destructibleTrees}=await import('../../src/models/destruction/trees.js')
  const {scene,space,solids}=site()
  const dirtyCanopy=new Set()
  const trees=destructibleTrees({data:sg,space,scene,solids,emit(){},dirtyCanopy})
  sg.destruction.trees=trees
  sg.destruction.dirtyCanopy=dirtyCanopy
  sg.destructionTrees=(tile,visit)=>singaporeTrees(sg,tile,visit)
  t.after(()=>{delete sg.destructionTrees})

  // Find a real surveyed Singapore tile containing street/park trees.
  const tile=sg.tile(-3390,-1950)
  const candidates=[]
  singaporeTrees(sg,tile,tree=>candidates.push(tree))
  assert(candidates.length>0,'expected real Singapore trees in surveyed tile')
  const target=candidates[0]

  const root=new Group()
  plantTile(root,sg,tile,2)
  const beforeCount=root.userData.canopy.geometry.instanceCount
  assert.equal(beforeCount,candidates.length)

  trees.explode({kind:'bomb',position:V(target.x,target.y+1.2,target.z),radius:6,damage:336,force:18})
  assert.equal(trees.isDown(target.x,target.z),true)
  assert(dirtyCanopy.has(tile.id),'dirtyCanopy marks the affected Singapore tile')

  // Rebuilding the tile canopy removes the felled tree(s) cleanly without touching other layers.
  plantTile(root,sg,tile,2)
  const afterCount=root.userData.canopy.geometry.instanceCount
  assert(afterCount<beforeCount,'canopy impostor count decreases after felling')

  // Fresh tile reload preserves the exact reduced canopy count.
  const reloaded=new Group()
  plantTile(reloaded,sg,tile,2)
  assert.equal(reloaded.userData.canopy.geometry.instanceCount,afterCount)
  trees.dispose()
})
