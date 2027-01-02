import {placement,utility} from './fleet.js'
import {readCatalog} from '../../tools/locales.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {PNG} from 'pngjs'
import {enter} from '../../tools/verification/enter.mjs'
import {forward,goTo,state,walkTo} from '../../tools/verification/places.mjs'
import {hold} from '../../tools/verification/hold.mjs'
import {walkBudget,watchdog} from '../../tools/verification/pacing.mjs'
import {recordApproach} from '../../tools/verification/motion.mjs'
import {saveKey} from '../../src/engine/progress.js'

const title='Toyota GR86'
const active='#motItems [data-id][aria-pressed="true"]'
const shade=colour=>'#paints [data-hex="'+colour+'"]'
const bluePaint=0x17457c,orangePaint=0xd86a2d
const bind=key=>'[data-bind="'+key+'"]'
const deck=key=>'#deck '+bind(key)
const text={
  en:{ready:'is here',boarding:'Getting in',drive:'Drive ',exited:'Got out · ',chase:'Chase camera',seat:'Driver seat · RHD',hood:'Hood camera',
    garage:'Garage',search:'Search make or model',noMatches:'No matching cars',sports:'Sports car',blue:'Ocean blue',orange:'Sunset orange',view:'View',
    controls:{KeyE:'Get out',KeyJ:'Horn',KeyK:'Rear view',KeyQ:'Handbrake',ShiftLeft:'Boost',Space:'Brake',KeyW:'Throttle'},distance:/Drove [\d,]+ m/},
  'zh-CN':{ready:'已到',boarding:'正在上车',drive:'驾驶',exited:'已下车 · ',chase:'跟车视角',seat:'驾驶席 · 右舵',hood:'前盖视角',
    garage:'车库',search:'搜索品牌或车型',noMatches:'没有匹配的车型',sports:'跑车',blue:'深海蓝',orange:'落日橙',view:'视角',
    controls:{KeyE:'下车',KeyJ:'喇叭',KeyK:'后视',KeyQ:'手刹',ShiftLeft:'加速',Space:'制动',KeyW:'油门'},distance:/行驶 [\d,]+ 米/},
  'zh-TW':{ready:'已到',boarding:'正在上車',drive:'駕駛',exited:'已下車 · ',chase:'跟車視角',seat:'駕駛座 · 右駕',hood:'引擎蓋視角',
    garage:'車庫',search:'搜尋品牌或車型',noMatches:'沒有符合的車型',sports:'跑車',blue:'深海藍',orange:'落日橙',view:'視角',
    controls:{KeyE:'下車',KeyJ:'喇叭',KeyK:'後視',KeyQ:'手煞車',ShiftLeft:'加速',Space:'煞車',KeyW:'油門'},distance:/行駛 [\d,]+ 公尺/}
}


async function saved(p){
  return p.evaluate(key=>{
    const s=JSON.parse(localStorage.getItem(key)??'{}')
    return {car:s.favourite??'',paint:s.paint?.gr86??null}
  },saveKey('singapore','driving'))
}

async function open(ui,route){
  const {click,press,mobile,show}=ui
  if(route==='shortcut')await press('Shift+8')
  else if(route==='dispatch'){
    await click(bind('menu-dispatch'))
    await click('.summon [data-menu="motors"]')
  }else{
    if(mobile)await click('#map')
    else await press('m')
    await click('#atlas nav [data-menu="motors"]')
  }
  await show('#motRoom')
  await show(active)
}

// Check centre hits on the live UI before Playwright has a chance to scroll
// a clipped control into view. Only visible buttons participate.
async function hitAreas(p){
  const defects=await p.locator('#motRoom button').evaluateAll(buttons=>buttons.flatMap(b=>{
    const r=b.getBoundingClientRect()
    if(!r.width||getComputedStyle(b).visibility==='hidden')return []
    const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
    if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||!b.contains(hit))
      return [{button:b.id||b.ariaLabel,box:r.toJSON(),hit:hit?.outerHTML.slice(0,95)}]
    return []
  }))
  assert.deepEqual(defects,[],'Out of bounds or obstructed controls: '+JSON.stringify(defects))
}

