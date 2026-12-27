import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {withBrowser,doctor,journey} from '../tools/verification/browser.mjs'
import {enter} from '../tools/verification/enter.mjs'
import {planDrive} from '../tools/verification/proof.mjs'
import {identify} from '../tools/verification/session.mjs'
import {state} from '../tools/verification/places.mjs'
import {comparePrint} from '../tools/verification/prints.mjs'
import {digest} from '../tools/build/site.mjs'
import {saveKey} from '../src/engine/progress.js'

const portrait='portrait-merlion'
const cell='.cityBook .printCell:has([data-print="'+portrait+'"])'
const visit=cell+' [data-print-action="visit"]'
const print=cell+' a[data-size="original"][download]'

async function drive(ui){
  const {p,root,action,press,click,show,hide,snap,report}=ui
  async function series(name,count){
    return action('record '+name+' sequence',async()=>{
      const frames=await p.evaluate(async count=>{
        const world=document.querySelector('#world'),hud=document.querySelector('#hud')
        const canvases=[]
        for(let i=0;i<count;i++)await new Promise(resolve=>requestAnimationFrame(at=>{
          const canvas=document.createElement('canvas')
          canvas.width=world.width
          canvas.height=world.height
          const pixels=canvas.getContext('2d')
          pixels.drawImage(world,0,0)
          if(!hud.hidden)pixels.drawImage(hud,0,0,canvas.width,canvas.height)
          canvases.push({canvas,at})
          resolve()
        }))
        return canvases.map(({canvas,at})=>({at,image:canvas.toDataURL('image/png').split(',')[1]}))
      },count)
      const saved=[]
      for(let i=0;i<count;i++){
        const frame=name+'-'+String(i).padStart(2,'0')+'.png'
        writeFileSync(join(root,frame),Buffer.from(frames[i].image,'base64'))
        saved.push({frame,at:frames[i].at})
      }
      return saved
    })
  }
  const read=()=>p.evaluate(({player,photo,id})=>{
    const progress=JSON.parse(localStorage.getItem(photo)||'{}')
    const profile=JSON.parse(localStorage.getItem(player)||'{}')
    return {score:progress.portraits?.[id]?.score??0,coins:profile.coins??0}
  },{player:saveKey('singapore'),photo:saveKey('singapore','photography'),id:portrait})

  await enter(ui)
  await state(p,'鱼尾狮公园')
  await snap('start')
  report.effects.canvas=await p.locator('#world').evaluate(canvas=>[canvas.width,canvas.height])
  assert.deepEqual(report.effects.canvas,[report.viewport.width,report.viewport.height])
  await action('hold W in follow view',()=>p.keyboard.down('w'))
  try{report.effects.player=await series('follow-walk',5)}
  finally{await action('release W',()=>p.keyboard.up('w'))}
  await snap('stopped-follow')

  await press('i')
  await show(visit)
  assert.deepEqual(await read(),{score:0,coins:0})
  await click(visit)
  await hide('.cityBook')
  await snap('pair-viewpoint')
  await action('hold W toward portrait subjects',()=>p.keyboard.down('w'))
  const approach=Date.now()
  try{await state(p,'和欣怡打招呼',12000)}
  finally{await action('release W',()=>p.keyboard.up('w'))}
  report.effects.approachMs=Date.now()-approach
  await press('v')
  await snap('pedestrian-distance')
  await press('e')
  await state(p,'接过手机')
  await p.waitForTimeout(440)
  report.effects.greeting=await series('greeting',6)
  await snap('invited')
  await press('e')
  await state(p,'退到脚印附近')
  await press('c')
  await state(p,'取景中')
  await action('hold K for optical close-up',()=>p.keyboard.down('k'))
  try{
    await p.waitForTimeout(400)
    report.effects.close=await series('zoom',6)
  }finally{await action('release K',()=>p.keyboard.up('k'))}
  await snap('close-without-zoom')

  await action('step backward toward the framing mark',()=>p.keyboard.down('s'))
  try{await p.waitForTimeout(675)}
  finally{await action('release S',()=>p.keyboard.up('s'))}
  await snap('wide-before-shutter')
  await press('j')
  await state(p,/给家里人看看.*\d+ 分/,5500)
  await snap('portrait-scored')
  await press('c')
  await show('#walk:not(.in-activity) nav')
  await snap('walking-restored')
  const shot=report.effects.shot=await read()
  assert(shot.score>0)
  assert.equal(shot.coins,105)
  await press('i')
  await show(print)
  const [file]=await Promise.all([p.waitForEvent('download'),click(print)])
  const image=join(root,'merlion-portrait.jpg')
  await file.saveAs(image)
  const data=readFileSync(image)
  report.effects.print=await comparePrint(p,data,print)
  report.effects.download={name:'merlion-portrait.jpg',size:data.length,sha256:digest(data)}
  assert.equal(report.effects.print.width,report.viewport.width)
  assert.equal(report.effects.print.height,report.viewport.height)
  assert(report.effects.print.difference<24)
  await snap('album-original')
  await action('reload',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:155000})
  await enter(ui)
  await press('i')
  await show(print)
  report.effects.reloaded=await read()
  assert.deepEqual(report.effects.reloaded,shot)
  await snap('reloaded-album')
}

const run=await identify(process.argv[2])
const name='faces',id='merlion-walk-portrait',city='singapore'
const plan=planDrive(run,[{name,id,city}])
await withBrowser(async browser=>{
  plan.doctor(await doctor(run.id,browser,city,true))
  await journey(run,browser,name,id,drive,{city,viewport:{width:1920,height:1080}},plan.attempt)
})
await plan.complete()
