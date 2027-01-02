import assert from 'node:assert/strict'
import {test} from 'node:test'
import {makeRunabout,runabout} from './runabout.js'
import {driverOutfit} from './rig/driver.js'
import {Group,PerspectiveCamera,Raycaster} from 'three'
import {V,dir} from '../../src/engine/math.js'
import {roadBlocked} from '../../src/engine/hulls.js'
import {damageWorld} from '../../src/engine/damage.js'
import {assets,check,collider} from './build.mjs'
import {prepare,create} from './index.js'
import {progress} from './progress.js'
import {t as msg} from './messages.js'
import {parkingPose,parkingPins} from './parking.js'
import {makeActor} from '../../src/models/actors/actors.js'
import {mountedActor} from '../../test/support/mounts.mjs'

const vehicles=[{id:4,kind:'car',fleet:'ioniq5',x:0,z:0,yaw:0}]
const config={platePrefix:'CP'}
const bytes=assets({map:{vehicles},config,asset:(_name,data)=>data})
const owners=new Map()
const library=await prepare({assets:bytes,config,vehicles})
const left=await prepare({assets:bytes,config:{...config,driverSide:'left'},vehicles})

test('car placements use stable IDs for runtime, geometry selection and clearance',async()=>{
  const row={...vehicles[0],fleet:'strait'}
  const mixed=[row,...vehicles]
  const validate=fleet=>check({map:{vehicles:[{kind:'boat'},{...row,fleet}]},config:{fleet:'all'}})
  assert.throws(()=>validate(undefined),/vehicles\/4\/fleet.*model ID/)
  assert.throws(()=>validate('missing'),/vehicles\/4\/fleet.*missing/)
  assert.throws(()=>validate(1),/vehicles\/4\/fleet.*No such/)
  validate('strait')
  assert.equal(collider(row).width,2.08)
  assert.equal(collider(row).height,1.91)
  const kit=async rows=>{
    const payload=assets({map:{vehicles:rows},config,asset:(_name,data)=>data})
    const {fleet}=await prepare({assets:payload,config,vehicles:rows})
    return fleet.map(car=>car.id)
  }
  assert.deepEqual(await kit([row]),['altis'])
  assert.deepEqual(await kit(mixed),['ioniq5'])
})

test('the off-roader sees past the driver’s clothing from the driving eye',()=>{
  const scene=new Group(),body=makeRunabout(),hero=makeActor()
  const driver=mountedActor(scene,hero)
  const seat=body.userData.seat
  scene.add(body)
  const mount={...driverOutfit(seat.userData.rider),position:V(),visible:true,interior:true,speed:0}
  driver.control.seat(seat,mount)
  body.userData.interior(true)
  driver.control.pose({headVisible:false})
  const caster=new Raycaster(V(...runabout.eye),V(0,-.144,-1).normalize(),.042,.349)
  try{
    for(const turn of [0,-1,1]){
      body.userData.pose({turn})
      driver.frame(1/60)
      const clothing=[]
      hero.traverseVisible(node=>{if(node.isMesh)clothing.push(node)})
      assert(clothing.length)
      assert.equal(caster.intersectObjects(clothing,false).length,0)
    }
  }finally{
    driver.control.unseat()
    body.userData.dispose()
  }
})