// A swatch changing colour alone cannot pass. Sample only the body region
// within the turntable, away from the list, title and button rows.
function paintPixels(root,box,before,after){
  const read=f=>PNG.sync.read(readFileSync(join(root,f.name+'.png')))
  const a=read(before),b=read(after)
  let shifted=0,count=0
  for(let y=Math.ceil(box.y+box.height*.32);y<box.y+box.height*.62;y++){
    for(let x=Math.ceil(box.x+box.width*.26);x<box.x+box.width*.74;x++){
      const i=(a.width*y+x)*4
      if((b.data[i]-b.data[i+2])-(a.data[i]-a.data[i+2])>60)shifted++
      count++
    }
  }
  return shifted/count
}

async function approachCalled(ui){
  const {p,action,mobile,snap}=ui
  const expected=text[ui.locale]
  const prompt=expected.drive+title
  await state(p,title+' '+expected.ready)
  if((await p.locator('#play-status').textContent()).includes(prompt))return
  await snap('vehicle-arrival')
  if(!mobile){
    await action('walk right toward the summoned car',()=>p.keyboard.down('d'))
    try{await state(p,prompt)}
    finally{await action('release D',()=>p.keyboard.up('d'))}
    return
  }
  const box=await p.locator('#stick').boundingBox()
  assert(box)
  const session=await p.context().newCDPSession(p)
  const point=dx=>[{x:box.x+box.width*(.5+dx),y:box.y+box.height*.5}]
  const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  try{
    await action('walk right toward the summoned car',async()=>{
      await touch('touchStart',point(0))
      await touch('touchMove',point(.32))
    },'#stick')
    await state(p,prompt)
  }finally{
    await action('release the stick',()=>touch('touchEnd',[]))
    await session.detach()
  }
}

