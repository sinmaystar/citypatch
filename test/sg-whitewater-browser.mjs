import assert from 'node:assert/strict'
import {copyFileSync,cpSync,mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {withBrowser,doctor,journey} from '../tools/verification/browser.mjs'
import {digest} from '../tools/build/site.mjs'
import {planDrive} from '../tools/verification/proof.mjs'
import {enter} from '../tools/verification/enter.mjs'
import {goTo,state} from '../tools/verification/places.mjs'
import {folder,identify,write} from '../tools/verification/session.mjs'

const [id,label]=process.argv.slice(2)
assert.match(label??'',/^[a-z0-9-]+$/,'Supply a live verification run ID and a new evidence label')
const output=join('test/output/whitewater',label)
mkdirSync(join('test/output/whitewater'),{recursive:true})
mkdirSync(output)

const speed=/(?:^|\s)(?:[3-9]\d) km\/h/
async function held(ui,key,during){
  const {p,action}=ui
  await action('hold '+key,()=>p.keyboard.down(key))
  try{await during()}finally{await action('release '+key,()=>p.keyboard.up(key))}
}

async function frames(ui,label){
  const session=await ui.p.context().newCDPSession(ui.p)
  const timestamps=[]
  const motion=ui.report.effects.motion??={frames:[]}
  mkdirSync(join(ui.root,'motion'),{recursive:true})
  let resolve
  const done=new Promise(ok=>{resolve=ok})
  session.on('Page.screencastFrame',({data,metadata,sessionId})=>{
    session.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
    if(timestamps.length>=8)return
    timestamps.push(metadata.timestamp)
    const name=String(motion.frames.length+1).padStart(4,'0')+'.png'
    const bytes=Buffer.from(data,'base64')
    writeFileSync(join(ui.root,'motion',name),bytes)
    motion.frames.push({name,angle:label,time:metadata.timestamp,sha256:digest(bytes)})
    if(timestamps.length===8)resolve()
  })
  const timer=setTimeout(resolve,15000)
  try{
    await session.send('Page.startScreencast',{format:'png',everyNthFrame:1})
    await done
    assert.equal(timestamps.length,8,'Expected eight displayed compositor frames')
    assert(timestamps.every((stamp,i)=>!i||stamp>timestamps[i-1]),'Repeated compositor timestamp')
    ui.report.effects[label]=timestamps
  }finally{
    clearTimeout(timer)
    await session.send('Page.stopScreencast')
    await session.detach()
  }
}

async function drive(ui){
  const {p,press,click,snap,action,report}=ui
  await enter(ui)
  await press('n')
  await click('[data-sky="clear"]')
  await click('[data-hour="13.066"]')
  await action('choose fixed in-game time',()=>p.locator('#pace').selectOption('0'),'#pace')
  await click('#accept')
  await goTo(ui,'boat-3')
  await state(p,'驾驶快艇')
  await press('e')
  await state(p,'离开快艇')
  await state(p,/(?:^|\s)0 km\/h/)
  await snap('moored')
  await held(ui,'w',async()=>{
    await state(p,/(?:^|\s)1\d km\/h/)
    await snap('displacement')
    // Turn away from the Merlion's seawall into the open basin.
    await held(ui,'d',()=>p.waitForTimeout(625))
    await state(p,speed)
    report.effects.aftSpeed=await p.locator('#play-status').innerText()
    await snap('aft-at-speed')
    await action('record aft wake in motion',()=>frames(ui,'aft'))
    await held(ui,'ArrowLeft',()=>p.waitForTimeout(670))
    await state(p,speed)
    report.effects.sideSpeed=await p.locator('#play-status').innerText()
    await snap('side-at-speed')
    await action('record wake and bow from the side',()=>frames(ui,'side'))
  })
  await held(ui,'Space',()=>state(p,/(?:^|\s)0 km\/h/))
  await snap('braked')
  await action('let the wake disperse',()=>p.waitForTimeout(1900))
  await state(p,/(?:^|\s)0 km\/h/)
  await snap('still-water')
  await press('e')
  await p.waitForFunction(()=>!document.querySelector('#play-status').textContent.includes('km/h'))
  await snap('dismounted')
}

const run=await identify(id)
const plan=planDrive(run,[{city:'singapore',name:'whitewater',id:'desktop'}])
await withBrowser(async browser=>{
  const check=await doctor(id,browser,'singapore',true)
  plan.doctor(check)
  write(join(output,'doctor.json'),check)
  await journey(run,browser,'whitewater','desktop',drive,{city:'singapore'},plan.attempt)
})
await plan.complete()
const proof=join(folder(id),'proof','whitewater','desktop-'+plan.attempt)
cpSync(proof,join(output,'desktop'),{recursive:true})
for(const [outside,offset] of [['aft',0],['side',8]]){
  for(let i=1;i<=8;i++){
    const frame=String(offset+i).padStart(4,'0')+'.png'
    copyFileSync(join(proof,'motion',frame),join(output,outside+'-'+String(i).padStart(2,'0')+'.png'))
  }
}
write(join(output,'proof.json'),{session:id,build:run.build.id,attempt:plan.attempt})
