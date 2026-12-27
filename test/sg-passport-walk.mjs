// Three connected sections: T3 to the waterfall, Beach Road to the lobby,
// and Pagoda Street through all three counters. Only the first station of
// each section is entered from the atlas. The other stops use real movement.
import assert from 'node:assert/strict'
import {apmInfo} from './support/airport-diagnostic.js'
import {M} from '../cities/singapore/places/heritage/market-plan.js'
import {hotelPoint} from '../cities/singapore/places/heritage/raffles-plan.js'
import {earned} from './passport/journal.mjs'
import {play,traverse} from './sg-passport-play.mjs'

export const sections={train:['vortex'],raffles:['tea','crown'],pagoda:['milk','gift','print']}
export const headings=['cloud','rooms','shop']
const local=(points,convert)=>points.map(([u,b])=>({...convert(u,b),cut:.137,settle:18}))
const shop=points=>local(points,(u,b)=>{
   const [x,,z]=M(u,0,b)
   return {x,z}
})
const sidewalks={
 tea:local([[4.9,30.96],[6.914,28.34],[7.062,19],[6.87,12.17],[4.28,8.632],[4.05,5.12],
   [2.114,3.2],[2.126,-2.94],[2.113,-5.67],[2.049,-11.1],[2.42,-12.963]],hotelPoint),
 crown:local([[1.773,-11.177],[.153,-10.67]],hotelPoint),
 milk:shop([[-4.394,-4.079],[13.182,-4.183],[13.412,3.364],[15.891,5.647],[15.892,6.63],[15.79,8.264]]),
 gift:shop([[15.892,6.63],[15.844,4.988],[8.05,4.991],[5.126,4.985],[2.717,5.071]]),
 print:shop([[4.522,4.878],[5.085,5.091],[5.126,6.059],[5.128,7.341],[4.702,9.14],[4.52,10.147]])
}

async function portrait(p,touch){
 const {yaw,pitch}=await p.evaluate(()=>qa.g.plugins.query('photography.destination',{id:'crown'}))
 if(touch)await touch.face(yaw,pitch)
 else await p.evaluate(({yaw,pitch})=>{
   const {g}=qa,clip=n=>Math.min(.071,Math.max(-.071,n))
   for(let i=0;i<71;i++){
      const d=yaw-g.yaw,delta=Math.atan2(Math.sin(d),Math.cos(d))
      if(Math.hypot(delta,g.pitch-pitch)<.003)break
      qa.look(clip(delta),clip(g.pitch-pitch));qa.step()
   }
   qa.advance(11)
 },{yaw,pitch})
}
async function windowShot({p,press,snap}){
 const detail=await p.evaluate(({spacing,center})=>{
   const {g}=qa
   let frames=0,gap=Infinity
   for(;frames<7700&&g.plugins.id==='skytrain';frames++){
      const v=g.plugins.states.skytrain
      gap=Math.abs(v.distance+v.sign*spacing-center)
      if(gap<2.09&&v.shootable)break
      qa.step()
   }
   qa.render()
   const shot=g.plugins.query('camera.frame',{profile:'skytrain'})
   return {frames,gap,xyz:g.p.toArray(),shot:shot?.subject,framed:shot?.framed,inside:g.plugins.id==='skytrain'}
 },apmInfo)
 assert.ok(detail.inside&&detail.gap<2.09,JSON.stringify(detail))
 assert.equal(detail.shot,'vortex')
 assert.equal(detail.framed,true)
 await snap('window')
 await press('j',26)
 assert.ok(await p.evaluate(()=>qa.g.plugins.query('photography.record',{summary:true}).landmarks.vortex?.score>0))
 await press('e',134)
 assert.ok(await p.evaluate(()=>qa.g.plugins.id!=='skytrain'))
 return detail
}
export async function walkSection(args,w,state){
 const {p,s,press,ticks,touch,snap}=args
 const extra=sections[s.key],receipts=[]
 for(const key of [s.key,...extra]){
    const stop=w.stops.find(x=>x.key===key)
    const before=await state()
    assert.ok(!earned(stop,before.records),'Already awarded before action '+key)
    let trace
    if(sidewalks[key]){
       // Stroll at narrow counters and through the two open hotel doors.
       if(!touch)await press('t',2)
       trace=await (touch?.walk||traverse)(p,sidewalks[key])
       if(!touch)await press('t',2)
       if(key==='crown')await portrait(p,touch)
       await snap('walk-'+key)
    }
    const result=key==='vortex'?await windowShot(args):await play({
       ...args,s:stop,stayAboard:key==='train',snap:(kind='play')=>snap(key+'-'+kind)
    })
    await ticks(24)
    const after=await state()
    assert.ok(earned(stop,after.records)&&after.synced&&!after.gl&&!after.volatile,'Missing receipt for '+key)
    receipts.push({key,result,trace,xyz:after.xyz,focus:after.records.journal.trip?.focus})
 }
 return {extra,receipts}
}
