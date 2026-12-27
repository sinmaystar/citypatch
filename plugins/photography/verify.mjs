import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {digest} from '../../tools/build/site.mjs'
import {hold} from '../../tools/verification/hold.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state as status} from '../../tools/verification/places.mjs'
import {comparePrint} from '../../tools/verification/prints.mjs'
import {readCatalog} from '../../tools/locales.mjs'
import {saved} from '../../tools/verification/progress.mjs'
import {saveKey} from '../../src/engine/progress.js'

const cell='.cityBook .printCell:has([data-print="crown"])'
const link=cell+' a[data-size="original"][download]'
const tab='#atlas nav [data-menu="book"]'
const finder=/取景中.*大堂吊灯\s+\/\s+城市摄影/
const button=key=>'#deck [data-bind="'+key+'"]'

async function walkingPrompt({p,mobile,report}){
  const prompt=await p.locator('#action').boundingBox()
  assert(prompt&&prompt.height>=44,'Walking interaction should be visible and reachable')
  const {width}=report.viewport
  if(mobile){
    const stick=await p.locator('#stick').boundingBox()
    assert(stick&&prompt.x+prompt.width<width/2&&prompt.y+prompt.height<stick.y,
      'Prompt should leave the middle open above the movement stick')
  }else{
    const guide=await p.locator('#keys').boundingBox()
    assert(guide&&prompt.x>=width/2&&guide.x>=width/2&&prompt.y+prompt.height<guide.y,
      'Prompt and guide should leave the middle open at the right edge')
  }
  await p.locator('#action').click({trial:true})
}

async function roll({press,click,snap,show},touch){
  if(touch){
    await click('#map')
    await show(tab)
    await snap('menu')
    await click(tab)
  }else await press('i')
  await show(cell)
}

async function readShot(p){
  return p.evaluate(({cityKey,photoKey})=>{
    const city=JSON.parse(localStorage.getItem(cityKey)||'{}')
    const camera=JSON.parse(localStorage.getItem(photoKey)||'{}')
    return {points:camera.landmarks?.crown?.score??0,coins:city.coins??0}
  },{cityKey:saveKey('singapore'),photoKey:saveKey('singapore','photography')})
}

