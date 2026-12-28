// Local fault injection, separate from production player proofs. Stall or
// fail a real entry module. All remaining files and all input are real.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {devices} from 'playwright'
import {readCatalog} from '../tools/locales.mjs'
import {translator} from '../src/engine/locale.js'
import {faultyArchive} from './archive-loading.mjs'
import {visitOnDemand} from './place-loading.mjs'
import {retrySingapore} from './sg-loading.mjs'
import {serve} from '../serve.mjs'
import {launch} from './launch.mjs'
import {checkRelease} from '../tools/build/check.mjs'
import {identifyDisplay} from '../tools/verification/pacing.mjs'

const build=checkRelease()
if(process.env.CITYPATCH_EXPECT_RELEASE)assert.equal(build.id,process.env.CITYPATCH_EXPECT_RELEASE)
const root=resolve('test/output/loading',String(Date.now()))
mkdirSync(root,{recursive:true})
console.log('LOADING',root)
const report={release:build.id,faults:[],results:[]}
const app=await serve()
let browser
try{
  browser=await launch()
  const home=build.home
  const next=build.cities.find(id=>id!==home)??home
  const navigation=readCatalog('src/client/locales')
  const scenarios=[
    {delayed:true,locale:'zh-TW',mobile:true,target:next},
    {locale:'en',target:home},
    {locale:'zh-CN',target:next},
    {locale:'zh-TW',mobile:true,target:home}
  ]
  for(const {delayed,locale,mobile,target} of scenarios){
    const scene=(delayed?'delayed':'retry')+'-'+locale
    const t=translator('navigation',navigation,locale)
    const city=readCatalog(join('cities',target,'locales'))[locale].title
    const context=await browser.newContext(mobile?
      {...devices['iPhone 15 Pro'],locale,viewport:{width:393,height:852}}:
      {locale,viewport:{width:1440,height:810}})
    const p=await context.newPage()
    const stalled=Promise.withResolvers(),pending=Promise.withResolvers()
    const shot=async tag=>{
      const path=join(root,scene+'-'+tag)
      await p.screenshot({path:path+'.png'})
      writeFileSync(path+'.aria.txt',await p.locator('body').ariaSnapshot())
    }
    const errors=[],requests=[]
    p.on('request',request=>requests.push(new URL(request.url()).pathname))
    p.on('pageerror',e=>errors.push(e.message))
    const path=build.routes[delayed?home:target]
    const html=readFileSync('dist'+path+'index.html','utf8')
    const entry=html.match(/<script type="module" src="(\/assets\/[^"]+\.js)"/)
    assert(entry,'No public entry module on '+path)
    const resource=app.url+entry[1].slice(1)
    await p.route(resource,async route=>{
      report.faults.push({scene,url:route.request().url()})
      if(delayed){
        pending.resolve()
        await stalled.promise
        await route.continue().catch(()=>{})
      }else await route.fulfill({status:503,body:'Simulated delivery failure'})
    },{times:1})
    try{
      await p.goto(app.url+path.slice(1),{waitUntil:'commit'})
      const title=p.locator('#title [data-cities]')
      await title.waitFor({state:'attached',timeout:8000})
      if(delayed){
        await Promise.race([pending.promise,p.waitForTimeout(6000)])
        assert(report.faults.some(row=>row.scene===scene),'Startup module was not stalled')
        assert(await p.locator('#city').isDisabled())
        await title.tap()
        await p.locator('#cities:visible').waitFor()
        await shot('choose')
        if(target===home)await p.locator('#cities [data-action="close-cities"]').tap()
        else{
          await p.locator('#cities [data-city-id="'+target+'"]').tap({noWaitAfter:true})
          await p.waitForURL(app.url+build.routes[target].slice(1),{waitUntil:'commit'})
        }
        stalled.resolve()
      }else{
        await p.getByRole('alert').waitFor({timeout:6000})
        assert(await p.locator('#city').isDisabled())
        const alert=p.getByRole('alert')
        const retry=alert.locator('[data-action="retry"]')
        assert((await alert.innerText()).includes(t('load.error',{city})))
        assert.equal(await retry.innerText(),t('load.retry'))
        assert.equal(await p.locator('#title #progress:visible,#title .buttons:visible,#title .aux button:visible').count(),0)
        await shot('explain')
        const use=element=>mobile?element.tap():element.click()
        await use(alert.locator('[data-action="choose"]'))
        await p.locator('#cities:visible').waitFor()
        assert((await p.locator('#cities').innerText()).includes(city))
        await shot('switch')
        await use(p.locator('#cities [data-action="close-cities"]'))
        if(mobile){
          // Only a fault-injection test. Simulate a killed page that had no
          // opportunity to run pagehide. It must not spin up another city.
          const core=readCatalog('src/engine/locales')[locale]
          await p.evaluate(id=>sessionStorage.setItem('citypatch:starting:'+id,String(Date.now())),target)
          requests.length=0
          await use(retry)
          await alert.getByText(core['error.interrupted'],{exact:true}).waitFor()
          assert(!requests.some(url=>url.endsWith('.gz')),'An interrupted startup retried map data automatically')
          assert(await p.locator('#city').isDisabled())
          await shot('interrupted')
        }
        await use(retry)
      }
      await p.locator('#city:enabled').waitFor({timeout:170000})
      await identifyDisplay(p)
      if(mobile){
        assert.equal(await p.locator('#world[data-compact]').count(),1)
        if(requests.some(url=>url.endsWith('-surface-small.gz'))){
          const unnecessary=requests.filter(url=>/\/(model-(jewel|airside)|distant|material|raffles-detail)-[^/]+\.(gz|bin)$/.test(url))
          assert.deepEqual(unnecessary,[],'A phone requested full detail for distant sites on startup')
        }
      }
      assert.equal(await p.locator('meta[name="citypatch-city"]').getAttribute('content'),target)
      assert.equal(await p.locator('#cities').count(),1)
      assert.equal(await p.locator('html').getAttribute('lang'),locale)
      assert.equal(await p.title(),'CityPatch · '+city)
      if(mobile)await p.locator('#city').tap()
      else await p.locator('#city').click()
      await p.locator('#title').waitFor({state:'hidden'})
      const map=p.locator('#map:visible')
      if(mobile&&await map.count())await map.first().tap()
      else await p.keyboard.press('m')
      await p.locator('#atlas:visible').first().waitFor()
      await shot('play')
      assert.deepEqual(errors,[])
      report.results.push({scene,url:p.url(),title:await p.title()})
    }catch(e){
      await shot('failure').catch(()=>{})
      throw e
    }finally{
      stalled.resolve()
      await context.close()
    }
  }
  assert.equal(report.faults.length,scenarios.length)
  await faultyArchive({app,browser,report,root,build})
  await retrySingapore({app,browser,build})
  await visitOnDemand({app,browser,report,root,build})
  console.log('Recovered',JSON.stringify(report.results))
}finally{
  writeFileSync(join(root,'report.json'),JSON.stringify(report,null,2))
  try{await browser?.close()}finally{await app.close()}
}
