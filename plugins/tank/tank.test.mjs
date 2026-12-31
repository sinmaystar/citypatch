import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {damageWorld} from '../../src/engine/damage.js'
import {V} from '../../src/engine/math.js'
import {channels} from '../../src/engine/plugin-events.js'
import {Space} from '../../src/engine/space.js'
import {vehicleTools} from '../../src/client/world-queries.js'
import {assets,check,vehicleKinds} from './build.mjs'
import {create} from './index.js'
import {deliverySpot} from './chassis.js'

const dt=1/60,noop=()=>{}
const near=(actual,expected,tolerance=1e-8)=>assert.ok(Math.abs(actual-expected)<tolerance,actual+' vs '+expected)

function world({config={dispatch:true},placements=[{kind:'tank',id:0,x:0,z:0,yaw:0}],touch=false}={}){
  const bounds={west:-300,east:300,north:-300,south:300}
  const ground=()=>0
  const map={bounds,land:ground,ground,surface:ground,water:()=>-2,occluded:(_x,y)=>y<0}
  const space=new Space(map),scene=new Group(),hero=new Group()
  scene.add(hero)
  const camera=new PerspectiveCamera(63,16/9,.05,1000)
  camera.position.set(3,3,5);camera.lookAt(0,0,0);camera.updateMatrixWorld(true)
  const player={x:2.56,y:0,z:0,yaw:0,pitch:0,grounded:true,swimming:false,hp:100,down:false}
  const messages=[],sounds=[],rounds=[],contacts=[]
  let time=0,owner=false,readyAt=0,waypoint,rejectedFeet=false
  const events=channels()(noop)
  const damage=damageWorld((...args)=>space.trace(...args))
  const position=p=>new Vector3(p.x,p.y,p.z)
  events.on('combat.range',({origin,direction,range})=>
    space.trace(position(origin),position(direction),range))
  events.on('combat.shell',payload=>{
    const ready=time>=readyAt
    if(!ready||!payload.origin)return {ready,launched:false,reload:Math.max(0,readyAt-time)}
    rounds.push(payload)
    readyAt=time+1.416
    return {ready:false,launched:true,reload:1.416}
  })

  const ctx={
    config,touch,events,
    assets:{dispatch:'/tank/dispatch.webp'},
    settings:{sensitivity:1,shake:true,bonus:{}},
    get player(){return {...player}},
    get available(){return !owner},
    get time(){return time},
    focus:{
      get owns(){return owner},
      start(ride){
        if(owner)return false
        owner=true
        if(api.enter(ride)===false)owner=false
        return owner
      },
      end(reason='leave'){
        if(api.exit(reason)===false)return false
        owner=false
        return true
      }
    },
    avatar:{
      outfit:()=>({token:Symbol(),remove(){}}),
      pose({position,...patch}){Object.assign(player,position,patch)},
      settle:noop,
      seat(anchor,pose){
        assert.equal(pose.contacts,anchor.userData.rider.contacts)
        anchor.add(hero)
        return {crossing:false}
      },
      unseat(){scene.add(hero)}
    },
    stage:{add:object=>scene.add(object),remove:object=>scene.remove(object),plume:noop,burst:noop},
    sound:id=>sounds.push(id),
    camera:{view:camera,cut:noop},
    physics:{
      damage,
      move(point,dx,dz,r,h,step,kind){
        if(rejectedFeet&&kind===undefined)return true
        if(dx||dz){
          assert(space.vehicles.some(v=>v.p===point),'movement uses its own registered hull origin')
          assert.equal(kind,'ground')
        }
        return space.move(point,dx,dz,r,h,step,kind)
      },
      trace:(...args)=>space.trace(...args),
      clearance:(...args)=>space.cameraClearance(...args),
      contact(body){
        contacts.push(structuredClone(body))
        return body
      }
    },
    terrain:{bounds,ground:(...args)=>space.ground(...args),height:ground,land:ground,surface:ground,
      inside:()=>false,flooded:()=>false,shelter:()=>0,underpass:()=>false},
    water:{level:map.water},
    roads:{nearest:()=>null},
    weather:()=>({wet:0}),
    vehicles:vehicleTools({space,vehicles:space.vehicles},placements,noop,{}),
    notify:message=>messages.push(message),
    navigation:{
      get waypoint(){return waypoint},
      mark(value){waypoint=value},
      clear(){waypoint=null}
    }
  }
  const api=create(ctx)
  function frame(count,keys=[],extra={}){
    const input={keys:new Set(keys),taps:new Set(),mx:0,mz:0,...extra}
    for(let i=0;i<count;i++){
      time+=dt
      damage.step(dt)
      if(owner){
        api.update(dt,input)
        api.eye(camera,dt)
        api.afterCamera()
      }else api.idle(dt)
    }
  }
  return {api,space,scene,camera,player,hero,rounds,contacts,messages,sounds,frame,ctx,
    blockExit(blocked){rejectedFeet=blocked}}
}

