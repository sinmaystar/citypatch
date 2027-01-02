import assert from 'node:assert/strict'
import test from 'node:test'
import {busRoute,laneOffset,roadGraph,locate,sample} from './lanes.js'
import {traffic,overlap} from './flow.js'
import {create} from './index.js'
import {vehicle,cars,scooter} from './vehicles.js'
import {coach,distantCar,distantCoach,electricScooter,taxi} from './models/coach.js'
import {lenses} from './models/lenses.js'
import {lowBeams} from './models/low-beams.js'
import {damageWorld} from '../../src/engine/damage.js'
import {V} from '../../src/engine/math.js'
import {inflate} from '../../src/engine/archive.js'
import {readCars} from '../../src/models/vehicles/fleet/cars.js'
import {assets,check} from './build.mjs'

const f={type:17,points:[-100,0,0,0,100,0,240,0],width:14.4,oneWay:false,lanes:4}
const sites=[0,100,200].map((x,i)=>({id:'station'+i,label:'Platform '+i,name:'Stop '+i,x,y:10,z:9,heading:Math.PI/2,yaw:-.78,radius:4.5}))
const line={id:'out',number:'12',ways:[[1]],stops:sites.map(s=>s.id)}
const config={prefix:'A',name:'Bus',lines:[line]}
const road={
  way:id=>id===1?f:undefined,
  cell:()=>[],
  roadY:()=>10,
  signal:()=>false,
  signalPhase:()=>'green'
}

test('both directions keep right and follow the deck ahead of the rear axle',()=>{
  const ramp={...f,bridge:true}
  const map={...road,cell:()=>[ramp],roadY:(e,x)=>e===ramp?30+x*.05:0}
  assert.equal(laneOffset(f,0),5.4)
  const graph=roadGraph(map)
  for(const sign of [-1,1]){
    const rng=()=>.36
    const v=vehicle(17,rng)
    const seed=graph.seeds({x:0,z:0},115,rng).find(q=>q.leg.fx===sign&&q.rank===0)
    graph.start(v,seed,rng)
    locate(map,v)
    assert.equal(v.p.z*sign,5.4)
    assert(Math.abs(v.p.y-30-v.p.x*.05)<.05)
    assert(v.pitch*sign>0)
  }
  const east=roadGraph({...road,cell:()=>[{...ramp,oneWay:true}]})
  assert(east.seeds({x:0,z:0},100,()=>.7).every(q=>q.leg.fx>0))
})

test('lamps stay ahead of the body and light the road profile past the nearest block',async()=>{
  const {Group}=await import('three')
  const stage=Object.assign(new Group(),{resolution:{width:1280,height:720}})
  const roadY=(_,x,z)=>10+.008*x-.002*z+.005*Math.sin(x)
  const glass=lenses(stage,1),pools=lowBeams(stage,{roadY},1)
  for(const model of cars){
    const v={model,length:model.length,p:{x:0,y:10,z:0},pitch:.008,roll:0,fx:1,fz:0,rx:0,rz:1}
    glass.put(v,1)
    pools.put(v,168**2)
    glass.finish()
    pools.finish(1,0)
    const [lamps,road]=stage.children
    assert.equal(lamps.geometry.drawRange.count,4)
    const {position,aim}=lamps.geometry.attributes
    for(let i=0;i<4;i++){
      const sign=i%2?-1:1
      assert.ok(sign*position.getX(i)>model.length/2,model.id)
      assert.ok(sign*aim.getZ(i)>0)
    }
    assert.ok(road.visible)
    const points=road.geometry.attributes.position
    for(let i=0;i<9;i++){
      const y=roadY(null,points.getX(i),points.getZ(i))
      assert.ok(Math.abs(points.getY(i)-y-.02)<.001)
    }
  }
  pools.finish(0,0)
  glass.finish()
  assert.ok(stage.children.every(m=>!m.visible))
  pools.dispose()
  glass.dispose()
  assert.equal(stage.children.length,0)
})

test('reject bad platform data and invalid survey references',()=>{
  check({config,sites})
  assert.throws(()=>check({config,sites:sites.slice(1)}))
  assert.throws(()=>busRoute(road,{...line,ways:[[7]]},sites))
  assert.throws(()=>busRoute(road,{...line,ways:[[1,1,42]]},sites))
  assert.throws(()=>busRoute(road,{...line,ways:[[1,2,1]]},sites))
  assert.throws(()=>busRoute(road,line,sites.map(site=>({...site,z:2}))))
  assert.throws(()=>busRoute(road,{...line,stops:[...line.stops].reverse()},sites))
  assert.throws(()=>busRoute(road,line,sites.map(site=>({...site,z:42}))))
})

