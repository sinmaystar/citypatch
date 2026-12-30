import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Matrix4,PerspectiveCamera,Quaternion,Raycaster,Scene} from 'three'
import {damageWorld} from '../../src/engine/damage.js'
import {V} from '../../src/engine/math.js'
import {Space} from '../../src/engine/space.js'
import {Survey,index} from '../../src/engine/survey/data.js'
import {surveySurface} from '../../src/engine/survey/surface.js'
import {installDestruction} from '../../src/client/destruction.js'
import {Player} from '../../src/client/player.js'
import {terrainTools} from '../../src/client/world-queries.js'
import {streetBox} from '../../src/engine/destruction/street-parts.js'
import {fleetDamage} from '../../src/gameplay/driving/damage.js'
import {streetFixtureLayer} from '../../src/models/destruction/streets.js'
import {blocks} from '../../src/models/survey/blocks.js'
import {buildingLayer} from '../../src/models/survey/building-layer.js'
import {Effects} from '../../src/models/effects.js'
import {destructionEffects} from '../../src/models/destruction/impacts.js'

function site(){
  const data=new Survey(new Uint8Array(8200),{grid:{x:-256,z:-256,width:64,height:64,step:8},projection:{}})
  data.land=()=>6
  const building=data.obstacle([-7,0,7,0,7,10,-7,10],6,8.7)
  Object.assign(building,{name:'House',x:0,z:5,type:1,flags:0})
  data.buildings.push(building)
  data.blocks.set(0,{buildings:[building],id:0,x:0,z:0})
  const road={type:16,flags:0,pts:[-100,-8,100,-8],h:9,top:-8,bottom:-8,left:-100,right:100}
  index(data.lines,road,6)
  const space=new Space(surveySurface({},data))
  const scene=new Scene(),p=V(-1.4,6,-5),played=[]
  const player={space,scene,p,fx:new Effects(scene),audio:{play:(...args)=>played.push(args)}}
  player.damage=damageWorld((...args)=>space.trace(...args),event=>player.destruction.hit(event))
  player.destruction=installDestruction(player)
  const camera=new PerspectiveCamera()
  const frames=n=>{
    for(let i=0;i<n;i++){
      player.damage.step(1/60)
      player.destruction.step(1/60,p)
      player.fx.update(camera,1/60)
    }
  }
  return {player,played,camera,frames,building,data,space,scene}
}

test('confirmed weapon events change only their own session and travel does not repair the scene',()=>{
  const {player,played,frames,building,data,space,scene}=site()
  const {damage}=player
  const origin=V(-1.4,7.24,-5),direction=V(0,0,1)
  const distance=space.trace(origin,direction,22)
  const position=origin.clone().addScaledVector(direction,distance)
  const shot={kind:'bullet',direction,distance,position,damage:22}
  assert.equal(distance,5)
  damage.trace(origin,direction,22)
  frames(1)
  assert(!scene.getObjectByName('House'))
  damage.strike(shot)
  frames(1)
  assert(scene.getObjectByName('Bullet strikes, radial cracks and scorch'))
  assert(!data.destruction.structures.hides(building))
  assert.equal(damage.strike({...shot,kind:'rifle',damage:143}),true)
  frames(1)
  assert(data.destruction.structures.hides(building))
  assert.deepEqual([...data.destruction.dirty],[0])
  assert(space.trace(origin,direction,22)>14)
  assert(played.some(([cue])=>cue==='fracture'))
  assert(!player.fx.plumes.live.some(s=>s.type===3))
  const y=space.ground(4,-8)
  damage.blast({kind:'shell',position:V(4,y+.11,-8),radius:10.75,damage:230})
  frames(45)
  const crater=space.ground(4,-8)
  assert(crater<y-1)
  assert(scene.getObjectByName('Crater · broken roadbed'))
  const initial=player.p.clone()
  damage.clear()
  player.p.set(2030,6,2100)
  frames(180)
  assert(!scene.getObjectByName('Crater · broken roadbed'))
  assert(!scene.getObjectByName('House'))
  assert.equal(scene.getObjectByName('Airborne shards').count,0)
  player.p.copy(initial)
  frames(1)
  assert(scene.getObjectByName('Crater · broken roadbed'))
  assert(scene.getObjectByName('House'))
  assert.equal(space.ground(4,-8),crater)
  const fresh=site()
  assert.equal(fresh.space.trace(origin,direction,22),5)
  assert.equal(fresh.space.ground(4,-8),y)
  assert.equal(installDestruction({space:{map:{}}}),undefined)
})