async function garage(ui,route){
  const {p,root,report,click,press,fill,show,hide,snap,action,mobile}=ui
  const shortcut=route==='shortcut'
  const key=code=>mobile?click(code==='f'?'#view':deck('Key'+code.toUpperCase())):press(code)
  await enter(ui,shortcut)
  await open(ui,route)
  const initial=await saved(p)
  const labels=report.effects.catalogue=await p.locator('#motItems [data-id]').evaluateAll(nodes=>nodes.map(n=>n.ariaLabel))
  assert(labels.length>=35&&labels.includes(title)&&new Set(labels).size===labels.length)
  assert.equal(await p.locator('#motCount').textContent(),labels.length+' 款')
  await hitAreas(p)
  await snap('catalogue')
  if(shortcut){
    await press('ArrowDown')
    assert.equal(await p.locator(active).getAttribute('aria-label'),labels[1])
    await press('ArrowUp')
    assert.equal(await p.locator(active).getAttribute('aria-label'),labels[0])
  }
  await fill('#motFind','no-match-987')
  await show('#motReset')
  assert.equal(await p.locator(active).count(),0)
  for(const selector of ['#motSave','#motTake'])assert(await p.locator(selector).isDisabled())
  await snap('no-match')
  if(shortcut){
    await press('Enter')
    await press('Enter')
    await show('#motReset')
    await press('Escape')
  }else await click('#motReset')
  await show(active)
  assert.deepEqual(await saved(p),initial)
  if(!shortcut)await click('#motFilters button[data-filter="6"]')
  await fill('#motFind','gr 86')
  assert.equal(await p.locator('#motItems [data-id]').count(),1)
  if(shortcut)await press('Enter')
  else await click('#motItems [data-id="gr86"]')
  assert.equal(await p.locator(active).getAttribute('aria-label'),title)
  assert.equal(await p.locator('#motModel').innerText(),'GR86')
  await hitAreas(p)
  const paint=async name=>{
    const colour=name==='deep-blue'?bluePaint:orangePaint
    await click(shade(colour))
    await show(shade(colour)+'[aria-pressed="true"]')
    await p.waitForTimeout(380)
    return snap(name==='deep-blue'?'blue':'orange')
  }
  const box=await p.locator('#motRoom').boundingBox()
  const blue=await paint('deep-blue')
  const orange=await paint('sunset-orange')
  const changed=report.effects.repaint=paintPixels(root,box,blue,orange)
  assert(changed>.035,'Car did not visibly change colour: '+changed)
  const toggle=async (selector,k,next)=>{
    if(shortcut)await press(k)
    else await click(selector)
    await show(selector+'[aria-pressed="'+next+'"]')
    await p.waitForTimeout(620)
  }
  await toggle('#motDoor','d',true)
  await snap('open-door')
  await toggle('#motDoor','d',false)
  await toggle('#motCab','f',true)
  await hitAreas(p)
  await snap('right-hand-drive')
  await toggle('#motCab','f',false)
  assert.deepEqual(await saved(p),initial,'A paint preview modified the save')
  if(!shortcut){
    await click('#motSave')
    await hide('#motors')
    await state(p,/常用车辆\s*·\s*Toyota GR86/)
    await snap('favourite')
    await open(ui,route)
    await show(shade(orangePaint)+'[aria-pressed="true"]')
    await click(shade(bluePaint))
    await click('#motExit')
    await hide('#motors')
    assert.equal((await saved(p)).paint,0xd86a2d,'Discarded colour must stay discarded')
    if(mobile){
      await click(bind('menu-dispatch'))
      const car=p.locator('[data-summon="Digit8"]')
      assert((await car.innerText()).includes(title))
      assert((await car.getAttribute('aria-label')).includes(title))
      const thumbnail=report.effects.favouriteImage=await car.locator('img').evaluate(async img=>{
        await img.decode()
        const canvas=document.createElement('canvas')
        canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
        const ctx=canvas.getContext('2d')
        ctx.drawImage(img,0,0)
        const {data}=ctx.getImageData(0,0,canvas.width,canvas.height)
        let body=0,orange=0
        for(let i=0;i<data.length;i+=4)if(data[i+3]>180){
          body++
          if(data[i]-data[i+2]>43&&data[i]-data[i+1]>19)orange++
        }
        return {width:canvas.width,body,orange}
      })
      assert(thumbnail.width>=528&&thumbnail.body>1000&&thumbnail.orange/thumbnail.body>.12,
        'Expected the saved orange car on the vehicle sheet: '+JSON.stringify(thumbnail))
      await snap('favourite-sheet')
      await click('[data-summon="Digit8"]')
    }else await press('8')
  }else await press('e')
  await hide('#motors')
  await approachCalled(ui)
  report.effects.saved=await saved(p)
  assert.deepEqual(report.effects.saved,{car:'gr86',paint:0xd86a2d})
  await snap('called')
  await key('e')
  await state(p,'跟车视角')
  await key('f')
  await state(p,'驾驶席 · 右舵')
  await snap('in-car')
  await key('f')
  await state(p,'前盖视角')
  await key('f')
  await state(p,'跟车视角')
  await key('e')
  await state(p,'驾驶'+title)
  await state(p,'已下车 · '+title)
  await snap('stepped-out')
  await action('reload after leaving vehicle',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  await open(ui,route)
  assert.equal(await p.locator(active).getAttribute('aria-label'),title)
  await show(shade(orangePaint)+'[aria-pressed="true"]')
  assert.deepEqual(await saved(p),report.effects.saved)
  await snap('restored')
}

function brake(ui,timeout){
  return hold(ui,['Space'],'Space',()=>state(ui.p,/(?:^|\s)0 km\/h/,timeout))
}

async function touchControls(ui){
  const {p,locale,report}=ui
  const expected=text[locale]
  const {width,height}=report.viewport
  const bounds=report.effects.cockpitControls={}
  const controls={...Object.fromEntries(Object.entries(expected.controls).map(([key,label])=>[deck(key),label])),
    '#view':expected.view,'#map':null,'#stick':null}
  if(await p.locator('#sound').isVisible())controls['#sound']=null
  await Promise.all(Object.entries(controls).map(async ([selector,label])=>{
    const control=p.locator(selector)
    if(label)assert.equal((await control.innerText()).trim(),label)
    const box=await control.boundingBox()
    assert(box&&box.width>=44&&box.height>=44,selector+' needs a 44 px touch target: '+JSON.stringify(box))
    assert(box.x>=0&&box.y>=0&&box.x+box.width<=width+.5&&box.y+box.height<=height+.5,selector+' is outside the screen')
    assert.equal(await control.evaluate(el=>{
      const box=el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
    }),true,selector+' is obstructed')
    bounds[selector]=box
  }))
  const clippedLabels=await p.locator('#deck button').evaluateAll(buttons=>buttons.flatMap(button=>{
    const box=button.getBoundingClientRect(),style=getComputedStyle(button)
    const label=document.createRange()
    label.selectNodeContents(button)
    const text=label.getBoundingClientRect()
    const left=box.left+parseFloat(style.borderLeftWidth)+parseFloat(style.paddingLeft)
    const right=box.right-parseFloat(style.borderRightWidth)-parseFloat(style.paddingRight)
    return text.left<left-.5||text.right>right+.5?[button.textContent]:[]
  }))
  assert.deepEqual(clippedLabels,[],'Driving labels need space inside their buttons')
  assert.equal(await p.getByRole('button',{name:expected.view,exact:true}).count(),1)
  const exit=bounds[deck('KeyE')]
  assert(exit.y+exit.height<height*.25,'Exit shares the driving area')
  for(const selector of ['#stick',deck('Space'),deck('KeyW')])
    assert(bounds[selector].y>height*.65,selector+' is outside the bottom control area')
}

async function withFingers({p,action},use){
  const session=await p.context().newCDPSession(p),points=[]
  const send=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  async function down(selector,box){
    box??=await p.locator(selector).boundingBox()
    assert(box,'Cannot hold '+selector)
    points.push({x:box.x+box.width*.5,y:box.y+box.height*.5,id:points.length+1})
    await action('hold '+selector,()=>send('touchStart',points),selector)
  }
  try{await use(down)}
  finally{
    await action('release all fingers',()=>send('touchEnd',[]))
    await session.detach()
  }
}

async function pedalSpeed(p,min,max,...held){
  const sample=await p.waitForFunction(({min,max,held})=>{
    const status=document.querySelector('#play-status')?.textContent??''
    const speed=Number(status.match(/(?:^|\s)(\d+) km\/h/)?.[1])
    if(speed>=min&&speed<=max&&held.every(selector=>
      document.querySelector(selector+'.held')?.checkVisibility({visibilityProperty:true})))return status
  },{min,max,held},{polling:'raf',timeout:walkBudget(p,2000)})
  try{return await sample.jsonValue()}finally{await sample.dispose()}
}

async function usePedals(ui){
  const {p,report,snap}=ui
  const throttle=deck('KeyW'),handbrake=deck('KeyQ')
  await withFingers(ui,async down=>{
    await down(throttle)
    await pedalSpeed(p,1,99,throttle)
    async function brakeAtSpeed(){
      report.effects.speed=await pedalSpeed(p,34,99,throttle)
      // The fixed pedal was hit-tested in this cockpit. Avoid another layout
      // query while accelerating towards the parked car in Singapore.
      await down(handbrake,report.effects.cockpitControls[handbrake])
      report.effects.handbrake=await pedalSpeed(p,13,18,throttle,handbrake)
    }
    // Don't delay the second finger for a screenshot. Finish both operations
    // before releasing the touches, even when one of them fails.
    const results=await Promise.allSettled([snap('throttle-held'),brakeAtSpeed()])
    for(const result of results)if(result.status==='rejected')throw result.reason
    await snap('handbrake-held')
  })
  assert.equal(await p.locator('#deck .held').count(),0,'Released pedals are still held')
}

async function exitWithRearViewHeld(ui){
  const {p,locale,report,show,hide,snap}=ui
  await withFingers(ui,async down=>{
    await down(deck('KeyK'))
    await show(deck('KeyK')+'.held')
    await state(p,text[locale].controls.KeyK)
    await snap('rear-view-held')
    await down(deck('KeyE'))
    await show('#walk:not(.in-activity)')
    await hide(deck('KeyK'))
  })
  assert.equal(await p.locator('#atlas').isVisible(),false,'Releasing an old control opened the map')
  assert.equal(await p.locator('#deck .held').count(),0,'Held state leaked after leaving the car')
  report.effects.releasedAfterExit=true
}

async function checkBoarding(ui){
  const {p,action,report,mobile}=ui
  const words=text[ui.locale]
  const trace=await p.evaluateHandle(({label,mobile})=>{
    const output=document.querySelector('#play-status')
    const thumb=document.querySelector('#stick i')
    const speeds=[]
    let backwards=false,reverseSamples=0,frame,status
    function onKey(event){
      if(event.code==='KeyS')backwards=event.type==='keydown'
    }
    function read(){
      const value=output.textContent
      if(value.includes(label)){
        status=value
        speeds.push(Number(value.match(/(\d+) km\/h/)?.[1]))
        const offset=thumb.style.transform
        if(mobile?offset&&new DOMMatrixReadOnly(offset).m42>1:backwards)reverseSamples++
      }
      frame=requestAnimationFrame(read)
    }
    document.addEventListener('keydown',onKey)
    document.addEventListener('keyup',onKey)
    frame=requestAnimationFrame(read)
    return {
      get reversing(){return reverseSamples>0},
      stop(){
        cancelAnimationFrame(frame)
        document.removeEventListener('keydown',onKey)
        document.removeEventListener('keyup',onKey)
        return {status,samples:speeds.length,reverseSamples,maxSpeed:speeds.length?Math.max(...speeds):null}
      }
    }
  },{label:words.boarding,mobile})
  const observe=()=>p.waitForFunction(trace=>trace.reversing,trace,{polling:'raf'})
  try{
    if(mobile){
      const interact=deck('KeyE')
      const [button,stick]=await Promise.all([p.locator(interact).boundingBox(),p.locator('#stick').boundingBox()])
      assert(button&&stick,'Boarding needs a reachable interaction button and movement stick')
      const session=await p.context().newCDPSession(p)
      const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
      try{
        await action('board and hold the stick in reverse',()=>touch('touchStart',[
          {x:button.x+button.width*.5,y:button.y+button.height*.5,id:1},
          {x:stick.x+stick.width*.5,y:stick.y+stick.height*.82,id:2}
        ]),interact)
        await observe()
      }finally{
        await action('release the boarding button and stick',()=>touch('touchEnd',[]))
        await session.detach()
      }
    }else{
      try{
        await action('press E and hold S to try reversing during boarding',()=>Promise.all([
          p.keyboard.press('e'),p.keyboard.down('s')
        ]))
        await observe()
      }finally{await action('release S',()=>p.keyboard.up('s'))}
    }
    await state(p,'0 km/h · '+words.chase)
  }finally{
    report.effects.boarding=await trace.evaluate(trace=>trace.stop())
    await trace.dispose()
  }
  const {samples,reverseSamples,maxSpeed}=report.effects.boarding
  assert(samples>0&&reverseSamples>0,'No frame showed a real reverse input while boarding')
  assert.equal(maxSpeed,0,'The car moved during boarding')
}

async function drive(ui,{garage=false,pedals=false,seat=text[ui.locale].seat,timeout}={}){
  const {p,press,click,show,hide,snap,action,report,mobile,fill}=ui
  const expected=text[ui.locale]
  const key=saveKey(report.city,'driving')
  const otherKey=saveKey(report.city==='singapore'?'hong-kong':'singapore','driving')
  const road=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)||'{}').trips,key)
  const interact=()=>mobile?click(deck('KeyE')):press('e')
  const toggle=()=>mobile?click('#view'):press(garage?'f':'v')
  await enter(ui)
  if(garage){
    await open(ui,mobile?'atlas':'shortcut')
    assert.equal(await p.locator('.car-counter span').textContent(),expected.garage)
    assert.equal(await p.locator('#motFind').getAttribute('aria-label'),expected.search)
    await fill('#motFind','no-match-987')
    await show('#motReset')
    assert((await p.locator('#motNone').textContent()).includes(expected.noMatches))
    await snap('no-match')
    await click('#motReset')
    const sports='#motFilters [data-filter="6"]'
    assert.equal(await p.locator(sports).innerText(),expected.sports)
    await click(sports)
    await click('#motItems [data-id="gr86"]')
    assert.equal(await p.locator(shade(bluePaint)).getAttribute('aria-label'),expected.blue)
    assert.equal(await p.locator(shade(orangePaint)).getAttribute('aria-label'),expected.orange)
    await hitAreas(p)
    await snap('garage')
    await click('#motTake')
    await hide('#motors')
    await approachCalled(ui)
  }else{
    await goTo(ui,'ride-2')
    await state(p,expected.drive+'Hyundai IONIQ 5',timeout)
  }
  assert.equal((await road())?.count??0,0)
  await snap('pickup')
  await checkBoarding(ui)
  await show('#walk.in-activity')
  await toggle()
  await state(p,seat,timeout)
  if(mobile)await touchControls(ui)
  await snap('driver')
  await recordApproach(ui,async()=>{
    if(pedals)await usePedals(ui)
    else{
      await forward(ui,()=>state(p,/(?:^|\s)(?:3[4-9]|[4-9]\d) km\/h/,timeout??31000))
      report.effects.speed=await p.locator('#play-status').textContent()
      await snap('moving')
    }
    await brake(ui,timeout)
    await snap('stopped')
  })
  await toggle()
  await state(p,expected.hood)
  await snap('hood')
  await toggle()
  await state(p,expected.chase)
  if(pedals)await exitWithRearViewHeld(ui)
  else await interact()
  await show('#walk:not(.in-activity)')
  await state(p,expected.exited+(garage?title:'Hyundai IONIQ 5'),timeout)
  if(mobile){
    for(const code of ['KeyW','KeyQ','KeyK','KeyJ']){
      await p.locator('#deck').getByRole('button',{name:expected.controls[code],exact:true}).waitFor({state:'hidden'})
    }
    await show('#stick')
    assert.equal(await p.locator('#touch').getAttribute('data-layout'),'')
  }
  await snap('pavement')
  const record=report.effects.drive=await road()
  assert(record.metres>=6&&record.metres===record.last)
  assert.equal(record.model,garage?'gr86':'ioniq5')
  assert.equal(record.count,1)
  if(pedals){
    const offer=expected.drive+'Hyundai IONIQ 5'
    await state(p,offer)
    await interact()
    await state(p,'0 km/h · '+expected.chase)
    assert.equal(await p.locator('#deck .held').count(),0)
    await toggle()
    await state(p,'0 km/h · '+seat)
    await snap('reboard-neutral')
    await interact()
    await show('#walk:not(.in-activity)')
    await state(p,offer)
    const offerCleared=()=>p.waitForFunction(
      offer=>!document.querySelector('#play-status').textContent.includes(offer),
      offer,{polling:'raf',timeout:walkBudget(p)})
    let cleared=false
    await forward(ui,async()=>{
      cleared=await p.evaluate(({offer,duration,cap,timeout})=>new Promise((resolve,reject)=>{
        let handle,previous,remaining=duration
        const deadline=setTimeout(()=>{
          cancelAnimationFrame(handle)
          reject(Error('Timed walk did not finish'))
        },timeout)
        function frame(now){
          if(!document.querySelector('#play-status')?.textContent.includes(offer)){
            clearTimeout(deadline);resolve(true);return
          }
          if(previous!==undefined)remaining-=Math.min(cap,now-previous)
          previous=now
          if(remaining>0)handle=requestAnimationFrame(frame)
          else{clearTimeout(deadline);resolve(false)}
        }
        handle=requestAnimationFrame(frame)
      }),{offer,duration:2600,cap:report.identity.software?200:100,timeout:walkBudget(p,2600)})
    })
    if(!cleared)await forward(ui,offerCleared,{stick:-.32})
    await snap('walking-away')
    assert.deepEqual(await road(),record)
  }
  await action('reload after the drive',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  assert.deepEqual(await road(),record)
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),otherKey),null)
  if(!garage){
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
    assert.match(await p.locator('#saved').innerText(),expected.distance)
  }else{
    await open(ui,mobile?'atlas':'shortcut')
    await show('#motItems [data-id="gr86"][aria-pressed="true"]')
  }
  await snap('restored')
}

