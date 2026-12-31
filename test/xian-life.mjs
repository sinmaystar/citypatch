import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {dir} from '../src/engine/math.js'
import {crowdBatch} from '../cities/xian/life/batch.js'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {installLife} from '../cities/xian/life/layout.js'
import {pedestrians} from '../cities/xian/life/flow.js'
import {gear} from '../cities/xian/life/props.js'
import {dress} from '../cities/xian/life/wardrobe.js'
import {pose} from '../cities/xian/life/pose.js'
import {screenFrame} from '../cities/xian/life/grasp.js'
import {layer} from '../cities/xian/layers/crowd-actors.js'
import {create} from '../plugins/encounters/index.js'
import settings from '../cities/xian/plugins/encounters.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const street=new Group()
const passengers=crowdBatch(street,32,undefined,5)
const carriage=Array.from({length:27},(_,i)=>Object.freeze({
  x:i%2,y:401,z:-i,yaw:.25,seed:i,style:[0,1,4,16][i%4],
  role:i%3?'seated':'commuter',seatHeight:.445,pitch:.014,bank:.06
}))
const eye=new Vector3(0,402,2)
passengers.draw(carriage,0,eye)
function visible(scene){
  const poses=[]
  for(const body of scene.children){
    if(!body.visible)continue
    assert.ok(body.layers.isEnabled(5)&&!body.layers.isEnabled(0))
    for(let i=0;i<body.count;i++){
      const matrix=new Matrix4()
      body.getMatrixAt(i,matrix)
      assert.ok(matrix.elements.every(Number.isFinite))
      poses.push(new Vector3().setFromMatrixPosition(matrix))
    }
  }
  return poses.sort((a,b)=>b.z-a.z)
}
const drawn=visible(street)
assert.equal(drawn.length,carriage.length)
for(const [i,point] of drawn.entries())assert.ok(point.distanceTo(carriage[i])<.001)
passengers.draw([],1,eye)
assert.equal(visible(street).length,0,'Passengers remain after the train leaves')
passengers.draw(carriage,2,eye)
assert.deepEqual(visible(street),drawn)
passengers.dispose()
assert.equal(street.children.length,0)
console.log('Xi’an standing and seated passengers, layers and departure')

const walkers=crowdBatch(street,5)
const slope=z=>401+.08*z
const walkerOnSlope={x:0,y:401,z:0,yaw:.45,seed:3,style:0,role:'commuter',speed:1.3,floorAt:(_,z)=>slope(z)}
for(let i=0;i<31;i++){
  walkerOnSlope.phase=i/31
  walkers.draw([walkerOnSlope],i/30,eye)
  const shade=street.children.find(mesh=>mesh.visible&&mesh.material.transparent)
  assert.equal(shade.count,3)
  for(let j=1;j<3;j++){
    const m=new Matrix4()
    shade.getMatrixAt(j,m)
    const [x,y,z]=new Vector3().setFromMatrixPosition(m).toArray()
    assert.ok(Math.hypot(x,z)<.8&&Math.abs(y-slope(z)-.026)<.002,'contact missed inclined ground')
    assert.ok(shade.instanceColor.getX(j)>=0&&shade.instanceColor.getX(j)<=1)
  }
}
walkers.draw([],2,eye)
assert.ok(street.children.every(mesh=>!mesh.visible))
walkers.dispose()
assert.equal(street.children.length,0)