function playing(){
  const world=site(),{player,space,camera}=world
  const game=Object.assign(Object.create(Player.prototype),player,{
    t:0,step:0,shake:0,hurt:0,invul:0,safe:0,save:{shake:false},camera,map:space.map,
    places:{update(){}},renderer:{domElement:{}},animate(){},positionCamera(){},
    plugins:{tick(){},afterCamera(){},beforeRender(){},composite(){},presented(){},audio(){return {}}}
  })
  return {...world,game}
}

test('a shot resolved after the camera moves leaves the upper facade visible on the first paint',()=>{
  const {game,scene,data,space}=playing()
  const tile=new Group()
  scene.add(tile)
  const refresh=()=>buildingLayer(tile,data,data.blocks.get(0),2,false,blocks)
  refresh()
  const direction=V(0,0,1),origin=V(-1.4,7.24,-5)
  const high=new Raycaster(V(2,12.4,-5),direction,0,6)
  const upperWall=()=>{
    scene.updateMatrixWorld()
    assert(high.intersectObject(scene,true).some(hit=>Math.abs(hit.distance-5)<.02),'upper wall disappeared for a frame')
  }
  const fire=(kind,damage)=>{
    game.plugins.afterCamera=()=>game.damage.strike({kind,damage,direction,distance:5,position:V(-1.4,7.24,0)})
    game.tick(1/60,{})
    if(data.destruction.dirty.size)refresh()
    game.presentFrame(upperWall)
  }
  fire('bullet',22)
  assert.equal(space.trace(origin,direction,22),5)
  fire('rifle',143)
  assert(space.trace(origin,direction,22)>14)
})

test('catch-up ticks resolve every contact but build one scene for the next paint, including travel cuts',()=>{
  const {game,space,scene}=playing()
  const tick=()=>game.tick(1/60,{})
  const show=()=>game.presentFrame(()=>{})
  const road=()=>scene.getObjectByName('Crater · broken roadbed')
  const wall=()=>scene.getObjectByName('Survey facade and roof over surviving walls')
  const start=V(0,10.35,-5),direction=V(0,0,1)
  const position=V(0,10.35,0),before=space.trace(start,direction,22)
  game.damage.strike({kind:'bullet',position,direction,distance:before,damage:22})
  tick()
  assert(space.trace(start,direction,22)>before+5)
  assert(!wall(),'an unpainted simulation step rebuilt the wall')
  const cut=()=>{
    const y=space.ground(25,-8)
    game.damage.blast({kind:'frag',position:V(25,y+.1,-8),radius:8.7,damage:152})
    tick()
    assert(space.ground(25,-8)<y-.06)
  }
  cut()
  assert(!road())
  show()
  assert(road()&&wall())
  const old=road().geometry
  let released=0
  old.addEventListener('dispose',()=>released++)
  cut()
  cut()
  assert.equal(released,0)
  show()
  assert.equal(released,1)
  assert.notEqual(road().geometry,old)
  const grade=space.ground(25,-8)
  game.p.set(2300,6,2210)
  show()
  assert(!road()&&!wall())
  game.p.set(25,6,-10)
  show()
  assert(road()&&wall(),'returning from the atlas does not require a simulation tick')
  assert.equal(space.ground(25,-8),grade)
})