async function xian(ui){
  const timeout=60000
  ui.p.setDefaultTimeout(watchdog(ui.p,timeout))
  await drive(ui,{seat:'驾驶席 · 左舵',timeout})
}

async function offRoad(ui){
  const {p,locale,mobile,press,click,show,report,snap}=ui
  const words=text[locale]
  const name=readCatalog('plugins/driving/locales')[locale].runabout
  const toggle=()=>mobile?click('#view'):press('v')
  const board=()=>mobile?click(deck('KeyE')):press('e')
  await enter(ui)
  await goTo(ui,'ride-7')
  await state(p,words.drive+name)
  await snap('parked')
  await board()
  await show('#walk.in-activity')
  await state(p,words.chase)
  await snap('chase')
  await toggle()
  await state(p,words.seat)
  await snap('cockpit')
  await hold(ui,['k'],'KeyK',async()=>{
    await state(p,words.controls.KeyK)
    await snap('rear')
  })
  await state(p,words.seat)
  await walkTo(ui,/(?:^|\s)(?:1[3-9]|[2-9]\d) km\/h/)
  report.effects.moving=await p.locator('#play-status').textContent()
  await brake(ui)
  await toggle()
  await state(p,words.hood)
  await snap('hood')
  await toggle()
  await state(p,words.chase)
  await board()
  await show('#walk:not(.in-activity)')
  await state(p,words.exited+name)
  await show('#view[aria-pressed="false"]')
  await snap('on-foot')
  await click('#view')
  await show('#view[aria-pressed="true"]')
  await click('#view')
  await show('#view[aria-pressed="false"]')
}

