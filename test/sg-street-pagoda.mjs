// Geometry checks against the published Singapore bake, then adversarial
// order and save/load tests through the same interface as passenger actions.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../cities/singapore/map/data.js'
import {shopLots} from '../cities/singapore/world/lots.js'
import {M,glassSides,entries,fascia,directories,stations,islands} from '../cities/singapore/places/heritage/market-plan.js'
import {layer,service} from '../cities/singapore/layers/pagoda-workshop.js'
import {create as createPlugin} from '../plugins/print-shop/index.js'
import {t} from '../plugins/print-shop/messages.js'
import {venue} from './support/venue-sdk.mjs'
const create=ctx=>createPlugin(Object.assign(ctx,{t}))
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const result=shopLots(sg)
assert.ok(sg.pagodaHouse)
const {hypot,PI,min,max,round}=Math
const doorway=[]
for(const {x,z,p,doors,a} of glassSides)for(const i of doors){
 const c=(p[i]+p[i+1])/2
 const offset=0
 let samples=0,stops=0,room=20,height=0
 for(let n=-2;n<=2;n++){
   const u=c+n*.108+offset
   let last
   for(let j=-67;j<=41;j++){
     const d=j*.044
     const [X,Y,Z]=M(a?x+d:x+u,0,a?z+u:z+d)
     const y=sg.ground(X,Z,Y+.413)
     if(sg.push({x:X,z:Z},y,.34,1.77,.447))stops++
     room=min(room,(sg.soffit(X,Z,y)??100)-y)
     if(last!==undefined)height=max(height,Math.abs(y-last))
     last=y;samples++
   }
 }
 doorway.push({x,z,i,a,c,room,stops,samples,height})
}
console.table(doorway)
// Validate wayfinding against the actual swept doors. Left and right
// reverse on the return, so project each approach onto the panel's X axis.
const {gift,press,bar}=stations
assert.deepEqual(entries.map(d=>d.to.map(s=>s.id)),[['gift','press'],['bar'],['gift'],['press']])
for(const [i,q] of doorway.entries())assert.ok(hypot(entries[i].x-q.x-(q.a?0:q.c),entries[i].z-q.z-(q.a?q.c:0))<.001)
for(const [number,list] of [[51,[gift,press]],[47,[bar]]]){
 const f=fascia.find(q=>q.no===number)
 assert.deepEqual(f.door.to,list)
 for(const s of list)assert.ok(f.zh.includes(s.short)&&f.en.includes(s.en))
}
for(const q of directories){
 assert.deepEqual(q.lines.map(l=>l.dir),[-1,1,1])
 for(const [i,l] of q.lines.entries())assert.ok(entries[q.route[i]].to.includes(l.site))
}
const [x0,,w0]=islands[0]
const clear=5.954-.459*.5-(x0+w0*.5),centre=x0+w0*.5+clear*.5
assert.ok(clear>1.14)
let stepCount=0
for(let offset=-4;offset<=4;offset++)for(let i=0;i<=201;i++){
  const [x,y,z]=M(centre+offset*.047,0,5.11+i*.017)
  assert.equal(sg.push({x,z},y,.34,1.77,.45),false,'Printed-card aisle '+offset+' '+i)
  stepCount++
}
console.log('Front signs',fascia.map(q=>[q.no,q.zh,q.en]),'side entrances',entries.slice(2).map(q=>[q.z,q.to[0].id]))
console.log('Gift-to-print passage (metres)',clear,'clear probe count',stepCount)
console.log('AC-free sills',result.list.filter(r=>r.cleanSill).length,'Bussorah',result.stat['Bussorah Street'],'Muscat',result.stat['Muscat Street'])
const layers={'pagoda-workshop':layer(sg)}
const order=[[0,2,1],[1,0,2],[2,1,0]]
const recipes=[.54,.62,.42]
let rig=venue(create,{layers})
const state=()=>rig.instance.state
const step=(count=1,tap)=>rig.step(count,{tap})

