import assert from 'node:assert/strict'
import {cpSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {closeBrowsers,doctor,journey,withBrowser} from '../tools/verification/browser.mjs'
import {folder,fresh,identify,start,write} from '../tools/verification/session.mjs'
import {digest,json} from '../tools/build/site.mjs'
import {enter} from '../tools/verification/enter.mjs'
import {forward,goTo,state} from '../tools/verification/places.mjs'

const [label,id]=process.argv.slice(2)
assert.match(label??'',/^[a-z0-9-]+$/,'Supply a label and optional live verification run ID')
const output=join('test/output/baywater',label)
mkdirSync(join('test/output/baywater'),{recursive:true})
mkdirSync(output)
const button=code=>'[data-bind="'+code+'"]'
const speed=/(?:^|\s)(?:1[3-9]|[2-9]\d) km\/h/

async function lighting(ui,night){
  await ui.press('n')
  await ui.show('#weatherbox')
  await ui.click('[data-sky="clear"]')
  await ui.click(night?'[data-hour="20.01667"]':'[data-hour="13.066"]')
  await ui.action('choose fixed in-game time',()=>ui.p.locator('#pace').selectOption('0'),'#pace')
  await ui.click('#accept')
  await ui.hide('#weatherbox')
  await settle(ui.p)
}

async function settle(p){
  // Atlas travel changes the status before the new camera frame reaches
  // the compositor. Wait for the first local scene and its reflection.
  await p.evaluate(async()=>{
    for(let frame=0;frame<6;frame++)await new Promise(requestAnimationFrame)
  })
}

async function look(ui,key,ms){
  const {p,action}=ui
  await action('hold '+key+' to frame the water',()=>p.keyboard.down(key))
  try{await p.waitForTimeout(ms)}
  finally{await action('release '+key,()=>p.keyboard.up(key))}
  await settle(p)
}

// RequestAnimationFrame measures displayed cadence including the whole scene.
// Collect it separately from screenshots to avoid recording PNG readbacks.
function cadence(p){
  return p.evaluate(async()=>{
    const laps=[]
    for(let trial=0;trial<5;trial++){
      let last=await new Promise(requestAnimationFrame)
      const intervals=[]
      for(let frame=0;frame<60;frame++){
        const next=await new Promise(requestAnimationFrame)
        intervals.push(next-last)
        last=next
      }
      laps.push(intervals)
    }
    return laps
  })
}

async function sequence(ui){
  const {p,report}=ui
  const session=await p.context().newCDPSession(p)
  const frames=[]
  let resolve
  const done=new Promise(ok=>{resolve=ok})
  session.on('Page.screencastFrame',({data,metadata,sessionId})=>{
    session.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
    if(frames.length>=8)return
    frames.push(metadata.timestamp)
    writeFileSync(join(output,'motion-'+String(frames.length).padStart(2,'0')+'.png'),Buffer.from(data,'base64'))
    if(frames.length===8)resolve()
  })
  const timer=setTimeout(resolve,12000)
  try{
    await session.send('Page.startScreencast',{format:'png',everyNthFrame:1})
    await done
    assert.equal(frames.length,8,'Capture eight displayed compositor frames')
    assert(frames.every((at,i)=>i===0||at>frames[i-1]),'Repeated compositor timestamp')
    report.effects.motionTimestamps=frames
  }finally{
    clearTimeout(timer)
    await session.send('Page.stopScreencast')
    await session.detach()
  }
}

async function outing(ui){
  const {p,mobile,click,press,snap,report}=ui
  const interact=()=>mobile?click(button('KeyE')):press('e')
  await enter(ui)
  if(!mobile){
    await lighting(ui,false)
    await goTo(ui,'the-helix-lookout')
    await settle(p)
    await look(ui,'ArrowRight',560)
    await look(ui,'ArrowDown',130)
    await snap('marina-across-basin')
  }
  await goTo(ui,'boat-3')
  await state(p,'驾驶快艇')
  await settle(p)
  await snap('marina-berth')
  if(!mobile){
    report.effects.framesMs=await cadence(p)
    write(join(output,'cadence-marina.json'),report.effects.framesMs)
    await lighting(ui,true)
    await snap('marina-night')
    await lighting(ui,false)
  }
  await interact()
  await state(p,'离开快艇')
  await snap('hull-at-rest')
  await forward(ui,async()=>{
    await state(p,speed)
    await snap('underway')
    report.effects.speed=await p.locator('#play-status').innerText()
    assert.match(report.effects.speed,speed)
    if(!mobile)await ui.action('capture eight displayed frames while holding throttle',()=>sequence(ui))
  })
  await interact()
  await p.waitForFunction(()=>!document.querySelector('#play-status').textContent.includes('km/h'))
  await snap('dismounted')
  if(!mobile){
    await goTo(ui,'bedok-jetty')
    await settle(p)
    await snap('bedok-arrival')
    await look(ui,'ArrowDown',210)
    await snap('bedok-water')
    report.effects.framesBedokMs=await cadence(p)
    write(join(output,'cadence-bedok.json'),report.effects.framesBedokMs)
    await look(ui,'ArrowLeft',600)
    await look(ui,'ArrowUp',170)
    await snap('bedok-looking-east')
    await goTo(ui,'sentosa')
    await settle(p)
    await snap('palawan-shore')
  }
}

const entries={desktop:{},touch:{mobile:true,viewport:{width:845,height:390}}}
const owner=id?null:await start('baywater-'+fresh())
const shutdown=async()=>{
  await closeBrowsers()
  await owner?.close()
  process.exitCode=130
}
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,shutdown)
try{
  const run=await identify(id??owner.run.id)
  await withBrowser(async browser=>{
    write(join(output,'doctor.json'),await doctor(run.id,browser,'singapore',true))
    const attempt=fresh()
    for(const [entry,options] of Object.entries(entries)){
      await journey(run,browser,'sg-water',entry,outing,{city:'singapore',...options},attempt)
      cpSync(join(folder(run.id),'proof','sg-water',entry+'-'+attempt),join(output,entry),{recursive:true})
    }
    write(join(output,'proof.json'),{session:run.id,build:run.build.id,attempt})
  })
}finally{
  if(owner)await owner.close()
  for(const signal of ['SIGINT','SIGTERM'])process.off(signal,shutdown)
}

const bytes=(entry,file)=>readFileSync(join(output,entry,file))
for(const entry of Object.keys(entries)){
  const report=JSON.parse(bytes(entry,'report.json'))
  const receipt=JSON.parse(bytes(entry,'receipt.json'))
  assert(report.pass)
  assert.equal(receipt.report,digest(json(report)))
  for(const frame of report.frames){
    assert.equal(frame.sha256,digest(bytes(entry,frame.name+'.png')))
    assert.equal(frame.ariaSha256,digest(bytes(entry,frame.name+'.aria.txt')))
  }
}
console.log('RETAINED',output)