function setup(map=road,damage){
  let active=false,plugin
  const events=[]
  const ctx={
    sites,config,layers:{'urban-roads':map},player:{x:0,y:10,z:9,yaw:0,pitch:0},time:0,
    terrain:{land:()=>10,ground:()=>10,inside:()=>false},
    vehicles:{nearby:()=>[]},physics:{damage,bystanders:()=>[],move:()=>false,hullBlocked:()=>false},
    t:(key,args={})=>key+' '+Object.values(args).join(' '),
    avatar:{settle(){},pose(p){Object.assign(ctx.player,p.position,{yaw:p.yaw,pitch:p.pitch,visible:p.visible})},checkpoint(){}},
    focus:{
      start(v){active=plugin.enter(v)!==false},
      end(reason='leave'){if(plugin.exit(reason)!==false)active=false}
    },
    stage:{refresh(){},particle(){},burst(){},plume(){}},camera:{cut(){}},
    events:{emit:(name,value)=>events.push({name,...value})},
    notify(){},sound(){},
    save:{read:()=>({}),write:()=>true},
    get available(){return !active}
  }
  plugin=create(ctx)
  plugin.beforeRender()
  const action=()=>plugin.near().fn()
  function run(seconds,tap){
    for(let i=0;i<seconds*30;i++){
      ctx.time+=1/30
      if(active)plugin.update(1/30,{taps:new Set(i?[]:[tap])})
      else plugin.idle(1/30)
    }
  }
  return {ctx,plugin,events,run,action}
}

test('a disabled bus evacuates away from traffic, stops taking rides and leaves a collidable wreck',()=>{
  const blasts=[]
  const world=damageWorld(()=>Infinity,e=>{if(e.blast)blasts.push(e.kind)})
  const {ctx,plugin,events,run,action}=setup(road,world)
  action()
  run(4)
  const bus=plugin.bodies(0,0,60)[0]
  assert(bus.speed>0)
  const {x,y,z}=bus.position
  const pane=world.trace(V(x,y+2,z+4),V(0,0,-1),6)
  assert.equal(pane.hit({kind:'bullet',damage:10}).effect,'shatter')
  const shot=()=>world.trace(V(x+9,y+.72,z),V(-1,0,0),7)
  assert.equal(shot().part,'engine')
  shot().hit({kind:'rifle',damage:60})
  assert.equal(plugin.bodies(x,z,20)[0].damage,'smoking')
  shot().hit({kind:'rifle',damage:70})
  assert.match(plugin.near().text,/exit/)
  ctx.physics.move=p=>p.z>z
  run(.1)
  assert.equal(ctx.available,true)
  assert(ctx.player.visible&&ctx.player.z<z-bus.width/2)
  assert.equal(plugin.record().rides,0)
  assert.deepEqual(events,[])
  run(3)
  const wreck=plugin.bodies(x,z,15)[0]
  assert.equal(wreck.damage,'wreck')
  assert.equal(wreck.speed,0)
  assert.deepEqual(wreck.position,bus.position)
  assert.deepEqual(blasts,['vehicle'])
  assert(plugin.contact({type:'pedestrian',position:bus.position,width:.7,length:.7,height:1.78,yaw:0,speed:1}))
  plugin.reset()
  assert.equal(shot(),undefined)
  plugin.beforeRender()
  assert(plugin.bodies(x,z,100).every(v=>!v.damage))
  plugin.dispose()
})

test('a blast at a platform invalidates even a pending board action and releases damage targets on disposal',()=>{
  const world=damageWorld(()=>Infinity)
  const {ctx,plugin,run}=setup(road,world)
  const board=plugin.near().fn
  const {position}=plugin.bodies(0,0,20)[0]
  world.blast({kind:'cannon',position,radius:6,damage:220})
  board()
  assert(ctx.available)
  assert.match(plugin.near().text,/wait/)
  run(1)
  assert.equal(plugin.bodies(0,0,20)[0].damage,'wreck')
  const ray=()=>world.trace(V(9,10.7,5.4),V(-1,0,0),8)
  assert(ray())
  plugin.dispose()
  assert.equal(ray(),undefined)
})

