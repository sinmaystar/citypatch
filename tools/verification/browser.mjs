import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {PNG} from 'pngjs'
import {touchLayout,walkLayout} from './layout.mjs'
import {measureStartup} from './startup.mjs'
import {identifyDisplay,watchdog} from './pacing.mjs'
import {languages} from '../../src/engine/locale.js'
import {launch} from '../../test/launch.mjs'
import {digest,json} from '../build/site.mjs'
import {identify,folder,fresh,write} from './session.mjs'

const desktop={width:1440,height:810}, phone={width:393,height:852}
const mesaStart=process.platform==='linux'&&process.env.CITYPATCH_SOFTWARE==='mesa'?480000:undefined
const stamp=()=>new Date().toISOString()
const opened=new Set()
export async function closeBrowsers(){
  await Promise.allSettled([...opened].map(b=>b.close()))
}
export async function withBrowser(fn) {
  const browser=await launch()
  opened.add(browser)
  try {return await fn(browser)}
  finally {await browser.close();opened.delete(browser)}
}

function imageStats(png){
  const {data,width,height}=PNG.sync.read(png)
  const colors=new Set()
  let sum=0, n=0, sq=0
  for(let y=0;y<height;y+=5)for(let x=0;x<width;x+=5){
    const i=(y*width+x)*4
    const lum=.213*data[i]+.715*data[i+1]+.072*data[i+2]
    colors.add((data[i]>>4)*256+(data[i+1]>>4)*16+(data[i+2]>>4))
    sum+=lum;sq+=lum*lum;n++
  }
  return {width,height,colors:colors.size,contrast:Math.sqrt(Math.max(0,sq/n-(sum/n)**2))}
}

function watch(page,origin,report){
  page.on('pageerror',e=>report.errors.push(e.message.slice(0,400)))
  page.on('console',m=>{
    if (m.type()==='error'||/GL_INVALID|Shader Error|CONTEXT_LOST|\[CityPatch i18n\]/.test(m.text())) report.errors.push(m.text().slice(0,400))
  })
  page.on('request',request=>{
    const {protocol,pathname,origin:server}=new URL(request.url())
    if(protocol==='blob:'||protocol==='data:')return
    if(server!==origin || !['GET','HEAD'].includes(request.method()))report.errors.push('Unexpected network '+request.method()+' '+server)
    report.requests.push({at:stamp(),method:request.method(),pathname})
  })
  page.on('response',r=>{
    if(r.status()>=400)report.errors.push(r.status()+' '+r.url().slice(0,128))
  })
  page.on('requestfailed',r=>{
    const reason=r.failure()?.errorText
    if(!/ERR_ABORTED/.test(reason||''))report.errors.push(reason+' '+r.url().slice(0,128))
  })
}

// Additional tabs share storage and cache, but not the first tab's WebGL
// context or Playwright defaults. Inspect each canvas before its first input.
export async function waitForWorld(page,city){
  await page.locator('#city:enabled, #error:not([hidden])').first().waitFor({state:'visible',timeout:mesaStart??155000})
  assert(!await page.locator('#error').isVisible(),(await page.locator('#error').allTextContents()).join(''))
  assert.equal(await page.locator('meta[name="citypatch-city"]').getAttribute('content'),city)
  const {canvas,software}=await identifyDisplay(page)
  await page.locator('#city:enabled').click({trial:true})
  assert.equal(await page.evaluate(()=>typeof window.qa),'undefined','Test-only interface exposed')
  assert(canvas.every(n=>n>=200),'Renderer has no usable area')
  return {canvas,software}
}

export async function ready(page,run,city){
  assert(run.build.cities.includes(city),'Missing city '+city)
  const path=run.build.routes[city].slice(1)
  // Install before navigation so early preload requests count too.
  const capacity=4096
  await page.addInitScript(size=>performance.setResourceTimingBufferSize(size),capacity)
  const response=await page.goto(run.url+path,{timeout:120000,waitUntil:'domcontentloaded'})
  assert.equal(response.status(),200)
  assert.equal(response.headers()['x-citypatch-run'],run.owner,'Wrong origin')
  const {canvas,software}=await waitForWorld(page,city)
  const startup=await measureStartup(page,city,capacity)
  return {language:await page.locator('html').getAttribute('lang'),title:await page.title(),canvas,software,button:await page.locator('#city').innerText(),url:page.url(),startup}
}

// The readiness probe uses a disposable profile, no clicks, no storage writes.
// The command emits its findings to stdout. Only the owner records proof.
export async function doctor(id,browser,city,captureFailure=false) {
  const run=await identify(id)
  city??=run.build.home
  const context=await browser.newContext({viewport:desktop})
  const report={id,build:run.build.id,source:run.source,city,at:stamp(),errors:[],requests:[]}
  try {
    const page=await context.newPage()
    watch(page,new URL(run.url).origin,report)
    report.ready=await ready(page,run,city)
    assert.deepEqual(report.errors,[])
    const probe={...report,browser:browser.version(),requests:report.requests.length}
    console.log('DOCTOR',JSON.stringify(probe))
    return probe
  } catch (error) {
    if (captureFailure) {
      const root=join(folder(id),'diagnosis-'+fresh())
      mkdirSync(root)
      const page=context.pages()[0]
      write(join(root,'failure.json'),{...report,reason:error.message})
      await page?.screenshot({path:join(root,'startup.png'),timeout:6000}).catch(()=>{})
      console.error('DOCTOR FAILED',root)
    }
    throw error
  } finally {await context.close()}
}

