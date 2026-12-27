import assert from 'node:assert/strict'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync,statSync} from 'node:fs'
import {available,installations} from '../tools/installation.mjs'
import {readCatalog} from '../tools/locales.mjs'
import {state} from '../tools/verification/places.mjs'
import {languages} from '../src/engine/locale.js'
import {launch} from './launch.mjs'

const root=resolve('test/output/offline/'+Date.now())
mkdirSync(root,{recursive:true})
const locale=process.env.CITYPATCH_TEST_LOCALE??'en'
assert(languages.includes(locale))
const browser=await launch()
const report={locale,events:[],errors:[]}
try{
  const ctx=await browser.newContext({locale,viewport:{width:1440,height:810},offline:true})
  const p=await ctx.newPage()
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.stack.slice(0,1000)))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,1000))})
  p.on('request',r=>{if(/^https?:/i.test(r.url()))report.errors.push('Remote request '+r.url())})
  const snap=async name=>{
    await p.screenshot({path:join(root,name+'.png')})
    report.events.push({frame:name,title:await p.title(),state:await p.locator('#play-status').textContent()})
  }
  try{
    report.events.push('Open file://index.html offline')
    await p.goto(pathToFileURL(resolve('index.html')).href,{timeout:120000,waitUntil:'domcontentloaded'})
    await p.locator('#city:enabled,#error:not([hidden])').first().waitFor({state:'visible',timeout:150000})
    assert.equal(await p.locator('#error').isVisible(),false,await p.locator('#error').textContent())
    const city=installations().find(available)
    const read=file=>JSON.parse(readFileSync(join('cities',city.id,file+'.json')))
    const map=read('map'),places=read('models')
    report.city=city.id
    const labels=readCatalog(join('cities',city.id,'locales'))[locale]
    assert.equal(await p.locator('html').getAttribute('lang'),locale)
    assert.equal(await p.locator('meta[name="citypatch-city"]').getAttribute('content'),city.id)
    await snap('01-title')
    report.events.push('Open local credits. Check there is no link to a second city.')
    const dedicated=await p.locator('#title [data-sources]').count()
    await p.locator(dedicated?'#title [data-sources]':'#title [data-cities]').click()
    const panel=dedicated?'#sources':'#cities'
    await p.locator(panel).waitFor()
    if(!dedicated)await p.locator('#cities summary').click()
    assert.equal(await p.locator('[data-city-id]').count(),0)
    const links=p.locator(panel+' [data-map-archive]')
    if(city.preset==='survey'){
      const archive=await links.first().getAttribute('href')
      assert.match(archive,/^[A-Za-z0-9-]+\.zip$/)
      assert(statSync(archive).size>0)
      report.archive=archive
    }else assert.equal(await links.count(),0)
    for(const model of new Set(places.map(place=>place.model))){
      const meta=JSON.parse(readFileSync(join('models',model,'model.json')))
      const credit=p.locator(panel+' [data-model-credit="'+model+'"]')
      await credit.scrollIntoViewIfNeeded()
      assert((await credit.innerText()).includes(meta.name))
      assert((await credit.innerText()).includes(meta.author))
    }
    const notices=p.locator(panel+' .runtime-notices')
    await notices.scrollIntoViewIfNeeded()
    assert.equal(await notices.textContent(),readFileSync('THIRD_PARTY_NOTICES.txt','utf8'))
    await snap('01-credits')
    await p.keyboard.press('Escape')
    await p.locator(panel).waitFor({state:'hidden'})
    report.events.push('Start '+city.name)
    await p.locator('#city:enabled').click()
    await state(p,labels['map.spawn.name'])
    await snap('02-arrival')
    report.events.push('M · choose a model, a stop or the starting point')
    await p.keyboard.press('m')
    await p.locator('#atlas').waitFor()
    const model=places[0],stop=map.stops?.[0]
    const target=model?'place-'+model.id:stop?'stop-'+stop.id:'start'
    const name=labels[model?'models.'+model.id+'.name':stop?'map.stops.'+stop.id+'.name':'map.spawn.name']
    const button=p.locator('[data-stop="'+target+'"]')
    if(!await button.count())await p.locator('#atlas input[type="search"]').fill(name)
    await button.waitFor()
    await snap('03-atlas')
    await button.click()
    if(await p.locator('#travel').isVisible())await p.click('#travel')
    await p.locator('#atlas').waitFor({state:'hidden'})
    await state(p,name)
    await snap('04-destination')
    assert.deepEqual(report.errors,[])
    console.log('Offline arrival and atlas · '+city.id+' · '+root)
  }catch(error){
    await snap('failure').catch(()=>{})
    console.error(root,report.errors)
    throw error
  }
}finally{
  await browser.close()
  writeFileSync(join(root,'report.json'),JSON.stringify(report,null,2))
}