function visit(tag){
 const site=service.find(q=>q.id===tag)
 const [x,y,z]=M(site.x,tag==='seat'?-.033:.004,site.z)
 const position={x,y,z,yaw:M.angle+site.yaw,pitch:-.128}
 rig.move(position)
 assert.match(rig.action(),new RegExp(site.sign))
 assert.equal(rig.pose.visible,false)
 assert.equal(step(38).id,tag)
 return position
}

function quit(position){
 assert.match(rig.action(),/离座|收工/)
 assert.equal(state().working,false)
 assert.equal(rig.pose.visible,true)
 assert.ok(hypot(rig.pose.x-position.x,rig.pose.y-position.y,rig.pose.z-position.z)<.002)
}

function select(key,want){
 for(let i=0;i<3&&state()[key]!==want;i++)step(1,'KeyF')
 assert.equal(state()[key],want)
}

function finish(id,variant,correct=true){
 assert.equal(state().stage,'pick')
 select('index',variant)
 if(id==='gift'){
    step(14,'Space')
    for(let j=0;j<3;j++){
       select(j===2?'band':'choice',(order[variant][j]+(correct?0:1))%3)
       step(j===2?104:36,'Space')
    }
 }else if(id==='press'){
    step(correct?round(30*PI/(2.467+.213*variant)):12,'Space')
    step(correct?round(30*PI/(2.024+.163*variant)):12,'KeyJ')
    step(114,'Mouse0')
 }else{
    step(correct?round(recipes[variant]*60/.324):23,'Space')
    const second=step(28,'Mouse0')
    assert.equal(second.stage,'second')
    step(correct?round((.914-second.volume)*60/.268):27,'KeyJ')
    step(117,'Space')
 }
 const done=state()
 assert.equal(done.stage,'done')
 assert.ok(correct?done.score>=95:done.score<82,id+' '+variant+' '+done.score)
 return done
}
const results=[]
for(const id of ['gift','press','bar']){
 const position=visit(id)
 const coins=rig.ctx.balance
 for(let i=0;i<3;i++){
    const failed=finish(id,i,false)
    assert.equal(failed.prize,0)
    assert.equal(step(4,'Space').stage,'pick')
    step(6,'Space')
    assert.equal(step(4,'KeyR').stage,'pick')
    const first=finish(id,i)
    assert.equal(first.prize,32)
    results.push([id,i,first.score])
    assert.equal(step(13,'Space').index,(i+1)%3)
    assert.equal(finish(id,i).prize,0)
    assert.equal(rig.ctx.balance,coins+(i+1)*32)
    step(12,'KeyR')
 }
 quit(position)
 rig=venue(create,{layers,save:rig.save,coins:rig.ctx.balance})
 assert.equal(rig.ctx.balance,coins+96)
 assert.ok(rig.save[id].every(best=>best>=95))
}
console.log('Order scores',results)
assert.equal(rig.save.cards,7)
assert.equal(rig.save.count,27)
assert.equal(rig.ctx.balance,288)
const seat=visit('seat')
assert.equal(state().album,7)
for(let i=0;i<3;i++){
 assert.equal(state().index,i)
 assert.equal(step(39,'Space').stage,'sip')
 assert.equal(step(129).stage,'linger')
 step(12,'KeyF')
}
quit(seat)
for(const id of ['gift','bar','press']){
 const position=visit(id)
 const saved=rig.save
 step(24,'Space')
 assert.ok(rig.ctx.focus.end('reset'))
 assert.equal(state().working,false)
 assert.equal(rig.pose.visible,true)
 assert.deepEqual(rig.save,saved)
 assert.ok(hypot(rig.pose.x-position.x,rig.pose.y-position.y,rig.pose.z-position.z)<.002)
}
rig.setBusy(true)
assert.equal(rig.instance.near(),undefined)
rig.setBusy(false)
rig.move({down:true})
assert.equal(rig.instance.near(),undefined)
assert.equal(rig.ctx.balance,288)
console.log('Nine correct, nine incorrect, nine repeated, album, reload and interruption passed.',rig.save)
for(const q of doorway){
 assert.ok(q.room>1.826)
 assert.equal(q.stops,0)
}

