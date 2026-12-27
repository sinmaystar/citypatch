// Drive the real preview and layout across browser and manual language choices
// in a new district. Keep the source names distinct from the rendered labels.
import assert from 'node:assert/strict'
import {cpSync,existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {newCity} from '../tools/cities.mjs'
import {createPublicModel} from '../tools/model-cli.mjs'
import {studio} from '../tools/studio.mjs'
import {newProof,studioDoctor,closeStudio,finish} from '../tools/verification/authoring.mjs'
import {withBrowser} from '../tools/verification/browser.mjs'

const {output,report}=newProof('language')
const base=mkdtempSync(join(output,'working-'))
const city='grove-workshop'
const copy={
  en:{title:'Grove Workshop',house:'Grove House',layout:'District layout',save:'Download layout',trial:'Trial walk · Grove House',canvas:/Drag a building to move it/},
  'zh-CN':{title:'林间工坊',house:'林间小屋',layout:'街区布局',save:'下载布局',trial:'试走 林间小屋',canvas:/拖动建筑调整位置/},
  'zh-TW':{title:'林間工坊',house:'林間小屋',layout:'街區配置',save:'下載配置',trial:'試走 林間小屋',canvas:/拖曳建築調整位置/}
}
let app
const event=(action,details={})=>report.events.push({action,at:new Date().toISOString(),...details})
async function snap(page,name){
  const path=join(output,name)
  await page.screenshot({path:path+'.png'})
  writeFileSync(path+'.aria.txt',(await page.locator('body').ariaSnapshot())+'\n')
  event('frame',{name,url:page.url()})
}
async function text(page,selector){
  return (await page.locator(selector).innerText()).trim()
}
async function plan(page,locale){
  const words=copy[locale]
  await page.waitForURL('**/plan.html*')
  assert.equal(await page.locator('html').getAttribute('lang'),locale)
  assert.equal(await page.locator('#studio-language').inputValue(),locale)
  assert.equal(await text(page,'h1'),words.layout)
  assert.equal(await text(page,'#district'),words.title)
  assert.equal(await text(page,'#save'),words.save)
  assert.match(await page.locator('#sheet').getAttribute('aria-label'),words.canvas)
  assert.equal(await text(page,'#selection option'),words.house+' / house')
  assert(await page.evaluate(()=>globalThis.document.body.scrollWidth<=globalThis.innerWidth))
}
function monitor(page){
  page.on('pageerror',e=>report.errors.push(e.message))
  page.on('console',m=>{
    if(m.type()==='error'||m.type()==='warning'&&m.text().includes('[CityPatch i18n]'))report.errors.push(m.text())
  })
  page.on('request',r=>{
    if(!r.url().startsWith(app.url)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))report.errors.push(r.url())
    if(!['GET','HEAD'].includes(r.method())||/survey\.(gz|bin)/.test(r.url()))report.errors.push(r.method()+' '+r.url())
  })
}
async function drive(browser,mobile){
  const context=await browser.newContext(mobile?
    {locale:'zh-HK',viewport:{width:390,height:844},isMobile:true,hasTouch:true}:
    {locale:'en-GB',viewport:{width:1200,height:820}})
  try{
    const page=await context.newPage()
    monitor(page)
    page.setDefaultTimeout(65000)
    report.events.push(await studioDoctor(app,page,false))
    const locale=mobile?'zh-TW':'en'
    assert.equal(await page.locator('html').getAttribute('lang'),locale)
    assert.equal(await text(page,'h1'),copy[locale].title)
    assert.equal(await text(page,'#studio-plan'),copy[locale].layout)
    await snap(page,locale+'-preview')
    event(mobile?'tap layout':'click layout',{locale})
    const link=page.locator('#studio-plan')
    if(mobile)await link.tap()
    else await link.click()
    await plan(page,locale)
    await snap(page,locale+'-layout')
    if(mobile){
      event('tap floor plan',{locale})
      await page.locator('#focus').tap()
      assert.equal(await page.locator('#focus').getAttribute('aria-pressed'),'true')
      await snap(page,'zh-TW-floor')
      event('select English on the phone layout')
      await Promise.all([page.waitForEvent('domcontentloaded'),page.selectOption('#studio-language','en')])
      await plan(page,'en')
      await snap(page,'en-phone-layout')
      event('tap trial entrance',{locale:'en'})
      await page.locator('#trial').tap()
      await page.waitForURL(url=>url.searchParams.get('walk')==='1')
      await page.locator('#city:enabled').waitFor()
      assert.match(await text(page,'.citypatch-preview'),new RegExp(copy.en.trial))
      const links=await Promise.all(['#studio-plan','#studio-original'].map(id=>page.locator(id).boundingBox()))
      for(const {x,width} of links)assert(x>=0&&x+width<=390)
      await snap(page,'en-phone-trial')
      return
    }
    event('edit position')
    await page.locator('#east').fill('1.2')
    await page.locator('#check[data-error=false]').waitFor()
    event('select Simplified Chinese in layout')
    await Promise.all([page.waitForEvent('domcontentloaded'),page.selectOption('#studio-language','zh-CN')])
    await plan(page,'zh-CN')
    assert.equal(await page.locator('#east').inputValue(),'1.2')
    await snap(page,'zh-CN-layout')
    event('try edited entrance')
    await page.locator('#trial').click()
    await page.waitForURL(url=>url.searchParams.get('walk')==='1')
    await page.locator('#city:enabled').waitFor()
    await page.locator('#studio-plan').waitFor()
    assert.equal(await page.locator('html').getAttribute('lang'),'zh-CN')
    assert.match(await text(page,'.citypatch-preview'),new RegExp(copy['zh-CN'].trial))
    await snap(page,'zh-CN-trial')
    event('switch the shared preview language to English')
    await Promise.all([page.waitForEvent('domcontentloaded'),page.selectOption('#language','en')])
    await page.locator('#city:enabled').waitFor()
    assert.equal(await page.locator('html').getAttribute('lang'),'en')
    assert.match(await text(page,'.citypatch-preview'),new RegExp(copy.en.trial))
    await page.locator('#studio-plan').click()
    await plan(page,'en')
    assert.equal(await page.locator('#east').inputValue(),'1.2')
    await page.reload({waitUntil:'domcontentloaded'})
    await plan(page,'en')
    assert.equal(await page.locator('#east').inputValue(),'1.2')
    await snap(page,'en-reloaded-draft')
  }finally{await context.close()}
}
try{
  const root=newCity(city,copy.en.title,base)
  cpSync('models/tide-house',join(base,'models/tide-house'),{recursive:true})
  createPublicModel('wood-house',city,'house',base,[0,0])
  const path=join(root,'models.json')
  const rows=JSON.parse(readFileSync(path))
  rows[0].name=copy.en.house
  writeFileSync(path,JSON.stringify(rows))
  const source=readFileSync(path)
  for(const [code,{title,house}] of Object.entries(copy)){
    const path=join(root,'locales',code+'.json')
    writeFileSync(path,JSON.stringify({...JSON.parse(readFileSync(path)),title,'models.house.name':house}))
  }
  app=await studio({base,watchFiles:false})
  await withBrowser(async browser=>{
    await drive(browser,false)
    await drive(browser,true)
  })
  assert(readFileSync(path).equals(source))
  assert.deepEqual(report.errors,[])
  report.pass=true
}catch(error){
  report.errors.push(error.message)
  throw error
}finally{
  try{await closeStudio(app)}finally{
    rmSync(base,{recursive:true,force:true})
    report.cleaned=!existsSync(base)&&(!app||!existsSync(app.directory))
    finish(output,report)
  }
}
