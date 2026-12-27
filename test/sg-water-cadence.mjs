import assert from 'node:assert/strict'
import {mkdirSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {digest} from '../tools/build/site.mjs'
import {ready,withBrowser} from '../tools/verification/browser.mjs'
import {folder,write} from '../tools/verification/session.mjs'
import {enter} from '../tools/verification/enter.mjs'
import {goTo,state} from '../tools/verification/places.mjs'

const [before,after]=process.argv.slice(2)
assert(before&&after&&before!==after,'Supply the IDs of two live, verified production builds')

async function production(id){
  const root=folder(id)
  const run=JSON.parse(readFileSync(join(root,'session.json')))
  const doctor=JSON.parse(readFileSync(join(root,'doctor-singapore.json')))
  assert.equal(doctor.build,run.build.id)
  assert.equal(run.state,'live')
  assert.match(run.url,/^http:\/\/127\.0\.0\.1:\d+\/$/)
  const response=await fetch(run.url+'release.json',{redirect:'error',signal:AbortSignal.timeout(6000)})
  assert.equal(response.headers.get('x-citypatch-run'),run.owner)
  const bytes=Buffer.from(await response.arrayBuffer())
  assert.equal(digest(bytes),run.manifest)
  return run
}

async function prepare(browser,run){
  const ctx=await browser.newContext({viewport:{width:1440,height:810},deviceScaleFactor:1})
  const p=await ctx.newPage()
  const errors=[]
  p.on('pageerror',error=>errors.push(error.message))
  p.on('console',msg=>{
    if(msg.type()==='error'||/GL_INVALID|Shader Error|CONTEXT_LOST/.test(msg.text()))errors.push(msg.text())
  })
  const identity=await ready(p,run,'singapore')
  assert.equal(identity.software,false,'Compare the same hardware render path')
  const press=key=>p.keyboard.press(key)
  const ui={p,press,click:s=>p.locator(s).click(),show:s=>p.locator(s).waitFor(),
    hide:s=>p.locator(s).waitFor({state:'hidden'})}
  await enter(ui)
  await press('n')
  await ui.click('[data-sky="clear"]')
  await ui.click('[data-hour="13.066"]')
  await p.locator('#pace').selectOption('0')
  await ui.click('#accept')
  await goTo(ui,'boat-3')
  await state(p,'驾驶快艇')
  await press('m')
  await ui.show('#atlas')
  const cdp=await ctx.newCDPSession(p)
  await cdp.send('Performance.enable')
  return {ctx,p,cdp,ui,identity,errors}
}

function intervals(p,count){
  return p.evaluate(async count=>{
    const gaps=[]
    let previous=await new Promise(requestAnimationFrame)
    for(let i=0;i<count;i++){
      const current=await new Promise(requestAnimationFrame)
      gaps.push(current-previous)
      previous=current
    }
    return gaps
  },count)
}

async function sample({p,cdp,ui,errors}){
  await p.bringToFront()
  await ui.click('#resume')
  await state(p,'驾驶快艇')
  await intervals(p,24)
  const tasks=async()=>{
    const {metrics}=await cdp.send('Performance.getMetrics')
    return metrics.find(row=>row.name==='TaskDuration').value
  }
  const start=await tasks()
  const gaps=await intervals(p,90)
  const mainThreadMs=(await tasks()-start)*1000
  await ui.press('m')
  await ui.show('#atlas')
  assert.deepEqual(errors,[])
  return {mainThreadMs,gaps}
}

const runs=await Promise.all([before,after].map(production))
await withBrowser(async browser=>{
  const pages=[]
  try{
    for(const run of runs)pages.push(await prepare(browser,run))
    const samples=[[],[]]
    for(let rep=0;rep<5;rep++){
      for(let side=0;side<2;side++)samples[side].push(await sample(pages[side]))
    }
    mkdirSync('test/output/baywater',{recursive:true})
    write('test/output/baywater/paired-cadence-'+after+'.json',runs.map((run,i)=>({
      id:run.id,build:run.build.id,canvas:pages[i].identity.canvas,samples:samples[i]
    })))
  }finally{
    for(const page of pages)await page.ctx.close()
  }
})