test('ordinary traffic takes impact damage and retires wrecks outside the neighbourhood',()=>{
  const world=damageWorld(()=>Infinity)
  const {ctx,plugin}=setup(road,world)
  const flow=traffic(ctx,road,[],1)
  const car=vehicle(73,()=>.5)
  car.path=[{s:0,x:0,z:0,f},{s:220,x:220,z:0,f}]
  car.s=44;car.end=215
  locate(road,car)
  flow.vehicles.push(car)
  const contact=flow.contact({type:'vehicle',width:2,height:1.6,length:4,speed:32,yaw:Math.PI/2,
    position:{...car.p,x:car.p.x-car.length*.5-1.9}})
  assert(contact.hit>30)
  assert.equal(car.damage.phase,'burning')
  for(let i=0;i<90;i++)flow.step(1/30)
  assert.equal(car.damage.phase,'wreck')
  assert.equal(car.s,44)
  ctx.player.x=1200
  flow.step(.1)
  assert.equal(flow.vehicles.length,0)
  flow.dispose()
  plugin.dispose()
})

test('the next-stop bell follows a real bus to the next kerb, then releases focus',()=>{
  const {ctx,plugin,events,run,action}=setup()
  assert.match(plugin.near().text,/board 12 Platform 2/)
  action()
  assert.equal(ctx.player.visible,false)
  run(3,'KeyF')
  assert.match(plugin.status(),/requested 12 Platform 1/)
  assert(ctx.player.x>0&&ctx.player.x<30)
  assert.equal(events.length,0)
  run(19)
  assert.equal(ctx.available,true)
  assert.equal(ctx.player.x,100)
  assert.equal(ctx.player.z,9)
  assert.equal(ctx.player.visible,true)
  assert.deepEqual(plugin.record(),{rides:1,route:'out',from:'station0',to:'station1',metres:100})
  assert.deepEqual(events,[{name:'travel.ride',mode:'bus',metres:100,station:'station1'}])
  assert.deepEqual(plugin.buttons,{})
})

test('express waits for a safe landing and interrupted trips earn no credit',()=>{
  const {ctx,plugin,events,run,action}=setup()
  action();run(2)
  assert.match(plugin.near().text,/express Platform 1/)
  ctx.physics.move=()=>true
  action()
  assert.equal(ctx.available,false)
  assert.equal(events.length,0)
  ctx.physics.move=()=>false
  action()
  assert.equal(ctx.available,true)
  assert.equal(ctx.player.x,100)
  assert.equal(events.length,1)
  action()
  ctx.focus.end('travel')
  assert.equal(plugin.record().rides,1)
})

test('a pedestrian can stop a bus and a high bridge or boat does not interfere',()=>{
  const {ctx,plugin,run}=setup()
  const bus=plugin.bodies(0,0,12)[0]
  const pedestrian={type:'pedestrian',width:.68,height:1.8,length:.68,speed:1.6,yaw:0,position:bus.position}
  assert.equal(plugin.contact({...pedestrian,position:{...bus.position,y:18}}),undefined)
  assert.equal(plugin.contact({...pedestrian,type:'vehicle',waterborne:true}),undefined)
  const hit=plugin.contact(pedestrian)
  assert(Math.abs(hit.position.z-bus.position.z)>bus.width/2)
  ctx.player={x:30,z:5.4,y:10}
  run(24)
  const q=plugin.bodies(30,5,30).find(v=>v.id===bus.id)
  assert(q&&q.speed<.2&&q.position.x+q.length/2<30)
  ctx.player.z=10
  run(3)
  assert(plugin.bodies(30,5,40).find(v=>v.id===bus.id).speed>3)
})

test('the fleet archive supports both taxis and private cars at all three distances',async()=>{
  const data=assets({asset:(_name,bytes)=>bytes})
  const models=readCars(await inflate(data.fleet),cars)
  for(const lod of [0,1,2]){
    for(const model of cars.slice(0,2)){
      const body=models.roadCar(model.id,lod)
      const cab=taxi(body,model,!model.ev)
      cab.computeBoundingBox()
      assert(cab.boundingBox.max.y>body.boundingBox.max.y+.1)
      assert(cab.index.count>body.index.count)
    }
  }
  const bus=coach(true)
  bus.solid.computeBoundingBox()
  assert(bus.solid.boundingBox.max.y>3)
  assert(bus.glass.index.count>0)
})

