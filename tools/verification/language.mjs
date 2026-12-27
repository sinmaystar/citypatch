import assert from 'node:assert/strict'
import {installations,available} from '../installation.mjs'
import {readCatalog} from '../locales.mjs'
import {languageKey,translator} from '../../src/engine/locale.js'
import {enter} from './enter.mjs'
import {saved} from './progress.mjs'

const cities=installations()
const places=new Map(cities.map(({id})=>[id,readCatalog('cities/'+id+'/locales')]))
const active=cities.filter(available)
const core=readCatalog('src/engine/locales')
const navigation=readCatalog('src/client/locales')
const options='#title [data-page="settings"]'
const close='#settings header button'
const shake='#settings button[data-opt="shake"]'
const chooser='#title [data-cities]'
const pickerNames={en:'English','zh-CN':'简体中文','zh-TW':'繁體中文'}

async function compactAtlas({p,action,report}){
  const original=p.viewportSize()
  const checks=[]
  const resize=(size)=>action('viewport '+size.width+'×'+size.height,()=>p.setViewportSize(size))
  const rows=p.locator('#places .atlas-entry')
  async function visible(stage){
    const result=await p.locator('#atlas').evaluate(dialog=>{
      const inside=element=>{
        const box=element.getBoundingClientRect()
        return element.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
      }
      const {top,bottom}=dialog.getBoundingClientRect()
      const title=dialog.querySelector('#atlas-title').getBoundingClientRect()
      return {
        frame:top>=0&&bottom<=innerHeight+1&&title.top>=top&&title.bottom<=bottom,
        fits:dialog.scrollHeight-dialog.clientHeight<2&&dialog.scrollWidth-dialog.clientWidth<2,
        close:inside(dialog.querySelector('#back')),resume:inside(dialog.querySelector('#resume'))
      }
    })
    checks.push({viewport:p.viewportSize(),stage,...result})
    assert.ok(Object.values(result).every(Boolean),JSON.stringify(checks.at(-1)))
  }
  try{
    for(const size of [{width:320,height:568},{width:740,height:360}]){
      await resize(size)
      if(await rows.count())await rows.first().scrollIntoViewIfNeeded()
      await visible('open')
      if(await rows.count()){
        await rows.last().scrollIntoViewIfNeeded()
        await visible('last destination')
        await rows.first().scrollIntoViewIfNeeded()
      }
    }
  }finally{
    report.effects.atlas=checks
    await resize(original)
  }
}