function environment(key,{touch=false,layers,height=()=>0,animate=false,kit=library,damage}={}){
  let focused=false,seat,blocked=false,marked,callBlocked=false
  const notes=[],events=[],world=new Group(),bodies=new Map()
  const player={x:2.7,y:0,z:0,yaw:0,pitch:0}
  const rig=animate?mountedActor(world,makeActor()):null
  rig?.control.pose({position:player})
  const terrain={bounds:{west:-250,east:250,north:-250,south:250},ground:height,land:()=>0,
    height,cover:()=>2,inside:()=>callBlocked,push:()=>false,soffit:()=>null}
  const camera=new PerspectiveCamera(62,1.4,.1,300)
  let api,now=0
  const input=(keys=[],taps=[],mz=0)=>({keys:new Set(keys),taps:new Set(taps),mx:0,mz,dx:0,dy:0})
  const step=(keys,taps,mz)=>{
    now+=1/60
    api.update(1/60,input(keys,taps,mz))
    rig?.frame(1/60,now)
    api.afterPose(1/60)
  }
  const add=body=>{
    bodies.set(body.id,body)
    return {
      update(next){Object.assign(body,next)},
      remove(){bodies.delete(body.id)},
      blocked:()=>false,
      dismount:()=>V(2.7,0,0)
    }
  }
  const ctx={
    config,city:{name:key},sites:[],layers,touch,
    get time(){return now},get player(){return {...player}},
    get available(){return !focused},
    settings:{follow:true,bonus:{}},
    save:{read:()=>structuredClone(owners.get(key)??{}),write:data=>{owners.set(key,structuredClone(data));return true},
      award(_amount,data){return this.write(data)}},
    focus:{
      get owns(){return focused},
      start(payload){
        if(focused)return false
        focused=true
        if(api.enter(payload)===false)focused=false
        return focused
      },
      end(reason='leave'){
        if(api.exit(reason)===false)return false
        focused=false
        return true
      }
    },
    terrain,
    roads:{nearest:()=>null,paths:()=>[]},
    physics:{
      damage,
      move(point,x,z,_radius,_height,_step,kind){
        point.x+=x;point.z+=z
        return kind==='foot'&&blocked
      },
      trace:(_p,_d,l)=>l,clearance:(_p,_d,l)=>l,
      contact:body=>body
    },
    avatar:{
      pose({position,...view}){
        if(position)Object.assign(player,{x:position.x,y:position.y,z:position.z})
        Object.assign(player,view)
        rig?.control.pose({position,...view})
      },
      settle(){},
      seat(parent,pose){
        const handle=rig?.control.seat(parent,pose)??{crossing:false}
        seat={parent,pose,handle}
        return handle
      },
      unseat(){rig?.control.unseat();seat=null}
    },
    vehicles:{placements:vehicles,add,nearby:()=>[...bodies.values()].map(v=>({...v,...v.spec}))},
    stage:{quality:false,add(o){world.add(o);return o},remove:o=>world.remove(o),burst(){},plume(){},particle(){}},
    camera:{get view(){return camera},cut(){}},
    navigation:{get waypoint(){return marked},mark(p){marked=p},clear(){marked=null}},
    weather:()=>({wet:0,rain:0,night:0}),
    events:{emit:(name,value)=>events.push({name,value})},
    sound(){},notify:message=>notes.push(message)
  }
  api=create(ctx,kit)
  return {api,ctx,player,camera,world,bodies,notes,events,step,head:rig?.state.hero.userData.headJoint,get seat(){return seat},
    blockExit(value){blocked=value},indoors(value){callBlocked=value}}
}

function mockCanvas(){
  const ctx=new Proxy({measureText:v=>({width:String(v).length*8})},{
    get:(target,key)=>target[key]??(()=>{}),set:(target,key,value)=>{target[key]=value;return true}
  })
  return {getContext:()=>ctx}
}

test('a left-hand fleet moves the wheel, mirrors and wipers without reversing text or changing the other city',()=>{
  const [car]=left.fleet,[original]=library.fleet
  assert(car.eye[0]<0&&car.driverSeat[0]<0&&car.wheel[0]<0)
  assert(original.eye[0]>0&&original.driverSeat[0]>0&&original.wheel[0]>0)
  const {position,pivot,treatment,door}=left.geometry.cabin(car).attributes
  let wheel=false,panel=false,mirror=false
  for(let i=0;i<position.count;i++){
    const part=treatment.getX(i),x=position.getX(i)
    if(door.getX(i))assert.equal(door.getX(i),Math.sign(x))
    if(pivot.getW(i)===3){
      wheel=true
      assert(x<0&&Math.abs(pivot.getX(i)-car.wheel[0])<.0001)
    }
    if(part===8||part===9){
      const centre=part===9?car.mirror:car.displays.find(([cx,,,w])=>Math.abs(cx-x)<=w*.5+.001)
      if(Math.abs(treatment.getY(i)-.5)>.03)assert.equal(treatment.getY(i)>.5,x>centre[0])
      if(part===8)panel=true
      else mirror=true
    }
  }
  assert(wheel&&panel&&mirror)
  const body=left.geometry.roadCar(car),base=library.geometry.roadCar(original)
  const a=body.attributes,b=base.attributes
  const blades=new Set()
  for(let i=0;i<a.position.count;i++){
    const part=a.treatment.getX(i),axis=a.pivot.getW(i)
    if(axis>=4){
      blades.add(axis)
      assert.equal(a.position.getX(i),-b.position.getX(i))
      assert(Math.abs(a.pivot.getX(i)-car.wipers[axis-4].pivot[0])<.0001)
    }else if([6,7,10,11].includes(part)){
      assert.equal(a.position.getX(i),b.position.getX(i))
      assert.equal(a.treatment.getY(i),b.treatment.getY(i))
    }
  }
  assert.deepEqual(blades,new Set([4,5]))
  assert(car.wipers[1].sweep<0&&original.wipers[1].sweep>0)
  assert.equal(left.geometry.roadCar(car.id),body)
})