// A pedestrian at the far entrance is only a few pixels wide. Keep the
// silhouette and a ground contact without a separate draw per outfit.
const distant=crowdBatch(street,6)
const across=[0,3,4,6,11,16].map((style,i)=>({
  x:i,y:401,z:-92,seed:1832+i*93,style,yaw:.1,speed:1.2,phase:.27
}))
distant.draw(across,0,eye)
const shown=street.children.filter(m=>m.visible)
const colour=shown.filter(m=>!m.material.transparent)
assert.equal(colour.reduce((n,m)=>n+m.count,0),across.length)
assert.ok(colour.reduce((n,m)=>n+m.geometry.index.count*m.count/3,0)<350*across.length)
assert.ok(shown.some(m=>m.material.transparent&&m.count>=across.length),'No contact across the avenue')
distant.dispose()
const props=gear(street,across.length)
props(across.map(a=>({...a,width:1,height:1,umbrella:true})),eye)
const umbrellas=street.children.filter(m=>m.visible)
assert.equal(umbrellas.reduce((n,m)=>n+m.count,0),across.length)
assert.ok(umbrellas.every(m=>!m.castShadow&&m.geometry.index.count/3<=40))
{
  const visitor={style:1,seed:18421,role:'visitor',x:0,y:410,z:0,yaw:0,speed:0,phase:0}
  const state=dress(visitor),rows=new Float32Array(224)
  function phone(t){
    pose(visitor,state,t,rows,0)
    const hand=new Matrix4().fromArray(rows,12*16)
    return new Vector3().setFromMatrixPosition(screenFrame(state.fitted)).applyMatrix4(hand)
  }
  const reading=phone(0)
  let previous=reading
  for(let i=1;i<=60;i++){
    visitor.photo=i<=30
    const hand=phone(i/60)
    assert.ok(hand.distanceTo(previous)<.04,'Phone jumped between poses')
    if(i===30)assert.ok(hand.y>reading.y+.22&&hand.z<-.31,'Visitor failed to frame the tower')
    previous=hand
  }
  assert.ok(previous.distanceTo(reading)<.045,'Phone remained raised')
}

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const layout=layoutSurface(bytes,survey)
const {data}=layout
const life=installLife(data)
const space=layout.createSpace(map)
assert.equal(life.stalls.length,9)
assert.deepEqual(new Set(life.stalls.map(s=>s.id)),new Set(Object.keys(settings.config.groups[0].rules)))
for(const {id,x,y,z,yaw,vendor} of life.stalls){
  const front=new Vector3(Math.sin(yaw),0,-Math.cos(yaw))
  const middle=new Vector3(x,y,z)
  const entry=middle.clone().addScaledVector(front,2.8)
  entry.y=space.height(entry.x,entry.z)
  assert.ok(Math.abs(entry.y-y)<.19,id+' has a step in front of it')
  assert.ok(life.reserve(entry.x,entry.z))
  assert.equal(space.move(entry,0,0,.44,1.93,.18),false,id+' is blocked')
  assert.ok(data.push({...vendor},y,.385,1.83,.17),id+' has no physical counter')
  const hit=data.trace(entry.clone().add(new Vector3(0,.82,0)),front.clone().negate(),4)
  assert.ok(hit>1.84&&hit<1.96,id+' has a displaced counter')
  for(const side of [-1,1]){
    const lane=entry.clone().addScaledVector(new Vector3(front.z,0,-front.x),side*1.75)
    assert.equal(space.move(lane,0,0,.38,1.78,.18),false,id+' blocks the pavement')
  }
}
console.log('Xi’an kiosks, walkable approaches and counter faces')

const actors=layer({data})
const player={x:0,y:0,z:0,yaw:0}
const ctx={
  config:settings.config,available:true,layers:{'crowd-actors':actors},
  focus:{},player,time:0,sound(){}
}
const conversations=create(ctx)
for(const {id,x,z,yaw,start,end,vendor} of life.stalls){
  player.x=x+Math.sin(yaw)*2.8
  player.z=z-Math.cos(yaw)*2.8
  player.y=space.height(player.x,player.z)
  player.yaw=yaw+Math.PI
  life.trading(player,start-.01)
  assert.equal(conversations.near(),undefined)
  life.trading(player,start)
  const conversation=conversations.near()
  const rule=settings.config.groups[0].rules[id]
  assert.equal(conversation.text,rule.label)
  conversation.fn()
  assert.ok(conversations.ambientAnnouncement().includes(rule.lines[0]))
  conversations.near().fn()
  assert.ok(conversations.ambientAnnouncement().includes(rule.lines[1]))
  assert.equal(vendor.chatUntil,rule.duration)
  life.trading(player,end)
  conversations.idle()
  assert.equal(conversations.ambientAnnouncement(),undefined)
  assert.equal(conversations.near(),undefined)
}
console.log('Xi’an vendors serve and talk at opening time, then close at night')