test('the distant fleet keeps the roofline, taxi light and front and rear lenses',()=>{
  for(const estate of [false,true])for(const cab of [false,true]){
    const body=distantCar(estate,cab?cars[+estate]:null)
    body.computeBoundingBox()
    const {min,max}=body.boundingBox
    assert.equal(min.y,0)
    assert.equal(max.x-min.x,1)
    assert.equal(max.y>1,cab)
    assert(max.z-min.z>=1)
    assert(body.index.count/3<=64)
    const parts=body.getAttribute('treatment')
    const materials=new Set()
    for(let i=0;i<parts.count;i++)materials.add(parts.getX(i))
    for(const part of [1,2,4,5])assert(materials.has(part))
  }
  const {solid}=distantCoach()
  solid.computeBoundingBox()
  assert(solid.index.count/3<150)
  assert(solid.boundingBox.max.y>3)
  assert(solid.boundingBox.min.z< -5&&solid.boundingBox.max.z>5)
})

test('red holds the front bumper, then green lets the same rider continue',()=>{
  const avenue={...f,points:[-100,0,0,0,51,0,100,0,240,0]}
  let phase='red'
  const map={...road,way:()=>avenue,signal:x=>x===51,signalPhase:()=>phase}
  const {ctx,plugin,run,action}=setup(map)
  action();run(20,'KeyF')
  const coach=plugin.bodies(51,5.4,24)[0]
  assert(coach.position.x+coach.length/2<51)
  assert(coach.position.x>35&&coach.speed<.1)
  assert.equal(ctx.available,false)
  phase='green';run(14)
  assert.equal(ctx.player.x,100)
  assert.equal(ctx.available,true)
})

test('an obstructed platform holds the coach and preserves the requested stop',()=>{
  const {ctx,plugin,run,action}=setup()
  action();ctx.physics.move=()=>true
  run(26,'KeyF')
  assert.equal(ctx.available,false)
  assert.match(plugin.near().text,/getOff Platform 1/)
  assert.equal(plugin.record().rides,0)
  ctx.physics.move=()=>false
  action()
  assert.equal(ctx.player.x,100)
  assert.equal(plugin.record().rides,1)
})

test('a right turn follows the road corner without swinging left into the adjacent lane',()=>{
  const a={...f,points:[-100,0,0,0],oneWay:true}
  const b={...a,points:[0,0,0,100]}
  const service=busRoute({...road,way:i=>i?a:b},{...line,ways:[[1],[0]],stops:[]},[])
  let before=sample(service.path,0)
  for(let s=.5;s<service.path.at(-1).s;s+=.5){
    const p=sample(service.path,s)
    assert(p.x+p.z>before.x+before.z)
    // The coach can use its part of the lane before starting the turn.
    // Its 1.25 m half-width must still clear the adjacent lane line.
    assert(p.x+1.25<=-3.6&&p.z-1.25>=3.6)
    assert(p.x>=-7.4||p.z<=7.4)
    before=p
  }
})

test('two loaded approaches cross the junction without overlapping or stopping indefinitely',()=>{
  const east={...f,points:[-120,0,0,0,120,0]}
  const south={...f,points:[0,-120,0,0,0,120]}
  const map={...road,way:i=>i?east:south,signal:()=>true,
    signalPhase:(x,z,yaw,time)=>(Math.abs(Math.sin(yaw))>.5)===(time%24<12)?'green':'red'}
  const stops=[{id:'west',x:-62,z:9},{id:'east',x:70,z:9},{id:'north',x:-9,z:-62},{id:'south',x:-9,z:70}]
  const routes=[[1,'west','east'],[0,'north','south']].map(([i,a,b])=>
    busRoute(map,{...line,ways:[[i]],stops:[a,b]},stops))
  const {ctx}=setup()
  ctx.player={x:360,y:10,z:0}
  const flow=traffic(ctx,map,routes,8)
  const coaches=routes.map(l=>flow.dispatch(l,l.stops[0]))
  ctx.player={x:27,y:10,z:38}
  for(let i=0;i<50*20;i++){
    ctx.time+=.05
    flow.step(.05)
    assert(!overlap(...coaches))
  }
  for(const coach of coaches)assert(coach.s>=coach.line.stops.at(-1).s-.1)
})

