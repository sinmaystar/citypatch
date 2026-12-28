import assert from 'node:assert/strict'
import {test} from 'node:test'
import {bearing,delta,V} from '../../src/engine/math.js'
import {memory,runFlight} from './support.mjs'

function panel(runtime,width){
 const captions=[]
 const brush=new Proxy({
   createLinearGradient:()=>({addColorStop(){}}),
   measureText:s=>({width:String(s).length*9}),
   fillText:s=>captions.push(String(s))
 },{get:(panel,key)=>panel[key]??(()=>{})})
 runtime.current.draw(brush,width,560)
 return captions
}

test('the flight instruments show weapons only on patrol',()=>{
 const session=runFlight(),{runtime,step,move}=session
 step('KeyE')
 move(4,'KeyW')
 for(const armed of [false,true,false]){
  if(armed!==session.flight.armed){step('KeyX');step()}
  for(const width of [454,1280]){
   const text=panel(runtime,width).join(' ')
   assert.match(text,/km\/h/)
   if(armed)assert.match(text,/导弹.*机炮/)
   else{
    assert.match(text,/自由飞行/)
    assert.doesNotMatch(text+runtime.current.keys,/导弹|机炮|生命|干扰|武器|投放|击落/)
   }
  }
 }
})

function warningPanel(runtime,seconds,width){
 const captions=panel(runtime,width)
 assert.ok(captions.some(s=>s.includes('来袭')&&s.endsWith(seconds.toFixed(1))),captions.join(' / '))
}

for(const hz of [20,60,90]){
 test('patrol completes every wave, counters both shields and lands at '+hz+' Hz',()=>{
  const session=runFlight({hz}),{runtime,step,move,player,progress,camera}=session
  assert.match(runtime.near().text,/驾驶/)
  step('KeyE')
  assert.equal(session.flight.active,'Lead')
  step('KeyX','KeyW')
  let shield=false,counters=0,minGap=Infinity,bank=0,warning=false
  for(let i=0;i<hz*79&&session.flight.wave!==4;i++){
    const a=session.flight,where=a.position
    if(a.warning){
      assert.equal(a.flare,0,'The incoming warning has an available countermeasure')
      if(!warning)for(const width of [640,1220])warningPanel(runtime,a.incoming,width)
      warning=true
    }else warning=false
    if(a.tracked?.shield)shield=true
    const q=a.shield&&a.incoming<1&&!a.flare
    if(q)counters++
    const turn=a.tracked?delta(a.yaw,bearing(where,a.tracked.position)):0
    for(const target of a.targets)minGap=Math.min(minGap,V().copy(where).distanceTo(target.position))
    step('KeyK',q&&'KeyQ',Math.abs(turn)>.428&&(turn>0?'KeyD':'KeyA'),!a.tracked?.shield&&a.wave===3&&'KeyJ')
    bank=Math.max(bank,Math.abs(session.flight.bank))
    assert.ok(Number.isFinite(camera.position.length()+camera.fov+V().copy(player).length()))
  }
  assert.equal(session.flight.wave,4)
  assert.equal(session.flight.score,4)
  assert.ok(shield&&counters>=2&&minGap>=12&&bank>.5)
  assert.equal(progress.read().kills,4)
  assert.equal(progress.read().sorties,1)
  assert.equal(session.coins,675)
  console.log({hz,coins:session.coins,seconds:+session.time.toFixed(2),counters,minGap,bank:+bank.toFixed(2)})
  assert.equal(session.flight.armed,false)
  const ammo=session.flight.missiles,queries=session.targetQueries
  move(.5,'KeyK','KeyJ','KeyQ','KeyG')
  assert.equal(session.targetQueries,queries)
  assert.equal(session.flight.missiles,ammo)
  assert.equal(session.flight.gunTemp,0)
  assert.equal(session.flight.flare,0)
  assert.equal(session.flight.tracked,null)
  assert.equal(runtime.current.buttons.Mouse0,undefined)
  step('KeyC')
  step('KeyE')
  let aligned=false
  for(let j=0;j<80&&session.flight.mode!=='park';j++){
    move(.2)
    if(panel(runtime,1220).some(s=>s.includes('对正跑道')))aligned=true
  }
  assert.ok(aligned)
  assert.equal(session.flight.mode,'park')
  assert.equal(session.flight.missiles,4)
  assert.equal(session.flight.nose,true)
  assert.equal(session.flight.armed,false)
  step('KeyE')
  assert.equal(runtime.id,undefined)
  assert.ok(Math.abs(player.y-4.5)<.01)
  assert.equal(session.hero.parent,session.scene)
 })
}

test('a stalled attack loses the aircraft and keeps the previous sortie record',()=>{
 const storage=memory()
 storage.setItem('citypatch:city:test-flight:v2:plugin:flight',JSON.stringify({kills:4,sorties:1,bestSeconds:41,paidKills:4}))
 const session=runFlight({storage}),{move,step,player,progress,runtime}=session
 step('KeyE')
 step('KeyX','KeyW')
 move(27,'KeyJ','KeyK')
 assert.ok(session.flight.score<3)
 for(let i=0;i<5400&&runtime.id;i++)step('KeyJ','KeyK')
 assert.equal(runtime.id,undefined)
 assert.ok(player.down)
 move(4)
 assert.equal(player.hp,100)
 const record=progress.read()
 assert.equal(record.sorties,1)
 assert.equal(record.bestSeconds,41)
 assert.equal(record.paidKills,4)
 assert.ok(record.kills>=4)
 assert.equal(session.coins,0)
 assert.ok(session.flight.planes.every(v=>v.mode==='park'))
})

test('a repeat patrol breaks both shields by boosting and banking without a countermeasure',()=>{
 const storage=memory()
 const key='citypatch:city:test-flight:v2:plugin:flight'
 storage.setItem(key,JSON.stringify({kills:4,sorties:1,bestSeconds:41,paidKills:4}))
 const session=runFlight({storage}),{step,progress,runtime,player}=session
 step('KeyE')
 step('KeyX','KeyW')
 let dodge=false,shields=0
 for(let i=0;i<60*72&&runtime.id&&session.flight.wave!==4;i++){
  const v=session.flight
  const turn=v.tracked?delta(v.yaw,bearing(v.position,v.tracked.position)):0
  if(v.warning&&v.incoming<.7)dodge=true
  step('KeyK',dodge&&'ShiftLeft',dodge?'KeyA':Math.abs(turn)>.44&&(turn>0?'KeyD':'KeyA'),
    v.wave===3&&!v.tracked?.shield&&'KeyJ')
  const next=session.flight
  if(dodge&&!next.warning){
   dodge=false
   if(v.shield&&!next.tracked?.shield)shields++
  }
 }
 assert.equal(session.flight.score,4)
 assert.equal(player.hp,player.maxHp)
 assert.ok(session.flight.clean&&shields>=2)
 assert.equal(progress.read().sorties,2)
 assert.ok([180,260].includes(session.coins))
 step('KeyX')
 assert.equal(session.flight.wave,1)
 assert.equal(session.flight.score,0)
 assert.equal(session.flight.targets.length,1)
 assert.equal(progress.read().sorties,2)
})
