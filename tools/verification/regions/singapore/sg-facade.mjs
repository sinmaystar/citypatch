import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import {recordApproach} from '../../motion.mjs'
import {paintedDuration} from '../../pacing.mjs'
import {state} from '../../places.mjs'
import {saved} from '../../progress.mjs'

const amoy='1.2804895, 103.8468845'
const sites=[
  {id:'cecil-street'},
  {id:'cecil-ride',search:'cecil-street',ride:true},
  {id:'amoy-street',query:amoy},
  {id:'amoy-ride',query:amoy,ride:true},
  {id:'joo-chiat-road'},
  {id:'joo-chiat-touch',search:'joo-chiat-road',mobile:true}
]

async function hold(ui,key,fn){
  const {p,action}=ui
  await action('hold '+key,()=>p.keyboard.down(key))
  try {await fn()}
  finally {await action('release '+key,()=>p.keyboard.up(key))}
}

async function touchWalk(ui){
  const {p,action}=ui
  const pad=await p.locator('#stick').boundingBox()
  assert(pad,'The movement stick is visible')
  const session=await p.context().newCDPSession(p)
  const at=dx=>[{x:pad.x+pad.width*(.5+dx),y:pad.y+pad.height*.5}]
  const touch=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points})
  try{
    await action('drag movement stick right',async()=>{
      await touch('touchStart',at(0))
      await touch('touchMove',at(.33))
    },'#stick')
    await wait(1850)
  }finally{
    await action('release movement stick',()=>touch('touchEnd',[]),'#stick')
    await session.detach()
  }
}

async function visit(ui,site){
  await ui.click('#city')
  if(site.mobile)await ui.click('#map')
  else await ui.press('m')
  await ui.show('#streetQuery')
  const search=site.search??site.id
  await ui.fill('#streetQuery',site.query??search)
  const row=site.query?'#results button:first-child':'[data-stop="'+search+'"]'
  await ui.click(row)
  const label=await ui.p.locator(row+' span').innerText()
  if(site.query)assert.equal(label,site.query)
  await ui.click('#travel')
  await ui.hide('#atlas')
  await state(ui.p,'Arrived · '+label)
  if(!site.mobile){
    await ui.press('v')
    await ui.p.locator('#view[aria-pressed="true"]').waitFor({state:'attached'})
  }
  await wait(900)
  await ui.snap('street')
}

async function drive(ui,site){
  const {p,report,snap}=ui
  await visit(ui,site)
  if(!site.ride){
    const walk=site.mobile?()=>touchWalk(ui):()=>hold(ui,site.id==='cecil-street'?'w':'d',()=>wait(1850))
    await recordApproach(ui,walk)
    const moved=await snap('walked')
    assert.notEqual(moved.sha256,report.frames.find(frame=>frame.name.endsWith('-street')).sha256)
    return
  }
  // At Cecil Street the junction needs a little more room for the call.
  if(!site.query)await hold(ui,'w',()=>wait(1850))
  await ui.press('7')
  await state(p,/bike|bicycle/i)
  await snap('called-bike')
  await ui.press('e')
  await state(p,/get off.*\b0 km\/h/i)
  await snap('mounted')
  await recordApproach(ui,()=>hold(ui,'w',async()=>{
    await state(p,/get off.*(?:[89]|[1-9][0-9]+) km\/h/i)
    await paintedDuration(p,1850)
  }))
  await snap('ridden')
  await hold(ui,'Space',()=>state(p,/get off.*\b0 km\/h/i))
  await ui.press('e')
  await ui.show('#walk:not(.engaged)')
  await state(p,/^(?!.*Get off).+/i)
  const ride=await saved(p,report.city,'cycling')
  assert.equal(ride.bike?.trips,1,'Expected one completed bicycle ride')
  assert(ride.bike.metres>=2,'Expected at least 2 m, rode '+ride.bike.metres+' m')
  report.effects.ride=ride.bike
  await snap('dismounted')
}

export default {locale:'en',entries:Object.fromEntries(sites.map(site=>[site.id,{
  mobile:site.mobile,
  viewport:site.mobile?{width:852,height:393}:{width:1600,height:900},
  needsPlugins:site.ride?['cycling']:[],
  drive:ui=>drive(ui,site)
}]))}