test('a car already ahead of a ring taxi clears the merge without reversing into it',()=>{
  const {ctx}=setup()
  const flow=traffic(ctx,road,[],2)
  const ring={...f,ring:true},entry={...f,ring:false}
  const lead=vehicle(91,()=>.54),taxi=vehicle(80,()=>.1)
  for(const v of [lead,taxi]){
    v.path=[{s:0,x:-20,z:0,f:v===lead?entry:ring},{s:21,x:1,z:0,f:ring},{s:220,x:200,z:0,f:ring}]
    v.s=v===lead?20:15.17
    v.end=215
    locate(road,v)
    flow.vehicles.push(v)
  }
  for(let i=0;i<150;i++){
    ctx.time+=1/30
    flow.step(1/30)
    assert(!overlap(lead,taxi))
    assert(!(lead.reverse>0||taxi.reverse>0))
  }
  assert(lead.p.x>taxi.p.x&&taxi.p.x>10)
})

test('zoom and distance choose body detail without toggling at the same boundary',async()=>{
  const {PerspectiveCamera}=await import('three')
  const {fleetView}=await import('./models/visibility.js')
  const view=fleetView(),camera=new PerspectiveCamera(66,16/9,.05,512)
  const ctx={camera:{view:camera},stage:{resolution:{width:960,height:540},quality:true},available:true}
  const v=vehicle(1,()=>.32)
  v.p.x=v.p.y=0
  const sample=z=>{
    v.p.z=-z
    return view.level(v,z*z)
  }
  view.begin(ctx,{},null,0)
  assert.equal(sample(10),2)
  assert.equal(sample(12),2)
  assert.equal(sample(13),1)
  assert.equal(sample(12),1)
  assert.equal(sample(51),0)
  camera.zoom=2
  camera.updateProjectionMatrix()
  view.begin(ctx,{},null,0)
  assert.equal(sample(51),1)
  assert.equal(sample(18),2)
  assert.equal(sample(-11),1)
})

test('culling keeps the coach, near shadows and driving mirrors while reducing distant detail',async()=>{
  const {PerspectiveCamera}=await import('three')
  const {fleetView}=await import('./models/visibility.js')
  const view=fleetView(),camera=new PerspectiveCamera(66,16/9,.05,512)
  const ctx={camera:{view:camera},stage:{resolution:{width:584,height:328},quality:false},available:true}
  const v=vehicle(1,()=>.32)
  view.begin(ctx,{},null,0)
  v.p.z=-10;v.p.x=v.p.y=0
  assert.equal(view.level(v,100),2)
  v.p.z=-84
  assert.equal(view.level(v,84**2),0)
  v.p.z=84
  assert.equal(view.level(v,84**2),-1)
  view.begin(ctx,{seated:true},null,0)
  assert.equal(view.level(v,84**2),0)
  v.p.z=13
  assert(view.level(v,13**2)>=1)
  view.begin(ctx,{},{v},0)
  assert.equal(view.level(v,400**2),1)
})

test('a narrowed median keeps traffic in the outer lanes without moving the kerb',()=>{
  const east={type:17,width:10.8,lanes:3,usable:2,oneWay:true,points:[-220,0,0,0,720,0,820,0]}
  const west={...east,points:[820,-6,720,-6,0,-6,-220,-6]}
  const map={...road,cell:()=>[east,west]}
  const graph=roadGraph(map),rng=()=>.57
  const seeds=graph.seeds({x:0,z:0},245,rng)
  for(const sign of [1,-1]){
    const stream=seeds.filter(q=>q.leg.fx===sign)
    assert.deepEqual(new Set(stream.map(q=>q.rank)),new Set([0,1]))
    for(const seed of stream){
      const v=vehicle(1,rng)
      graph.start(v,seed,rng)
      locate(map,v)
      const z=sign===1?v.p.z:-v.p.z-6
      assert(Math.abs(z-(seed.rank===0?3.6:0))<.01)
    }
  }
})

test('a car enters an uphill bridge from a side road and passes above a pedestrian',()=>{
  const service={type:18,width:6.4,lanes:2,oneWay:true,points:[-120,0,0,0]}
  const ramp={...service,type:17,bridge:true,points:[0,0,90,0,720,0,820,0]}
  const map={...road,cell:()=>[service,ramp],roadY:(way,x)=>way.bridge?10+Math.min(7.2,Math.max(0,x*.08)):10}
  const graph=roadGraph(map),rng=()=>.5
  const seed=graph.seeds({x:-60,z:0},90,rng).find(q=>q.leg.f===service&&!q.rank)
  const v=vehicle(21,rng)
  assert(graph.start(v,seed,rng))
  locate(map,v)
  assert.equal(v.f,service)
  const bystander={p:{x:62,y:10,z:1.6},height:1.76,width:.65,length:.65,fx:1,fz:0,rx:0,rz:1}
  for(let i=0;i<700&&v.p.x<108;i++){
    const last=v.p.y
    v.s+=.25
    graph.extend(v,rng)
    locate(map,v)
    assert(!overlap(v,bystander))
    assert(Math.abs(v.p.y-last)<.03)
    if(v.p.x>3&&v.p.x<87)assert(Math.abs(v.pitch-Math.atan(.08))<.001)
  }
  assert.equal(v.f,ramp)
  assert(Math.abs(v.p.y-17.2)<.02)
})