async function expose(ui,shortcut=false){
  const {p,snap,report,click,press,action,show,hide,mobile,root,note}=ui
  await enter(ui)
  await roll(ui,mobile)
  const spot=cell+' [data-print-action="visit"]'
  const navigate=cell+' [data-print-action="navigate"]'
  await click(navigate)
  await hide('#book')
  await status(p,'鱼尾狮公园')
  await status(p,'已标记 · 大堂吊灯')
  if(mobile)await click('#map')
  else await press('m')
  const target=p.locator('#atlas .choice strong')
  await target.filter({hasText:'大堂吊灯'}).waitFor({state:'visible'})
  await snap('navigation-target')
  await click(tab)
  await show(cell)
  await p.locator(spot).scrollIntoViewIfNeeded()
  assert.equal(await p.locator(cell+' a[download]').count(),0)
  await snap('empty')
  await click(spot)
  await hide('.cityBook')
  await status(p,'莱佛士酒店 · 大堂')
  await snap('lobby')
  if(mobile)await click(button('KeyC'))
  else await press('c')
  await status(p,finder)
  if(mobile){
    await show(button('KeyI'))
    await hide('#walk nav')
    await hide(button('KeyE'))
    const controls=report.effects.controls={}
    const {width,height}=report.viewport
    for(const id of ['KeyI','KeyC','Mouse2','Mouse0','stick']){
      const sel=id==='stick'?'#stick':button(id)
      const box=await p.locator(sel).boundingBox()
      assert(box&&box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height,id+' outside viewport')
      assert(box.width>=44&&box.height>=44,id+' too small to tap')
      if(['stick','Mouse0'].includes(id))assert(box.y+box.height/2>height*.6,id+' above thumb reach')
      for(const [key,q] of Object.entries(controls)){
        assert(q.x+q.width<=box.x||box.x+box.width<=q.x||q.y+q.height<=box.y||box.y+box.height<=q.y,
          key+' overlaps '+id)
      }
      controls[id]=box
    }
  }
  await snap('finder')
  report.effects.before=await readShot(p)
  assert.deepEqual(report.effects.before,{points:0,coins:0})
  if(mobile)await click(button('Mouse0'))
  else await press('j')
  await status(p,/大堂吊灯\s+\d+ 分/)
  await snap('exposure')
  report.effects.shot=await readShot(p)
  assert(report.effects.shot.points>0)
  assert.equal(report.effects.shot.coins,90)
  async function exitFinder(){
    if(shortcut){
      // Release above the newly visible map button after the HUD reflows.
      await hold(ui,[],'KeyC',()=>show('#walk:not(.in-activity) nav'))
      assert(!await p.locator('#atlas').isVisible(),'Camera exit opened the map')
      report.effects.releasedAfterReflow=true
    }else if(mobile)await click(button('KeyC'))
    else await press('c')
    await show('#walk:not(.in-activity) nav')
    if(!mobile)await p.locator('#keys').filter({hasText:'WASD 移动'}).waitFor({state:'visible'})
    if(mobile){
      await hide(button('Mouse0'))
      await hide(button('KeyI'))
      assert.equal(await p.locator(button('KeyC')).innerText(),'相机')
    }
    await snap('walking-restored')
  }
  if(shortcut){
    await click(button('KeyI'))
    await show(link)
    await p.locator(link).scrollIntoViewIfNeeded()
    await snap('finder-album')
    await click('#book [aria-label="关闭"]')
    await status(p,finder)
    await exitFinder()
  }else await exitFinder()
  await roll(ui,mobile)
  await show(link)
  await p.locator(link).scrollIntoViewIfNeeded()
  await snap('original')
  await action('reload',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:155000})
  await enter(ui)
  await roll(ui,mobile)
  await show(link)
  assert.match(await p.locator(link).innerText(),/原图/)
  assert.match(await p.locator(link).innerText(),new RegExp('大堂吊灯\\s+'+report.effects.shot.points+' 分'))
  report.effects.restored=await readShot(p)
  assert.deepEqual(report.effects.restored,report.effects.shot)
  await p.locator(link).scrollIntoViewIfNeeded()
  await snap('restored')
  const [download]=await Promise.all([p.waitForEvent('download'),click(link)])
  const suggested=download.suggestedFilename()
  assert.match(suggested,/大堂吊灯.*分\.jpg$/)
  const name='chandelier.jpg'
  await download.saveAs(join(root,name))
  const bytes=readFileSync(join(root,name))
  assert.equal(bytes.readUInt16BE(0),0xffd8)
  assert.equal(bytes.readUInt16BE(bytes.length-2),0xffd9)
  const info=await comparePrint(p,bytes,link)
  report.effects.download={name,suggested,size:bytes.length,sha256:digest(bytes),...info}
  note('decode the saved JPEG and compare it with the restored print')
  assert.equal(info.width,report.viewport.width)
  assert.equal(info.height,report.viewport.height)
  assert(info.thumbnail[0]<info.width&&info.thumbnail[1]<info.height)
  assert(info.contrast>8&&info.difference<24,JSON.stringify(info))
  await snap('downloaded')
  if(mobile)await click('#book [aria-label="关闭"]')
  else await press('Escape')
  await hide('#book')
  await show('#walk nav')
  await snap('album-closed')
}

async function jewel(ui){
  const {p,mobile,click,press,fill,show,hide,snap,report}=ui
  const camera=()=>mobile?click(button('KeyC')):press('c')
  await enter(ui)
  if(mobile)await click('#map')
  else await press('m')
  await show('#streetQuery')
  await fill('#streetQuery','星耀樟宜')
  await click('[data-stop="jewel-changi-airport"]')
  await click('#travel')
  await hide('#atlas')
  const showtime='19:30 看雨漩涡灯光秀'
  await status(p,showtime)
  await walkingPrompt(ui)
  await snap('standing')
  await camera()
  const framed=/取景中.*雨漩涡\s+\/\s+城市摄影/
  await status(p,framed)
  await snap('waterfall-in-frame')
  await hold(ui,['k'],'Mouse2',async()=>{
    await status(p,/取景中.*雨漩涡.*(把地标拍完整|后退一些)/)
    await snap('zoom-crops-waterfall')
  })
  await status(p,framed)
  await click(mobile?button('Mouse0'):'#world')
  await status(p,/雨漩涡\s+\d+ 分/)
  const {score,src}=(await saved(p,'singapore','photography')).landmarks.vortex
  assert(score>0)
  assert.match(src,/^data:image\/jpeg;base64,/)
  assert.equal((await saved(p,'singapore')).coins,90)
  assert.deepEqual(await saved(p,'hong-kong','photography'),{})
  report.effects.waterfall={score,photo:digest(src)}
  await snap('waterfall-print')
  await camera()
  await show('#walk:not(.in-activity) nav')
  if(mobile)await hide(button('Mouse0'))
  await status(p,showtime)
  await walkingPrompt(ui)
  await snap('standing-restored')
  await click('#action')
  await status(p,'星耀樟宜 · 兰花雨')
  await snap('show-from-walking-prompt')
}