async function tour(ui){
  const {p,click,action,show,snap,hide,mobile,locale,report}=ui
  const origin=report.city
  const other=active[(active.findIndex(c=>c.id===origin)+1)%active.length].id
  const labels=report.effects.languages=[]
  const read=selector=>p.locator(selector).textContent()
  const attribute=(selector,key='aria-label')=>p.locator(selector).getAttribute(key)
  const stored=()=>p.evaluate(key=>localStorage.getItem(key),languageKey)

  async function title(city,code){
    await p.locator('#city:enabled, #error:not([hidden])').first().waitFor({timeout:150000})
    const place=places.get(city)[code].title
    const nav=navigation[code]
    const expected=nav['tools.explore'].replace('{city}',place)
    assert.equal(await attribute('meta[name="citypatch-city"]','content'),city)
    assert.equal(await attribute('html','lang'),code)
    assert.equal(await p.title(),'CityPatch · '+place)
    assert.equal(await read('#city'),expected)
    assert.equal(await attribute('#world'),expected)
    assert.equal(await attribute('#play-status'),nav['tools.location'])
    assert.equal(await attribute('#language'),nav.language)
    assert.equal(await p.locator('#language').inputValue(),code)
    for(const [value,label] of Object.entries(pickerNames)){
      const option='#language option[value="'+value+'"]'
      assert.equal(await read(option),label)
      assert.equal(await attribute(option,'lang'),value)
    }
    assert.equal(await attribute(options),nav['tools.settings'])
    labels.push({city,code,button:await read('#city'),settings:await attribute(options)})
  }
  async function navigate(start,city,code){
    await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded',timeout:120000}),start()])
    await title(city,code)
    assert.equal(await stored(),code)
  }
  async function change(selector,code){
    await navigate(()=>action('choose '+code,()=>p.locator(selector).selectOption(code),selector),origin,code)
    await snap('choose-'+code.toLowerCase())
  }
  async function settings(code,existing){
    await click(options)
    await show(shake)
    assert.equal(await read('#settings h2'),core[code]['settings.heading'])
    assert.equal(await attribute(shake),core[code]['settings.shake'])
    assert.equal(await attribute(shake,'aria-pressed'),String(existing))
    assert.equal(await read('#settings .settings-note'),navigation[code]['language.restart'])
  }
  async function directory(code){
    const nav=navigation[code]
    const t=translator('navigation',navigation,code,assert.fail)
    const pending=cities.filter(c=>!available(c)).map(c=>places.get(c.id)[code].title)
    if(pending.length)assert((await read('#city-line')).includes(t('city.pendingList',{names:t.list(pending)})))
    await click(chooser)
    await show('#cities')
    for(const c of cities){
      const key='#cities [data-city="'+c.id+'"]'
      const row=places.get(c.id)[code]
      assert((await read(key+' strong')).includes(row.title))
      assert.equal(await read(key+' p'),row.description)
      if(!available(c))assert.equal(await read(key+' b'),nav['city.pending'])
      if(c.status==='preview')assert.equal(await read(key+' em'),nav['city.preview'])
    }
    await snap('directory-'+code.toLowerCase())
  }

  await title(origin,locale)
  assert.equal(await stored(),null,'Language detection must leave preferences unset')
  // Flip a real per-city setting before changing the global preference.
  await settings(locale,true)
  await click(shake)
  assert.equal((await saved(p,origin)).shake,false)
  await snap('changed-setting')
  await click(close)
  const [next,after]=Object.keys(pickerNames).filter(code=>code!==locale)
  await change('#language',next)
  await directory(next)
  await change('#city-language',after)
  await settings(after,false)
  await change('#settings-language',locale)
  await action('reload',()=>p.reload({waitUntil:'domcontentloaded',timeout:120000}))
  await title(origin,locale)
  await settings(locale,false)
  await click(close)
  await directory(locale)
  if(other!==origin){
    await navigate(()=>click('#cities [data-city-id="'+other+'"]'),other,locale)
    await settings(locale,true)
    await snap('other-settings')
    await click(close)
    await click(chooser)
    await navigate(()=>click('#cities [data-city-id="'+origin+'"]'),origin,locale)
    assert.equal((await saved(p,origin)).shake,false)
  }else{
    await click('#cities header button')
    await hide('#cities')
  }

  // The city-info dialog returns focus to its opener in a one-city edition.
  await enter(ui,!mobile&&other!==origin)
  if(mobile){
    await show('#deck button:first-child')
    assert.equal(await attribute('#stick'),navigation[locale]['tools.stick'])
  }
  await snap('walk')
  if(mobile)await click('#map')
  else await ui.press('m')
  await show('#atlas')
  const atlasGuide='#atlas [data-menu="guide"]'
  assert.equal(await read(atlasGuide),core[locale]['guide.title'])
  assert.equal(await attribute('#saved'),core[locale]['progress.label'])
  const t=translator('navigation',navigation,locale,assert.fail)
  if(await p.locator('#atlas-title').count()){
    if(mobile)await compactAtlas(ui)
    const titleKey=report.identity.maps.length?'map.survey':'map.district'
    assert.equal(await read('#atlas-title'),t(titleKey,{city:places.get(origin)[locale].title}))
  }else{
    assert.equal(await attribute('#atlas'),navigation[locale]['map.label'])
  }
  if(await p.locator('#chart [data-i18n="map.north"]').count()){
    assert.equal(await read('#chart [data-i18n="map.north"]'),navigation[locale]['map.north'])
  }
  if(await p.locator('#places input[type="search"]').count()){
    assert.equal(await attribute('#places input[type="search"]','placeholder'),core[locale]['atlas.placeholder'])
  }
  if(await p.locator('#streetQuery').count()){
    const travel=readCatalog('cities/'+origin+'/locales/travel')
    assert.equal(await attribute('#streetQuery','placeholder'),travel[locale]['atlas.search'])
  }
  assert.equal(await read('#atlas [data-cities]'),navigation[locale][cities.length>1?'city.switch':'city.info'])
  const key=await attribute('#resume','data-i18n')
  assert.equal(await read('#resume'),navigation[locale][key])
  await snap('map')
  await click(atlasGuide)
  await show('#guide article')
  assert.equal(await read('#guide h2'),core[locale]['guide.title'])
  assert.equal(await read('#guide .reference-body > section:first-child > p:first-of-type'),core[locale][mobile?'guide.touch':'guide.keys'])
  assert.equal(await attribute('#guide header button'),core[locale]['guide.close'])
  await snap('controls')
  await click('#guide header button')
  await hide('#guide')
  if(mobile)await click('#map')
  else await ui.press('m')
  await show('#atlas')
  await click('#resume')
  await hide('#atlas')
  await show('#walk')
  await snap('resume')
  report.effects.preference={global:await stored(),city:origin,shake:(await saved(p,origin)).shake,other}
  assert.equal(report.effects.preference.global,locale)
  assert.equal(report.effects.preference.shake,false)
}

export const language={entries:Object.fromEntries(active.flatMap(({id:city})=>[
  [city+'-desktop',{city,drive:tour,browserLocale:'zh-HK',locale:'zh-TW'}],
  [city+'-compact',{city,drive:tour,browserLocale:'zh-SG',locale:'zh-CN',viewport:{width:768,height:720}}],
  [city+'-touch',{city,drive:tour,browserLocale:'fr-FR',locale:'en',mobile:true}]
]))}
