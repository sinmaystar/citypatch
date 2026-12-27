// Choose a model far from the spawn instead of requiring any particular city.
// Reject one response, then hold its retry until the player leaves the atlas.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {state} from '../tools/verification/places.mjs'
import {identifyDisplay} from '../tools/verification/pacing.mjs'
import {readCatalog} from '../tools/locales.mjs'

function places(build,locale){
  return build.cities.flatMap(city=>{
    const page=readFileSync('dist'+build.routes[city]+'index.html','utf8')
    const pack=JSON.parse(page.match(/id="city-pack">([\s\S]+?)<\/script>/)[1])
    const {map,placements,library,labels}=pack
    const names=labels.tables[locale]
    return placements.map(({id,model,x,z})=>({
      city,id,name:names['models.'+id+'.name'],spawn:names['map.spawn.name'],url:library[model].url,
      metres:Math.hypot(x-map.spawn.x,z-map.spawn.z)
    }))
  })
}

export async function visitOnDemand({app,browser,report,root,build}){
  const locale='en',all=places(build,locale)
  const spot=all.find(item=>item.metres>500&&!all.some(other=>other.city===item.city&&other.url===item.url&&other.metres<=500))
  if(!spot){
    report.places={skipped:'No independently streamed community building in this edition'}
    return
  }
  const {city,id,name,spawn,url}=spot
  const shared=all.find(row=>row.city!==city&&row.url===url&&row.metres<75)
  const asset=new URL(url,app.url).href
  const labels=readCatalog('src/engine/locales')[locale]
  const context=await browser.newContext({locale,viewport:{width:1280,height:760}})
  const p=await context.newPage(),requests=[],errors=[]
  const image=async name=>{
    const base=join(root,'place-'+name)
    await p.screenshot({path:base+'.png',timeout:50000})
    writeFileSync(base+'.aria.txt',await p.locator('body').ariaSnapshot())
  }
  const held=Promise.withResolvers()
  const place=report.places={city,id,requests}
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(r.url()===asset)requests.push(r.url())})
  try{
    await p.goto(new URL(build.routes[city],app.url).href)
    await p.locator('#city:enabled').waitFor({timeout:140000})
    await identifyDisplay(p)
    place.cold=requests.length
    assert.equal(place.cold,0,'Distant model downloaded at spawn')
    await p.click('#city')
    await state(p,spawn)
    let visits=0
    await p.route(asset,async route=>{
      visits++
      if(visits===1)await route.fulfill({status:503,body:'Delivery drill'})
      else{
        await held.promise
        await route.continue().catch(()=>{})
      }
    })
    const travel=async()=>{
      await p.keyboard.press('m')
      await p.locator('#atlas').waitFor()
      const pin=p.locator('[data-stop="place-'+id+'"]')
      if(!await pin.count())await p.locator('#atlas input[type=search]').fill(name)
      const confirm=p.locator('#atlas #travel')
      const action=await confirm.isVisible()?confirm:pin
      await pin.click()
      if(action===confirm)await action.click()
      return action
    }
    const button=await travel()
    const retry=button.filter({hasText:labels['loading.retry']})
    await retry.waitFor()
    assert(await retry.isEnabled())
    assert.equal(await retry.getAttribute('title'),labels['loading.modelError'])
    await image('retry')
    await retry.click()
    await button.filter({hasText:labels['loading.wait']}).waitFor()
    assert.equal(await button.getAttribute('aria-busy'),'true')
    await image('waiting')
    await p.keyboard.press('Escape')
    await p.locator('#atlas').waitFor({state:'hidden'})
    const delivered=p.waitForResponse(r=>r.status()===200&&r.url()===asset)
    held.resolve()
    await (await delivered).finished()
    await p.waitForTimeout(1050)
    await state(p,spawn)
    await image('cancelled')
    await travel()
    await p.locator('#atlas').waitFor({state:'hidden'})
    await state(p,name)
    await image('arrived')
    assert.equal(visits,2,'Redundant model requests after retry')
    assert.equal(requests.length,2)
    if(shared){
      await p.goto(new URL(build.routes[shared.city],app.url).href)
      await p.waitForSelector('#city:enabled',{timeout:140000})
      assert.equal(requests.length,3,'A shared GLB needs one request per page')
    }
    assert.equal(new Set(requests).size,1)
    assert.deepEqual(errors,[])
    place.passed=true
  }catch(error){
    await image('failed').catch(()=>{})
    throw error
  }finally{
    held.resolve()
    await context.close()
  }
}