test('the impact view keeps the crater and debris in view without shaking or moving the distant pilot',()=>{
  const {player,played,camera,scene,space,frames}=site()
  const pilot=V(420,690,5),eye=V(0,26,7)
  player.p.copy(pilot)
  player.camera=camera
  camera.position.copy(eye)
  const position=V(4,space.ground(4,-8)+.045,-8)
  player.damage.blast({kind:'bomb',position,radius:21,damage:336})
  frames(1)
  const crater=space.ground(4,-8)
  assert(crater<position.y-2)
  assert(scene.getObjectByName('Crater · broken roadbed'))
  assert(scene.getObjectByName('Airborne shards').count>0)
  player.destruction.tremor(camera)
  assert.deepEqual(camera.position,eye)
  assert.deepEqual(player.p,pilot)
  assert.deepEqual(played,[])
  camera.position.copy(pilot)
  frames(1)
  assert(!scene.getObjectByName('Crater · broken roadbed'))
  assert.equal(scene.getObjectByName('Airborne shards').count,0)
  player.p.set(4,6,-8)
  player.cameraCut=true
  frames(1)
  assert(scene.getObjectByName('Crater · broken roadbed'),'a map jump uses the new destination before camera placement')
  assert.equal(space.ground(4,-8),crater)
})

test('a shell that breaches a wall also ignites a short-lived fire',()=>{
  const {player,frames}=site()
  player.damage.blast({kind:'shell',position:V(0,7,-.12),radius:10.75,damage:230})
  frames(2)
  assert(player.fx.plumes.live.some(s=>s.type===3))
  frames(400)
  assert(!player.fx.plumes.live.some(s=>s.type===3))
})

function undercutSign(mounted){
  const {data,space,player,frames,scene}=site()
  const {streets,solids}=data.destruction
  const x=30,z=-8,y=space.ground(x,z)
  const root=new Group(),tile={id:6},layer=streetFixtureLayer(root,tile,'Street signs')
  const sign={kind:'sign',x,y,z,height:2.4,heel:.085,parts:[streetBox(x,y+1.2,z,.16,2.4,.16)],
    draw(kit){kit.box(0x666666,x,y+1.2,z,.16,2.4,.16)}}
  layer.add(sign);layer.finish()
  scene.add(root)
  streets.attach(root)
  const position=V(x-.08,y+1,z)
  const {owner}=solids.contact(position)
  player.damage.strike({kind:'rifle',position,distance:5,direction:V(1,0,0),damage:143})
  frames(180)
  const top=()=>{
    const {base,height}=solids.footprint(owner)
    return base+height
  }
  const before=top()
  assert(before>y&&before<y+.28)
  if(!mounted)streets.drop(root)
  player.damage.blast({kind:'bomb',position:V(x+1.2,y+.33,z),radius:21,damage:336})
  frames(9)
  if(mounted){
    assert(root.getObjectByName('Falling street sign'))
    assert(top()<before-.04&&top()>before-.4,'the old solid starts falling with the post')
  }
  frames(180)
  if(!mounted)streets.attach(root)
  const inside=top()
  assert(inside<y-1.4,'the sign is suspended across the crater')
  assert(!root.getObjectByName('Falling street sign'))
  assert.equal(streets.isDown(tile,'sign',sign),true)
  streets.drop(root);streets.attach(root)
  frames(30)
  assert.equal(top(),inside)
  return inside
}

test('a second blast can take the ground out from under a settled street sign',()=>{
  assert(Math.abs(undercutSign(true)-undercutSign(false))<.02)
})

