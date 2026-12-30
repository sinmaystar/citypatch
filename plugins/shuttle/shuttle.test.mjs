import assert from 'node:assert/strict'
import {test} from 'node:test'
import {PerspectiveCamera,Vector3} from 'three'
import {shuttleSDK} from '../../test/support/shuttle-sdk.js'
import {create} from './index.js'
import {advance,board,cycle,direction,select,start,tick,viewpoint} from './ride.js'
import {observer,sit,turn} from './view.js'

const codes=['north','depot','plaza','south']
const names=codes.map(id=>({id,name:id.toUpperCase()}))
function schedule(){
  function leg(codes){
    return codes.map((code,i)=>({
      code,at:11+65*i,depart:32+65*i,distance:620*i,side:1,
      wait:{x:i*620,y:13,z:2.65,yaw:2.73,pitch:-.1},
      view:code==='plaza'?{x:1234,y:14,z:2,yaw:-1,pitch:.01,fov:14,second:130}:null
    }))
  }
  const outward=leg(codes),inward=leg([...codes].reverse())
  return {
    outward,inward,door:-.58,released:0,
    follow(forward,second,cabin){
      const line=forward?outward:inward
      const k=Math.max(0,line.findLastIndex(q=>second>=q.at)),q=line[k]
      const stop=second>=q.at&&second<=q.depart?q.code:null
      const distance=q.distance+Math.max(0,(second-q.depart)/44)*620
      return {distance,stop,x:distance,y:12,z:0,yaw:0,roll:0,slope:0,
        aperture:cabin&&stop?1:0,speed:stop?0:14}
    },
    release(){this.released++}
  }
}

function run(r,seconds,inspect=()=>{}){
  for(let n=0;n<Math.round(seconds*20);n++){
    const event=tick(r,.05)
    inspect(event,r)
  }
}

test('each entrance points along the line and the last station turns back',()=>{
  for(const code of codes)for(const gate of ['a','b']){
    const line=schedule()
    const r=start(line,code,gate)
    assert.equal(r.current.code,code)
    assert.ok(r.next)
    assert.equal(r.forward,code==='north'||(gate==='a'&&code!=='south'))
    const reversible=!['north','south'].includes(code)
    const old=r.forward
    assert.equal(direction(r),reversible)
    assert.equal(r.forward,reversible?!old:old)
    cycle(r)
    assert.notEqual(r.gate,gate)
    run(r,55)
    assert.equal(r.pose,null)
    assert.ok(line.released>0)
    assert.equal(board(r),true)
    assert.equal(board(r),false)
    assert.equal(direction(r),false)
    run(r,5.9)
    assert.equal(r.phase,'riding')
    assert.equal(r.ride,0)
    assert.equal(r.pose.aperture,1)
  }
  assert.throws(()=>start(schedule(),'unknown','a'),RangeError)
})

test('zooms from the station only, opens to board and reverses at the terminus',()=>{
  const r=start(schedule(),'plaza','a')
  assert.ok(viewpoint(r))
  run(r,1)
  assert.ok(r.second<r.current.view.second)
  assert.ok(board(r))
  assert.equal(r.lens,false)
  let boarded=0
  run(r,6,e=>{if(e.start)boarded++})
  assert.equal(boarded,1)
  assert.equal(viewpoint(r),false)
  cycle(r)
  cycle(r)
  const arrivals=[],totals=[]
  run(r,18,e=>{
    if(e.arrived)arrivals.push(e.arrived)
    if(e.alighted)totals.push(e.trip)
  })
  assert.deepEqual(arrivals,['south'])
  assert.deepEqual(totals,[620])
  assert.equal(r.current.code,'south')
  assert.equal(r.forward,false)
  assert.equal(r.next.code,'plaza')
  assert.equal(r.phase,'platform')
})

test('a skip to a selected stop counts each metre once, with a second trip still possible',()=>{
  const r=start(schedule(),'north','a')
  board(r)
  run(r,5.9)
  select(r)
  assert.equal(r.calls[r.selected].code,'plaza')
  advance(r,false)
  advance(r,false)
  const events=[]
  let metres=0
  const inspect=e=>{
    if(e.metres)metres+=e.metres
    if(e.alighted)events.push([e.alighted,e.trip])
  }
  run(r,3,inspect)
  assert.equal(r.phase,'riding')
  assert.equal(r.current.code,'plaza')
  assert.equal(r.fade,0)
  assert.equal(r.pose.aperture,1)
  advance(r,true)
  run(r,4,inspect)
  assert.deepEqual(events,[['plaza',1240]])
  assert.equal(r.phase,'platform')
  assert.equal(direction(r),true)
  board(r)
  run(r,12,inspect)
  advance(r,true)
  run(r,6,inspect)
  assert.deepEqual(events,[['plaza',1240],['depot',620]])
  assert.ok(Math.abs(metres-1860)<1e-6)
})

