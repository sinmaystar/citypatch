// Designer and private creator proof. Only trusted starter content is copied.
// All edits in the browser use actual controls. The game starts from disk
// again on an unqualified visit and never writes author files from a request.
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {studio} from '../tools/studio.mjs'
import {starter} from '../tools/model-cli.mjs'
import {studioCity,studioDistrict} from './support/studio-district.mjs'
import {districtContent,checkPack,validate} from '../tools/cities.mjs'
import {newProof,studioDoctor,closeStudio,finish} from '../tools/verification/authoring.mjs'
import {state,walkTo} from '../tools/verification/places.mjs'
import {launch} from './launch.mjs'

const {output,report}=newProof('layout')
const base=mkdtempSync(join(output,'working-'))
const read=file=>JSON.parse(readFileSync(file,'utf8'))
async function exercise(browser,privateMode,lights){
  const name=privateMode?'private':'public'
  const mobile=privateMode
  const city=studioCity,place='islander'
  const app=await studio({base,city,privateMode,watchFiles:false})
  const source=join(base,privateMode?'.local':'','cities',city,'models.json')
  const before=read(source)
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile,isMobile:mobile})
  const p=await context.newPage()
  const trace=(action,extra={})=>report.events.push({name,at:new Date().toISOString(),action,...extra})
  const snap=async label=>{
    const prefix=join(output,name+'-'+label)
    await p.screenshot({path:prefix+'.png'})
    const aria=await p.locator('body').ariaSnapshot()
    writeFileSync(prefix+'.aria.txt',aria+'\n')
    trace('frame',{label,url:p.url()})
  }
  const click=async selector=>{
    trace(mobile?'tap':'click',{selector})
    if(mobile)await p.locator(selector).tap()
    else await p.locator(selector).click()
  }
  const fill=async (selector,value)=>{
    trace('fill',{selector,value})
    await p.locator(selector).fill(String(value))
  }
  const preview=p.locator('#city:enabled')
  p.setDefaultTimeout(65000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  p.on('request',r=>{
    if(!r.url().startsWith(app.url)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))report.errors.push(r.url())
    if(!['GET','HEAD'].includes(r.method()))report.errors.push(r.method())
  })
  try{
    report.events.push(await studioDoctor(app,p,privateMode))
    await snap('01-start')
    await click('#studio-plan')
    await p.locator('#sheet').waitFor()
    await p.locator('#selection option[value="'+place+'"]').waitFor({state:'attached'})
    assert.equal(await p.locator('#selection option').count(),before.length)
    assert.equal(await p.locator('#destination').innerText(),(privateMode?'.local/':'')+'cities/'+studioCity+'/models.json')
    await snap('02-plan')
    trace('select',{place})
    await p.selectOption('#selection',place)
    await click('#focus')
    await snap('03-room')
    const rect=await p.locator('#sheet').boundingBox()
    const x0=rect.x+rect.width*.5,z0=rect.y+rect.height*.5
    trace('drag the selected house into its neighbour')
    if(mobile){
      const finger=await context.newCDPSession(p)
      for(const [type,dx] of [['touchStart',0],['touchMove',-22],['touchEnd',0]]){
        await finger.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x0+dx,y:z0,id:1}]})
      }
      await finger.detach()
    }else{
      await p.mouse.move(x0,z0)
      await p.mouse.down()
      await p.mouse.move(x0-42,z0,{steps:6})
      await p.mouse.up()
    }
    await p.locator('#check[data-error=true]').waitFor({timeout:5000})
    assert(+await p.inputValue('#east')<12.2)
    await fill('#east',10.75)
    await p.locator('#check[data-error=true]').waitFor()
    assert(await p.locator('#trial').isDisabled()&&await p.locator('#save').isDisabled())
    await snap('04-overlap')
    await click('#reset')
    await fill('#east',12.85)
    await fill('#south',.1)
    await fill('#angle',1.5)
    if(!mobile){
      await p.locator('#sheet').focus()
      trace('ArrowRight')
      await p.keyboard.press('ArrowRight')
    }
    const x=mobile?12.85:12.9
    await p.locator('#check[data-error=false]').waitFor()
    assert.equal(+await p.inputValue('#east'),x)
    await snap('05-draft')
    const [download]=await Promise.all([p.waitForEvent('download'),click('#save')])
    assert.equal(download.suggestedFilename(),'models.json')
    const path=join(output,name+'-models.json')
    await download.saveAs(path)
    const data=validate('models',read(path))
    assert.equal(data.length,before.length)
    const changed=data.find(p=>p.id===place)
    assert.deepEqual(changed,{...before.find(p=>p.id===place),x,z:.1,yaw:1.5/(180/Math.PI)})
    assert.deepEqual(data.filter(p=>p.id!==place),before.filter(p=>p.id!==place))
    const {packs:[pack],models}=await districtContent(city,{base,privateMode})
    Object.assign(pack.placements.find(p=>p.id===place),changed)
    checkPack(pack,models)
    trace('read downloaded layout',{file:name+'-models.json',x,rows:data.length})
    await click('#trial')
    await preview.waitFor()
    const title=privateMode?'my-studio':'海风客舍'
    assert.match(await p.locator('.citypatch-preview').innerText(),new RegExp('试走 '+title))
    const entry=JSON.parse(await p.locator('#city-pack').textContent())
    assert.equal(entry.map.spawn.name,title)
    assert.equal(entry.placements.find(p=>p.id===place).x,x)
    await snap('06-trial')
    await click('#city')
    await p.locator('#title').waitFor({state:'hidden'})
    await snap('07-door')
    if(lights){
      const action=(label,fn,selector)=>{trace(label,{selector});return fn()}
      await walkTo({p,mobile,action},new RegExp(title+'.*开灯'))
      if(mobile)await click('[data-bind="KeyE"]')
      else await action('press E',()=>p.keyboard.press('e'))
      await state(p,new RegExp(title+'.*关灯'))
    }else{
      await p.locator('#walk:visible').waitFor()
      trace('The light-switch check needs the homes plugin')
    }
    await snap(lights?'08-lit':'08-walking')
    await p.goto(app.url,{waitUntil:'domcontentloaded'})
    await preview.waitFor()
    const original=JSON.parse(await p.locator('#city-pack').textContent())
    assert.notEqual(original.map.spawn.name,title)
    assert.deepEqual(read(source),before)
    trace('bare URL restored disk layout',{name:original.map.spawn.name})
    assert.deepEqual(report.errors,[])
  }catch(error){
    await snap('failure').catch(()=>{})
    throw error
  }finally{
    try{await context.close()}finally{await closeStudio(app)}
  }
}

let browser
try{
  const {lights}=studioDistrict(base)
  report.lights=lights
  starter('my-studio',studioCity,'islander',base)
  browser=await launch()
  await exercise(browser,false,lights)
  await exercise(browser,true,lights)
  report.pass=true
}catch(error){
  report.errors.push(error.message)
  throw error
}finally{
  try{await browser?.close()}finally{
    rmSync(base,{recursive:true,force:true})
    report.cleaned=!existsSync(base)
    finish(output,report)
  }
}