for(const compact of [true,false]){
  const {x,z,yaw,pitch}=map.spawn
  const p=new Vector3(x,space.height(x,z),z)
  const back=dir(yaw,pitch).negate()
  back.y+=.13
  const lens=p.clone().add(new Vector3(0,1.56,0)).addScaledVector(back.normalize(),4.53)
  const close=a=>Math.hypot(a.x-lens.x,a.z-lens.z)<1.5&&Math.abs(a.y-p.y)<.4
  const above=lens.clone().add(new Vector3(0,5,0))
  pedestrians(data,compact).update(0,p,16.25,0,above)
  assert.ok(life.walkers.some(close),'An overhead camera must leave the street populated')
  const count=life.walkers.length
  const crowd=pedestrians(data,compact)
  crowd.update(0,p,16.25,0,lens)
  assert.ok(!life.walkers.some(close),'Someone arrived in front of the lens at the Bell Tower')
  assert.equal(life.walkers.length,count)
  const neighbour=life.walkers.find(a=>Math.hypot(a.x-p.x,a.z-p.z)<8)
  assert.ok(neighbour)
  crowd.update(.03,p,16.25,0,new Vector3(neighbour.x,neighbour.y+1.6,neighbour.z))
  assert.ok(life.walkers.includes(neighbour),'Looking around removed a pedestrian')
}

const people=pedestrians(data,true)
function travel(x,z,time,hour,rain){
  Object.assign(player,{x,z,y:space.height(x,z)})
  people.update(time,player,hour,rain)
}
travel(-377,-183,0,16,0)
const noon=life.walkers.length
assert.ok(noon>10&&noon<=people.limit)
const [resident]=actors.nearby('residents',player,2.65)
const a=resident.read()
player.yaw=Math.atan2(a.x-player.x,player.z-a.z)
assert.equal(a.traits.area,'market')
const prompt=conversations.near()
assert.equal(prompt.text,settings.config.groups[1].rules.market.label)
prompt.fn()
for(let i=1;i<=32;i++)people.update(i*.1,player,16,0)
const stopped=resident.read()
assert.equal(stopped.x,a.x)
assert.equal(stopped.z,a.z)
const looking=Math.atan2(player.x-stopped.x,stopped.z-player.z)
assert.ok(Math.cos(looking-stopped.yaw)>.98)
for(let i=33;i<=114;i++)people.update(i*.1,player,16,0)
const moved=resident.read()
assert.ok(Math.hypot(moved.x-a.x,moved.z-a.z)>.41)
travel(-377,-183,12,2,0)
assert.ok(life.walkers.length<noon)
travel(-377,-183,13,16,.78)
assert.ok(life.walkers.some(a=>a.umbrella))
travel(-5214,11207,14,12,0)
assert.ok(life.walkers.some(a=>a.role==='student'))
assert.ok(life.walkers.some(a=>a.role==='courier'))
assert.ok(!life.walkers.some(a=>a.umbrella))
assert.equal(resident.respond({kind:'speak',time:14,seconds:3}),false)
for(let i=1;i<=64;i++){
  people.update(14+i*.12,player,12,0)
  for(const [j,p] of life.walkers.entries()){
    assert.equal(!!data.push({x:p.x,z:p.z},p.y,.32,1.78,.17),false)
    for(let k=0;k<j;k++){
      const q=life.walkers[k]
      if(Math.abs(q.y-p.y)<1.8)assert.ok((q.x-p.x)**2+(q.z-p.z)**2>.45**2)
    }
  }
}
console.log('Xi’an pedestrians pause to reply, resume walking, carry umbrellas and avoid obstacles')

for(const {id,x,z,y,deck} of data.heritage.filter(s=>s.id==='bell'||s.id==='drum')){
  Object.assign(player,{x,y:y+deck,z:z+15})
  people.update(52,player,18.5,0)
  const visitors=life.walkers.filter(a=>a.route.deck?.overlook)
  assert.ok(visitors.length>18,id+' platform is empty')
  for(let i=1;i<=160;i++){
    people.update(52+i*.125,player,18.5,0)
    for(const a of visitors){
      assert.equal(a.y,y+deck,id+' visitor slipped down a stair or vault')
      assert.equal(!!data.push({x:a.x,z:a.z},a.y,.33,1.78,.17),false,id+' blocked visitor')
    }
  }
  people.update(76,player,22,0)
  assert.ok(!life.walkers.some(a=>a.route.deck?.overlook),id+' should be closed')
}
console.log('Bell and Drum Tower visitors stay on their own level and leave after closing')

