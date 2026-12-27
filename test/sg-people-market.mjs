import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../cities/singapore/map/data.js'
import {cityPeople} from '../cities/singapore/people/people.js'
import {create as encounters} from '../plugins/encounters/index.js'
import {layer as crowdActors} from '../cities/singapore/layers/crowd-actors.js'
import settings from '../cities/singapore/plugins/encounters.json' with {type:'json'}
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const g={t:0,p:new T.Vector3(),scene:new T.Scene(),camera:new T.PerspectiveCamera(60,1,.1,160),save:{quality:true,coins:20},maxHp:100,hp:54,
   notify(text){this.notice=text},persist(){this.persisted=true},audio:{play(){}}}
const render=cityPeople(g,sg)
const angle=.52328,c=Math.cos(angle),s=Math.sin(angle)
const moveTo=(u,v)=>{
  g.p.set(-4218+c*u-s*v,2.111,-945+s*u+c*v)
  g.camera.position.copy(g.p).add(new T.Vector3(-.2,1.6,.17))
}
moveTo(22.166,3.83);render(0)
const actors=crowdActors(sg)
const market=encounters({
   config:settings.config,
   get player(){return {...g.p,yaw:g.yaw,hp:g.hp,maxHp:g.maxHp}},
   get time(){return g.t},
   available:true,focus:{},layers:{'crowd-actors':actors},
   spend(n){
      if(n>g.save.coins)return false
      g.save.coins-=n;g.persist();return true
   },
   avatar:{heal(n){g.hp=Math.min(g.maxHp,g.hp+n)}},
   sound:()=>{},notify:text=>g.notify(text)
})
const near=market.near()
assert.match(near.text,/热汤/)
near.fn()
assert.ok(g.persisted)
assert.deepEqual([g.hp,g.save.coins],[86,12])
near.fn()
assert.deepEqual([g.hp,g.save.coins],[100,4])
near.fn()
assert.deepEqual([g.hp,g.save.coins],[100,4])
g.hp=48;near.fn()
assert.deepEqual([g.hp,g.save.coins],[48,4])
assert.match(g.notice,/不足/)
const roles={},pairs=new Map()
for(const w of render.market){
  roles[w.role]=(roles[w.role]||0)+1
  if(w.role==='diner'){
    const x=w.u-w.chair*.6595
    const row=Math.round((x-17.346)/4.956)
    assert.ok(Math.abs(Math.abs(x-17.346-row*4.956)-1.069)<1e-5)
    assert.ok(w.v===6.993||w.v===9.583)
  }else if(w.role!=='walker')assert.ok(Math.abs(w.v)>1.05)
}
assert.ok(roles.diner>12&&roles.vendor>10&&roles.buyer>12)
const hz=30,seconds=Number(process.argv[2]||32)
let closest=Infinity,distance=Infinity,worst=0,inside=0,personFrames=0
for(let k=0;k<seconds*hz;k++){
  g.t=k/hz
  moveTo(13+84*Math.abs(Math.sin(g.t/29)),.13*Math.sin(g.t))
  render(1/hz)
  const a=render.market
  for(let i=0;i<a.length;i++){
    const b=a[i]
    personFrames++
    assert.ok(Number.isFinite(b.x+b.y+b.z+b.phase+b.yaw))
    if(b.role==='walker'&&sg.inside(b.x,b.z))inside++
    if(b.prev)worst=Math.max(worst,Math.hypot(b.prev[0]-b.x,b.prev[1]-b.z))
    b.prev=[b.x,b.z]
    distance=Math.min(distance,Math.hypot(b.x-g.p.x,b.z-g.p.z))
    for(let j=0;j<i;j++){
      const q=a[j],d=Math.hypot(b.x-q.x,b.z-q.z)
      closest=Math.min(closest,d)
      if(d<.53){
        const key=[b.role,+b.u0.toFixed(1),q.role,+q.u0.toFixed(1)].join(' ')
        pairs.set(key,Math.min(pairs.get(key)??Infinity,d))
      }
    }
  }
}
console.log({roles,personFrames,closest,distance,worst,inside,pairs})
assert.equal(inside,0)
assert.ok(worst<.17&&distance>.81)
assert.ok(closest>.485)
moveTo(249,173);render(1/60)
assert.equal(render.market.length,0)

moveTo(35.9,-.93)
g.hp=100;g.yaw=angle+Math.atan2(1.132,3.047)
render(1/60)
const seller=render.market.find(w=>w.produce)
assert.ok(seller.v<-3.64&&Math.abs(seller.u-37.006)<.24,'Seller stands behind the counter')
const sellerHandle=()=>actors.nearby('market',g.p,4).find(actor=>actor.read().traits.produce)
const actor=sellerHandle(),snapshot=actor.read()
assert.equal(sellerHandle(),actor,'Actor handles stay stable during a conversation')
assert.throws(()=>{snapshot.traits.produce=false},TypeError)
assert.throws(()=>{snapshot.x=0},TypeError)
assert.notStrictEqual(actor.read(),snapshot)
assert.equal(actor.respond({kind:'unknown',seconds:3,time:g.t}),false)
const {x,y,z}=seller
const target=Math.atan2(g.p.x-x,z-g.p.z)
const delta=a=>Math.abs(Math.atan2(Math.sin(target-a),Math.cos(target-a)))
const beforeTurn=delta(seller.yaw)
const prompt=market.near()
assert.match(prompt.text,/水果摊主/)
prompt.fn()
assert.match(market.ambientAnnouncement(),/芒果熟了/)
for(let k=0;k<60;k++){g.t+=1/60;render(1/60)}
assert.ok(delta(seller.yaw)<beforeTurn*.4,'Seller turns toward the customer')
assert.equal(actor.read().yaw,seller.yaw)
assert.notEqual(actor.read().yaw,snapshot.yaw,'Earlier samples stay detached from the live pose')
assert.deepEqual([seller.x,seller.y,seller.z],[x,y,z],'Greeting keeps feet behind the counter')
moveTo(32,2.4);market.idle()
assert.equal(market.ambientAnnouncement(),undefined)