test('a new crater lowers unsupported wreckage while the intact foundation still carries its walls',()=>{
  for(const [hillside,tick] of [[false,360],[true,360],[true,78]]){
    const {data,player,frames,building,space,scene}=site()
    if(hillside)building.baseY+=.33
    const {damage}=player
    for(const x of [0,-4,4])damage.blast({kind:'shell',position:V(x,7,-.16),radius:8,damage:246,force:15})
    frames(tick)
    const x=-4.227,z=.145,y=space.ground(x,z)
    const blocked=()=>space.trace(V(x,6.43,-1),V(0,0,1),2)<2
    assert(y>6.6&&blocked())
    const bomb=power=>damage.blast({kind:'bomb',position:V(x,6.16,-3.72),damage:power,radius:21,force:20})
    bomb(148)
    const first=space.height(x,z)
    assert(first<5)
    assert.equal(space.ground(x,z),y)
    frames(12)
    const moving=space.ground(x,z)
    if(hillside){
      assert(moving<y-.13&&moving>y-.33)
      scene.updateMatrixWorld()
      const down=V(0,-1,0),origin=V(x,12,z)
      const visible=new Raycaster(origin,down).intersectObject(scene.getObjectByName('House'))
      assert(visible.some(h=>h.object.isBatchedMesh&&Math.abs(h.point.y-moving)<.002))
      assert(Math.abs(space.trace(origin,down,9)-(12-moving))<.002)
    }else assert.equal(moving,y)
    player.p.set(3020,8,5100)
    frames(3)
    assert(!scene.getObjectByName('House'))
    bomb(336)
    const grade=space.height(x,z)
    assert(grade<first-.75)
    frames(7)
    if(hillside)assert(Math.abs(space.ground(x,z)-y+4.905*(22/60)**2)<.01)
    player.p.set(x,6,-4)
    frames(180)
    assert(scene.getObjectByName('House'))
    const rested=space.ground(x,z)
    assert.equal(blocked(),!hillside)
    assert(Math.abs(rested-y-(hillside?grade-6:0))<.01)
    assert.equal(data.destruction.solids.contact(V(x,rested,z)).owner,building)
    player.p.set(3020,8,5100)
    frames(4)
    assert(!scene.getObjectByName('House'))
    player.p.set(x,6,-4)
    frames(4)
    assert(scene.getObjectByName('House'))
    assert.equal(space.ground(x,z),rested)
  }
})

test('the landing damages exposed pedestrians, parked vehicles and lights once, respecting street cover',()=>{
  const {data,space,player,frames,scene}=site()
  const {damage}=player,events=[],behind=[]
  const body=[{part:'body',x:0,y:1,z:0,width:.6,height:1.8,length:.44}]
  const passers=[{p:V(-2,6,12.6),hits:events},{p:V(6,6,12.6),hits:behind}]
  damage.register({
    each(visit){for(const actor of passers)visit(actor,actor.p,0,body,'pedestrian')},
    receive(actor,event){actor.hits.push(event)}
  })
  space.block(4,12,.18,3.5,6,10)
  const car={p:V(2,6,13.4),parked:true,yaw:0,speed:0,spec:{width:2,height:1.5,length:4}}
  const fleet=fleetDamage({physics:{damage},stage:{},time:0},visit=>visit(car))
  const tile={id:1},root=new Group(),fixture={kind:'lamp',x:0,y:6,z:12.2,height:4,heel:.092,
    parts:[streetBox(0,8,12.2,.16,4,.16)],draw(kit){kit.box(0x666666,0,8,12.2,.16,4,.16)}}
  const layer=streetFixtureLayer(root,tile,'Lamps')
  layer.add(fixture)
  layer.finish()
  const {streets}=data.destruction
  streets.attach(root)
  scene.add(root)
  for(const x of [0,-4,4])damage.blast({kind:'shell',position:V(x,7,-.16),radius:8,damage:246,force:15})
  assert(!car.damage)
  assert(!streets.isDown(tile,'lamp',fixture))
  frames(420)
  assert.deepEqual(events.map(e=>e.kind),['collapse'])
  assert(events[0].damage>0&&events[0].force>0)
  assert.deepEqual(behind,[])
  assert(car.damage?.loss>0)
  assert(streets.isDown(tile,'lamp',fixture))
  assert(space.trace(V(0,8,11.8),V(0,0,1),2)>1.99)
  fleet.dispose()
})