test('the upshift paddle stays on the right of the wheel in a left-hand cabin',async()=>{
  const config={driverSide:'left',fleet:['bmw3']}
  const cars=assets({map:{vehicles:[]},config,asset:(_name,data)=>data})
  const {fleet:[car],geometry}=await prepare({vehicles:[],config,assets:cars})
  const {position}=geometry.cabin(car).attributes
  const strokes=side=>{
    const mark=V(side*.119,.065,-.045).applyAxisAngle(V(1,0,0),-car.wheelTilt).add(V(...car.wheel))
    const point=V()
    let vertices=0
    for(let i=0;i<position.count;i++)if(point.fromBufferAttribute(position,i).distanceTo(mark)<.006)vertices++
    return vertices
  }
  const minus=strokes(-1)
  assert(minus>0)
  assert.equal(strokes(1),2*minus)
})

test('the left seat and hands track the wheel while steering stays in road coordinates',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const destinations=[]
  for(const [key,kit,side] of [['Left',left,-1],['Right',library,1]]){
    const city=environment('Steering '+key,{kit})
    const {api,step,camera}=city
    t.after(()=>api.dispose())
    api.near().fn()
    api.view()
    api.eye(camera,1/60)
    const {parent:seat,pose:{contacts}}=city.seat
    const [spec]=kit.fleet
    assert(camera.position.x*side>.3&&seat.position.x*side>.3)
    assert(api.status().includes(msg(side<0?'leftDriverView':'driverView')))
    for(const direction of [-1,1]){
      let blink=false
      for(let i=0;i<60;i++){
        step(['KeyW',direction<0?'KeyA':'KeyD'])
        const drive=seat.parent.parent.userData.state.drive.value
        blink||=drive.w*direction>.9
      }
      assert(blink&&api.state.yawRate*direction>0)
      const [l,r]=contacts.hands.map(hand=>hand.clone().multiply(seat.scale).add(seat.position))
      for(const hand of [l,r])assert(Math.abs(hand.distanceTo(V(...spec.wheel))-spec.wheelRadius)<.001)
      assert(l.x<r.x&&(l.y-r.y)*direction>0)
    }
    destinations.push(api.body.position.clone())
  }
  assert(destinations[0].equals(destinations[1]))
})

test('a partly visible left-hand cabin mirror still shows the rear feed',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const {api,camera}=environment('Rear view',{kit:left})
  t.after(()=>api.dispose())
  api.near().fn()
  api.view()
  camera.aspect=3/2
  api.eye(camera,1/60)
  camera.updateMatrixWorld()
  const lenses=[]
  api.composite({world:eye=>lenses.push(eye.position.x)})
  assert(lenses.some(x=>Math.abs(x)<.2),'interior mirror')
  assert(lenses.some(x=>x<-.8),'driver-side mirror')
  assert(!lenses.some(x=>x>.8),'off-screen passenger mirror')
})

test('the same plugin handles keyboard, pedals and stick driving with independent saved trips',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const desktop=environment('Region A'),phone=environment('Region B',{touch:true})
  assert.equal(desktop.api.destinations[0].id,'ride-4')
  assert.match(desktop.api.near().text,/IONIQ 5/)
  assert.equal(desktop.api.directPointer,false)
  desktop.api.near().fn()
  assert.equal(desktop.api.directPointer,true)
  assert(desktop.seat.parent.userData.rider.contacts.hands.length===2)
  assert.match(desktop.api.status(),/跟车视角/)
  desktop.api.afterPose(1/60)
  desktop.step([],['KeyF'])
  assert.match(desktop.api.status(),/驾驶席/)
  assert(desktop.api.eye(desktop.camera,1/60))
  assert.equal(desktop.camera.near,.042)
  assert.equal(desktop.player.headVisible,false)
  phone.api.near().fn()
  assert.equal(phone.api.buttons.Space,'制动')
  assert.equal(phone.api.buttons.KeyW,'油门')
  assert.equal(phone.api.buttons.KeyF,undefined)
  assert.equal(typeof phone.api.view,'function')
  phone.api.afterPose(1/60)
  for(let i=0;i<180;i++){
    desktop.step(['KeyW'])
    phone.step(i<90?['KeyW']:[],[],i<90?0:1)
  }
  assert(desktop.api.state.speed>10)
  assert.equal(desktop.api.state.speed,phone.api.state.speed)
  assert(desktop.player.z< -7)
  for(let i=0;i<160;i++)desktop.step(['Space'])
  assert.match(desktop.api.status(),/^0 km\/h/)
  desktop.blockExit(true)
  assert.equal(desktop.api.near().fn(),false)
  assert.equal(desktop.api.state.active,'ioniq5')
  desktop.blockExit(false)
  assert.equal(desktop.api.near().fn(),true)
  assert.equal(desktop.seat,null)
  assert.equal(desktop.api.directPointer,false)
  assert.equal(desktop.player.headVisible,true)
  const first=owners.get('Region A')
  assert(first.trips.metres>=10)
  assert.equal(first.trips.count,1)
  assert.equal(owners.has('Region B'),false)
  assert.equal(desktop.events.filter(x=>x.name==='travel.ride').length,1)
  assert.equal(desktop.events.filter(x=>x.name==='travel.distance').length>100,true)
  phone.ctx.focus.end('reset')
  assert.equal(phone.api.state.active,null)
  assert.deepEqual(phone.api.buttons,{})
  assert.equal(phone.api.view,undefined)
  assert.equal(owners.has('Region B'),false)
  const reloaded=environment('Region A')
  assert.deepEqual(reloaded.api.record(),first)
  desktop.api.dispose()
  assert.equal(desktop.bodies.size,0)
  assert.equal(desktop.world.children.length,0)
  phone.api.dispose()
  reloaded.api.dispose()
})

