import assert from 'node:assert/strict'
import test from 'node:test'
import {create} from './index.js'
import {check} from './build.mjs'

const say=(name,extra={})=>({
  label:'Talk to '+name,name,lines:['Hello','Welcome'],duration:3,...extra
})
const group=(id,rules,extra={})=>({
  id,source:id,range:3,vertical:1.25,
  rules:Object.fromEntries(Object.entries(rules).map(([role,rule])=>[role,{match:{role},...rule}])),
  ...extra
})
const purchase={label:'Soup · {hp} HP · {price} coins',hp:32,price:8,
  insufficient:'Come back later',success:'Soup · +{hp} HP'}

function town(groups){
  const groupsOfPeople={street:[],market:[],station:[]}
  const player={x:0,y:0,z:0,yaw:0,hp:64,maxHp:100}
  const notices=[],sounds=[],animations=[]
  let coins=20,available=true,platform=null,time=4,reducedMotion=false
  const art={
    collections:Object.keys(groupsOfPeople),
    nearby(source,point,reach){
      return groupsOfPeople[source].filter(rig=>{
        const sample=rig.read()
        return Math.hypot(point.x-sample.x,point.z-sample.z)<reach
      })
    }
  }
  const ctx={
    config:{groups},focus:{get platform(){return platform}},
    layers:{'crowd-actors':art},
    get time(){return time},
    get reducedMotion(){return reducedMotion},
    get player(){return {...player}},
    get available(){return available},
    spend(n){if(n>coins)return false;coins-=n;return true},
    avatar:{heal(n){player.hp=Math.min(player.hp+n,player.maxHp)}},
    camera:{view:{position:{x:0,y:2,z:4.8}}},
    roads:{nearest:()=>({name:'Pine Walk'})},
    sound:cue=>sounds.push(cue),notify:message=>notices.push(message)
  }
  return {
    create:()=>create(ctx),player,notices,sounds,animations,get coins(){return coins},
    available(value){available=value},
    platform(value){platform=value},
    time(value){time=value},
    reducedMotion(value){reducedMotion=value},
    display(source,role,sample){
      const person={traits:{role},x:0,y:0,z:-2,yaw:Math.PI,occupancy:1,...sample}
      groupsOfPeople[source].push({
        read:()=>({...person,traits:{...person.traits}}),
        respond:request=>animations.push({source,role,...request})
      })
      return person
    }
  }
}

test('a nearer eligible pedestrian wins over a vendor only in the configured comparison',()=>{
  const t=town([
    group('market',{vendor:say('Vendor')},{closerThan:'street'}),
    group('street',{friend:say('Neighbour',{streetOpening:'We are on {street}.'})})
  ])
  const first=t.display('street','friend',{z:-1,line:1})
  t.display('market','vendor',{})
  t.display('street','friend',{z:-.2,y:3})
  t.display('street','friend',{z:-.3,busy:true})
  const plugin=t.create()
  assert.equal(plugin.near().text,'Talk to Neighbour')
  plugin.near().fn()
  plugin.near().fn()
  assert.deepEqual(t.notices,['Neighbour  ·  We are on Pine Walk.','Neighbour  ·  Hello'])
  assert.equal(t.sounds.length,2)
  assert.deepEqual(t.animations[0],{source:'street',role:'friend',kind:'speak',seconds:3,time:4})
  first.z=-2.5
  assert.equal(plugin.near().text,'Talk to Vendor')
  assert.equal(t.create().near().text,'Talk to Vendor')
})

test('a desk requires the right floor, front, sightline and an on-foot player',()=>{
  const t=town([group('station',{
    guide:say('Guide',{minFront:.3,playerFacing:.85,actorFacing:1.38,occupancy:.31})
  },{region:{outside:[{x:2,z:0,radius:1}]}})])
  const guide=t.display('station','guide',{reach:2.33})
  const plugin=t.create()
  assert.equal(plugin.near().text,'Talk to Guide')
  const action=plugin.near().fn
  for(const overrides of [{yaw:Math.PI},{y:3},{x:2},{z:-2.5},{seated:true},{swimming:true},{down:1}]){
    Object.assign(t.player,{x:0,y:0,z:0,yaw:0,seated:false,swimming:false,down:0},overrides)
    assert.equal(plugin.near(),undefined,JSON.stringify(overrides))
    action()
  }
  t.player.down=0
  t.available(false)
  assert.equal(plugin.near(),undefined)
  t.available(true)
  t.platform({role:'observation'})
  assert.equal(plugin.near(),undefined)
  t.platform(null)
  guide.occupancy=.29
  assert.equal(plugin.near(),undefined)
  action()
  assert.equal(t.notices.length,0)
})