test('flight clearance keeps a breached tower on the skyline and descends with its roof',()=>{
  const {player,space,frames,building}=site(),{damage}=player
  const terrain=terrainTools({map:space.map,space})
  const silhouette=()=>{
    const [f]=terrain.footprints(0,5,30)
    assert(f,'flight lookahead lost the remaining structure')
    assert(f.left<f.right&&f.top<f.bottom)
    const y=f.base+f.height
    f.height=900
    return y
  }
  building.h=48
  const before=silhouette()
  assert.equal(before,54)
  const shell=x=>damage.blast({kind:'shell',position:V(x,7,-.16),radius:8,damage:451,force:15})
  shell(0)
  frames(2)
  assert.equal(silhouette(),before)
  assert.equal(silhouette(),before)
  shell(-4);shell(4)
  frames(142)
  assert(silhouette()>12)
  frames(360)
  const ruin=silhouette()
  assert(ruin>6.2&&ruin<12)
})

test('a deck landing reaches occupants at the far end of the footprint, without striking a basement or an overflight',()=>{
  const {player,frames}=site(),{damage}=player
  for(const x of [0,-4,4])damage.blast({kind:'shell',position:V(x,7,-.16),radius:8,damage:246,force:15})
  const body=[{part:'body',x:0,y:1,z:0,width:.6,height:1.8,length:.44}]
  const inside={p:V(-6.4,6.15,.6),hits:[]},basement={p:V(-6.4,2,.6),hits:[]},above={p:V(-6.4,19,.6),hits:[]}
  damage.register({
    each(visit){for(const actor of [inside,basement,above])visit(actor,actor.p,0,body,'pedestrian')},
    receive(actor,event){actor.hits.push(event)}
  })
  frames(420)
  assert.deepEqual(inside.hits.map(h=>h.kind),['collapse'])
  assert(inside.hits[0].direction.y<0&&inside.hits[0].damage>40)
  assert.deepEqual(basement.hits,[])
  assert.deepEqual(above.hits,[])
})

test('a flying fragment slows at impact without snapping to a new angle',t=>{
  t.mock.method(Math,'random',()=>.78)
  const {player,scene}=site()
  const effects=destructionEffects({...player,space:{ground:()=>0}})
  effects.emit('chip',V(0,.3,0))
  const mesh=scene.getObjectByName('Airborne shards')
  const pose=new Matrix4(),p=V(),scale=V(),turn=new Quaternion(),last=new Quaternion()
  let rebounded=false
  for(let i=0;i<100;i++){
    const y=p.y
    last.copy(turn)
    effects.step(.01)
    mesh.getMatrixAt(0,pose)
    pose.decompose(p,turn,scale)
    if(i>0)assert(turn.angleTo(last)<.3,'impact must only change angular velocity')
    if(i>50&&p.y>y)rebounded=true
  }
  assert(rebounded)
})

test('nearby collapse feedback reuses a bounded mesh, cooldowns and smoke clear after settling',()=>{
  for(const compact of [false,true]){
    const {player,played,camera,scene}=site()
    const effects=destructionEffects({...player,compact})
    const step=()=>{
      effects.step(1/60)
      player.fx.update(camera,1/60)
    }
    effects.emit('collapse',V(700,12,460),2)
    step()
    assert(!scene.getObjectByName('Airborne shards'))
    for(let i=0;i<200;i++)effects.emit('collapse',V(0,7,1),2)
    step()
    const mesh=scene.getObjectByName('Airborne shards')
    assert.equal(mesh.count,compact?72:180)
    assert.equal(played.length,1)
    assert.equal(played[0][0],'landslide')
    assert(player.fx.plumes.live.length<=34)
    assert(player.fx.plumes.live.some(s=>s.type===3))
    effects.tremor(camera)
    assert(camera.position.length()>0)
    for(let i=0;i<540;i++)step()
    camera.position.set(0,0,0)
    effects.tremor(camera)
    assert.equal(camera.position.length(),0)
    assert.equal(mesh.count,0)
    assert(!player.fx.plumes.live.some(s=>s.type===3),'open flames subside after the initial burn')
    assert(player.fx.plumes.live.length>0,'long-tail embers and lingering smoke remain active at 9 s')
    for(let i=0;i<1560;i++)step()
    assert.equal(effects.activeFires(),0)
    assert.equal(player.fx.plumes.live.length,0)
    effects.emit('glass',V(0,7,1),1.1,V(1,0,0))
    step()
    assert.equal(scene.getObjectByName('Airborne shards'),mesh)
    assert(mesh.count>0)
    assert.equal(played.at(-1)[0],'shatter')
  }
})