test('door crossing keeps the car parked, including when a camera change is requested',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const city=environment('Door entry',{animate:true})
  const {api,step}=city
  t.after(()=>api.dispose())
  api.near().fn()
  const {handle}=city.seat
  const model=city.seat.parent.parent.parent
  const origin=api.body.position.clone()
  assert.match(api.status(),/^0 km\/h · 正在上车$/)
  api.view()
  let frames=0,opened=false
  while(handle.crossing&&frames++<230){
    assert(api.status().includes(msg('boarding')))
    step(['KeyS'])
    opened||=Math.abs(model.userData.state.hinge.value.w)>.8
    assert.equal(api.body.position.distanceTo(origin),0)
    assert.equal(api.body.speed,0)
    if(handle.crossing)assert.equal(api.firstPerson,false)
  }
  assert(opened&&frames>30&&!handle.crossing)
  assert(!api.status().includes(msg('boarding')))
  assert.equal(model.userData.state.hinge.value.w,0)
  assert.equal(city.events.length,0)
  assert.equal(api.firstPerson,true)
  assert.match(api.status(),/^0 km\/h · 驾驶席/)
  for(let i=0;i<60;i++)step(['KeyS'])
  assert(api.body.speed<-2)
  assert(api.body.position.z>origin.z+1)
  api.near().fn()
  assert.equal(city.seat,null)
  assert.equal(api.directPointer,false)
})

test('entry follows the nearest door and only the passenger-side route crosses the cabin',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  for(const [kit,driver] of [[left,-1],[library,1]])for(const approach of [-1,1]){
    const city=environment('Board '+driver+approach,{animate:true,kit})
    const {api,step,player}=city
    t.after(()=>api.dispose())
    assert(api.destinations[0].x*driver>2)
    city.ctx.avatar.pose({position:V(approach*2.4,0,0)})
    api.near().fn()
    const {handle,parent}=city.seat,rig=parent.parent.parent.userData
    const glass=rig.carSpec.screen.grid.map(p=>V(...p))
    let opened=false,crossed=false
    for(let i=0;i<240&&handle.crossing;i++){
      step(['KeyW'])
      const angle=rig.state.hinge.value.w
      assert(angle*approach>=0)
      opened||=Math.abs(angle)>1
      crossed||=rig.crossing?.shift<1
      if(driver<0&&rig.crossing?.shift<1){
        const head=rig.frame.worldToLocal(city.head.getWorldPosition(V()))
        // The roof peak alone misses a head crossing the sloped windscreen.
        assert(glass.every(point=>point.distanceTo(head)>.12),'Head touches windscreen')
        assert(head.distanceTo(V(...rig.carSpec.wheel))>rig.carSpec.wheelRadius+.159,'Head touches wheel')
      }
      assert.equal(api.body.speed,0)
    }
    assert(opened&&!handle.crossing)
    assert.equal(crossed,approach!==driver)
    assert.equal(rig.state.hinge.value.w,0)
    api.near().fn()
    assert(player.x*driver>2)
    for(let i=0;i<240;i++)step()
    assert.equal(rig.state.hinge.value.w,0)
  }
})

test('dispatch rejects an enclosed street and then summons the selected model outside',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const city=environment('Region C')
  const [action]=city.api.actions()
  assert.equal(action.code,'Digit8')
  assert.equal(action.detail,'Hyundai IONIQ 5')
  city.indoors(true)
  action.run()
  assert.equal(city.bodies.size,1)
  assert.match(city.notes.at(-1),/路边/)
  city.indoors(false)
  action.run()
  assert.equal(city.bodies.size,2)
  assert.match(city.notes.at(-1),/IONIQ 5 已到/)
  assert.match(city.api.near().text,/IONIQ 5/)
  city.api.near().fn()
  assert.equal(city.api.state.active,'ioniq5')
  city.ctx.focus.end('dispose')
  city.api.dispose()
})