test('a short median connector between opposite turns never doubles back',()=>{
  const approach={type:18,width:6.4,lanes:2,oneWay:true,points:[1.25,110,0,0]}
  const link={type:17,width:9.8,lanes:2,oneWay:false,points:[-9.25,.125,0,0]}
  const main={type:17,width:7.5,lanes:2,oneWay:true,points:[-9.25,.125,-2.75,-23,6.5,-37.5,12,-48,12,-700,12,-760]}
  const map={...road,cell:()=>[approach,link,main]}
  const graph=roadGraph(map),rng=()=>.42
  const seed=graph.seeds({x:0,z:0},135,rng).find(q=>q.leg.f===approach&&q.rank===1)
  const v=vehicle(17,rng)
  assert(graph.start(v,seed,rng))
  assert(v.path.some(p=>p.signal),'Lost the first stop line')
  v.s=92
  locate(map,v)
  for(let i=0;i<110;i++){
    const {fx,fz,p:{z}}=v
    v.s+=.25
    locate(map,v)
    assert(v.p.z<z,'Turn sent a vehicle into oncoming traffic')
    assert(v.fx*fx+v.fz*fz>.993,'Heading changed by over seven degrees in 25 cm')
  }
})

test('a distant queue survives a whole red and starts moving without a gap',()=>{
  const avenue={...f,oneWay:true,points:[-100,0,0,0,320,0]}
  const map={...road,way:()=>avenue,signal:x=>x===0,signalPhase:(_x,_z,_yaw,t)=>t<21?'red':'green'}
  const {ctx}=setup()
  ctx.player={x:0,y:10,z:-440}
  const flow=traffic(ctx,map,[],2)
  const path=busRoute(map,{...line,ways:[[1]],stops:[]},[]).path
  const lead=vehicle(11,()=>.55),rear=vehicle(12,()=>.11)
  for(const car of [lead,rear]){
    car.path=path
    car.s=car===lead?78:61
    car.end=380
    car.speed=8
    locate(map,car)
    flow.vehicles.push(car)
  }
  let before=lead.p.x
  for(let i=0;i<28*20;i++){
    ctx.time+=.05
    flow.step(.05)
    assert.ok(!overlap(lead,rear))
    assert.ok(lead.p.x-before<.85)
    if(ctx.time<21)assert.ok(lead.p.x+lead.length/2<=-4+.01)
    before=lead.p.x
  }
  const through=flow.bodies(0,0,120)
  assert.equal(through.length,2)
  assert.ok(through.every(v=>v.position.x>2&&v.speed>4))
})

test('a through taxi clears the swinging tail of a right-turning bus',()=>{
  const west={...f,oneWay:true,width:10.7,lanes:3,points:[100,0,0,0,-100,0]}
  const north={...west,points:[0,0,2,-16,3,-80,3,-100]}
  const map={...road,way:i=>i?north:west}
  const turn=busRoute(map,{ways:[[0,0,1],[1]],stops:[]},[])
  const {ctx}=setup()
  ctx.player={x:0,z:12,y:10}
  const flow=traffic(ctx,map,[],2)
  const coach=vehicle(2,()=>.4,turn),taxi=vehicle(542,()=>.17)
  coach.s=86;coach.speed=7.8;coach.end=160
  taxi.s=79;taxi.speed=5.2;taxi.end=180
  taxi.path=[{s:0,x:100,z:0,f:west},{s:200,x:-100,z:0,f:west}]
  for(const v of [coach,taxi]){
    locate(map,v)
    flow.vehicles.push(v)
  }
  for(let frame=0;frame<20*15;frame++){
    ctx.time+=.05
    flow.step(.05,coach)
    assert(!overlap(coach,taxi))
    assert(!(taxi.reverse>0))
  }
  assert(coach.p.z< -20&&taxi.p.x< -20)
})

