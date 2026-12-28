import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {digest} from '../../tools/build/site.mjs'
import {state,goTo,walkTo,tapOnCue} from '../../tools/verification/places.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {comparePrint} from '../../tools/verification/prints.mjs'
import {watchdog} from '../../tools/verification/pacing.mjs'
import {readCatalog} from '../../tools/locales.mjs'
import {translator} from '../../src/engine/locale.js'

import {saveKey} from '../../src/engine/progress.js'

const touchButton=code=>'#deck [data-bind="'+code+'"]'
const primary=touchButton('Mouse0'),secondary=touchButton('Mouse2'),cancel=touchButton('KeyE')
const print='a.quay-print[data-size="original"]'

async function observe(p,pattern,timeout=20000){
  const match=pattern instanceof RegExp?{source:pattern.source}:{text:pattern}
  const handle=await p.waitForFunction(({source,text})=>{
    const status=document.querySelector('#play-status')?.textContent??''
    return (source?new RegExp(source).test(status):status.replace(/\s+/g,' ').includes(text))&&status
  },match,{polling:'raf',timeout:watchdog(p,timeout)})
  try{return await handle.jsonValue()}finally{await handle.dispose()}
}

async function records(p,city){
  return p.evaluate(({wallet,slot})=>{
    const coins=JSON.parse(localStorage.getItem(wallet)??'{}').coins??0
    const {lure,species={}}=JSON.parse(localStorage.getItem(slot)??'{}')
    const fish=Object.entries(species).map(([id,{count,best,photo}])=>({
      id,count,best,photo:photo&&{location:photo.location,cm:photo.cm,kg:photo.kg,length:photo.src?.length}
    }))
    return {fish,lure:lure??0,coins}
  },{wallet:saveKey(city),slot:saveKey(city,'fishing')})
}

async function openMap(ui){
  if(ui.mobile)await ui.click('#map')
  else await ui.press('m')
  await ui.show('#atlas')
}

async function switchCity(ui,city){
  const {p,click,show}=ui
  await click('#atlas [data-cities]')
  await click('#cities [data-city-id="'+city+'"]')
  await p.locator('meta[name="citypatch-city"][content="'+city+'"]').waitFor({state:'attached',timeout:155000})
  await p.locator('#city:enabled').waitFor({timeout:155000})
  await enter(ui)
  await show('#world')
}

const quay={
  pier:{id:'breakwater',name:'灯影外堤',area:'灯影外堤'},
  reef:{id:'reef',name:'西岸礁滩',area:'西岸礁滩'}
}
const bedok={id:'bedok-jetty',name:'勿洛码头垂钓',area:'勿洛码头'}
const harbour={id:'harbour',name:'维港海旁',area:'维港海旁'}

// Observe the player's own tension readout. Never inspect the simulation
// or force a particular fish, bite time, tension value or camera state.
async function tension(p,down){
  return p.waitForFunction(held=>{
    const text=document.querySelector('#play-status').textContent
    const value=text.match(/张力 (\d+)%/)
    if(!value)return /抄网/.test(text)?'landed':/绷断|挣脱|吃掉/.test(text)?text:null
    const percent=Number(value[1])
    if(held?percent>=56:percent<=30)return percent
  },down,{polling:'raf',timeout:watchdog(p,8000)}).then(async h=>{
    try{return await h.jsonValue()}finally{await h.dispose()}
  })
}

async function reel({p,mobile,action,report},mouse,point){
  const session=mobile?await p.context().newCDPSession(p):null
  let contact
  const cmd=async held=>{
    if(mobile){
      return session.send('Input.dispatchTouchEvent',{type:held?'touchStart':'touchEnd',touchPoints:held?[contact]:[]})
    }
    if(mouse)return held?p.mouse.down():p.mouse.up()
    return held?p.keyboard.down('j'):p.keyboard.up('j')
  }
  const inputs=report.effects.tension=[]
  let down=false
  const set=async flag=>{
    await action((flag?'hold ':'release ')+(mobile?'touch reel':mouse?'left mouse':'J'),()=>cmd(flag),mobile?primary:undefined)
    down=flag
  }
  try{
    if(mobile){
      const box=await p.locator(primary).boundingBox()
      assert(box,'Reel button is missing')
      contact={x:box.x+box.width/2,y:box.y+box.height/2,id:1}
    }
    if(mouse)await p.mouse.move(point.x,point.y)
    await state(p,'咬钩 · 提竿',25000)
    await set(true)
    for(let i=0;i<55;i++){
      const result=await tension(p,down)
      inputs.push(result)
      if(result==='landed')return
      assert.equal(typeof result,'number',String(result))
      await set(!down)
    }
    assert.fail('The struggle did not progress in 55 tension changes')
  }finally{
    if(down)await set(false)
    await session?.detach()
  }
}