{
  const crowd=pedestrians(data,true)
  const lanes=new Set(data.quarter.paths)
  const shopping=()=>life.walkers.filter(a=>lanes.has(a.route.deck))
  Object.assign(player,{x:-372,z:-325,y:data.land(-372,-325)})
  crowd.update(0,player,22,0)
  assert.ok(shopping().length>=6,'Night market closed with the tower')
  const counter=()=>shopping().filter(a=>a.route.deck.browse)
  const clients=counter().filter(a=>a.ordering)
  assert.ok(clients.length>0,'No customers at an open counter')
  const moved=new Set()
  let servedAgain=false
  for(let i=1;i<=330;i++){
    const previous=clients.map(a=>[a.x,a.y,a.z])
    crowd.update(i*.1,player,22,0)
    for(const [j,a] of clients.entries()){
      const [x,y,z]=previous[j]
      const delta=Math.hypot(x-a.x,y-a.y,z-a.z)
      assert.ok(delta<.25,'Customer jumped through the queue')
      assert.ok(!data.push({...a},a.y,.36,1.8,.17),'Customer in a counter')
      if(delta>.017)moved.add(a)
      if(a.ordering){
        assert.ok(Math.min(a.at,a.route.len-a.at)<.28,'Ordering too far from the counter')
        if(moved.has(a)&&Math.cos(a.yaw-a.counterYaw)>.97)servedAgain=true
      }
    }
  }
  assert.ok(servedAgain,'No shopper walked to the next counter and faced the trader')
  crowd.update(34,player,23.75,0)
  assert.equal(shopping().length,0,'Market lanes did not wind down')
  Object.assign(player,{x:-1379,z:-913,y:data.land(-1379,-913)})
  crowd.update(35,player,9,0)
  assert.ok(counter().some(a=>a.ordering),'Unstaffed roadside market in compact mode')
}
console.log('The market stays open after the Drum Tower closes')

for(const compact of [true,false]){
  const service=pedestrians(data,compact)
  Object.assign(player,{x:-24,z:107,y:data.land(-24,107)+26})
  service.update(0,player,19.18,0)
  const gallery=life.walkers.filter(a=>a.route.deck?.overlook).length
  assert.ok(gallery>=7&&gallery<service.limit/3,'Gallery and street must both remain populated')
  assert.ok(life.walkers.length<=service.limit)
  // Look back from the opposite side of the ring. Visitors beyond the
  // nearby interaction limit must still be visible at the parapet.
  const hotel={x:-172.35,z:42.2,y:441.26}
  const evening=pedestrians(data,compact)
  evening.update(0,hotel,18.25,0)
  const west=()=>[...life.walkers,...evening.distant].filter(a=>a.route.deck?.overlook&&a.x< -73&&a.x> -79)
  assert.ok(west().length>=36)
  const east=[...life.walkers,...evening.distant].filter(a=>
    a.x> -22&&a.x<=43&&a.z>14&&a.z<60&&a.y>413.25&&a.y<414.5)
  assert.ok(east.length>=16&&east.filter(a=>a.speed>0).length>=8,
    'The ground-level Kaiyuan forecourt should stay busy from the hotel')
  assert.ok(west().some(a=>a.route.waiting!=null&&a.gaze!=null&&a.wait>0))
  assert.ok(west().some(a=>a.speed>0))
  assert.ok(life.walkers.length<=evening.limit&&evening.distant.length<=evening.farLimit)
  evening.update(1,hotel,22,0)
  assert.equal(west().length,0)
}
console.log('Visitors remain visible from across the five traffic lanes at both detail settings')