test('dispatch finds a parking footprint clear of a flight of steps',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const height=x=>.151*Math.max(0,Math.min(3,Math.floor((x-2.53)/.38)))
  const city=environment('Stepped plaza',{height})
  t.after(()=>city.api.dispose())
  city.api.actions()[0].run()
  const car=city.bodies.get('delivery')
  assert(car,'There is open paving beyond both sides of the stairs')
  const {position:{x,z},yaw,spec}=car
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const levels=[-1,1].flatMap(side=>[spec.frontZ,spec.rearZ].map(axle=>
    height(x+c*side*spec.track/2-s*axle,z+s*side*spec.track/2+c*axle)))
  assert.equal(Math.max(...levels)-Math.min(...levels),0)
})

test('dispatch can search beyond an unnumbered survey road when a crater covers the near bays',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const height=(x,z)=>Math.min(0,Math.hypot(x-2.7,z)*.32-3.18)
  const city=environment('Crater',{height})
  t.after(()=>city.api.dispose())
  city.player.y=height(2.7,0)
  let offRoad=false
  city.ctx.roads.nearest=(x,z,radius)=>{
    const distance=Math.abs(x-2.7)
    if(distance>radius){offRoad=true;return}
    return {distance,width:8,flags:0,yaw:0}
  }
  city.api.actions()[0].run()
  assert(offRoad)
  const {position}=city.bodies.get('delivery')
  assert.equal(height(position.x,position.z),0)
})

test('a delivered car can pull away past a parked scooter',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const city=environment('Delivery beside a scooter')
  t.after(()=>city.api.dispose())
  const scooter={p:V(2.7,0,-8.35),yaw:-.72,spec:{width:.68,length:1.868,height:1.105}}
  city.ctx.vehicles.nearby=()=>[{id:'scooter',position:scooter.p,yaw:scooter.yaw,speed:0,...scooter.spec}]
  city.api.actions()[0].run()
  const car=city.bodies.get('delivery')
  assert(car,'There is room nearby for a delivery')
  const {position,yaw,spec}=car
  const space={map:{},cells:new Map(),vehicles:[scooter]},forward=dir(yaw)
  for(let metres=0;metres<6;metres+=.18){
    const p=position.clone().addScaledVector(forward,metres)
    assert(!roadBlocked(space,{p,yaw,spec},.468,spec.height),'The forward hull hits the scooter')
  }
})

test('a stair riser stops the car and leaves reverse free',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const city=environment('Stair approach',{height:(_x,z)=>z< -2.6?.151:0})
  t.after(()=>city.api.dispose())
  city.api.near().fn()
  city.api.afterPose(1/60)
  for(let i=0;i<180;i++)city.step(['KeyW'])
  assert(Math.abs(city.api.state.speed)<.2)
  assert(city.api.body.position.z> -1.1,'Stop before the front axle reaches the riser')
  const against=city.api.body.position.z
  for(let i=0;i<60;i++)city.step(['KeyS'])
  assert(city.api.body.position.z>against+1)
})

test('the car mounts a low kerb and then follows a continuous ramp',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const level=(x,z)=>z+.23*x< -3?.125+Math.max(0,-z-7)*.16:0
  const city=environment('Kerb and ramp',{height:level})
  t.after(()=>city.api.dispose())
  city.api.near().fn()
  city.api.afterPose(1/60)
  let pitch=0,roll=0
  for(let i=0;i<180;i++){
    city.step(['KeyW'])
    const model=city.seat.parent.parent.parent
    pitch=Math.max(pitch,model.rotation.x)
    roll=Math.max(roll,Math.abs(model.rotation.z))
  }
  assert(city.api.body.position.z< -12)
  assert(city.api.body.position.y>.9)
  assert(pitch>.12,'The nose follows the ramp')
  assert(roll>.015,'The leading tyre rises before its opposite')
  assert.equal(city.api.state.impacts,0)
})

test('the front tyres roll onto a low kerb without passing through its edge',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const edge=-3,rise=.125
  const city=environment('Low kerb',{height:(_x,z)=>z<edge?rise:0})
  t.after(()=>city.api.dispose())
  city.api.near().fn()
  city.api.afterPose(1/60)
  const frame=city.seat.parent.parent,model=frame.parent
  const {radius,track,frontZ}=model.userData.carSpec
  let liftedBeforeEdge=false,rolledOver=false
  for(let i=0;i<85;i++){
    city.step(['KeyW'])
    const travel=model.userData.state.springLoad.value.x
    const centre=frame.localToWorld(V(-track*.5,radius+travel,frontZ))
    const distance=centre.z-edge
    const gap=distance<radius?rise+Math.sqrt(radius**2-Math.max(0,distance)**2):radius
    assert(centre.y>=gap-.016,'The tyre overlaps the kerb lip by more than 16 mm')
    liftedBeforeEdge||=distance>.06&&centre.y>radius+.022
    rolledOver||=distance<-.3
  }
  assert(liftedBeforeEdge)
  assert(rolledOver)
})