test('collapse crushes a curbside vehicle into secondary explosion and domino-collapses a weakened neighbour',()=>{
  const {data,space,player,camera,frames}=site()
  const {damage}=player
  const weakB=data.obstacle([-7,16,7,16,7,26,-7,26],6,9.3)
  Object.assign(weakB,{name:'Weakened neighbour',x:0,z:21,type:1,flags:0})
  data.buildings.push(weakB)
  const intactFar=data.obstacle([-7,35,7,35,7,45,-7,45],6,9.3)
  Object.assign(intactFar,{name:'Far intact block',x:0,z:40,type:1,flags:0})
  data.buildings.push(intactFar)
  const car={p:V(0,6,13.1),parked:true,yaw:0,speed:0,spec:{width:2,height:1.5,length:4}}
  const blasts=[]
  damage.register({onBlast(e){blasts.push(e.kind)}})
  const fleet=fleetDamage({
    physics:{damage},
    stage:{burst(){},plume(){}},
    sound(){},
    time:0
  },visit=>visit(car))
  // Pre-damage B on its opposite side so it is weakened while the parked car stays untouched.
  for(const x of [-4,0,4])damage.blast({kind:'shell',position:V(x,7.2,26.15),radius:7.5,damage:140,force:10})
  for(let i=0;i<60;i++){
    damage.step(1/60)
    fleet.step(1/60)
    player.destruction.step(1/60,player.p)
    player.fx.update(camera,1/60)
  }
  assert(!car.damage,'parked vehicle intact before collapse')
  assert(space.ground(0,21)>14.5,'weakened B still stands before A falls')
  // Collapse House A toward +z where the parked vehicle and weakened B sit.
  for(const x of [0,-4,4])damage.blast({kind:'shell',position:V(x,7,-.16),radius:8,damage:246,force:15})
  for(let i=0;i<620;i++){
    damage.step(1/60)
    fleet.step(1/60)
    player.destruction.step(1/60,player.p)
    player.fx.update(camera,1/60)
  }
  assert.equal(car.damage?.phase,'wreck','collapse shock ignited and detonated the curbside vehicle')
  assert(blasts.includes('vehicle'),'crushed vehicle triggered secondary vehicle explosion')
  assert(blasts.filter(k=>k==='collapse').length>=2,'A collapse + vehicle blast domino-collapsed weakened B')
  assert(space.ground(0,21)<10,'weakened neighbour B collapsed into rubble')
  assert.equal(space.ground(0,40),15.3,'intact distant block stayed standing')
  fleet.dispose()
  frames(1)
})

