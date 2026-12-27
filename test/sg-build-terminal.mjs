import {gameURL} from './game-url.mjs'
// Use npm run simulate -- sg-build-terminal for a fresh diagnostic build.
// One uninterrupted public-side transfer, including the T4 return trip.
// Only the initial MRT exit is positioned explicitly. Every other movement
// uses the real Avatar, E prompts, vehicle scheduling and stairs.
import {launch} from './launch.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {airportPoint} from '../cities/singapore/places/resort/jewel.js'
import trafficSettings from '../cities/singapore/plugins/traffic.json' with {type:'json'}

const shuttleServices=trafficSettings.config.shuttle.bays.map(bay=>bay.ref)
const [tag='current',entry='CG2',width='960']=process.argv.slice(2)
const folder='test/sg-build-output/resort/kerbs-'+tag+'/'
mkdirSync(folder,{recursive:true})
const b=await launch()
const p=await b.newPage({viewport:{width:+width,height:Math.round(+width*9/16)}})
const errors=[],events=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error'&&!/favicon/i.test(e.text()))errors.push(e.text().slice(0,320))})
const log=(label,data)=>{events.push({label,data});console.log(label,JSON.stringify(data))}
async function shot(label){
 const state=await p.evaluate(services=>{
    const {g}=qa
    qa.render()
    const show=({x,y,z})=>[x,y,z].map(n=>+n.toFixed(3))
    const {passenger,vehicles}=g.plugins.states.traffic
    const rides=vehicles.filter(bus=>services.includes(bus.service)).map(bus=>({
      position:show(bus.position),service:bus.service,stop:bus.stop,nextStop:bus.nextStop,speed:+bus.speed.toFixed(2)
    }))
    return {pos:show(g.p),near:g.near()?.text,passenger,owner:g.plugins.id,time:+g.t.toFixed(1),rides,gl:g.renderer.getContext().getError()}
 },shuttleServices)
 log(label,state)
 await p.screenshot({path:folder+label+'.png'})
 assert.equal(state.gl,0)
 return state
}
async function walk(label,pts,ygoal){
 const path=pts.map(([x,z])=>airportPoint(x,z))
 const pathLog=await p.evaluate(path=>{
    const {g,push,step,stop,render}=qa
    let n=0,fall=0,lowest=99,occ=0,swim=0,first=null
    let start=g.t
    for(const [x,z] of path){
      const dist=()=>Math.hypot(g.p.x-x,g.p.z-z)
      let min=dist(),stuck=0
      push('KeyW')
      for(let i=0;i<3600&&dist()>.237;i++){
        g.yaw=Math.atan2(x-g.p.x,g.p.z-z)
        g.pitch=-.067
        const prev=g.p.y
        step()
        n++
        if(g.swim)swim++
        const head=g.sg.airportCeiling(g.p.x,g.p.z,g.p.y)
        if(head!=null)lowest=Math.min(lowest,head-g.p.y)
        fall=Math.max(fall,Math.abs(g.p.y-prev))
        const c=g.camera.position
        const floor=g.sg.airportY(c.x,c.z,g.p.y+.412)
        if(floor!=null&&c.y<floor-.04)occ++
        if(n%96===31)render()
        if(dist()<min-.005){min=dist();stuck=0}else if(++stuck>78)break
      }
      stop('KeyW')
      if(dist()>.256){
        first={target:[x,z],dist:dist(),here:g.p.toArray(),near:g.near()?.text}
        break
      }
    }
    for(let i=0;i<28;i++)step()
    return {n,first,lowest,fall,occ,swim,t:g.t-start}
 },path)
 log(label+'-walk',pathLog)
 const state=await shot(label)
 assert.equal(pathLog.first,null)
 assert.equal(pathLog.swim,0)
 assert.ok(pathLog.fall<.52)
 assert.ok(Math.abs(state.pos[1]-ygoal)<.31)
 return state
}
async function ride(tag,to){
 const cue=await p.evaluate(services=>{
    const {g,step,push,stop}=qa
    const match=()=>/^搭乘/.test(g.near()?.text||'')&&g.plugins.states.traffic.vehicles.some(
      bus=>services.includes(bus.service)&&bus.stop&&g.p.distanceTo(bus.position)<9
    )
    let wait=0
    for(;wait<5430&&!match();wait++){
       const ask=g.near()?.text?.includes('等候免费接驳车')
       if(ask)push('KeyE')
       step()
       if(ask)stop('KeyE')
    }
    if(!match())return {wait,reason:g.near()?.text||'no vehicle'}
    const at=g.near()?.text
    push('KeyE');step();stop('KeyE')
    for(let i=0;i<1830;i++){
       if(g.near()?.text?.startsWith('到站下车'))break
       step()
    }
    const name=g.near()?.text
    push('KeyE');step();stop('KeyE')
    return {wait,at,name}
 },shuttleServices)
 log(tag+'-board',cue)
 const state=await shot(tag+'-boarded')
 assert.ok(state.owner==='traffic'&&state.passenger&&cue.name?.includes(to))
 const trip=await p.evaluate(()=>{
    const {g,step,render}=qa
    let n=0,y=99,max=0,travel=0,swim=0,stalled=0,traffic=[]
    for(;n<46800&&g.plugins.id==='traffic';n++){
       const last=g.p.clone()
       step()
       if(g.plugins.id==='traffic'){
         const d=last.distanceTo(g.p)
         max=Math.max(max,d);travel+=d
         stalled=d>.01?0:stalled+1
         if(stalled>3650){
           traffic=g.plugins.states.traffic.vehicles.filter(v=>g.p.distanceTo(v.position)<61)
           break
         }
       }
       if(g.swim)swim++
       y=Math.min(g.p.y,y)
       if(n%731===465)render()
    }
    for(let i=0;i<20;i++)step()
    return {n,y,max,travel,swim,traffic}
 })
 log(tag+'-trip',trip)
 const end=await shot(tag+'-alight')
 assert.ok(!end.passenger&&trip.n<46800&&trip.travel>2011.)
 assert.ok(trip.max<.571&&trip.swim===0)
}
try{
 await p.goto(gameURL(),{timeout:94000})
 await p.waitForSelector('#city:enabled,#error:not([hidden])',{timeout:94000})
 if(await p.isVisible('#error'))throw Error(await p.textContent('#error'))
 await p.evaluate(()=>qa.manual());await p.click('#city')
 await p.evaluate(entry=>{
   const {g}=qa
   qa.clear()
   const cg2=g.sg.rail.stations.find(s=>s.code==='CG2')
   const from=entry==='T4'?{x:11213.843,y:10.213,z:-7003.233}:entry==='T2'?{x:11868.77,y:4.18,z:-9004.84}:cg2.gates.find(q=>q.ref==='T2')
   if(!g.arrive({x:from.x,y:from.y,z:from.z,raw:true,yaw:1.974,pitch:-.093}))throw Error('Cannot reach the diagnostic start')
   g.city.graphics.update(true)
   g.strolling=false
   g.sg.weather.set({hour:15.1,rate:0,mode:'clear'})
   qa.advance(2)
 },entry)
 await shot(entry+'-start')
 if(entry==='CG2')await walk('T2-door-1',[[88.033,343.54],[88.033,360.55],[63.127,360.55],[63.127,389.41],[56.121,404.02],[56.121,421.],[51.921,421.]],4.18)
 if(entry!=='T4')await ride('T2-outbound','T4')
 await walk('T4-lounge',[[237.682,2519.],[237.682,2470.863],[241.067,2470.863],[241.067,2441.],[239.773,2441.]],4.18)
 await ride('T4-return','T2')
 const gate=await walk('CG2-back',[[56.121,421.],[56.121,404.02],[63.127,389.41],[63.127,360.55],[88.033,360.55],[88.033,343.54],[79.26,343.54]],4.)
 assert.ok(gate.near?.includes('CG2')||gate.near?.includes('进站'))
 assert.deepEqual(errors,[])
}finally{
 writeFileSync(folder+'report.json',JSON.stringify({events,errors},null,2))
 await b.close()
}