test('a finished trip and improved bay score survive a new plugin instance',()=>{
  let blocked=true,wallet=0
  const persisted={read:()=>owners.get('Garage')??{},write:value=>owners.set('Garage',structuredClone(value)),
    award(amount,data){
      if(blocked)return false
      wallet+=amount
      this.write(data)
      return true
    }}
  const store=progress(persisted,library.fleet),[spec]=library.fleet
  const car={spec,startDistance:120,mileage:151.3}
  store.select(spec,0x17457c)
  assert.equal(store.complete(car),31)
  assert.equal(store.complete(car),0)
  assert.equal(store.park('bay-5',91),0)
  assert.deepEqual(store.record.bays,{})
  blocked=false
  assert.equal(store.park('bay-5',91),45)
  assert.equal(store.park('bay-5',73),0)
  assert.equal(store.park('bay-5',97),15)
  assert.equal(wallet,60)
  const restored=progress(persisted,library.fleet)
  assert.equal(restored.paint(spec),0x17457c)
  assert.deepEqual(restored.record.trips,{metres:31,last:31,count:1,model:spec.id})
  assert.deepEqual(restored.record.bays,{'bay-5':97})
  const bay={x:0,z:0,yaw:0,length:6,width:2.5}
  const v={spec,p:V(),yaw:Math.PI}
  assert.equal(parkingPose(v,bay).fit,true)
  v.p.x=.87
  assert.equal(parkingPose(v,bay).fit,false)
})

test('a parking layer can vary models while compact and fixed bays keep their constraints',async t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const config={fleet:['ioniq5','fit']}
  const payload=assets({map:{vehicles},config,asset:(_name,data)=>data})
  const kit=await prepare({assets:payload,config,vehicles})
  function model(changes){
    const bay={key:'row',x:2,y:0,z:-6,lotX:2,lotZ:-6,pitch:0,roll:0,yaw:0,width:2.8,length:6,...changes}
    const city=environment('Surface row',{kit,layers:{'driving-scene':{
      slots:()=>[bay],covered:()=>0,parking:()=>false
    }}})
    city.api.idle(1/60)
    const id=city.bodies.get(bay.key)?.spec.id
    city.api.dispose()
    return id
  }
  assert.equal(model({}),'ioniq5')
  assert.equal(model({variant:1}),'fit')
  assert.equal(model({variant:2}),'ioniq5')
  assert.equal(model({variant:0,length:4.3}),'fit')
  assert.equal(model({fixed:true,model:'ioniq5',variant:1}),'ioniq5')
})

for(const [level,kit] of [[0,library],[431.8,library],[431.8,left]])test('borrowing replaces the parked collider at '+level+' m elevation, '+(kit===left?'LHD':'RHD'),t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const fixed={x:6,y:level,z:-7,yaw:0,width:2.8,length:6,key:'lot:3',label:'P03',fixed:true,model:'ioniq5'}
  const city=environment('Region D '+level,{kit,height:()=>level,layers:{'driving-scene':{
    slots:()=>[fixed],covered:()=>0,parking:()=>false
  }}})
  city.ctx.terrain.land=()=>level
  Object.assign(city.player,{x:8.6,y:level+155,z:-7})
  city.api.idle(1/60)
  assert.equal(city.bodies.has('lot:3'),false)
  city.player.y=level
  city.api.idle(1/60)
  assert(city.bodies.has('lot:3'))
  assert.match(city.api.near().text,/IONIQ 5/)
  city.api.near().fn()
  assert.equal(city.api.state.active,'ioniq5')
  assert.equal(city.bodies.has('lot:3'),false)
  assert(city.bodies.has('borrowed-0'))
  city.api.view()
  city.api.eye(city.camera,1/60)
  assert((city.camera.position.x-city.api.body.position.x)*(kit===left?-1:1)>.3)
  assert(city.api.status().includes(msg(kit===left?'leftDriverView':'driverView')))
  city.ctx.focus.end('dispose')
  city.api.dispose()
  assert.equal(city.bodies.size,0)
})

test('collision readings count positive contact bouts in this drive only',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const {api,ctx,step}=environment('Bumper test')
  t.after(()=>api.dispose())
  api.near().fn()
  api.afterPose(1/60)
  let hit=0
  ctx.physics.contact=body=>({...body,hit})
  step()
  assert.equal(api.state.trafficHits,0)
  hit=.2
  for(let i=0;i<24;i++)step()
  assert.equal(api.state.trafficHits,1)
  hit=0
  for(let i=0;i<20;i++)step()
  hit=3
  step()
  assert.equal(api.state.trafficHits,2)
  assert.equal(api.state.impacts,0)
  api.near().fn()
  api.near().fn()
  assert.equal(api.state.trafficHits,0)
  assert.equal(api.state.mileage,0)
})