async function itinerary(ui){
  const {p,press,click,fill,show,hide,snap,report}=ui
  const target='bedok-jetty'
  const guidance=/[\d,]+ 米后(?:左转|右转|直行|停车) · [^·]+/
  let label
  const atlas=async()=>{
    await press('m')
    await show('#atlas')
  }
  const route=async expected=>{
    await atlas()
    await fill('#streetQuery',target)
    await click('#results [data-stop="'+target+'"]')
    const selected=await p.locator('.choice strong').textContent()
    label??=selected
    assert.equal(selected,label)
    await click('#route')
    await hide('#atlas')
    await state(p,expected)
    return p.locator('#play-status').textContent()
  }
  // Read painted HUD pixels, alongside the public accessible next turn.
  const green=([red,green,blue,top,bottom,left,right])=>{
    const c=document.querySelector('#hud').getContext('2d'),{a,d}=c.getTransform()
    const {data}=c.getImageData(Math.round(left*a),Math.round(top*d),Math.round((right-left)*a),Math.round((bottom-top)*d))
    let count=0
    for(let i=0;i<data.length;i+=4){
      if(Math.abs(data[i]-red)<5&&Math.abs(data[i+1]-green)<5&&Math.abs(data[i+2]-blue)<5&&data[i+3]>=250)count++
    }
    return count
  }
  const roadPixels=[95,251,217,101,122,18,270]
  const read=()=>p.locator('#play-status').textContent()
  await enter(ui)
  await atlas()
  await fill('#streetQuery','parking-')
  const pin=p.locator('#results [data-plugin="driving"][data-destination^="parking-"]').first()
  await pin.waitFor()
  const capacity=await pin.locator('small').innerText()
  assert.match(capacity,/[0-9]+ 车位/)
  report.effects.parkingPin={id:await pin.getAttribute('data-destination'),capacity}
  await snap('parking-search')
  await click('#back')
  await hide('#atlas')
  await goTo(ui,'ride-1')
  await state(p,'骑自行车')
  report.effects.walkingPlan=await route(/车行/)
  await snap('pedestrian-road-preview')
  await press('e')
  await state(p,/下车.*0 km\/h/)
  assert.equal(await p.evaluate(green,roadPixels),0,'Mounted pedal bike HUD must drop the old road cue')
  await atlas()
  assert.equal(await p.locator('.choice strong').textContent(),label,'Boarding retains the same destination pin')
  await snap('pedal-atlas-pin')
  await press('Escape')
  report.effects.pedalPlan=await route('直线指引')
  assert.doesNotMatch(report.effects.pedalPlan,/车行/)
  await snap('pedal-bearing')
  await press('e')
  await state(p,'骑自行车')
  await goTo(ui,'ride-0')
  await state(p,'骑摩托车')
  await route(/车行/)
  await press('e')
  await state(p,/下车.*0 km\/h/)
  report.effects.motorcyclePlan=await route(/车行/)
  assert.doesNotMatch(report.effects.motorcyclePlan,/直线指引/)
  await snap('motorcycle-route')
  await press('e')
  await state(p,'骑摩托车')
  await goTo(ui,'ride-2')
  await state(p,'驾驶')
  report.effects.walkingPlanForCar=await route(/车行/)
  await snap('car-route-before-boarding')
  await press('e')
  await show('#walk.in-activity')
  await state(p,guidance)
  await press('f')
  await state(p,'驾驶席 · 右舵')
  await state(p,guidance)
  report.effects.turnAtRest=(await read()).match(guidance)?.[0]
  const dash=[131,241,207,22,43,480,800]
  report.effects.paintedTurnPixels=await p.evaluate(green,dash)
  assert(report.effects.paintedTurnPixels>12,'The visible vehicle HUD must paint the next turn')
  await snap('driver-next-turn')
  await walkTo(ui,/(?:^|\s)(?:2[0-9]|[3-9]\d) km\/h/)
  await state(p,guidance)
  report.effects.turnInMotion=(await read()).match(guidance)?.[0]
  await snap('moving-next-turn')
  await brake(ui)
  await press('e')
  await show('#walk:not(.in-activity)')
  await state(p,'已下车')
  assert.doesNotMatch(await read(),guidance)
  await atlas()
  assert.equal(await p.locator('.choice strong').textContent(),label)
  await click('#unmark')
  assert(await p.locator('#unmark').isDisabled())
  await snap('exit-and-clear')
}

