/* global document, requestAnimationFrame */
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import {recordApproach} from '../../motion.mjs'
import {enter} from '../../enter.mjs'
import {state} from '../../places.mjs'

async function visit(ui,id,name,label,caption){
  if(ui.mobile)await ui.click('#map')
  else await ui.press('m')
  await ui.show('#streetQuery')
  await ui.fill('#streetQuery',name)
  await ui.click('[data-stop="'+id+'"]')
  assert.equal(await ui.p.locator('.choice strong').innerText(),name)
  if(caption){
    assert.ok((await ui.p.locator('.choice small').innerText()).includes(caption))
    await ui.snap(label+'-atlas')
  }
  await ui.click('#travel')
  await ui.hide('#atlas')
  await state(ui.p,'已抵达 · '+name)
  await ui.snap(label)
}

async function walk({p,mobile,action},key,duration,direction){
  if(mobile){
    const session=await p.context().newCDPSession(p)
    const stick=await p.locator('#stick').boundingBox()
    assert(stick,'Movement stick is unavailable')
    const point={x:stick.x+stick.width*.5,y:stick.y+stick.height*.5}
    const [x,y]={a:[-.35,0],s:[0,.34],w:[0,-.34]}[key]
    const travel={x:point.x+x*stick.width,y:point.y+y*stick.height}
    try {
      await action('hold touch stick '+direction,async()=>{
        await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
        await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[travel]})
        await wait(duration)
      },'#stick')
    }finally{
      await action('release touch stick',()=>session.send('Input.dispatchTouchEvent',{
        type:'touchEnd',touchPoints:[]
      }),'#stick')
      await session.detach()
    }
  }else{
    await action('hold '+key.toUpperCase()+' '+direction,()=>p.keyboard.down(key))
    try {await wait(duration)}
    finally {await action('release '+key.toUpperCase(),()=>p.keyboard.up(key))}
  }
}

async function timings(p){
  return p.evaluate(async()=>{
    const frames=[]
    let previous
    for(let i=0;i<100;i++){
      const stamp=await new Promise(resolve=>requestAnimationFrame(resolve))
      if(i>=10)frames.push(stamp-previous)
      previous=stamp
    }
    frames.sort((a,b)=>a-b)
    return {intervals:frames.length,medianMs:frames[45],p95Ms:frames[85],maxMs:frames.at(-1)}
  })
}

async function daylight(ui){
  await ui.click('#map')
  await ui.show('#atlas')
  const weather='[data-menu="weatherbox"]'
  if(!await ui.p.locator(weather).count()){
    ui.report.effects.lookoutLighting='edition-default'
    await ui.click('#resume')
    await ui.hide('#atlas')
    return
  }
  await ui.click(weather)
  await ui.show('#weatherbox')
  await ui.click('[data-sky="clear"]')
  await ui.action('keep the clear midday sky',()=>ui.p.locator('#pace').selectOption('0'),'#pace')
  const slider=ui.p.locator('#sundial')
  if(ui.mobile){
    const box=await slider.boundingBox()
    assert(box,'The weather timeline is unavailable')
    const position={x:box.width*784/1439,y:box.height/2}
    await ui.action('tap the weather timeline near 13:04',()=>slider.tap({position}),'#sundial')
  }else await ui.click('[data-hour="13.066"]')
  const minute=Number(await slider.inputValue())
  assert.ok(Math.abs(minute-784)<=12,'Expected midday on the weather timeline')
  assert.equal(await ui.p.locator('[data-sky="clear"]').getAttribute('aria-pressed'),'true')
  ui.report.effects.lookoutLighting={sky:'clear',minute}
  await ui.click('#accept')
  await ui.hide('#weatherbox')
}

async function gallery(ui){
  const {p,snap,click,report}=ui
  await enter(ui)
  await visit(ui,'jewel-changi-airport','星耀樟宜','l1-arrival')
  if(ui.mobile){
    const camera='[data-bind="KeyC"]:visible'
    const shutter='[data-bind="Mouse0"]:visible'
    await click(camera)
    await ui.show(shutter)
    await snap('l1-touch-viewfinder')
    await click(camera)
    await ui.hide(shutter)
  }else{
    await ui.press('v')
    await p.waitForFunction(()=>document.querySelector('#view').getAttribute('aria-pressed')==='true')
    await snap('l1-eye-level')
  }
  if(!report.identity.software)report.effects.browserFrameIntervals=await timings(p)
  await recordApproach(ui,async()=>{
    await walk(ui,'w',1900,'toward the L1 basin')
    await snap('l1-approach')
    await visit(ui,'jewel-rain-vortex','雨漩涡水幕','b2-acrylic')
    await walk(ui,'w',1260,'toward the B2 water column')
    await walk(ui,'a',1320,'along the B2 gallery')
    await snap('b2-promenade')
  })
  await visit(ui,'jewel-canopy-bridge','星耀樟宜天悬桥','l5-bridge')
  await daylight(ui)
  await visit(ui,'jewel-east-lookout','星耀樟宜东侧观景处','l5-east-lookout','L5 · 雨漩涡与樟宜轻轨')
  if(ui.mobile)await click('#view')
  await ui.show('#view[aria-pressed="true"]')
  await snap('l5-lookout-eye-level')
  await walk(ui,'w',1400,'down the east stairs')
  await snap('l5-east-stairs')
  await walk(ui,'a',1250,'against the east stair rail')
  await snap('l5-east-rail')
  await walk(ui,'s',1700,'back up to the lookout')
  await ui.show('#walk:not(.engaged) #map')
  await snap('l5-east-return')
  await visit(ui,'jewel-changi-airport','星耀樟宜','l1-return')
  await ui.show('#view[aria-pressed="true"]')
}

export default {entries:{
  desktop:{drive:gallery,viewport:{width:1920,height:1080}},
  touch:{drive:gallery,mobile:true,viewport:{width:852,height:393},needsPlugins:['photography']}
}}