// The transit layer adds and removes colliders after the map is built.
{
  const bell=data.heritage.find(h=>h.id==='bell')
  const p={x:bell.x,y:bell.y+bell.deck+9,z:bell.z+9}
  function queue(rain=0){
    const street=pedestrians(data,true)
    street.update(0,p,17.49,rain)
    return [...life.walkers,...street.distant]
  }
  // Gallery visitors can also wait to photograph the Bell Tower. Only
  // the queues down on the street should be measured against a bus stop.
  const passengers=queue().filter(a=>a.route.waiting!=null&&!a.route.deck)
  const platforms=Array.from(data.kerbside.tiles.values()).flat()
  assert.ok(passengers.length)
  for(const {x,z,route} of passengers){
    const found=platforms.some(stop=>{
      if(stop.name!==route.street)return false
      const a=x-stop.x,b=z-stop.z
      const u=stop.c*a+stop.s*b,v=stop.s*a-stop.c*b
      return Math.abs(u)<7.6&&v<-.46&&v> -1.61&&Math.cos(route.waiting-Math.atan2(-stop.s,-stop.c))>.999
    })
    assert.ok(found,'Wait on the street side of the actual stop and face the road')
  }
  const [{x,y,z}]=passengers
  const seat=space.block(x,z,.245,1.25,y,y+.49,'metal',.53)
  const occupied=()=>queue().some(a=>Math.abs(y-a.y)<1.7&&seat.rotated.covers(a.x,a.z,.32))
  assert.equal(occupied(),false,'A passenger walked into the new bench')
  space.removeBlocks(new Set([seat]))
  assert.equal(occupied(),true,'Removed shelter still blocks the queue')
  const wet=queue(1).find(a=>a.route.waiting!=null&&!a.route.deck&&a.umbrella)
  const roof=space.block(wet.x,wet.z,1.12,3.46,wet.y+2.54,wet.y+2.8,'metal',.53)
  assert.equal(queue(1).find(a=>a.seed===wet.seed)?.umbrella,false,'Open umbrella under shelter')
  space.removeBlocks(new Set([roof]))
  assert.equal(queue(1).find(a=>a.seed===wet.seed)?.umbrella,true,'No umbrella in the rain')
}

for(const compact of [true,false]){
  const city=pedestrians(data,compact)
  const everyone=()=>[...life.walkers,...city.distant]
  const bell=data.heritage.find(h=>h.id==='bell')
  const terrace={x:bell.x,y:bell.y+bell.deck+9,z:bell.z+9}
  city.update(0,terrace,17.49,0)
  const avenue=everyone().filter(a=>a.z>130&&a.z<235)
  assert.ok(avenue.filter(a=>a.x> -105&&a.x< -80).length>=8,'Empty hotel pavement')
  assert.ok(avenue.filter(a=>a.x> -46&&a.x< -18).length>=12,'Empty Kaiyuan pavement')
  assert.ok(avenue.some(a=>a.partner&&avenue.some(b=>b.seed===a.partner&&b.pace===a.pace)),'No one walks together')
  assert.ok(everyone().some(a=>a.route.waiting!=null&&!a.route.deck&&a.wait>0&&!a.speed),'No one waiting for a bus')
  const last=new Map()
  let moving=0
  for(let i=0;i<=16;i++){
    const t=i*.081
    city.update(t,terrace,17.49,0)
    for(const actor of avenue){
      const a=city.blend(actor,t)
      const prev=last.get(actor)
      if(prev){
        const step=Math.hypot(a.x-prev.x,a.z-prev.z)
        assert.ok(step<.26,'Walker skipped a step')
        if(step>.036)moving++
      }
      last.set(actor,{x:a.x,z:a.z})
      assert.ok(Math.abs(data.surface(a.x,a.z,a.y+.19)-a.y)<.052,'Lost the pavement')
      assert.ok(!data.push({x:a.x,z:a.z},a.y,.32,1.78,.17),'Walked through an obstacle')
    }
  }
  assert.ok(moving>avenue.length*3,'The avenue is standing still')
  const day=everyone().length
  city.update(2,terrace,2.5,0)
  assert.ok(everyone().length<.5*day,'The daytime crowd stayed overnight')
  const drum=data.heritage.find(h=>h.id==='drum')
  city.update(3,{x:drum.x+22,y:drum.y+drum.deck,z:drum.z+15},16,.82)
  const square=everyone().filter(a=>a.x> -350&&a.x< -148&&a.z> -90&&a.z< -25)
  assert.ok(square.length>=24&&square.some(a=>a.umbrella),'Missing visitors in the rainy square')
  assert.ok(life.walkers.length<=city.limit&&city.distant.length<=city.farLimit)
  console.log('People on South Street and in the square',compact?'compact':'full',avenue.length,square.length)
}