test('matches the previous tracked drivetrain across throttle, turn, boost, brake and reverse',()=>{
  const {api,frame,player,hero,scene,contacts,space}=world()
  assert.equal(api.near().text,'驾驶坦克')
  assert.equal(api.near().fn(),true)
  assert.notEqual(hero.parent,scene)
  const rows=[
    [90,['KeyW'],11.55,0,-8.75875,0],
    [30,['KeyW','KeyD'],13.6,1.3851824465093059,-15.075620533292321,.4961730873251635],
    [60,['KeyW','ShiftLeft'],15.912,11.204727767048894,-27.27317755124159,.7094699760747776],
    [75,['Space'],0,14.291863726120681,-30.866317540768307,.7099997068520515],
    [75,['KeyS'],-8,10.439145950278279,-26.383956435280968,.7099999998378649]
  ]
  for(const [frames,keys,speed,x,z,yaw] of rows){
    frame(frames,keys)
    near(api.state.speed,speed);near(player.x,x);near(player.z,z);near(player.face,yaw)
  }
  assert.deepEqual(api.body.beam,[3.05,1.245,1.176,3.41])
  assert.equal(contacts.at(-1).spec.height,2.499)
  // The treads and command deck are distinct surfaces in the real solver.
  const at=api.body.position
  near(space.ground(at.x,at.z,3),2.499)
  assert.equal(api.near().fn(),true)
  api.reset('arrival')
  assert.notEqual(space.vehicles[0].p.z,0)
  api.reset('reset')
  near(space.vehicles[0].p.length(),0)
  api.dispose()
  assert.equal(space.vehicles.length,0)
  assert.ok(!scene.getObjectByName('tank'))
})

test('neutral steering cannot sweep the rear track through a wall',()=>{
  const {api,frame,space}=world()
  api.near().fn()
  space.block(-2.04,2.04,.11,.11,0,4)
  frame(85,['KeyD'])
  assert.ok(api.body.yaw>.12&&api.body.yaw<1)
  near(api.body.speed,0)
  near(api.body.position.length(),0)
})

test('A moving tank rams the pedestrian in its path without hitting an actor above it',()=>{
  const {api,ctx,frame}=world()
  const center={foot:V(0,0,-7),hits:[]},above={foot:V(0,4,-7),hits:[]}
  ctx.physics.damage.register({
    each(visit){for(const actor of [center,above])visit(actor,actor.foot,0,[],'pedestrian')},
    receive(actor,event){actor.hits.push(event)}
  })
  api.near().fn()
  frame(12)
  assert.equal(center.hits.length,0)
  frame(75,['KeyW'])
  assert.deepEqual(center.hits.map(event=>event.kind),['collision'])
  assert.equal(above.hits.length,0)
})

test('the gun uses the presented camera, muzzle obstruction, service cooldown and optic recoil',()=>{
  const {api,frame,camera,space,rounds}=world()
  api.near().fn()
  frame(45,['KeyK'])
  assert.ok(camera.fov<21.1)
  near(api.lens().glass.x,1)
  near(api.lens().glass.y,1)
  assert.equal(api.lens().glass.w,1)
  space.block(0,-3,1,.08,0,5)
  frame(1,['KeyK','KeyJ'])
  assert.equal(api.state.shots,1)
  assert.equal(rounds[0].tracks.length,2)
  assert.ok(rounds[0].origin.z> -3,'the barrel cannot shoot through the wall')
  assert.ok(api.state.stroke>1.16)
  assert.ok(api.state.reload>1.4)
  frame(40,['KeyK','KeyJ'])
  assert.equal(api.state.shots,1)
  frame(50,['KeyK','KeyJ'])
  assert.equal(api.state.shots,2)
  assert.equal(rounds.length,2)
  frame(45)
  near(api.lens().glass.x,0)
  assert.ok(camera.fov>62)
  frame(1,[],{taps:new Set(['Mouse0'])})
  assert.equal(api.state.shots,2,'mouse taps also share reload')
  frame(50)
  frame(1,[],{taps:new Set(['Mouse0'])})
  assert.equal(api.state.shots,3)
})