test('food purchase charges once per valid action and heals up to the maximum',()=>{
  const t=town([group('market',{host:say('Host',{purchase})})])
  t.display('market','host')
  const plugin=t.create()
  const order=plugin.near()
  assert.equal(order.text,'Soup · 32 HP · 8 coins')
  order.fn()
  assert.deepEqual([t.player.hp,t.coins],[96,12])
  plugin.near().fn()
  assert.deepEqual([t.player.hp,t.coins],[100,4])
  order.fn()
  assert.equal(plugin.near().text,'Talk to Host')
  t.player.hp=40
  plugin.near().fn()
  assert.deepEqual([t.player.hp,t.coins],[40,4])
  assert.deepEqual(t.notices,['Soup · +32 HP','Soup · +4 HP','Come back later'])
  assert.deepEqual(t.sounds,['coin','coin'])
  assert.equal(t.animations.length,2)
})

test('a missing collection, comparison or duplicate group names the offending configuration',()=>{
  assert.throws(()=>town([group('guide',{}, {source:'mall'})]).create(),/guide.*mall/)
  assert.throws(()=>check({config:{groups:[group('street',{}, {closerThan:'mall'})]}}),/\/groups\/0\/closerThan.*mall/)
  assert.throws(()=>check({config:{groups:[group('street',{}),group('street',{})]}}),/\/groups\/1\/id.*street/)
})

test('data enables different groups in one live crowd and rechecks a changed actor',()=>{
  const t=town([
    group('market',{server:say('Server')}),
    group('rooftop-counter',{
      afterHours:say('Roof cook',{match:{role:'cook',open:true},actorRegion:{minY:7}}),
      allHours:say('Rooftop visitor',{match:{role:'cook'}})
    },{source:'market',priority:1})
  ])
  const actor=t.display('market','cook',{y:8,traits:{role:'cook',open:true}})
  t.display('market','server',{y:8,z:-1})
  t.player.y=8
  const plugin=t.create()
  const beforeClose=plugin.near()
  assert.equal(beforeClose.text,'Talk to Roof cook')
  actor.traits.open=false
  beforeClose.fn()
  assert.deepEqual(t.notices,[])
  assert.equal(plugin.near().text,'Talk to Rooftop visitor')
  plugin.near().fn()
  assert.deepEqual(t.notices,['Rooftop visitor  ·  Hello'])
  assert.deepEqual(t.animations,[{source:'market',role:'cook',kind:'speak',seconds:3,time:4}])
  actor.y=0
  assert.equal(plugin.near().text,'Talk to Server')
})

test('authored dialogue preserves street spellings and formats purchase numbers',()=>{
  const t=town([
    group('street',{friend:say('Neighbour',{streetOpening:'{street}, then {street}.'})}),
    group('market',{host:say('Host',{purchase:{...purchase,hp:1234,price:1234}})})
  ])
  const street='West Lakeshore Avenue North $&'
  const neighbour=t.display('street','friend',{street})
  t.display('market','host')
  const plugin=t.create()
  plugin.near().fn()
  assert.equal(t.notices[0],'Neighbour  ·  '+street+', then '+street+'.')
  neighbour.busy=true
  assert.equal(plugin.near().text,'Soup · 1,234 HP · 1,234 coins')
})

test('a named speaker keeps the accessible reply while the player looks away',()=>{
  const t=town([
    group('street',{friend:say('Neighbour')}),
    group('market',{vendor:say('Seller',{playerFacing:.9})},{priority:1})
  ])
  t.display('street','friend',{z:-1})
  t.display('market','vendor',{speechHeight:1.69})
  const plugin=t.create()
  assert.equal(plugin.near().text,'Talk to Seller')
  plugin.near().fn()
  assert.equal(plugin.ambientAnnouncement(),'Seller  ·  Hello')
  assert.deepEqual(t.notices,[])
  assert.equal(plugin.framing().distance,4.8)
  t.time(4.6)
  assert.ok(plugin.framing().distance<1)
  t.reducedMotion(true)
  assert.equal(plugin.framing(),undefined)
  t.player.yaw=Math.PI
  assert.equal(plugin.near().text,'Talk to Neighbour')
  plugin.idle()
  assert.equal(plugin.ambientAnnouncement(),'Seller  ·  Hello')
  Object.assign(t.player,{yaw:0,y:2})
  plugin.idle()
  assert.equal(plugin.ambientAnnouncement(),undefined)
  t.player.y=0
  plugin.near().fn()
  assert.equal(plugin.ambientAnnouncement(),'Seller  ·  Welcome')
  t.time(7.7)
  plugin.idle()
  assert.equal(plugin.ambientAnnouncement(),undefined)
})