test('atlas details are derived from parking entrances without exposing survey slots',()=>{
  const gate={id:'A17',name:'Garden',code:'S2',x:12,z:25,yaw:.13,spaces:16}
  assert.deepEqual(parkingPins(),[])
  assert.deepEqual(parkingPins([gate]),[{
    id:'parking-A17',name:'S2 · Garden 停车场',shortLabel:'P  S2',label:'16 车位',
    x:12,z:25,yaw:.13,pitch:-.12,minScale:.47,aliases:['S2','Garden','Parking','Car Park']
  }])
})

function damageCanvas(t){
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
}

test('engine damage and a front puncture slow acceleration, weaken braking, and pull the car',t=>{
  damageCanvas(t)
  const clean=environment('Clean test car')
  const damage=damageWorld((_p,_d,length)=>length)
  const worn=environment('Worn test car',{damage})
  t.after(()=>{clean.api.dispose();worn.api.dispose()})
  const spec=library.fleet[0]
  const flat=damage.trace(V(-5,spec.radius,spec.frontZ),V(1,0,0),10)
  assert.equal(flat.part,'frontLeft')
  flat.hit({kind:'bullet',damage:16})
  const hood=damage.trace(V(0,spec.height*.3,-8),V(0,0,1),10)
  assert.equal(hood.part,'engine')
  hood.hit({kind:'bullet',damage:42})

  for(const {api} of [clean,worn])api.near().fn()
  for(let i=0;i<120;i++)for(const {step} of [clean,worn])step(['KeyW'])
  const before=clean.api.state.speed,damagedSpeed=worn.api.state.speed
  assert(damagedSpeed>0&&damagedSpeed<before*.8)
  assert.equal(clean.api.state.yaw,0)
  assert(worn.api.state.yaw<-.1)
  for(let i=0;i<8;i++)for(const {step} of [clean,worn])step(['Space'])
  assert(before-clean.api.state.speed>damagedSpeed-worn.api.state.speed)
})

for(const [level,kit] of [[0,library],[431.8,left]])test('a parked car keeps damage when borrowed and stays wrecked after exit at '+level+' m',t=>{
  damageCanvas(t)
  const fixed={x:6,y:level,z:-50,yaw:0,width:2.8,length:6,key:'lot:damage',label:'P04',fixed:true,model:'ioniq5'}
  const damage=damageWorld((_p,_d,length)=>length)
  const city=environment('Parked damage test '+level,{damage,kit,height:()=>level,layers:{'driving-scene':{
    slots:()=>[fixed],covered:()=>0,parking:()=>false
  }}})
  t.after(()=>city.api.dispose())
  city.ctx.terrain.land=()=>level
  Object.assign(city.player,{y:level+110,seated:true})
  city.api.idle(1/60)
  assert.equal(city.bodies.has(fixed.key),false)
  const hit=damage.trace(V(fixed.x,level+110,fixed.z),V(0,-1,0),110)
  assert.equal(hit.part,'roof')
  hit.hit({kind:'bullet',damage:22})
  city.api.idle(1/60)
  const parked=city.world.children.find(v=>v.name.endsWith(' / parked')&&v.count)
  assert(parked.geometry.attributes.paint.getW(0)>1)

  Object.assign(city.player,{x:8.6,y:level,z:fixed.z,seated:false})
  city.api.idle(1/60)
  city.api.near().fn()
  const car=city.bodies.get('borrowed-0')
  assert.equal(city.api.state.damage,'damaged')
  const motor=city.world.children.find(v=>v.position.distanceTo(car.position)<.1&&v.userData.state?.paint)
  assert(motor.userData.state.paint.value.w>1)
  damage.blast({kind:'shell',position:V().copy(car.position).add(V(0,.73,0)),radius:2,damage:220})
  for(let i=0;i<175;i++)city.step(['KeyW'])
  assert.equal(city.api.state.speed,0)
  assert.equal(city.api.state.damage,'wreck')
  assert(city.ctx.focus.end())
  assert.equal(city.bodies.get(car.id),car)
  assert.equal(city.api.near(),undefined)
  assert(Math.hypot(city.player.x-car.position.x,city.player.z-car.position.z)>1.9)
})

