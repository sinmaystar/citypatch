// Negative controls. Enter a real activity, stop before its goal, then check
// the journal and the values saved by the game. Run in a fresh profile.
import assert from 'node:assert/strict'
import {infinity} from '../cities/singapore/activities/swim/pool-sites.js'
import {saveKey} from '../src/engine/progress.js'
import {traverse} from './sg-passport-play.mjs'

export function boundaryStop(s){
 return s.kind!=='拍摄'||s.key==='show'||s.key==='orchid'
}
async function shortRide({p,s,press,ticks,hold,touch,click,snap}){
 const bike=s.key==='cycle',digit=bike?'7':'8'
 if(touch){
    await touch.tap('menu-dispatch')
    await click('[data-summon=Digit'+digit+']')
    await ticks(26)
 }else await press(digit,26)
 const offer=await p.evaluate(()=>{
   const {g}=qa
   return {from:g.p.toArray(),to:g.waypoint&&[g.waypoint.x,g.waypoint.y,g.waypoint.z],
      near:g.near()?.text,note:g.message}
 })
 assert.match(offer.note,/已到/,JSON.stringify(offer))
 if(!offer.near?.startsWith('驾驶')){
   const [x,,z]=offer.to
   await (touch?.walk||traverse)(p,[{x,z,cut:3.4}])
 }
 await press('e',61)
 assert.equal(await p.evaluate(()=>qa.g.plugins.id),bike?'cycling':'driving')
 const stats=()=>p.evaluate(({mode,key})=>{
    const {g}=qa
    const record=g.plugins.query('journal.record')
    const stored=JSON.parse(localStorage.getItem(key)??'{}')
    return {meters:record.distances?.[mode]??0,stored:stored.distances?.[mode]??0,
       speed:g.plugins.current?.body?.speed,from:g.p.toArray()}
 },{mode:s.key,key:saveKey('singapore','journal')})
 const start=await stats()
 assert.ok(start.meters<.02,JSON.stringify(start))
 if(touch){
    await touch.stick(0,.91);await ticks(79);await touch.up()
 }else await hold('w',79)
 await hold('Space',69)
 const moving=await stats()
 await snap('short')
 await press('e',55)
 assert.equal(await p.evaluate(()=>qa.g.plugins.id),undefined)
 const parked=await stats()
 return {offer,start,moving,parked}
}
async function shade({s,p,press}){
 await press('c',38)
 const frame=await p.evaluate(()=>{
    const {g}=qa,v=g.plugins.states.photography
    return {id:v.subject,active:v.active,hour:g.sg.weather.hour}
 })
 assert.equal(frame.hour,14.5)
 assert.notEqual(frame.id,s.key)
 if(s.key==='orchid')assert.equal(frame.id,'vortex')
 await press('j',13);await press('c',38)
 return frame
}
export async function abortAttempt(args){
 const {p,s,press,ticks,touch,hold,snap}=args
 if(s.kind==='拍摄')return shade(args)
 if(s.key==='drive'||s.key==='cycle')return shortRide(args)
 if(s.key==='fish'){
    await press('e',34)
    const stage=await p.evaluate(()=>qa.g.plugins.states.fishing.stage)
    assert.equal(stage,'wait')
    await press('e',37)
    assert.equal(await p.evaluate(()=>qa.g.plugins.states.fishing.stage),'idle')
    assert.match(await p.evaluate(()=>qa.g.message),/已收竿/)
    return {stage}
 }
 if(s.key==='reef'){
    await press('z',82);await press('q',35)
    const range=await p.evaluate(()=>qa.g.plugins.states.diving.range)
    assert.ok(range>3)
    await hold('e',87)
    await hold('Space',235)
    assert.ok(await p.evaluate(()=>!qa.g.plugins.states.diving.active))
    return {range}
 }
 if(s.key==='swim'){
    const point=x=>({...infinity.point(x,infinity.edge(x)+5.391),fast:true,cut:.273,settle:22})
    const walk=touch?.walk||traverse
    await walk(p,[-4,24,44,55.073].map(point))
    await press('e',8)
    await walk(p,[point(44)])
    const before=await p.evaluate(()=>{
       const {g}=qa,q=g.plugins.states.swimming
       return {started:q.started,remaining:q.remaining,text:g.near()?.text}
    })
    assert.ok(before.started&&before.remaining>125&&before.remaining<149,JSON.stringify(before))
    assert.match(before.text,/取消/)
    await snap('interrupt')
    await press('e',37)
    assert.ok(await p.evaluate(()=>!qa.g.plugins.states.swimming.active))
    return before
 }
 await press('e',55)
 if(s.key==='train'||s.key==='fly'){
    const before=await p.evaluate(()=>{
      const {g}=qa
      return {stage:g.plugins.states[g.plugins.id]?.stage,owner:g.plugins.id,y:g.p.y,
        trainSpeed:g.plugins.states.skytrain?.speed,trainCredit:g.plugins.query('journal.record').distances.skytrain??0}
    })
    assert.ok(before.y<60)
    assert.equal(before.owner,s.key==='train'?'skytrain':'wheel')
    await press('e',93)
    assert.equal(await p.evaluate(()=>qa.g.plugins.id),undefined)
    return before
 }
 if(s.key==='maze'){
    assert.ok(await p.evaluate(()=>qa.g.plugins.states.canopy.active))
    await press('e',39)
    assert.ok(await p.evaluate(()=>!qa.g.plugins.states.canopy.active))
    return {gateOnly:true}
 }
 let detail
 const id=({tea:'tea',milk:'print-shop',print:'print-shop',gift:'print-shop',malai:'garlands',ball:'basketball',racquet:'badminton'})[s.key]
 assert.equal(await p.evaluate(()=>qa.g.plugins.id),id)
 switch(s.key){
   case 'tea':
      await hold('j',76);await ticks(93)
      detail=await p.evaluate(()=>{
          const {phase,volume}=qa.g.plugins.states.tea
          return {phase,volume}
      })
      assert.ok(detail.volume>0&&detail.phase==='settled')
      break
   case 'milk':
   case 'print':
   case 'gift':
      await press('Space',34)
      if(s.key==='gift')await press('Space',49)
      detail=await p.evaluate(()=>{
         const {id,stage,volume,tea,score}=qa.g.plugins.states['print-shop']
         return {id,stage,volume,tea,score}
      })
      assert.equal(detail.stage,({gift:'choose',milk:'brew',print:'slide'})[s.key])
      assert.equal(detail.score,null)
      break
   case 'malai':
      for(let i=0;i<8;i++)await press('j',56)
      detail=await p.evaluate(()=>{
          const {done,correct,goal,row}=qa.g.plugins.states.garlands
          return {done,correct,goal,row}
      })
      assert.ok(detail.done&&!detail.correct)
      break
   case 'ball':
      await press('f',62);await press('f',53)
      await hold('j',24);await ticks(107)
      detail=await p.evaluate(()=>{
         const {attempts,mode,phase}=qa.g.plugins.states.basketball
         return {attempts,mode,phase}
      })
      assert.equal(detail.attempts,1)
      break
   case 'racquet':
      await press('j',31)
      detail=await p.evaluate(()=>{
         const {phase,rallies}=qa.g.plugins.states.badminton
         return {phase,rallies}
      })
      assert.equal(detail.phase,'rally')
      break
   default:throw Error('No negative control '+s.key)
 }
 await press('e',46)
 assert.equal(await p.evaluate(()=>qa.g.plugins.id),undefined)
 return detail
}