test('a parallel driver clears the tail of a coach as their exit lanes straighten',()=>{
  // Signed arc lengths relative to the stopped front seat. The coach
  // takes the tighter exit, the inside lane opens out slightly later.
  const path=points=>points.map(([s,x,z])=>({s,x,z,f}))
  const coach=vehicle(2,()=>.5,{path:path([
    [-6.61,2.56,-4.92],[-3.35,-.02,-2.93],[-2.19,-.14,-1.78],
    [7.62,-9.25,1.88],[17.75,-19.125,4.125],[37.99,-39.25,6.125]
  ]),stops:[]})
  const car=vehicle(3,()=>.51)
  car.path=path([
    [-6.37,6.2,-3.61],[-.17,1.34,.23],[7.41,-5.04,4.31],
    [14.89,-11.69,7.76],[37.3,-33.18,13.9]
  ])
  const {ctx}=setup()
  const flow=traffic(ctx,road,[],2)
  for(const v of [coach,car]){
    v.end=32
    locate(road,v)
    flow.vehicles.push(v)
  }
  for(let i=0;i<240;i++){
    ctx.time+=.05
    flow.step(.05,coach)
    assert(!overlap(coach,car,.075))
  }
  assert(coach.s>25&&car.s>25,'both traffic streams must restart')
})

test('a left-turning coach clears one divided junction and stops at the next light',()=>{
  const south={...f,oneWay:true,points:[-14,-120,-14,-7,-14,7]}
  const east={...south,points:[-14,7,14,7,81,7,163,7]}
  const box={arms:[{x:-14,z:-7,yaw:Math.PI,stop:9.6}]}
  const map={...road,way:i=>i?east:south,
    junction:(x,z,pad=0)=>Math.abs(x)<24+pad&&Math.abs(z)<17+pad?box:null,
    signal:(x,z)=>z===7||z===-7,
    signalPhase:(x,z,yaw)=>Math.abs(Math.sin(yaw))>.9?'red':'green'}
  const route=busRoute(map,{ways:[[0],[1]],stops:[]},[])
  const {ctx}=setup()
  ctx.player={x:62,z:70,y:10}
  const sim=traffic(ctx,map,[],1)
  const coach=vehicle(1,()=>.45,route)
  coach.s=55
  coach.end=route.path.at(-1).s-7
  locate(map,coach)
  sim.vehicles.push(coach)
  for(let i=0;i<600;i++){
    ctx.time+=.05
    sim.step(.05)
  }
  assert.ok(coach.p.x>60,'stopped in the middle of the intersection')
  assert.ok(coach.p.x+coach.length/2<=77.01&&coach.speed<.1)
})

test('a kerb rider yields to a pedestrian and red light on the same street as coaches',()=>{
  const avenue={type:17,points:[-900,0,0,0,700,0,1400,0,2100,0,2100,160,1400,160,1400,0],width:7.2,oneWay:true,lanes:2}
  let phase='red'
  const map={...road,cell:()=>[avenue],signal:x=>x===0,signalPhase:()=>phase,
    roadY:(_,x,z)=>10+.002*x+.01*z}
  const rng=()=>.55,kerb={bus:.2,scooter:.3}
  const graph=roadGraph(map)
  const seed=graph.seeds({x:-50,z:0},82,rng).find(q=>q.rank===0&&q.leg.x===-900)
  const v=vehicle(1,rng,null,kerb)
  assert.equal(v.kind,'scooter')
  assert(graph.start(v,{...seed,s:850},rng))
  locate(map,v)
  const coach=vehicle(2,()=>.88,null,kerb)
  graph.start(coach,{...seed,s:830},rng)
  locate(map,coach)
  assert.equal(coach.kind,'bus')
  assert(!coach.line)
  assert(v.p.z>coach.p.z&&v.p.z+v.width/2<avenue.width/2)

  const {ctx}=setup()
  ctx.player={x:-49,z:12,y:10}
  const crossing=[{x:-18,z:v.p.z,y:10}]
  ctx.physics.bystanders=()=>crossing
  const flow=traffic(ctx,map,[],1)
  flow.reset(v)
  function drive(seconds){
    for(let i=0;i<seconds*20;i++){
      ctx.time+=.05
      flow.step(.05)
      assert(v.speed<=15/3.6)
      assert(Math.abs(v.roll)<.001)
    }
  }
  drive(16)
  assert(v.speed<.1&&v.p.x< -18.9&&v.p.x> -24)
  crossing.length=0
  drive(10)
  assert(Math.abs(v.p.x+v.length/2+4)<.1&&v.speed<.1)
  phase='green'
  drive(5)
  assert(v.p.x>3)
  assert.equal(flow.bodies(v.p.x,v.p.z,2)[0].kind,'scooter')
})