const compact=(city,locale)=>({city,locale,mobile:true,viewport:{width:320,height:568},
  drive:ui=>drive(ui,{pedals:true})})

export default {
  city:'singapore',
  entries:{
    'garage-shortcut':{drive:ui=>garage(ui,'shortcut')},
    'garage-atlas':{drive:ui=>garage(ui,'atlas')},
    'garage-dispatch':{needsPlugins:['ride-picker'],mobile:true,drive:ui=>garage(ui,'dispatch')},
    'garage-landscape':{needsPlugins:['ride-picker'],mobile:true,viewport:{width:852,height:393},drive:ui=>garage(ui,'atlas')},
    'garage-compact':{needsPlugins:['ride-picker'],mobile:true,viewport:{width:320,height:568},drive:ui=>garage(ui,'dispatch')},
    'utility':{locale:'en',drive:offRoad},
    'utility-touch':{locale:'zh-TW',mobile:true,viewport:{width:852,height:393},drive:offRoad},
    'road-bay':{drive:ui=>drive(ui,{garage:true})},
    'itinerary':{needsPlugins:['cycling'],drive:itinerary},
    'road-street':{city:'hong-kong',drive},
    'road-xian':{city:'xian',drive:xian},
    'road-touch':{city:'hong-kong',mobile:true,viewport:{width:845,height:390},drive},
    'road-mini-landscape-en':{city:'hong-kong',locale:'en',mobile:true,viewport:{width:568,height:320},drive},
    'road-compact-en':compact('hong-kong','en'),
    'road-compact-zh-cn':compact('singapore','zh-CN'),
    'road-compact-zh-tw':compact('hong-kong','zh-TW'),
    'road-bay-en':{mobile:true,locale:'en',viewport:{width:852,height:393},drive:ui=>drive(ui,{garage:true})},
    'road-bay-zh-tw':{locale:'zh-TW',drive:ui=>drive(ui,{garage:true})},
    'road-street-en':{city:'hong-kong',locale:'en',drive},
    'road-street-zh-tw':{city:'hong-kong',locale:'zh-TW',mobile:true,viewport:{width:845,height:390},drive}
  }
}

export async function checkCity(ui,{map,rows,config={}}){
  const labels=readCatalog('plugins/driving/locales')[ui.locale]
  const expected=map.vehicles.flatMap(v=>{
    if(v.kind!=='car')return []
    const model=placement(v)
    return [['ride-'+v.id,model===utility?labels.runabout:model.title]]
  })
  assert.deepEqual(rows.map(row=>[row.id,row.name]),expected)
  assert.equal(ui.report.requests.filter(r=>r.pathname.endsWith('-fleet.gz')).length,1)
  if(!rows.length)return
  const words=text[ui.locale]
  await goTo(ui,rows[0].id)
  await state(ui.p,words.drive+rows[0].name)
  await ui.press('e')
  await state(ui.p,words.chase)
  await ui.press('v')
  const car=map.vehicles.find(v=>v.kind==='car')
  await state(ui.p,config.driverSide==='left'&&placement(car)!==utility?labels.leftDriverView:words.seat)
  await ui.snap('dashboard')
  await ui.press('e')
  await state(ui.p,words.exited+rows[0].name)
  await ui.show('#view[aria-pressed="false"]')
}