const messages=readCatalog('plugins/photography/locales')
const riding=({city,locale,plugin,stop,landmark,viewport,mobile=false})=>({
  city,locale,mobile,viewport,needsPlugins:[plugin],
  async drive(ui){
    const {p,press,click,show,hide,snap,report,action}=ui
    const text=messages[locale]
    const input=(code,key)=>mobile?click(button(code)):press(key)
    const board=()=>input('KeyE','e')
    const camera=()=>input('KeyC','c')
    await enter(ui)
    await goTo(ui,stop)
    await show('#action')
    await walkingPrompt(ui)
    await snap('curb')
    await board()
    await status(p,/(?:^|\s)0 km\/h/)
    if(mobile)await show(button('KeyC'))
    await snap('parked')
    await camera()
    await status(p,text.framing.split('{')[0].trim())
    if(mobile){
      await hide('#stick')
      assert.equal(await p.locator(button('Mouse0')).innerText(),text.shutter)
    }
    await snap('viewfinder')
    await input('Mouse0','j')
    await status(p,landmark?'+90':text.scenerySaved)
    const read=async()=>{
      const record=await saved(p,city,'photography')
      if(!landmark)return record.prints.free.src
      const shot=record.landmarks[landmark]
      assert(shot.score>0&&shot.score<=100)
      return shot.src
    }
    const photo=await read()
    assert.match(photo,/^data:image\//)
    await snap('mounted-print')
    await camera()
    await status(p,/(?:^|\s)0 km\/h/)
    if(mobile){
      await show('#stick')
      await hide(button('Mouse0'))
    }
    await snap('controls-restored')
    await board()
    await show('#walk:not(.engaged)')
    await snap('back-on-foot')
    await action('reload a saved ride print',()=>p.reload({waitUntil:'domcontentloaded'}))
    await show('#city:enabled')
    await enter(ui)
    assert.equal(await read(),photo)
    if(mobile){
      await click('#map')
      await click(tab)
    }else await press('i')
    await show('#book .cityBook')
    const print='#book .cityBook a[data-size="original"][download]'
    await show(print)
    await p.locator(print).scrollIntoViewIfNeeded()
    await snap('saved-on-reload')
    report.effects.parked={city,stop,plugin,landmark,photo:digest(photo)}
  }
})

export default {
  city:'singapore',
  editions:[{city:'singapore'}],
  entries:{
    car:riding({city:'singapore',locale:'zh-CN',plugin:'driving',stop:'ride-2',mobile:true}),
    saddle:riding({city:'singapore',locale:'en',plugin:'cycling',stop:'ride-1'}),
    deck:riding({city:'singapore',locale:'zh-TW',plugin:'boating',stop:'boat-3',landmark:'durians',mobile:true}),
    turret:riding({city:'singapore',locale:'zh-CN',plugin:'tank',stop:'tank-4'}),
    kowloon:riding({city:'hong-kong',locale:'en',plugin:'driving',stop:'ride-2',mobile:true}),
    'kowloon-landscape':riding({city:'hong-kong',locale:'en',plugin:'driving',stop:'ride-2',mobile:true,viewport:{width:568,height:320}}),
    harbour:riding({city:'hong-kong',locale:'zh-TW',plugin:'cycling',stop:'ride-0'}),
    keyboard:{viewport:{width:1248,height:740},drive:expose},
    touch:{mobile:true,drive:expose},
    finder:{mobile:true,viewport:{width:852,height:393},drive:ui=>expose(ui,true)},
    'jewel-mouse':{needsPlugins:['spectacles'],viewport:{width:1248,height:740},drive:jewel},
    'jewel-touch':{needsPlugins:['spectacles'],mobile:true,viewport:{width:852,height:393},drive:jewel}
  }
}