test('ruin embers smoothly decay over 15-30 s, clear immediately on leaving, and degrade for compact and reducedMotion',()=>{
  // Desktop: long-tail embers & lingering smoke persist at 14 s and clear by 34 s; leaving clears immediately.
  const desktop=site()
  const fxDesk=destructionEffects(desktop.player)
  const stepDesk=(n,view)=>{
    for(let i=0;i<n;i++){fxDesk.step(1/60,view);desktop.player.fx.update(desktop.camera,1/60)}
  }
  fxDesk.emit('collapse',V(0,7,1),1.8)
  stepDesk(2)
  assert.equal(fxDesk.activeFires(),1)
  assert(desktop.player.fx.plumes.live.some(s=>s.type===3),'initial open flames present')
  stepDesk(840) // 14 s
  assert.equal(fxDesk.activeFires(),1,'collapse ruin still smolders past 14 s')
  assert(!desktop.player.fx.plumes.live.some(s=>s.type===3),'active flames transitioned into smolder')
  assert(desktop.player.fx.plumes.live.some(s=>s.type===0||s.type===4),'smoldering ash smoke or embers active')
  // Moving far away immediately retires active fires and drains remaining plumes.
  stepDesk(1,V(2000,7,2000))
  assert.equal(fxDesk.activeFires(),0,'leaving the district immediately retires active fires')
  stepDesk(200,V(2000,7,2000))
  assert.equal(desktop.player.fx.plumes.live.length,0,'plumes drain completely after leaving')

  // Reduced motion: zero camera tremor, tighter fire cap (<=3), no flickering type-4 embers, faster calm decay.
  const calm=site()
  const fxCalm=destructionEffects({...calm.player,reducedMotion:true})
  for(let i=0;i<8;i++)fxCalm.emit('collapse',V(i*6,7,1),2)
  assert(fxCalm.activeFires()<=3,'reducedMotion caps concurrent fires at 3')
  calm.camera.position.set(0,0,0)
  fxCalm.tremor(calm.camera)
  assert.equal(calm.camera.position.length(),0,'reducedMotion suppresses camera tremor')
  for(let i=0;i<240;i++){
    fxCalm.step(1/60)
    calm.player.fx.update(calm.camera,1/60)
    assert(!calm.player.fx.plumes.live.some(s=>s.type===4),'reducedMotion omits flickering incandescent embers')
  }
  for(let i=0;i<420;i++){fxCalm.step(1/60);calm.player.fx.update(calm.camera,1/60)}
  assert.equal(fxCalm.activeFires(),0,'reducedMotion fires finish calmly within 11 s')
  assert.equal(calm.player.fx.plumes.live.length,0)
})

test('vehicle ram through damageWorld knocks down street lamps, extinguishes night light and persists after travel',()=>{
  const {data,space,player,frames,scene}=site()
  const {streets}=data.destruction
  const x=20,z=-8,y=space.ground(x,z)
  const tile={id:9},lamp={kind:'lamp',x,y,z,height:6,heel:.14,
    parts:[streetBox(x,y+3,z,.18,6,.18)],
    draw(kit){kit.box(0x889999,x,y+3,z,.18,6,.18)}}
  const mount=()=>{
    const root=new Group(),layer=streetFixtureLayer(root,tile,'Road lamps')
    layer.add(lamp);layer.finish()
    scene.add(root);streets.attach(root)
    return root
  }
  const root=mount()
  assert.equal(streets.lightVersion,0)
  assert.equal(player.damage.ram({position:V(x,y,z),yaw:0,width:1.9,length:4.6,height:1.5,speed:4.2,mass:1600},1/60),false)
  assert.equal(streets.isDown(tile,'lamp',lamp),false)
  assert.equal(streets.lightVersion,0)
  frames(35)
  assert.equal(player.damage.ram({position:V(x,y,z),yaw:0,width:3.2,length:5.1,height:2.5,speed:9,mass:42000},1/60),true)
  assert.equal(streets.isDown(tile,'lamp',lamp),true)
  assert.equal(streets.lightVersion,1)
  frames(200)
  assert(!root.getObjectByName('Falling street lamp'))
  streets.drop(root);root.removeFromParent()
  const returned=mount()
  assert.equal(streets.isDown(tile,'lamp',lamp),true)
  assert(!returned.getObjectByName('Falling street lamp'))
  assert(space.trace(V(x,y+3,z+2),V(0,0,-1),4)===4)
})