async function fish(ui,{mode,site,approach,isolate}){
  const {p,root,report,click,press,show,hide,snap,action,mobile}=ui
  const {city}=report
  const mouse=mode==='pointer'
  const prompt='抛竿 · '+site.name
  const world=await p.locator('#world').boundingBox()
  const point={x:world.x+world.width*.5,y:world.y+world.height*.52}
  const button=(key,touch,side)=>mobile?click(touch):mouse?
    action('click '+side,()=>p.mouse.click(point.x,point.y,{button:side})):press(key)
  const start=()=>mobile||mouse?click('#action'):press('e')
  const restored=async()=>{
    await state(p,prompt)
    await show('#walk:not(.in-activity)')
    await hide('#walk.engaged #action')
    if(mobile){
      await show('#stick')
      await hide(primary)
      await hide(secondary)
    }
  }
  await enter(ui)
  if(approach){
    await goTo(ui,approach,'shore-map')
    await walkTo(ui,prompt)
  }else await goTo(ui,'plugin-fishing:'+site.id,'shore-map')
  await state(p,prompt)
  await snap('edge')
  const before=await records(p,city)
  assert.equal(before.lure,0)
  assert.deepEqual(before.fish,[])
  if(mode==='keyboard')await press('j')
  else await start()
  await state(p,'仿生虾')
  const swap=()=>button('k',secondary,'right')
  const cue='浅潜米诺 · 轻点逗饵'
  if(!mobile){
    await swap()
    await state(p,cue)
  }
  // The jig cue can vanish before a slow browser acknowledges the tap.
  const [jig]=await Promise.all([
    observe(p,/轻抽后停顿|跟饵中/),
    mobile?tapOnCue(ui,primary,'逗饵',cue,swap):button('j',primary,'left')
  ])
  report.effects.jig=jig
  if(mobile)await click(cancel)
  else if(mouse){
    assert.match(await p.locator('#walk.engaged #action').innerText(),/收竿/)
    await click('#walk.engaged #action')
  }else await press('e')
  report.effects.cancelled=await observe(p,'已收竿 · '+site.name,2400)
  await restored()
  assert.doesNotMatch(await p.locator('#play-status').textContent(),/吃掉|绷断|挣脱/)
  await snap('cancelled')
  assert.deepEqual(await records(p,city),{...before,lure:1})
  await start()
  await state(p,'浅潜米诺')
  await reel(ui,mouse,point)
  await state(p,'抄网')
  await button('j',primary,'left')
  await state(p,'已留影',15000)
  if(mobile)assert.equal(await p.locator(secondary).textContent(),'放流')
  await snap('landing')
  await button('k',secondary,'right')
  report.effects.releasing=await observe(p,'正在放流')
  report.effects.released=await observe(p,'已放流')
  await snap('release')
  await restored()
  const saved=report.effects.catch=await records(p,city)
  assert(saved.coins>before.coins)
  assert.equal(saved.fish.length,1)
  const [{count,best,photo}]=saved.fish
  assert.equal(count,1)
  assert(photo?.cm>0&&photo.kg>0&&photo.length>100)
  assert.equal(photo.location.site,site.id)
  assert.deepEqual(best,{location:photo.location,cm:photo.cm,kg:photo.kg})
  await snap('released-walking')
  await action('reload after release',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  await openMap(ui)
  const menu='#atlas [data-menu="book"]'
  await click(menu)
  const original='#book '+print
  await show(original)
  await p.locator(original).scrollIntoViewIfNeeded()
  assert.match(await p.locator(original).innerText(),new RegExp(site.area))
  assert.deepEqual(await records(p,city),saved)
  await snap('restored')
  const [download]=await Promise.all([p.waitForEvent('download'),click(original)])
  const name='catch.jpg'
  await download.saveAs(join(root,name))
  const bytes=readFileSync(join(root,name))
  assert.equal(bytes.readUInt16BE(0),0xffd8)
  assert.equal(bytes.readUInt16BE(bytes.length-2),0xffd9)
  const info=await comparePrint(p,bytes,original)
  report.effects.download={name,size:bytes.length,sha256:digest(bytes),...info}
  assert(info.contrast>6&&info.difference<24,JSON.stringify(info))
  assert(info.width>info.thumbnail[0]&&info.height>info.thumbnail[1])
  await snap('downloaded')
  if(isolate&&ui.run.build.routes[isolate]){
    await click('#book header button')
    await openMap(ui)
    await switchCity(ui,isolate)
    await openMap(ui)
    await click(menu)
    await show('#book')
    assert.equal(await p.locator('#book .quay-print').count(),0)
    assert.equal(await p.evaluate(key=>localStorage.getItem(key),saveKey(isolate,'fishing')),null)
    assert.deepEqual(await records(p,city),saved)
    report.effects.isolation={source:city,empty:isolate}
    await snap('separate-city')
  }
}

const drive=(mode,site,extra)=>ui=>fish(ui,{mode,site,...extra})

const localized=(id,isolate)=>async ui=>{
  const {p,report,locale,mobile,click,press,show,hide,snap,action}=ui
  const {city}=report
  const t=translator('plugin:fishing',readCatalog('plugins/fishing/locales'),locale,assert.fail)
  const name=readCatalog('cities/'+city+'/locales/plugins/fishing')[locale]['sites.'+id+'.name']
  const prompt=t('castAt',{place:name})
  const select=async ()=>{
    await goTo(ui,'plugin-fishing:'+id,'coast-map')
    await state(p,prompt)
    await snap('cast-offer')
  }
  const before=await records(p,city)
  const other=await records(p,isolate)
  const choose=(key,target)=>mobile?click(target):press(key)
  const stopped=t('stoppedAt',{place:name})
  await enter(ui,!mobile)
  await select()
  await choose('e','#action')
  await state(p,t('lureShrimp'))
  if(mobile)assert.equal(await p.locator(secondary).textContent(),t('swap'))
  await choose('k',secondary)
  await state(p,t('lureMinnow'))
  const gear=await observe(p,t('jigWait'))
  if(mobile)assert.equal(await p.locator(cancel).textContent(),t('stopTouch'))
  await choose('e',cancel)
  await state(p,stopped)
  await show('#walk:not(.in-activity)')
  await hide(secondary)
  await snap('stopped')
  const expected={...before,lure:1}
  assert.deepEqual(await records(p,city),expected)
  assert.deepEqual(await records(p,isolate),other)
  await action('reload after stowing the rod',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  assert.equal(await p.locator('html').getAttribute('lang'),locale)
  await enter(ui,!mobile)
  await select()
  await choose('e','#action')
  const reloaded=await observe(p,t('lureMinnow'))
  await choose('e',cancel)
  await state(p,stopped)
  await show('#walk:not(.in-activity)')
  await snap('stopped-after-reload')
  assert.deepEqual(await records(p,city),expected)
  assert.deepEqual(await records(p,isolate),other)
  report.effects.locale={offer:prompt,lure:t('lureMinnow'),gear,stopped,reloaded,records:{[city]:expected,[isolate]:other}}
}

export default {
  editions:[{city:'hong-kong',needsPlugins:['trail']},{city:'singapore',needsPlugins:['photography','diving','combat']}],
  city:'quayside',
  entries:{
    keyboard:{drive:drive('keyboard',quay.pier,{approach:'stop-promenade'})},
    pointer:{drive:drive('pointer',quay.pier)},
    touch:{mobile:true,drive:drive('touch',quay.reef)},
    'singapore-desktop':{city:'singapore',drive:drive('keyboard',bedok,{isolate:'hong-kong'})},
    'singapore-touch':{city:'singapore',mobile:true,drive:drive('touch',bedok)},
    'hong-kong-desktop':{city:'hong-kong',drive:drive('pointer',harbour,{isolate:'singapore'})},
    'hong-kong-touch':{city:'hong-kong',mobile:true,drive:drive('touch',harbour)},
    'singapore-en':{city:'singapore',locale:'en',mobile:true,drive:localized(bedok.id,'hong-kong')},
    'singapore-zh-tw':{city:'singapore',locale:'zh-TW',drive:localized(bedok.id,'hong-kong')},
    'hong-kong-en':{city:'hong-kong',locale:'en',drive:localized(harbour.id,'singapore')},
    'hong-kong-zh-tw':{city:'hong-kong',locale:'zh-TW',mobile:true,drive:localized(harbour.id,'singapore')}
  }
}

export async function checkCity(ui,{sites,rows}){
  assert.deepEqual(rows.map(row=>row.id),sites.map(site=>'plugin-fishing:'+site.id))
  const site=rows[0]
  if(!site)return
  assert(site.label.includes('抛竿'))
  await goTo(ui,site.id)
  await state(ui.p,'抛竿 · '+site.name)
  await ui.press('e')
  const cast=await observe(ui.p,'仿生虾')
  await ui.press('e')
  await state(ui.p,'已收竿 · '+site.name)
  await state(ui.p,'抛竿 · '+site.name)
  ui.report.effects.fishing={cast}
  await ui.snap('rod-stowed')
}
