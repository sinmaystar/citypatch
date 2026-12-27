import {gameURL} from './game-url.mjs'
// Follow the same lift-free pedestrian paths as a player. The T1 run,
// both MRT exits, the basement and canopy use the live movement integrator.
import {launch} from './launch.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {site} from '../cities/singapore/art/sg-resort/jewel.js'
const [tag='first',names='T1,T2,T3,Pool,High,West',width=1240]=process.argv.slice(2)
const {X,Z,yaw,links}=site
const root='test/output/sg-airport/'+tag+'/'
mkdirSync(root,{recursive:true})
const points={
 Drop:[[-56.61,-126.9],[-56.61,-129.364],[-40,-129.364],[-34.4,-129.364],[-34.4,-139.6],[0,-139.6],[0,-129.364],[0,-84],[0,-23.5],[-8.91,-10.23],[-12.48,-4.12],[-12.91,2.55],[-9.57,9.47],[-3.67,12.89],[0,15],[0,27.77]],
 T1:[[0,-131],[0,-84],[0,-31],[0,-13.6]],
 T2:[[79.26,343.54],[116.41,343.54],[116.41,243.781],...links.T2.slice().reverse()],
 T3:[[-83.28,343.54],[-136.67,343.54],[-136.67,300.617],[-145.4,298.418],...links.T3.slice().reverse()],
 Pool:[[0,13.5],[6,16.4],[21.6,18.4],[21.6,28.253],[4.9,28.253],[4.9,23.733],[21.4,23.733],[12.2,8.11],[6.04,6.04]],
 High:[[12.178,0],[74.13,0],[74.34,-12.4],[63.63,-27.24],[42.43,-40.414],[25.113,-40.414],[3.131,-40.414]],
 West:[[-12.178,0],[-74.13,0],[-74.34,-12.4],[-63.63,-27.24],[-42.43,-40.414],[-25.113,-40.414],[-3.131,-40.414]]
}
const browser=await launch(),view={width:+width,height:Math.round(+width*.5625)}
const tab=await browser.newPage({viewport:view})
const errors=[],runs=[],blocked=[]
tab.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
tab.on('console',e=>{if(e.type()==='error'&&!/favicon/i.test(e.text()))errors.push(e.text().slice(0,320))})
const report={tag,runs,errors,blocked}
try{
 await tab.goto(gameURL(),{timeout:94000})
 await tab.waitForSelector('#city:enabled,#error:not([hidden])',{timeout:92000})
 if(await tab.isVisible('#error'))throw Error(await tab.textContent('#error'))
 await tab.evaluate(()=>qa.manual());await tab.click('#city')
 for(const name of names.split(',')){
    assert.ok(points[name],'Unknown airport route '+name)
    const path=points[name].map(([u,v])=>[X+u*Math.cos(yaw)-v*Math.sin(yaw),Z+u*Math.sin(yaw)+v*Math.cos(yaw)])
    const legs=[],run={name,legs}
    run.gate=await tab.evaluate(({name,path})=>{
      const {g}=qa
      const {weather,rail}=g.sg
      const cg=rail.stations.find(q=>q.code==='CG2')
      const gate=cg.gates.find(q=>q.ref===name)
      const [x,z]=gate?[gate.x,gate.z]:path[0]
      const y=gate?.y??(name==='Drop'?10.213:4.18)
      const yaw=Math.atan2(path[1][0]-x,z-path[1][1])
      qa.clear()
      if(!g.arrive({x,y,z,yaw,pitch:.061,raw:true}))throw Error('Cannot reach the diagnostic start')
      g.city.graphics.update(true)
      g.strolling=false
      weather.set({hour:14.764,rate:0,mode:'clear'})
      qa.advance(14)
      const from={x,y,z,here:g.p.toArray(),near:g.near()?.text}
      if(gate){
        qa.push('KeyE');qa.advance(19);qa.stop('KeyE')
        const platform=g.plugins.states.rail
        from.platform=platform?.station
        from.terminal=platform?.terminal
        qa.push('Space');qa.advance(15);qa.stop('Space')
        from.exit=g.p.toArray()
        from.ownerAfter=g.plugins.id??null
        from.walk=Math.hypot(x-g.p.x,z-g.p.z)
      }
      return from
    },{name,path})
    console.log(name,JSON.stringify(run.gate));runs.push(run)
    if(['T2','T3'].includes(name)){
      if(run.gate.platform!=='CG2'||run.gate.terminal!==name)blocked.push(name+' transit')
      if(!run.gate.exit||run.gate.walk>6||run.gate.ownerAfter)blocked.push(name+' incorrect exit')
    }
    await tab.screenshot({path:root+name+'-0.png'})
    for(let j=1;j<path.length;j++){
      const leg=await tab.evaluate(([tx,tz])=>{
        const {g,push,step,stop,advance}=qa
        let jump=[]
        let minDist=Infinity,ticks=0,stuck=0,done=false,head=Infinity,rise=0,travel=0,pop=0,occlusion=0,swim=0
        const d=()=>Math.hypot(g.p.x-tx,g.p.z-tz)
        // Include a full flight of 2.59 m/s steps in the time
        // allowance. Fail as before if progress stops for 50 ticks.
        const n=180+Math.ceil(d()*60/2.59)
        push('KeyW')
        for(;ticks<n;ticks++){
          const {x,z,y}=g.p,before=g.camera.position.clone()
          g.yaw=Math.atan2(tx-x,z-tz)
          g.pitch=.031
          step()
          const moved=Math.hypot(g.p.x-x,g.p.z-z)
          travel+=moved
          if(d()<.284){done=true;break}
          if(d()<minDist-.002){minDist=d();stuck=0}else stuck++
          if(stuck>50)break
          const ceiling=g.sg.jewelCeiling(x,z,y)
          if(ceiling!=null)head=Math.min(head,ceiling-y)
          if(g.swim)swim++
          rise=Math.max(rise,Math.abs(g.p.y-y))
          if(ticks>12&&g.camera.position.distanceTo(before)>pop){
            pop=g.camera.position.distanceTo(before)
            jump=[ticks,g.p.toArray(),before.toArray(),g.camera.position.toArray(),g.camDist]
          }
          const c=g.camera.position
          const low=g.sg.jewelFloor(c.x,c.z,g.p.y+.41)
          if(low!=null&&c.y<low-.06)occlusion++
          if(ticks%43===7)qa.render()
        }
        stop('KeyW');advance(18)
        return {done,ticks,jump,head,travel,rise,pop,occlusion,swim,dist:d(),here:g.p.toArray(),agent:g.city.people.airport.visible.length,gl:g.renderer.getContext().getError()}
      },path[j])
      legs.push(leg)
      await tab.screenshot({path:root+name+'-'+j+'.png'})
      console.log(name,j,leg.done,leg.here.map(k=>k.toFixed(2)),leg.ticks,'rise',leg.rise.toFixed(2),'pop',leg.pop.toFixed(2),'water',leg.swim,'occluded',leg.occlusion)
      if(leg.pop>.49||leg.occlusion)blocked.push([name,j,'camera',leg.pop,leg.occlusion])
      if(!leg.done||leg.gl||leg.swim){blocked.push([name,j,leg]);break}
    }
    const target={High:27.18,West:27.18,Drop:4.18,Pool:-6.22,T1:4.18,T2:10.1,T3:10.1}[name]
    if(Math.abs(legs.at(-1).here[1]-target)>.2)blocked.push(name+' floor')
 }
 assert.deepEqual(errors,[])
 assert.deepEqual(blocked,[])
}finally{
 writeFileSync(root+'report.json',JSON.stringify(report,null,2))
 await browser.close()
}
