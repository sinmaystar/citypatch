import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {assets,check} from './build.mjs'
import {damageWorld} from '../../src/engine/damage.js'
import {create} from './index.js'

const dt=1/60
const approximate=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} vs ${expected}`)

function world({damage,config={},placements=[{id:0,kind:'bike',x:0,z:0,yaw:0}],
  saves={},touch=false,clearance=6,boarding=false}={}){
  const scene=new Group(),calls=[],events=[],messages=[]
  const player={x:1.63,y:0,z:0,yaw:0,pitch:0,grounded:true,swimming:false}
  const colliders=new Set()
  const zero=()=>0,noop=()=>{}
  let active=false,time=0,dismount=true,blocked=false
  const ctx={
    config,touch,settings:{},assets:{bike:'/bike.webp',moto:'/moto.webp'},
    get available(){return !active},
    get time(){return time},
    get player(){return Object.freeze({...player})},
    focus:{
      get owns(){return active},
      start(v){
        if(active||!instance.enter(v))return false
        active=true
        return true
      },
      end(reason='leave'){
        if(!active||instance.exit(reason)===false)return false
        active=false
        calls.push('unseat avatar')
        return true
      }
    },
    notify:text=>messages.push(text),
    avatar:{
      outfit:()=>({token:Symbol(),remove(){}}),
      settle:noop,
      pose({position,...pose}){
        if(position)Object.assign(player,{...position})
        Object.assign(player,pose)
      },
      seat(parent,pose){
        const approach={...player}
        calls.push({parent,pose})
        return {get crossing(){return boarding},cancel(){Object.assign(player,approach);return true}}
      },
    },
    camera:{cut:noop},
    physics:{
      damage,
      move(point,dx,dz,r,h,step,kind){
        if(dx||dz){
          assert.ok([...colliders].some(c=>c.position===point),'move uses the registered collider vector')
          assert.equal(kind,'ground','dry road rules also restrict cycles')
        }
        point.x+=dx
        point.z+=dz
        return false
      },
      contact:body=>body,
      clearance:()=>clearance
    },
    roads:{nearest:()=>null},
    terrain:{
      bounds:{west:-200,east:200,north:-200,south:200},
      ground:zero,height:zero,land:zero,inside:()=>false
    },
    stage:{
      add(object){scene.add(object)},
      remove(object){scene.remove(object)},
      burst:noop,plume:noop
    },
    vehicles:{
      placements,
      add(body){
        const collider={...body}
        colliders.add(collider)
        return {
          update(value){Object.assign(collider,value)},
          remove(){colliders.delete(collider)},
          blocked(){return blocked},
          dismount(){if(dismount)return collider.position.clone().add(new Vector3(1.18,0,0))}
        }
      },
      nearby:()=>[...colliders].map(({position})=>({position:position.clone()}))
    },
    navigation:{mark:noop,clear:noop,waypoint:null},
    save:{
      read:()=>structuredClone(saves.record??{}),
      write(value){saves.record=structuredClone(value);return true}
    },
    sound:cue=>calls.push(cue),
    events:{emit:(topic,data)=>events.push({topic,data:{...data}})}
  }
  const instance=create(ctx)
  function drive(frames,keys=[],stick={}){
    const input={keys:new Set(keys),taps:new Set(),mx:0,mz:0,...stick}
    for(let i=0;i<frames;i++){
      time+=dt
      instance.update(dt,input)
    }
  }
  return {instance,player,scene,calls,events,messages,saves,colliders,drive,
    elapse:seconds=>{time+=seconds},finishBoarding:()=>{boarding=false},blockWalk:()=>{dismount=false},openWalk:()=>{dismount=true},blockRoad:()=>{blocked=true}}
}

const course=[
  ['accelerate',90,['KeyW']],
  ['steer',30,['KeyW','KeyD']],
  ['boost',60,['KeyW','ShiftLeft']],
  ['brake',75,['Space']],
  ['reverse',45,['KeyS']]
]
const reference={
  bike:[
    [8.85,0,-6.71125,0,0],
    [10.8,1.7371603695739473,-11.35630253533672,.7504524713615758,-.32449120743926674],
    [14.688,12.401788387248724,-20.07443739957757,.8955942574048387,-.00018765844738845704],
    [0,17.259453739288414,-23.96422862945423,.8955966924417343,-2.6542505301839175e-9],
    [-3.7,15.975027437360698,-22.93572101692956,.8955966924410663,-3.1123127940324817e-12]
  ],
  moto:[
    [25.5,0,-19.3375,0,0],
    [28,4.087626478673961,-32.25180881619641,.6678030509953086,-.4608159158900829],
    [38.08,29.633743405590575,-57.55769824874972,.7992844336462649,-.0002664972033918915],
    [0,45.64932260021549,-73.13448861684864,.7992866325611053,-3.842779978319157e-9],
    [-6,43.14688765494498,-70.70061583755215,.7992866325611053,-4.514267674903797e-12]
  ]
}

for(const [kind,expected] of Object.entries(reference)){
  test(kind+' follows the original acceleration, steering, lean, boost, brake and reverse curves',()=>{
    const w=world({placements:[{kind,id:7,x:0,z:0,yaw:0}]})
    const {instance,player,calls}=w
    assert.equal(instance.destinations[0].id,'ride-7')
    assert.match(instance.near().text,/骑/)
    assert.equal(instance.near().fn(),true)
    assert.equal(instance.near().text,'下车')
    assert.match(instance.keys,kind==='bike'?/W 蹬车　 S 后退/:/油门与倒车/)
    assert.ok(calls.find(call=>call.parent)?.pose?.contacts?.hands?.every(hand=>hand.isVector3))
    const [model]=w.scene.children
    for(const [i,[phase,frames,keys]] of course.entries()){
      w.drive(frames,keys)
      const actual=[instance.state.speed,player.x,player.z,-model.rotation.y,model.rotation.z]
      actual.forEach((value,j)=>approximate(value,expected[i][j]))
      if(phase==='boost')assert.equal(instance.roadSound().boost,true)
      if(phase==='brake')assert.equal(instance.status(),'0 km/h')
    }
    assert.equal(instance.near().fn(),true)
    assert.match(instance.near().text,/骑/)
    assert.equal(instance.roadSound(),undefined)
  })
}

test('mounting holds the vehicle still, and cancelling returns to the original standing point',()=>{
  const w=world({boarding:true,touch:true})
  const {instance,player,saves}=w
  const start={x:player.x,y:player.y,z:player.z}
  assert.equal(instance.near().fn(),true)
  assert.equal(instance.status(),'正在上车…')
  assert.deepEqual(instance.buttons,{KeyE:'取消'})
  w.drive(28,['KeyW'],{mx:.4,mz:1})
  assert.deepEqual(instance.state,{kind:'bike',speed:0,trip:0})
  w.blockWalk()
  assert.equal(instance.near().fn(),true)
  assert.deepEqual({x:player.x,y:player.y,z:player.z},start)
  assert.equal(saves.record,undefined)

  assert.equal(instance.near().fn(),true)
  w.finishBoarding()
  w.drive(28,['KeyW'],{mx:.4})
  assert.equal(instance.near().text,'下车')
  assert.ok(instance.state.speed>2)
  assert.ok(instance.state.trip>0)
})

test('a dismounted rider can immediately remount even at a shared interaction point',()=>{
  for(const kind of ['bike','moto']){
    const {instance,player,elapse}=world({placements:[{id:0,kind,x:0,z:0,yaw:0}]})
    const priority=()=>instance.near()?.priority??0
    assert.equal(priority(),0)
    assert(instance.near().fn())
    assert(instance.near().fn())
    assert(priority()>0,'The saddle should take precedence over other ordinary interactions')
    assert.match(instance.near().text,/^骑/)
    player.z+=1.3
    assert.equal(priority(),0,'A step away must release the prompt')
    player.z-=1.3
    assert(instance.near().fn())
    assert(instance.near().fn())
    assert(priority()>0)
    elapse(6)
    assert.equal(priority(),0,'Do not obstruct a nearby point of interest')
    assert(instance.near().fn())
    assert(instance.near().fn())
    instance.reset()
    assert.equal(priority(),0)
  }
})

test('touch steering, camera clearance, collision, and safe dismount work through the same controls',()=>{
  const w=world({touch:true,clearance:2})
  const {instance,player,calls}=w
  instance.near().fn()
  assert.deepEqual(instance.buttons,{KeyE:'下车',Space:'刹车',ShiftLeft:'加速'})
  const camera=new PerspectiveCamera(65,.5,.1,100)
  assert.equal(instance.eye(camera,1/60),true)
  assert.ok(camera.position.z<2.01)
  assert.ok(camera.position.z>1)
  w.drive(60,[],{mz:1,mx:1})
  assert.ok(player.x>0&&player.z<0)
  assert.ok(instance.state.speed>0)
  const old={...player}
  w.blockRoad()
  w.drive(1,[],{mz:1})
  assert.equal(player.x,old.x)
  assert.equal(player.z,old.z)
  w.drive(45,['Space'])
  assert.equal(instance.status(),'0 km/h')
  w.blockWalk()
  assert.equal(instance.near().fn(),false)
  assert.equal(instance.near().text,'下车')
  assert.match(w.messages.at(-1),/空地/)
  w.openWalk()
  assert.equal(instance.near().fn(),true)
  assert.ok(calls.includes('unseat avatar'))
  assert.equal(instance.eye(camera,1/60),false)
  assert.deepEqual(instance.buttons,{})
  assert.match(instance.near().text,/自行车/)
})

test('delivery cards opt in and reuse a vehicle while keeping original map entry IDs',()=>{
  const placements=[
    {id:0,kind:'car',x:80,z:0,yaw:0},
    {id:2,kind:'bike',x:90,z:0,yaw:0},
    {id:7,kind:'moto',x:105,z:0,yaw:0}
  ]
  const walk=world({placements})
  assert.deepEqual(walk.instance.actions(),[])
  const w=world({placements,config:{dispatch:true},touch:true})
  const {instance}=w
  assert.deepEqual(instance.destinations.map(r=>r.id),['ride-2','ride-7'])
  const entries=Object.fromEntries(instance.actions().map(card=>[card.code,card]))
  assert.equal(entries.Digit7.image,'/bike.webp')
  assert.equal(entries.Digit6.image,'/moto.webp')
  entries.Digit6.run()
  assert.match(w.messages.at(-1),/摩托车 已到/)
  assert.match(instance.near().text,/驾驶摩托车/)
  const count=w.scene.children.length
  entries.Digit6.run()
  assert.equal(w.scene.children.length,count)
  entries.Digit7.run()
  assert.deepEqual([...w.colliders].map(c=>c.id),[2,7,'moto-dispatch','bike-dispatch'])
  assert.match(instance.near().text,/驾驶自行车/)
  assert.deepEqual(instance.destinations.map(r=>r.id),['ride-2','ride-7'])
  assert.equal(instance.near().fn(),true)
  assert.equal(instance.body.id,'bike-dispatch')
  assert.equal(w.events.length,0)
  instance.near().fn()
  instance.dispose()
  assert.equal(w.colliders.size,0)
  assert.equal(w.scene.children.length,0)
})

test('mileage survives a new instance, counts physical travel, and stays in its own save',()=>{
  const w=world()
  w.instance.near().fn()
  w.drive(60,['KeyW'])
  assert.equal(w.saves.record,undefined)
  w.instance.flush()
  assert.ok(w.saves.record.bike.metres>2.9)
  w.drive(30,['KeyW'])
  w.instance.near().fn()
  const recorded=w.saves.record.bike
  approximate(recorded.metres,6.71125)
  assert.equal(recorded.trips,1)
  assert.equal(recorded.longest,recorded.metres)
  assert.match(w.instance.summary(),/自行车 7 米/)
  const distance=w.events.filter(e=>e.topic==='travel.distance')
  assert.ok(distance.every(e=>e.data.mode==='cycle'&&e.data.metres>0))
  approximate(distance.reduce((n,e)=>n+e.data.metres,0),recorded.metres)
  const trip=w.events.filter(e=>e.topic==='travel.ride')
  assert.deepEqual(trip,[{topic:'travel.ride',data:{mode:'cycle',metres:recorded.metres}}])
  const reload=world({saves:w.saves})
  assert.deepEqual(reload.instance.record().bike,recorded)
  assert.equal(reload.instance.record().moto.metres,0)
  const another=world()
  assert.equal(another.instance.record().bike.metres,0)
})

test('city placement and dispatch asset requirements stay in the build hook',()=>{
  assert.throws(()=>check({map:{vehicles:[{kind:'car'}]}}),/bike or moto placement/)
  assert.doesNotThrow(()=>check({map:{vehicles:[{kind:'moto'}]}}))
  assert.equal(assets({config:{},asset:()=>assert.fail('parked bikes need no dispatch thumbnail')}),undefined)
  assert.deepEqual(assets({config:{dispatch:true},asset(name,bytes,type){
    assert.equal(type,'image/webp')
    assert.equal(bytes.subarray(8,12).toString(),'WEBP')
    return 'cache/'+name
  }}),{bike:'cache/bike.webp',moto:'cache/moto.webp'})
})

for(const kind of ['bike','moto'])test(kind+' hits pedestrians in its path but leaves those beside it unharmed',t=>{
  const damage=damageWorld((_p,_d,n)=>n)
  const path=new Vector3(0,0,-5),side=new Vector3(1.5,0,-5),hits=[]
  damage.register({
    each(visit){for(const p of [path,side])visit(p,p,0,[],'pedestrian')},
    receive(p,event){hits.push([p,event.kind])}
  })
  const {instance,drive,player}=world({damage,placements:[{kind,id:7,x:0,z:0,yaw:0}]})
  t.after(()=>instance.dispose())
  instance.near().fn()
  for(let i=0;i<100;i++){
    damage.step(dt)
    drive(1,['KeyW'])
  }
  assert.ok(player.z<path.z)
  assert.deepEqual(hits,[[path,'collision']])
})