test('standing clears hanging grips and the express stop faces the opening side',()=>{
  for(const side of [-1,1])for(const aspect of [16/9,390/844]){
    const r=start(schedule(),'north','a')
    const player={},input={keys:new Set()}
    const eye=observer({player,avatar:{pose(q){Object.assign(player,q)}},camera:{cut(){}},stage:{refresh(){}}})
    const view=new PerspectiveCamera(60,aspect)
    const frames=n=>{
      for(let i=0;i<n;i++){
        tick(r,.05)
        eye.place(r,input,.05)
        eye.camera(view)
      }
    }
    frames(1)
    board(r)
    frames(136)
    assert.equal(r.phase,'riding')
    r.v=.16*side
    sit(r)
    turn(r)
    frames(34)
    assert.ok(Math.abs(r.v)>.62)
    sit(r)
    frames(24)
    assert.ok(Math.abs(r.v)<.07,'Standing should finish in the aisle')
    select(r)
    const destination=r.calls[r.selected]
    destination.side=side
    advance(r,false)
    frames(55)
    assert.equal(r.current,destination)
    assert.ok(Math.abs(r.u-r.line.door)<.01&&Math.abs(r.v)<.04)
    const heading=view.getWorldDirection(new Vector3())
    assert.ok(heading.z*side>.97,'Face the correct door')
    assert.ok(Math.abs(heading.x)<.04)
  }
})

test('boarding, walking, seating and turning keep the eye in local space across a banked curve',()=>{
  const r=start(schedule(),'plaza','a')
  const player={}
  const eye=observer({player,avatar:{pose(p){Object.assign(player,p)}},camera:{cut(){}},stage:{refresh(){}}})
  const view=new PerspectiveCamera(60,16/9)
  const input={keys:new Set()}
  const frame=(dt=.05)=>{
    tick(r,dt)
    eye.place(r,input,dt)
    eye.camera(view)
    assert.ok(Number.isFinite(view.position.length()))
    assert.ok(Math.abs(view.quaternion.length()-1)<1e-6)
  }
  frame()
  assert.ok(viewpoint(r))
  frame()
  assert.equal(view.fov,14)
  board(r)
  input.keys.add('KeyW')
  for(let n=0;n<200;n++)frame()
  assert.ok(r.u<=2.81&&r.u>2.8)
  input.keys.clear()
  sit(r)
  for(let n=0;n<24;n++)frame()
  assert.ok(r.sit>.99&&r.v>.63)
  const seated=view.position.y
  input.keys.add('KeyD')
  for(let n=0;n<24;n++)frame()
  assert.ok(!r.seated&&r.sit<.01)
  assert.ok(view.position.y>seated+.43)
  input.keys.clear()
  turn(r)
  for(let n=0;n<22;n++)frame()
  assert.ok(Math.abs(player.yaw-Math.PI)<1e-4)
  const before=player.yaw
  Object.assign(r.pose,{yaw:.171,roll:.035,slope:.011})
  eye.place(r,input,0)
  assert.ok(Math.abs(before-player.yaw-.171)<.001)
  eye.camera(view)
  assert.ok(Math.abs(view.quaternion.length()-1)<1e-6)
})

function setup(){
  const line=schedule()
  const sdk=shuttleSDK({layer:{guideway:line},config:{stations:names},position:new Vector3(0,0,0)})
  const {ctx}=sdk
  ctx.sites=codes.flatMap((code,i)=>['a','b'].map((g,n)=>({
    id:code+'-'+g,name:code,x:i*620,z:n*24,y:0,radius:3,yaw:0
  })))
  ctx.t=(key,opts)=>key+(opts?.name??'')
  ctx.camera.cut=()=>{}
  ctx.stage.refresh=()=>{}
  ctx.stage.shelter=live=>{sdk.inside=live}
  return sdk
}

test('platform focus, picture persistence and a normal street exit without boarding',()=>{
  const sdk=setup(),ride=sdk.use(create)
  assert.equal(ride.eye(sdk.state.camera),false)
  assert.ok(ride.near().fn())
  assert.ok(!sdk.state.visible)
  sdk.input.taps.add('KeyJ')
  sdk.input.taps.add('KeyR')
  sdk.step()
  assert.equal(ride.state.gate,'b')
  assert.ok(ride.record().photographed)
  assert.ok(ride.near().fn())
  assert.equal(sdk.inside,false)
  assert.ok(sdk.state.visible)
  assert.equal(sdk.state.position.z,24)
  assert.equal(ride.record().trips,0)
  assert.equal(ride.state,null)
  assert.ok(sdk.record.window.src)
  sdk.state.position.y=13
  assert.equal(ride.near(),undefined)
  ride.dispose()
})

test('a hidden station prompt still accepts the street command',()=>{
  const sdk=setup(),ride=sdk.use(create)
  assert.ok(ride.near().fn())
  sdk.input.taps.add('KeyC')
  assert.equal(sdk.step(),true)
  assert.equal(ride.near(),undefined)
  sdk.input.taps.add('KeyE')
  assert.equal(sdk.step(),false)
  assert.ok(sdk.state.visible)
  assert.equal(ride.state,null)
  ride.dispose()
})

test('fail before taking focus if a line has an unlabelled stop or missing street exit',()=>{
  const sdk=setup()
  sdk.ctx.sites.pop()
  assert.throws(()=>sdk.use(create),/Missing street exit/)
  sdk.ctx.config.stations=names.slice(1)
  assert.throws(()=>sdk.use(create),/Missing station name/)
})