test('dispatch reuses one registered vehicle, touch controls follow focus, and a blocked exit keeps ownership',()=>{
  const {api,ctx,player,frame,space,messages,hero,scene,blockExit}=world({placements:[],touch:true})
  assert.equal(api.directPointer,false)
  assert.equal(api.actions()[0].code,'Digit9')
  assert.equal(api.actions()[0].image,'/tank/dispatch.webp')
  api.actions()[0].run()
  assert.ok(ctx.navigation.waypoint)
  assert.equal(api.near().text,'驾驶坦克')
  api.actions()[0].run()
  assert.equal(space.vehicles.length,1)
  api.near().fn()
  assert.equal(ctx.navigation.waypoint,null)
  assert.equal(api.actions().length,0)
  assert.equal(api.buttons.KeyJ,'开炮')
  assert.equal(api.buttons.KeyK,'放大')
  frame(70,[],{mx:.35,mz:1})
  assert.ok(api.state.speed>8)
  blockExit(true)
  assert.equal(api.near().fn(),false)
  assert.match(messages.at(-1),/挡住/)
  assert.equal(api.state.active,'tank-dispatch')
  blockExit(false)
  const mounted={...api.body.position}
  assert.equal(api.near().fn(),true)
  assert.equal(hero.parent,scene)
  assert.equal(api.state.active,null)
  assert.deepEqual(api.buttons,{})
  assert.ok(Math.hypot(player.x-mounted.x,player.z-mounted.z)>2.4)
  assert.ok(player.velocity.y>0)
})

test('dispatch chooses the accessible deck instead of the submerged survey surface',()=>{
  const bounds={west:-30,east:30,north:-30,south:30}
  const floor=()=>-3
  const space=new Space({bounds,land:floor,ground:floor,surface:floor,water:()=>0})
  space.block(0,0,24,24,-3,2.25)
  const ctx={
    player:{x:0,y:2.25,z:0,yaw:0},
    vehicles:{nearby:()=>[]},
    terrain:{bounds,height:floor,ground:(...args)=>space.ground(...args),
      flooded:(_x,_z,y)=>y<.1,inside:()=>false},
    // Ground movement's authored-deck support is verified by the host suite.
    physics:{move:()=>false},
    roads:{nearest:()=>null}
  }
  const spot=deliverySpot(ctx)
  assert.equal(spot.y,2.25)
  assert.ok(spot.z< -4.5)
})

test('build publishes dispatch art only when requested and requires a playable source',()=>{
  const map={vehicles:[]}
  assert.deepEqual(vehicleKinds,['tank'])
  assert.throws(()=>check({map,config:{}}),/tank placement/)
  assert.doesNotThrow(()=>check({map,config:{dispatch:true}}))
  assert.equal(assets({config:{}}),undefined)
  const published=assets({config:{dispatch:true},asset(name,bytes,type){
    assert.equal(type,'image/webp')
    assert.equal(bytes.toString('ascii',8,12),'WEBP')
    return '/assets/'+name
  }})
  assert.equal(published.dispatch,'/assets/dispatch.webp')
})

test('a moving tank rams street fixtures with heavy mass and drives through without bouncing back',()=>{
  const {api,ctx,frame,sounds}=world()
  const rams=[]
  let smashed=false
  const original=ctx.physics.damage.ram
  ctx.physics.damage={...ctx.physics.damage,ram(body,dt){
    original(body,dt)
    if(Math.abs(body.speed)<2.8)return false
    rams.push(body)
    if(!smashed&&body.position.z<-6){
      smashed=true
      return true
    }
    return false
  }}
  api.near().fn()
  frame(85,['KeyW'])
  assert(rams.length>0)
  assert(rams.every(r=>r.mass>=40000))
  assert.equal(smashed,true)
  assert(api.state.speed>6,'tank keeps advancing after knocking down a fixture')
  assert(sounds.includes('hit'))
})

test('a tank delivered on the 5.7 m ring is immediately boardable and loses delivery priority after exit',()=>{
  const {api,ctx,player,space}=world({placements:[]})
  ctx.terrain.flooded=(x,z)=>Math.hypot(x-player.x,z-player.z)<5.2
  api.actions()[0].run()
  const tank=space.vehicles[0]
  assert.ok(tank)
  const distance=Math.hypot(tank.p.x-player.x,tank.p.z-player.z)
  assert.ok(distance>5.6&&distance<5.9,'expected second delivery ring at 5.7 m, got '+distance)
  const delivered=api.near()
  assert.equal(delivered?.text,'驾驶坦克')
  assert.equal(delivered?.priority,12)
  assert.equal(delivered.fn(),true)
  assert.equal(api.near().fn(),true)
  const parked=api.near()
  assert.equal(parked?.text,'驾驶坦克')
  assert.equal(parked?.priority,undefined)
})