test('the helmeted rider, lights and turning wheels fit the same body at both distances',()=>{
  for(const near of [true,false]){
    const g=electricScooter(near)
    g.computeBoundingBox()
    const {min,max}=g.boundingBox
    assert.equal(min.y,0)
    assert(max.y>1.6&&max.y<scooter.height)
    assert(max.x-min.x<=scooter.width)
    assert(max.z-min.z<=scooter.length)
    const {treatment,pivot}=g.attributes
    const surfaces=new Set(),axles=new Set()
    for(let i=0;i<treatment.count;i++){
      surfaces.add(treatment.getX(i))
      axles.add(pivot.getW(i))
    }
    for(const id of [1,4,5])assert(surfaces.has(id))
    for(const id of [1,2])assert(axles.has(id))
    g.dispose()
  }
})

test('the inside car leaves room for the Y1 rear overhang at the Bell Tower exit',()=>{
  // Signed distances and lane centres from the northbound approach.
  // The two centre lines stay separate even where the coach tail sweeps.
  const ring={...f,ring:true},exit={...f,ring:false}
  const path=points=>points.map(([s,x,z])=>({s,x,z,f:s<24?ring:exit}))
  for(const hz of [10,20,30,60]){
    const coach=vehicle(2,()=>.5,{path:path([
      [-5.18,-8.02,-31.63],[.81,-11.39,-36.59],[6.72,-15.06,-41.22],
      [12.74,-19.31,-45.49],[18.63,-23.82,-49.28],[24.7,-29.82,-50.22],
      [31.72,-36.21,-53.11],[38.65,-40.47,-58.58],[45.69,-44.23,-64.52],
      [52.62,-47.13,-70.81]
    ]),stops:[]})
    const car=vehicle(3,()=>.4)
    car.path=path([
      [-4.7,-8.13,-24.08],[1.75,-11.07,-29.82],[7.4,-14.26,-34.48],
      [12.97,-17.72,-38.86],[18.64,-21.72,-42.87],[24.2,-25.97,-46.45],
      [30.47,-32.16,-47.44],[38.05,-39.04,-50.64],[45.37,-43.53,-56.42],
      [52.84,-47.52,-62.73]
    ])
    coach.speed=7.28;coach.scale=.986
    car.speed=6.95;car.scale=1.007
    const {ctx}=setup()
    ctx.player={x:-24,z:-49,y:10}
    const flow=traffic(ctx,road,[],2)
    for(const v of [coach,car]){
      v.end=48
      locate(road,v)
      flow.vehicles.push(v)
    }
    for(let i=0;i<12*hz;i++){
      ctx.time+=1/hz
      flow.step(1/hz,coach)
      assert(!overlap(coach,car,.075))
      assert(!coach.reverse&&!car.reverse,'the following driver had to back up')
    }
    assert(coach.s>=43&&car.s>=43,'vehicles pinned on exit at '+hz+' Hz')
  }
})

test('a rider takes the last surface turn before a bridge without blocking the through lane',()=>{
  const street=points=>({type:17,points,width:7.2,lanes:2,oneWay:true})
  const avenue=street([-520,0,0,0,470,0])
  const bridge={...street([470,0,615,0,800,0,1450,0,2100,0]),bridge:true}
  const block=street([0,0,0,180,-180,180,-180,0,0,0])
  const map={...road,cell:()=>[avenue,bridge,block]}
  const graph=roadGraph(map),rng=()=>.55
  const rider=()=>vehicle(1,rng,null,{bus:.15,scooter:.32})
  const seed=x=>graph.seeds({x,z:0},60,rng).find(q=>q.leg.f===avenue&&q.rank===0)
  const lastBlock=rider()
  const trapped=graph.start(lastBlock,seed(33),rng)
  assert(!trapped||lastBlock.end!=null,'started a trip with no legal exit')
  const v=rider()
  assert(graph.start(v,seed(-440),rng))
  locate(map,v)
  const {ctx}=setup()
  ctx.player={x:-150,z:34,y:10}
  const flow=traffic(ctx,map,[],1)
  flow.vehicles.push(v)
  for(let i=0;i<1600;i++){
    ctx.time+=.1
    flow.step(.1)
    assert(!v.f.bridge&&v.rank===0)
  }
  assert(v.f===block&&v.p.z>40,'failed to turn off the avenue')
  assert(v.speed>1,'parked in the through lane')
})