test('a fast impact into a wall damages the driver’s car',t=>{
  damageCanvas(t)
  const damage=damageWorld((_p,_d,length)=>length)
  const {api,ctx,step}=environment('Wall impact test',{damage})
  t.after(()=>api.dispose())
  const move=ctx.physics.move
  ctx.physics.move=(p,x,z,r,h,step,kind)=>kind==='ground'&&p.z+z< -25?true:move(p,x,z,r,h,step,kind)
  api.near().fn()
  for(let i=0;i<360&&!api.state.damage;i++)step(['KeyW'])
  assert(api.state.damage)
  assert.equal(api.state.impacts,1)
})


test('calling a replacement clears the delivered car’s damage',t=>{
  damageCanvas(t)
  const damage=damageWorld((_p,_d,length)=>length)
  const {api,ctx,bodies}=environment('Replacement test',{damage})
  t.after(()=>api.dispose())
  api.actions()[0].run()
  const car=bodies.get('delivery')
  assert(car)
  damage.blast({kind:'shell',position:V().copy(car.position).add(V(0,.73,0)),radius:2,damage:60})
  api.near().fn()
  assert.equal(api.state.damage,'damaged')
  assert(ctx.focus.end())
  api.actions()[0].run()
  api.near().fn()
  assert.equal(api.state.damage,null)
})

test('a driver hitting a parked car damages both cars',t=>{
  damageCanvas(t)
  const fixed={x:0,y:0,z:-21,yaw:0,width:2.8,length:6,key:'lot:impact',label:'P05',fixed:true,model:'ioniq5'}
  const damage=damageWorld((_p,_d,length)=>length)
  const city=environment('Parked collision test',{damage,layers:{'driving-scene':{
    slots:()=>[fixed],covered:()=>0,parking:()=>false
  }}})
  t.after(()=>city.api.dispose())
  const {api,ctx,bodies,step}=city
  const move=ctx.physics.move
  ctx.physics.move=(p,x,z,r,h,step,kind)=>{
    const target=bodies.get(fixed.key)
    if(kind==='ground'&&target&&p.z+z<target.position.z+target.spec.length-.04)return true
    return move(p,x,z,r,h,step,kind)
  }
  api.near().fn()
  for(let i=0;i<360&&!api.state.damage;i++)step(['KeyW'])
  assert(api.state.damage)
  assert(bodies.has(fixed.key))
  const parked=city.world.children.find(v=>v.name.endsWith(' / parked')&&v.count)
  assert(parked.geometry.attributes.paint.getW(0)>1)
})

test('panel strikes stay anchored to the actual painted door as the driver moves',t=>{
  damageCanvas(t)
  const damage=damageWorld((_p,_d,length)=>length)
  const {api,world,bodies,step}=environment('Moving door',{damage})
  t.after(()=>api.dispose())
  const car=bodies.get('ride-4')
  const part=damage.trace(V(5,.64,0),V(-1,0,0),8)
  assert.equal(part.part,'body')
  part.hit({kind:'bullet',damage:22})
  api.idle(1/60)
  const marks=world.getObjectByName('Panel strikes')
  assert.equal(marks?.count,1)
  const location=()=>V().fromArray(marks.instanceMatrix.array,12)
  const before=location()
  assert.ok(Math.abs(before.x-car.spec.width/2)<.14)
  assert.ok(Math.abs(before.y-.64)<.06)
  api.near().fn()
  for(let i=0;i<90;i++)step(['KeyW'])
  const shift=location().sub(before)
  assert.ok(shift.z< -1)
  assert.ok(Math.abs(shift.z-car.position.z)<.18)
  assert.equal(marks.count,1)
})

test('a speeding car rams street fixtures with vehicle mass while losing partial speed',t=>{
  damageCanvas(t)
  const rams=[]
  let knocked=false
  const damage=damageWorld((_p,_d,length)=>length,event=>{
    if(event.kind!=='ram')return false
    rams.push(event)
    if(!knocked&&event.position.z<-8&&Math.abs(event.speed)>10){
      knocked=true
      return true
    }
    return false
  })
  const {api,step}=environment('Ramming test',{damage})
  t.after(()=>api.dispose())
  api.near().fn()
  for(let i=0;i<140;i++)step(['KeyW'])
  assert(rams.length>0)
  assert(rams.every(r=>r.mass>=1400))
  assert.equal(knocked,true)
  assert.equal(api.state.impacts,1)
  assert(api.state.speed>5,'car shears through the toppled fixture with reduced speed')
})

test('boarding a summoned car clears its delivery priority after exiting',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:mockCanvas}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document)
  const city=environment('Dispatch priority')
  t.after(()=>city.api.dispose())
  city.api.actions()[0].run()
  const delivered=city.api.near()
  assert.equal(delivered.priority,12)
  assert.equal(delivered.fn(),true)
  assert.equal(city.ctx.focus.end('leave'),true)
  const parked=city.api.near()
  assert.match(parked.text,/IONIQ 5/)
  assert.equal(parked.priority,undefined)
})