// Live controls are fixed in the viewport. Playwright's generic scroll and
// stability checks can use up a whole interaction on a CPU rasterizer. Send
// native touch events at the measured hit target, never a scripted DOM click.
async function tap(page,selector){
  const target=page.locator(selector)
  if(selector.startsWith('#deck ')||selector==='#view'||selector==='#map'){
    const point=await target.evaluate(button=>{
      if(!button.matches('button:enabled')||!button.checkVisibility({opacityProperty:true,visibilityProperty:true}))return
      const {left,top,width,height}=button.getBoundingClientRect()
      const x=left+width/2,y=top+height/2
      if(width>0&&height>0&&button.contains(document.elementFromPoint(x,y)))return {x,y}
    })
    if(point)return page.touchscreen.tap(point.x,point.y)
  }
  await target.tap()
}

export async function journey(run,browser,feature,entry,drive,options,attempt){
  const {mobile=false,city=run.build.home,locale='zh-CN',browserLocale=locale,viewport=mobile?phone:desktop}=options
  assert(languages.includes(locale),'Unsupported player locale '+locale)
  const root=join(folder(run.id),'proof',feature,entry+'-'+attempt)
  mkdirSync(root,{recursive:true})
  const report={run:run.id,attempt,build:run.build.id,source:run.source,feature,entry,city,locale,browserLocale,
    started:stamp(),browser:browser.version(),viewport,mobile,actions:[],frames:[],requests:[],errors:[],effects:{},pass:false}
  const log=()=>write(join(root,'report.json'),report)
  const context=await browser.newContext({viewport,locale:browserLocale,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,acceptDownloads:true})
  const page=await context.newPage()
  page.setDefaultTimeout(18000)
  const p=page
  watch(page,new URL(run.url).origin,report)
  const note=(action,details={})=>{
    report.actions.push({at:stamp(),action,...details})
    log()
  }
  const action=async (description,fn,selector)=>{
    note(description,{selector})
    const result=await fn()
    report.actions.at(-1).completed=stamp()
    log()
    return result
  }
  const click=selector=>action(mobile?'tap':'click',()=>mobile?tap(p,selector):p.locator(selector).click(),selector)
  const press=key=>action('press '+key,()=>p.keyboard.press(key))
  const fill=(selector,value)=>action('fill '+value,()=>p.locator(selector).fill(value),selector)
  // Reloading a city recreates its WebGL context, including shader compilation.
  const show=selector=>p.locator(selector).waitFor({state:'visible',timeout:selector==='#city:enabled'?mesaStart:undefined})
  const hide=selector=>p.locator(selector).waitFor({state:'hidden'})
  const snap=async (label,{check=true}={})=>{
    assert.match(label,/^[a-z0-9-]+$/)
    const name=String(report.frames.length+1).padStart(2,'0')+'-'+label
    const path=join(root,name)
    const [bytes,aria,language]=await Promise.all([
      p.screenshot({path:path+'.png',timeout:watchdog(p,30000)}),
      p.locator('body').ariaSnapshot({timeout:watchdog(p,10000)}),
      p.locator('html').getAttribute('lang')
    ])
    writeFileSync(path+'.aria.txt',aria+'\n')
    const frame={name,at:stamp(),url:p.url(),language,after:report.actions.length,...imageStats(bytes),sha256:digest(bytes),ariaSha256:digest(aria+'\n')}
    report.frames.push(frame)
    log()
    if(check){
      const [controls,buttons]=await Promise.all([walkLayout(p,name),mobile?touchLayout(p,name):undefined])
      frame.controls=controls
      if(mobile)frame.buttons=buttons
    }
    if(check)assert(frame.contrast>5&&frame.colors>=20,'Blank or nearly flat frame: '+name)
    return frame
  }
  try {
    console.log('DRIVE',feature,entry,root)
    assert.deepEqual(await context.storageState(),{cookies:[],origins:[]})
    note('open '+city)
    report.identity=await ready(p,run,city)
    assert.equal(report.identity.language,locale,'Document language at launch')
    const survey=run.build.surveys[city]
    const maps=report.requests.filter(r=>r.pathname.endsWith('-survey.gz')).map(r=>r.pathname)
    assert.deepEqual(maps,survey?[survey]:[],'Every cold start must fetch only the active map, once')
    report.identity.maps=maps
    await snap('ready')
    await drive({p,root,report,note,action,click,press,fill,show,hide,snap,mobile,run,locale})
    assert(report.actions.length>=2 && report.frames.length>=2,'Missing real action or resulting frame')
    assert.deepEqual(report.errors,[])
    report.pass=true
    console.log('PASS',feature,entry,report.frames.length,'frames')
  } catch(error){
    report.failure=String(error.stack||error).slice(0,3200)
    await snap('failed',{check:false}).catch(()=>{})
    throw error
  } finally {
    report.finished=stamp()
    log()
    if(report.pass)write(join(root,'receipt.json'),{report:digest(json(report))})
    await context.close()
  }
}
