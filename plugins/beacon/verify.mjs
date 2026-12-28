import assert from 'node:assert/strict'
import {PNG} from 'pngjs'
import {translator} from '../../src/engine/locale.js'
import {readCatalog} from '../../tools/locales.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {saved} from '../../tools/verification/progress.mjs'
import {watchdog} from '../../tools/verification/pacing.mjs'
import {state} from '../../tools/verification/places.mjs'

const names={en:'Harbour lights','zh-CN':'港湾引灯','zh-TW':'港灣引燈'}
const cities=['singapore','hong-kong']
const catalog=readCatalog('plugins/beacon/locales')
const destination='#atlas [data-destination="plugin-beacon:signal"]'
const button=code=>'#deck [data-bind="'+code+'"]'
const record=(ui,city)=>saved(ui.p,city,'beacon')

async function reload({action,p,show,locale}){
  await action('reload the same profile',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  assert.equal(await p.locator('html').getAttribute('lang'),locale)
}

async function open(ui,city,chart=1){
  const {p,press,click,show,hide,snap,locale,mobile}=ui
  const t=translator('beacon-proof',catalog,locale,assert.fail)
  const site=readCatalog('cities/'+city+'/locales/plugins/beacon')[locale]['sites.signal.name']
  assert.equal(await p.locator('meta[name="citypatch-city"]').getAttribute('content'),city)
  assert.equal(await p.locator('html').getAttribute('lang'),locale)
  assert.equal(t('title'),names[locale])
  await enter(ui)
  if(mobile)await click('#map')
  else await press('m')
  await show('#atlas')
  const row=p.locator(destination)
  assert((await row.innerText()).includes(site))
  await row.scrollIntoViewIfNeeded()
  await snap('atlas-'+city)
  await click(destination)
  if(await p.locator('#atlas #travel').isVisible())await click('#travel')
  await hide('#atlas')
  await state(p,names[locale])
  assert((await p.locator('#action').innerText()).includes(names[locale]))
  await snap('lantern-'+city)
  const pressKey=key=>mobile?click(button('Key'+key.toUpperCase())):press(key)
  await pressKey('e')
  const check=n=>state(p,t('chart',{index:n,total:3}))
  await check(chart)
  await state(p,t(chart===2?'unlit':'goal'))
  await state(p,t(mobile?'touch':'keyboard'))
  if(mobile){
    for(const [code,key] of Object.entries({KeyA:'previous',KeyD:'next',KeyJ:'turn',KeyR:'reset',KeyE:'exit'})){
      assert.equal(await p.locator(button(code)).innerText(),t(key))
    }
  }
  await snap('playing-'+city)
  async function select(n,key='d'){
    await pressKey(key)
    const marker=catalog[locale].mirror.split('{total}')[0].replace('{index}',n)
    await state(p,marker)
  }
  async function turn(count){
    await pressKey('j')
    await state(p,t('turns',{count}))
  }
  async function exit(){
    await pressKey('e')
    await show('#walk:not(.in-activity)')
    await state(p,names[locale])
    assert(!(await p.locator('#play-status').textContent()).includes(t('goal')))
    if(mobile){
      await hide(button('KeyJ'))
      await show('#stick')
    }
    assert((await p.locator('#action').innerText()).includes(names[locale]))
    await snap('back-on-foot-'+city)
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
    await click('#resume')
    await hide('#atlas')
  }
  async function log(best){
    await state(p,t('log',{scores:best.map(n=>n||'—').join(' / ')}))
    assert.deepEqual(await record(ui,city),{best})
  }
  return {select,turn,exit,pressKey,log,check,t}
}

// Hit the highlighted mirror in the rendered chart, using only the visible
// amber ring. This also catches discrepancies between HUD and input scales.
async function hitMirror({p,action,mobile,report}){
  const {data,width,height}=PNG.sync.read(await p.screenshot())
  let left=width,right=0,top=height,bottom=0
  for(let y=Math.floor(height*.22);y<height*.8;y++){
    for(let x=Math.floor(width*.24);x<width*.64;x++){
      const i=(y*width+x)*4
      if(data[i]!==255||data[i+1]!==193||data[i+2]!==94)continue
      left=Math.min(x,left);right=Math.max(x,right)
      top=Math.min(y,top);bottom=Math.max(y,bottom)
    }
  }
  const x=(left+right)/2,y=(top+bottom)/2
  assert(right-left>22&&bottom-top>19&&right-left<width*.25,'Highlighted mirror missing or obscured')
  report.effects.mirror={left,right,top,bottom}
  if(mobile)await action('tap highlighted mirror',()=>p.touchscreen.tap(x,y),'#world')
  else await action('click highlighted mirror',()=>p.mouse.click(x,y),'#world')
}

export async function play(ui){
  const {p,report,snap,mobile}=ui
  const {city}=report
  const {select,turn,exit,pressKey,log,check,t}=await open(ui,city)
  const before=await saved(p,city)
  assert.deepEqual(await record(ui,city),{})
  await hitMirror(ui)
  await state(p,t('turns',{count:1}))
  await snap('turned')
  await pressKey('r')
  await state(p,t('turns',{count:0}))
  assert.deepEqual(await record(ui,city),{})
  await turn(1)
  await select(2)
  await turn(2)
  await state(p,t('clear'))
  await log([2,0,0])
  if(mobile)assert.equal(await p.locator(button('KeyJ')).innerText(),t('advance'))
  await snap('chart-one-saved')
  await pressKey('j')
  await check(2)
  await state(p,t('unlit'))
  await snap('unlit-buoys')
  await turn(1)
  await select(6,'a')
  await select(5,'a')
  await turn(2)
  await state(p,t('clear'))
  await log([2,2,0])
  await snap('chart-two-saved')
  await pressKey('j')
  await check(3)
  await turn(1)
  await select(2)
  await turn(2)
  await select(3)
  await select(4)
  await select(5)
  await turn(3)
  await select(6)
  await turn(4)
  await state(p,t('complete'))
  await log([2,2,4])
  await snap('all-channels')
  await exit()
  const first=await record(ui,city)
  assert.equal((await saved(p,city)).coins,before.coins)
  await reload(ui)
  const restored=await open(ui,city)
  await restored.log([2,2,4])
  await snap('restored-log')
  await restored.exit()
  if(!mobile){
    await ui.action('walk back from lantern',()=>p.keyboard.down('s'))
    try{
      await p.waitForFunction(title=>{
        const prompt=document.querySelector('#action')
        return prompt.hidden||!prompt.textContent.includes(title)
      },names[ui.locale],{timeout:watchdog(p,6500),polling:'raf'})
    }finally{await ui.action('stop walking',()=>p.keyboard.up('s'))}
    await snap('left-lantern')
  }
  report.effects.beacon={first,afterReload:await record(ui,city),coins:before.coins}
}

async function isolate(ui){
  const {p,report,click,show,locale,snap}=ui
  const [home,other]=cities
  async function change(city){
    await reload(ui)
    await click('#title [data-cities]')
    await show('#cities')
    await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),click('#cities [data-city-id="'+city+'"]')])
    await show('#city:enabled')
    assert.equal(await p.locator('html').getAttribute('lang'),locale)
  }
  const a=await open(ui,home)
  await a.turn(1)
  await a.select(2)
  await a.turn(2)
  await a.log([2,0,0])
  await a.exit()
  await change(other)
  assert.deepEqual(await record(ui,other),{})
  const b=await open(ui,other)
  for(const n of [1,2,3])await b.turn(n)
  await b.select(2)
  await b.turn(4)
  await b.log([4,0,0])
  await snap('different-score')
  await b.exit()
  await change(home)
  const back=await open(ui,home,2)
  await back.log([2,0,0])
  assert.deepEqual(await record(ui,other),{best:[4,0,0]})
  await snap('independent-log')
  await back.exit()
  report.effects.cities={[home]:await record(ui,home),[other]:await record(ui,other)}
}

const entries={}
for(const city of cities)for(const locale of Object.keys(names))for(const mode of ['keyboard','touch']){
  const mobile=mode==='touch'
  const viewport=mobile&&locale==='zh-TW'?{width:852,height:393}:undefined
  entries[city+'-'+locale.toLowerCase()+'-'+mode]={city,locale,mobile,viewport,drive:play}
}
entries.isolation={city:cities[0],needs:[cities[1]],locale:'en',drive:isolate}
export default {entries,editions:cities.map(city=>({city}))}
