/* global cancelAnimationFrame, document, requestAnimationFrame */
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import {recordApproach} from '../../motion.mjs'
import {walkBudget} from '../../pacing.mjs'
import {state,walkTo} from '../../places.mjs'

const landmarks=[
  {id:'chijmes',key:'w',second:'chijmes-hall',
    threshold:{drag:[-2,12],back:4100,forward:4450,outside:6.2,inside:3.9}},
  {id:'raffles-hotel',key:'d',second:'raffles-grand-lobby',query:'Raffles Grand Lobby',
    threshold:{drag:[57,62],back:4820,outside:9,inside:5.2,area:/Raffles Hotel · Lobby/}},
  {id:'old-hill-street-police-station',key:'d'},
  {id:'kranji-war-memorial',key:'w',second:'kranji-war-cemetery'}
]

async function choose(ui,id,query=id){
  await ui.press('m')
  await ui.show('#streetQuery')
  await ui.fill('#streetQuery',query)
  const row=`[data-stop="${id}"]`
  await ui.click(row)
  return row
}

async function visit(ui,id,label,query){
  const row=await choose(ui,id,query)
  const name=await ui.p.locator(row+' span').innerText()
  await ui.snap(label+'-selected')
  await ui.click('#travel')
  await ui.hide('#atlas')
  await state(ui.p,'Arrived · '+name)
  await wait(550)
  await ui.snap(label)
}

async function walk(ui,key,duration){
  const {p,action}=ui
  await action('hold '+key.toUpperCase(),()=>p.keyboard.down(key))
  try {
    if(!ui.report.identity.software)await wait(duration)
    else await p.evaluate(({duration,timeout})=>new Promise((resolve,reject)=>{
      let handle,previous,remaining=duration
      const deadline=setTimeout(()=>{
        cancelAnimationFrame(handle)
        reject(Error('Held movement did not reach the required frame time'))
      },timeout)
      function frame(now){
        // The software renderer limits catch-up to 200 ms per paint.
        if(previous!==undefined)remaining-=Math.min(200,now-previous)
        previous=now
        if(remaining>0)handle=requestAnimationFrame(frame)
        else{clearTimeout(deadline);resolve()}
      }
      handle=requestAnimationFrame(frame)
    }),{duration,timeout:walkBudget(p,duration)})
  }
  finally {await action('release '+key.toUpperCase(),()=>p.keyboard.up(key))}
}

async function distanceTo(ui,id,query){
  await choose(ui,id,query)
  const details=await ui.p.locator('#atlas .choice small').innerText()
  const distance=Number(details.match(/([\d.]+) m$/)?.[1])
  assert(Number.isFinite(distance),'Atlas did not show a distance in metres: '+details)
  await ui.click('#resume')
  await ui.hide('#atlas')
  return distance
}

async function thresholdWalk(ui,route,id,query){
  const {p,action}=ui
  const [dx,dy]=route.drag
  await action('drag the camera toward the threshold',async()=>{
    const canvas=await p.locator('#world').boundingBox()
    assert(canvas)
    const x=canvas.x+canvas.width*.5,y=canvas.y+canvas.height*.475
    await p.mouse.move(x,y)
    await p.mouse.down()
    await p.mouse.move(x+dx,y+dy)
    await p.mouse.up()
  },'#world')
  await walk(ui,'s',route.back)
  await wait(550)
  if(route.area)assert.doesNotMatch(await p.locator('#play-status').innerText(),route.area)
  const outside=await distanceTo(ui,id,query)
  assert(outside>route.outside,'Walk out stopped at '+outside+' m from '+id)
  await ui.snap('outside-threshold')
  await recordApproach(ui,()=>route.area?walkTo(ui,route.area):walk(ui,'w',route.forward))
  const inside=await distanceTo(ui,id,query)
  assert(inside<route.inside,'Walk in stopped at '+inside+' m from '+id)
  ui.report.effects.threshold={outside,inside}
  await ui.snap('through-threshold')
}

async function drive(ui,{id,key,second,query,threshold}){
  await ui.click('#city')
  await visit(ui,id,'exterior')
  await ui.press('v')
  await ui.p.waitForFunction(()=>document.querySelector('#view')?.getAttribute('aria-pressed')==='true')
  await ui.snap('eye-level')
  if(threshold)await walk(ui,key,1500)
  else await recordApproach(ui,()=>walk(ui,key,1500))
  const after=await ui.snap('exterior-moved')
  assert.notEqual(after.sha256,ui.report.frames.find(frame=>frame.name.endsWith('-eye-level')).sha256)
  if(second){
    await visit(ui,second,'second-view',query)
    if(threshold)await thresholdWalk(ui,threshold,second,query)
    else{
      await walk(ui,'w',1100)
      await ui.snap('second-view-moved')
    }
  }
}

export default {locale:'en',entries:Object.fromEntries(landmarks.map(site=>[
  site.id,{viewport:{width:1600,height:900},drive:ui=>drive(ui,site)}
]))}