for(const compact of [true,false]){
  const flow=pedestrians(data,compact)
  const p={x:-129.67,z:4064.26,y:data.xiaozhai.bridge.y}
  for(let i=0;i<=24;i++){
    flow.update(i*.121,p,16.1,0)
    if(i%8)continue
    const people=[...life.walkers,...flow.distant]
    const level=people.filter(a=>a.x> -49&&a.x<11&&a.z>4028&&a.z<4100&&a.y<420)
    assert.ok(level.filter(a=>a.z<4048).length>=22,'Missing ground traffic outside SAGA')
    assert.ok(level.filter(a=>a.z>4072).length>=22,'Empty pavement outside Trade Centre')
    for(const a of level){
      assert.ok(Math.abs(a.y-space.height(a.x,a.z,a.y+.174))<.15)
      assert.ok(!data.push({x:a.x,z:a.z},a.y,.29,1.79,.17))
    }
    assert.ok(people.filter(a=>a.x> -46&&a.x< -39&&a.z>4041&&a.z<4080&&Math.abs(a.y-p.y)<.14).length>18)
    assert.ok(!people.some(a=>a.y<420&&a.x> -109&&a.x< -66&&a.z>4048&&a.z<4072))
    assert.ok(life.walkers.length<=flow.limit&&flow.distant.length<=flow.farLimit)
  }
}
console.log('Xiaozhai’s eastern span and both shopping pavements stay busy and clear of the junction')

const mallJourney=[
  [53,4042,417.5],[53,3998,417.94],[25,3992,408.5],
  [71,3985,417.94],[70,3985,443.09],[7.92,3997,408.5]
]
for(const compact of [true,false]){
  const visitors=pedestrians(data,compact)
  let t=0
  const local=[]
  for(const [x,z,y] of mallJourney){
    const p={x,z,y}
    for(let j=0;j<30;j++){
      visitors.update(t,p,16.45,.32)
      t+=.1
      for(const actor of life.walkers){
        if(!actor.route.deck?.indoor)continue
        assert.equal(actor.umbrella,false)
        assert(Math.abs(data.ground(actor.x,actor.z,actor.y+.174)-actor.y)<.18)
      }
    }
    const count=life.walkers.filter(a=>a.route.deck?.indoor&&Math.abs(y-a.y)<1.6).length
    assert(count>=4,'No shoppers on the player’s floor at '+[x,y,z])
    local.push(count)
    assert(life.walkers.length<=visitors.limit)
  }
  console.log('Xiaozhai shoppers on the current floor',compact?'compact':'full',local)
}

for(const compact of [true,false]){
  const visitors=pedestrians(data,compact)
  const p={x:1512.68,z:4700,y:space.height(1512.68,4700)}
  const guests=()=>life.walkers.filter(a=>data.cien.paths.includes(a.route.deck))
  const moving=new Set(),pictures=new Set()
  for(let i=0;i<390;i++){
    visitors.update(i/30,p,11)
    for(const a of guests()){
      const radius=Math.max(Math.abs(a.x-1512.68),Math.abs(a.z-4695))
      assert.ok(radius>1.12+a.r-.006,'Visitor walks through plinth')
      assert.ok(Math.abs(data.cien.top(a.x,a.z)-a.y)<.056,'Visitor above the courtyard')
      if(a.speed>.38)moving.add(a.seed)
      if(a.gaze!=null)pictures.add(a.seed)
    }
  }
  assert.ok(moving.size>7&&pictures.size>3)
  visitors.update(15,p,20)
  assert.equal(guests().length,0,'Daytime visitors on the closed itinerary')
  console.log('Da Ci’en square',compact?'compact':'full',moving.size,'walking',pictures.size,'looking')
}
