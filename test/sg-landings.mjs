// A deterministic collision diagnostic. Production travel is checked separately by player journeys.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'

const browser=await launch()
try{
  const page=await browser.newPage({viewport:{width:1280,height:768}})
  await page.goto(gameURL(),{timeout:120000})
  await page.waitForSelector('#city:enabled',{timeout:120000})
  const probes=await page.evaluate(()=>{
    qa.manual()
    const {g}=qa
    const points=[...qa.featured,...g.plugins.destinations,
      ...g.places.list.map(({entry,id})=>({...entry,id})),
      ...g.plugins.atlas.flatMap(layer=>layer.rows??[])]
    return points.filter(p=>p.raw||p.y!==undefined||!p.minScale).map(point=>{
      const {x,y,z,id,plugin}=point
      const fit=Number.isFinite(x+z)&&g.resolveLanding(point)
      // A lane may be empty at boot and fill with traffic as the player
      // approaches. A viewpoint above or below the road is a separate floor.
      const road=point.photo&&fit&&g.sg.road(fit.x,fit.z)
      const verge=road&&Math.abs(fit.y-road.y)<1.8
        ?{name:road.f.name,clearance:road.d-road.f.h/2}:undefined
      const airGap=point.photo&&fit?fit.y-g.space.ground(fit.x,fit.z,fit.y+.46):undefined
      return {id,plugin,x,y,z,verge,airGap,landing:fit?{x:fit.x,y:fit.y,z:fit.z}:null}
    })
  })
  const blocked=probes.filter(p=>!p.landing)
  const dir='test/output/landings'
  mkdirSync(dir,{recursive:true})
  writeFileSync(dir+'/probes.json',JSON.stringify({simulation:true,probes,blocked},null,2)+'\n')
  assert.ok(probes.length,'No map entries to inspect')
  console.log('Initial map landings checked',probes.length)
  assert.deepEqual(blocked,[],'Blocked map arrivals '+JSON.stringify(blocked))
  const inTraffic=probes.filter(p=>p.verge?.clearance<0)
  assert.deepEqual(inTraffic,[],'Photo viewpoints inside a traffic lane '+JSON.stringify(inTraffic))
  // onFoot marks a player more than 3.5 cm above support as airborne.
  // The camera then closes immediately if opened on the arrival frame.
  const airborne=probes.filter(p=>p.airGap>.035)
  assert.deepEqual(airborne,[],'Photo viewpoints above walking support '+JSON.stringify(airborne))
}finally{await browser.close()}
