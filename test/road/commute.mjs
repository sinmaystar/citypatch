/* global qa */
// From the visitor parking floor onto Cecil Street, then Collyer Quay.
// Use the map's actual traffic lanes as look-ahead targets, never as poses.
import assert from 'node:assert/strict'
import {trafficPilot} from './pace.mjs'
import {bayPoint} from '../../cities/singapore/driving/carpark.js'
const cecil=[257074,257148,254406,254405,254394,254395,254467,254438,251735,251743,
   251708,251709,251706,251721,251722,251836,251835,251818,251832,251805,251806,249558,249556]
const exit=[[12.05,39],[12.05,21],[12.05,10],[12.32,6.453],[13.93,3.326],[16.03,1.41],[19.6,.5],[24.09,.47]]
   .map(([u,b])=>bayPoint(u,b))
// A four-lane road's centreline is a divider. Following it puts the
// player inside both queues at a signal. Follow a through lane instead,
// including the offset joins where the carriageway gains or loses a lane.
async function throughLane(){
 const {sg}=await import('../sg-data.mjs')
 const {installLaneSurvey,laneCount,directionCount}=await import('../../cities/singapore/streets/survey.js')
 const {appendLane,meanLane}=await import('../../plugins/traffic/path.js')
 installLaneSurvey(sg)
 const road={laneCount,directionCount},route={road,path:[]}
 for(const id of cecil){
    const f=sg.ways[id]
    route.rank=Math.floor(laneCount(f)/2)
    appendLane(route,{f,first:id===257074?2:0,step:2,last:f.pts.length-2},meanLane(road,f,route.rank))
 }
 // The visitor ramp joins halfway along the first edge.
 const corner=exit.at(-1)
 let join=0,nearest=Infinity
 for(const [i,q] of route.path.entries()){
   const d=Math.hypot(q.x-corner.x,q.z-corner.z)
   if(d<nearest){nearest=d;join=i}
 }
 return route.path.slice(join+1).map(({x,z})=>({x,z}))
}
export async function traverse(p,points){
 return p.evaluate(points=>{
   const {g,push,stop,look,step}=qa
   const clip=n=>Math.max(-.079,Math.min(.079,n))
   const trace=[]
   for(const {x,z,cut=.2,fast=false,settle=14} of points){
      const range=()=>Math.hypot(g.p.x-x,g.p.z-z)
      if(fast)push('ShiftLeft')
      let best=range(),stuck=0,t=0
      for(;range()>cut&&t<3500;t++){
         const a=Math.atan2(x-g.p.x,g.p.z-z)-g.yaw
         const diff=Math.atan2(Math.sin(a),Math.cos(a))
         look(clip(diff),0)
         if(Math.abs(diff)<.312)push('KeyW')
         else stop('KeyW')
         step()
         if(range()<best-.003){best=range();stuck=0}
         if(++stuck>165)throw Error('Path obstructed '+JSON.stringify({at:g.p.toArray(),x,z,best,t}))
      }
      stop('KeyW');stop('ShiftLeft')
      if(t>=3500)throw Error('Path timeout')
      for(let i=0;i<settle;i++)step()
      trace.push({frames:t,near:g.near()?.text,dist:range(),swim:g.swim,xyz:g.p.toArray()})
   }
   qa.render()
   return trace
 },points)
}
export async function driveCommute({p,click,ticks,press,hold,snap,onRoad,touch,walk=traverse}){
 await walk(p,[{...bayPoint(4.1,42.16)},{...bayPoint(12.05,42.162)}])
 if(touch)await touch.face(-1.013)
 else await p.evaluate(target=>{
    const {g,step}=qa
    for(let i=0;i<50;i++){
       const d=target-g.yaw,a=Math.atan2(Math.sin(d),Math.cos(d))
       if(Math.abs(a)<.001)break
       qa.look(Math.max(-.082,Math.min(.082,a)),0)
       step()
    }
    qa.advance(13)
 },-1.013)
 if(touch){
    await touch.tap('menu-dispatch')
    await click('.summon [data-menu=motors]')
 }else await p.keyboard.press('Shift+8')
 await click('#motItems [data-id="altis"]')
 await click('#motTake')
 await ticks(27)
 const start=await p.evaluate(()=>{
    const {g}=qa,v=g.vehicles.find(body=>body.id==='delivery')
    return {from:g.p.toArray(),call:v?.p.toArray(),yaw:v?.yaw,near:g.near()?.text,note:qa.hud.note,
        gap:v&&g.p.distanceTo(v.p),kind:v?.kind,favourite:g.plugins.records.driving.favourite}
 })
 console.log('CALL',JSON.stringify(start))
 assert.equal(start.kind,'car')
 assert.equal(start.favourite,'altis')
 if(!start.near?.startsWith('驾驶')){
    const [x,,z]=start.call
    await walk(p,[{x,z,cut:3.6}])
 }
 await press('e',84)
 assert.equal(await p.evaluate(()=>qa.g.plugins.states.driving.active),'altis')
 await snap('board')
 const route=await throughLane()
 const pace=await p.evaluateHandle(trafficPilot)
 const pilot=await p.evaluateHandle(({route,exit,pace})=>{
    const {g,push,stop,step}=qa
    const {sin,cos,atan2,hypot,abs,min,max}=Math
    const points=[]
    function add(x,z){
       const before=points.at(-1),gap=before?hypot(x-before.x,z-before.z):0
       if(before&&gap<.01)return
       points.push({x,z,d:(before?.d||0)+gap})
    }
    for(const {x,z} of [...exit,...route])add(x,z)
    const control=(key,on)=>on?push(key):stop(key)
    const tracks=[],streets=new Set(),delays=[]
    let at=0,station=0,frame=0,best=-5,stuck=0,peak=0,ground=0,largest=0,still=0,maxStill=0,idleCredit=0
    const offset=()=>g.plugins.records.journal.distances.drive??0
    const initial=offset()
    const fmt=x=>+x.toFixed(3)
    let closest
    const active=()=>frame<22200&&stuck<=3950&&offset()<1000&&g.plugins.id==='driving'
    function controls(){
       const {x,z}=g.p,v=g.plugins.current.body
       closest=Infinity
       for(let j=at;j<min(at+5,points.length-1);j++){
          const a=points[j],b=points[j+1],l=b.d-a.d
          const u=max(0,min(1,((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(l*l)))
          const err=hypot(x-a.x-(b.x-a.x)*u,z-a.z-(b.z-a.z)*u)
          if(err<closest){at=j;station=a.d+u*l;closest=err}
       }
       const early=station<54
       const behind=station+(early?4.81:7.1)+v.speed*(early?.037:.26)
       let ahead=at
       while(ahead<points.length-2&&points[ahead+1].d<behind)ahead++
       const a=points[ahead],b=points[ahead+1]
       const u=min(1,(behind-a.d)/(b.d-a.d))
       const dx=a.x+u*(b.x-a.x)-x,dz=a.z+u*(b.z-a.z)-z
       const dir=atan2(dx,-dz)-v.yaw
       const diff=atan2(sin(dir),cos(dir))
       const turn=diff-(v.yawRate??0)*.093
       const dead=early?.027:.034
       if(early)return {turn,dead,limit:5.48,early}
       const {limit,straight}=pace(v,g.plugins.bodies(undefined,x,z,45),still)
       return {turn:straight?0:turn,dead,limit,early}
    }
    function tick(){
       const {x,z}=g.p,old=offset()
       step()
       const v=g.plugins.current.body
       const inc=hypot(g.p.x-x,g.p.z-z)
       if(inc<.00001){
          maxStill=max(maxStill,++still);idleCredit+=offset()-old
       }else still=0
       ground+=inc;largest=max(largest,inc);peak=max(peak,v.speed)
       if(still===180||still===1530||still===3790){
          const cars=g.plugins.states.traffic.vehicles.filter(({position:p})=>
            hypot(p.x-x,p.z-z)<20&&abs(p.y-g.p.y)<2.36)
          delays.push({frame,still,station:fmt(station),x:fmt(x),z:fmt(z),yaw:fmt(v.yaw),cars})
       }
       if(frame%240===0){
          const street=g.sg.road(x,z,12)?.f.name
          if(street)streets.add(street)
          tracks.push({frame,x:fmt(x),z:fmt(z),speed:fmt(v.speed),yaw:fmt(v.yaw),target:at,
            station:fmt(station),error:fmt(closest),meters:fmt(offset()),impacts:g.plugins.current.state.impacts,street})
       }
       if(station>best+1){best=station;stuck=0}
       else stuck++
       frame++
    }
    return {
       keyboard(){
          while(active()){
             const {turn,dead,limit}=controls()
             control('KeyD',turn>dead);control('KeyA',turn< -dead)
             control('KeyW',g.plugins.current.body.speed<limit-.081)
             control('Space',g.plugins.current.body.speed>limit+.187)
             tick()
          }
          for(const k of ['KeyW','KeyA','KeyD','Space'])stop(k)
       },
       next(steps=0){
          for(let i=0;i<steps&&active();i++)tick()
          if(!active())return
          const {turn,limit,early}=controls(),speed=g.plugins.current.body.speed
          const x=max(-1,min(1,turn*(early?4.61:3.1)))
          const z=speed<limit-.16?.86:speed>limit+.82&&speed>1.82?-.46:0
          return {x,z,n:early?6:8}
       },
       result(){
          qa.render()
          return {initial,meters:offset(),frame,ground,largest,peak,idleCredit,maxStill,trafficHits:g.plugins.current.state.trafficHits,impacts:g.plugins.current.state.impacts,
             streets:[...streets],tracks,delays,final:g.p.toArray()}
       }
    }
 },{route,exit,pace}).finally(()=>pace.dispose())
 let result
 try{
    if(touch){
       let input=await pilot.evaluate(c=>c.next())
       while(input){
          await touch.stick(input.x,input.z)
          // Chromium can acknowledge a touchMove before the virtual stick has
          // received it. Wait for the thumb to move before advancing physics.
          input=await pilot.evaluate(async(c,{x,z,n})=>{
             const stick=globalThis.document.querySelector('#stick')
             const scale=stick.getBoundingClientRect().width*.33/Math.max(1,Math.hypot(x,z))
             for(let frame=0;frame<6;frame++){
                const thumb=new globalThis.DOMMatrixReadOnly(stick.firstElementChild.style.transform)
                if(Math.hypot(thumb.e-x*scale,thumb.f+z*scale)<.02)return c.next(n)
                await new Promise(resolve=>globalThis.requestAnimationFrame(resolve))
             }
             throw Error('Driving stick did not reach the requested position')
          },input)
       }
       await touch.up()
    }else await pilot.evaluate(c=>c.keyboard())
    result=await pilot.evaluate(c=>c.result())
 }finally{
    await pilot.dispose()
 }
 onRoad?.({start,...result})
 await snap()
 console.log('ROAD',JSON.stringify({...result,tracks:result.tracks.slice(-3),delays:result.delays.length}))
 if(result.meters!==1000)console.log('WAIT',JSON.stringify(result.delays.slice(-2)))
 assert.equal(result.impacts,0,'Driver hit a roadside obstacle')
 assert.equal(result.trafficHits,0,'Driver hit moving traffic')
 assert.equal(result.idleCredit,0)
 assert.equal(result.meters,1000)
 assert.ok(result.ground>=result.meters-result.initial-.02,'Distance counted without movement')
 await hold('Space',82)
 await press('e',41)
 const final=await p.evaluate(()=>({active:qa.g.plugins.id,record:qa.g.plugins.records.driving.trips}))
 assert.equal(final.active,undefined)
 assert.equal(final.record.count,1)
 assert.equal(final.record.model,'altis')
 assert.ok(final.record.metres>=1000,'Exit did not preserve the completed kilometre')
 return {start,...result,trip:final.record}
}
