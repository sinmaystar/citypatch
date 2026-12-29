import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {digest} from '../../../build/site.mjs'
import {enter} from '../../enter.mjs'
import {state} from '../../places.mjs'
import {comparePrint} from '../../prints.mjs'
import {saved} from '../../progress.mjs'
import {watchdog} from '../../pacing.mjs'

const viewport={width:1920,height:1080}
const subjects={
  bell:['西安钟楼','城市摄影','分'],
  yongning:['永宁门','城市摄影','分'],
  greenland:['Greenland Centre','Ready to shoot','pts'],
  'lotus-gallery':['曲江池荷廊','城市攝影','分']
}

function shoot(id){
  const [title,ready,units]=subjects[id]
  const cell=`.cityBook .printCell:has([data-print="${id}"])`
  const link=cell+' a[data-size="original"][download]'
  const spot=cell+' [data-print-action="visit"]'
  return async ui=>{
    const {p,report,snap,click,press,mobile,show,hide,action,root,note}=ui
    const control=(key,code)=>mobile?click('#deck [data-bind="'+code+'"]'):press(key)
    async function book(){
      if(mobile){
        await click('#map')
        await click('#atlas nav [data-menu="book"]')
      }else await press('i')
      await show(cell)
      await p.locator(spot).scrollIntoViewIfNeeded()
    }
    async function progress(){
      const camera=await saved(p,'xian','photography')
      const city=await saved(p,'xian')
      return {points:camera.landmarks?.[id]?.score??0,coins:city.coins??0}
    }

    await enter(ui)
    p.setDefaultTimeout(watchdog(p,60000))
    await book()
    assert.equal(await p.locator(link).count(),0)
    assert.match(await p.locator(cell).innerText(),new RegExp(title))
    assert.deepEqual(await progress(),{points:0,coins:0})
    await snap('album')
    await click(spot)
    await hide('.cityBook')
    await snap('approach')
    if(await p.locator('#world').getAttribute('data-rasterizer')==='software'){
      if(mobile)await click('#map')
      else await press('m')
      await click('#atlas [data-menu="settings"]')
      const native='#settings [data-opt="native"]'
      await show(native)
      if(await p.locator(native).getAttribute('aria-pressed')==='false')await click(native)
      await show(native+'[aria-pressed="true"]')
      await click('#settings header button')
      await hide('#settings')
    }
    assert.deepEqual(await p.locator('#world').evaluate(c=>[c.width,c.height]),
      [report.viewport.width,report.viewport.height])
    await control('c','KeyC')
    await state(p,title+' / '+ready,45000)
    await snap('finder')
    await control('j','Mouse0')
    await state(p,new RegExp(title+'\\s+\\d+ '+units+'\\s+\\+90'),45000)
    await snap('exposure')
    const {points,coins}=report.effects.shot=await progress()
    assert(points>0)
    assert.equal(coins,90)
    await control('c','KeyC')
    await show('#walk:not(.in-activity) nav')
    await book()
    await show(link)
    await snap('original')
    await action('reload Xi’an',()=>p.reload({waitUntil:'domcontentloaded'}))
    await p.locator('#city:enabled').waitFor({timeout:155000})
    await enter(ui)
    await book()
    await show(link)
    await p.locator(link).scrollIntoViewIfNeeded()
    assert.deepEqual(await progress(),{points,coins})
    assert.deepEqual(await saved(p,'singapore','photography'),{})
    assert.deepEqual(await saved(p,'xian','rail'),{})
    assert.match(await p.locator(link).innerText(),new RegExp(title+'\\s+'+points+' '+units))
    await snap('restored')
    const [download]=await Promise.all([p.waitForEvent('download'),click(link)])
    const name=id+'.jpg'
    await download.saveAs(join(root,name))
    const bytes=readFileSync(join(root,name))
    assert.equal(bytes.readUInt16BE(0),0xffd8)
    assert.equal(bytes.readUInt16BE(bytes.length-2),0xffd9)
    const info=await comparePrint(p,bytes,link)
    report.effects.download={name,size:bytes.length,sha256:digest(bytes),...info}
    note('compare the downloaded original to the restored thumbnail')
    assert.equal(info.width,report.viewport.width)
    assert.equal(info.height,report.viewport.height)
    assert(info.contrast>8&&info.difference<24,JSON.stringify(info))
  }
}

export default {needsPlugins:['photography'],entries:{
  bell:{drive:shoot('bell'),viewport},
  yongning:{drive:shoot('yongning'),viewport},
  'en-touch':{drive:shoot('greenland'),mobile:true,locale:'en'},
  'zh-tw-touch':{drive:shoot('lotus-gallery'),mobile:true,locale:'zh-TW'}
}}
