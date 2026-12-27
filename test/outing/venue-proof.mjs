// Run against an isolated production build. The driver owns the loopback server and browsers.
// node test/outing/venue-proof.mjs <production-directory> <evidence-directory> [tea|garlands|all]
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {serve} from '../../serve.mjs'
import {saveKey} from '../../src/engine/progress.js'
import {state} from '../../tools/verification/places.mjs'
import {launch} from '../launch.mjs'

const [directory,output,kind='all']=process.argv.slice(2)
assert.ok(directory&&output&&['all','tea','garlands'].includes(kind),'Pass a production directory and a fresh evidence directory')
const release=JSON.parse(await readFile(join(directory,'release.json'),'utf8'))
assert.equal(release.channel,'production')
assert.ok(release.pages.singapore)
await mkdir(output,{recursive:true})
const app=await serve({directory})
const reports=[]

function liveVenue(p,run,mobile){
  let count=0
  const capture=async label=>{
    const file=String(++count).padStart(2,'0')+'-'+run.venue+'-'+run.mode+'-'+label
    await p.screenshot({path:join(output,file+'.png')})
    const status=await p.locator('#play-status').innerText()
    const panel=await p.locator('body').ariaSnapshot()
    await writeFile(join(output,file+'.aria.txt'),panel)
    run.steps.push({snapshot:file+'.png',status})
  }
  const start=async()=>{
    await p.goto(app.url)
    const play=p.locator('#city:enabled')
    await play.waitFor({timeout:145000})
    assert.equal(await p.evaluate(()=>Object.hasOwn(globalThis,'qa')),false)
    await (mobile?play.tap():play.click())
    await state(p,'鱼尾狮公园')
  }
  const click=target=>mobile?target.tap():target.click()
  const visible=label=>p.locator('#deck button:visible').filter({hasText:label})
  const action=async(label,fn)=>{
    await fn()
    run.steps.push({input:label})
  }
  const press=(key,label)=>action(mobile?label:key,()=>mobile?visible(label).tap():p.keyboard.press(key))
  const read=async plugin=>{
    const {wallet,record}=await p.evaluate(({wallet,record})=>({
      wallet:JSON.parse(localStorage.getItem(wallet)??'{}'),
      record:JSON.parse(localStorage.getItem(record)??'null')
    }),{wallet:saveKey('singapore'),record:saveKey('singapore',plugin)})
    return {coins:wallet.coins??0,record}
  }
  const atlas=async (name,id)=>{
    const map=p.locator('#map')
    await action('open map',()=>mobile?click(map):p.keyboard.press('m'))
    await action('search '+name,()=>p.locator('#streetQuery').fill(name))
    const stop=id?p.locator('[data-stop="'+id+'"]'):p.locator('#results button').filter({hasText:name})
    await action('select '+name,()=>click(stop))
    assert.equal(await p.locator('.choice strong').innerText(),name)
    await capture('map-entry')
    await action('快速抵达',()=>click(p.locator('#travel')))
    await p.locator('#atlas').waitFor({state:'hidden'})
  }
  async function touchHold(room,dx,dy,runWhile){
    const box=await room.boundingBox()
    assert.ok(box,'Touch target is visible')
    const ctx=await p.context().newCDPSession(p)
    const touch=(type,touchPoints)=>ctx.send('Input.dispatchTouchEvent',{type,touchPoints})
    const point=(x,y)=>[{x:box.x+box.width*(.5+x),y:box.y+box.height*(.5+y),id:1}]
    try{
      await touch('touchStart',point(0,0))
      if(dx||dy)await touch('touchMove',point(dx,dy))
      await runWhile()
    }finally{
      await touch('touchEnd',[])
      await ctx.detach()
    }
  }
  async function hold(keys,runWhile){
    for(const key of keys)await p.keyboard.down(key)
    try{await runWhile()}
    finally{for(const key of keys)await p.keyboard.up(key)}
  }
  return {p,mobile,start,atlas,action,press,hold,touchHold,capture,read,visible}
}

async function tea(v){
  const {p,mobile,start,atlas,press,hold,touchHold,capture,read,visible,action}=v
  await start()
  assert.deepEqual(await read('tea'),{coins:0,record:null})
  await atlas('莱佛士大堂')
  await capture('lobby')
  const prompt=()=>state(p,'下午茶 · 入座斟茶',2600)
  if(!(await p.locator('#action').innerText()).includes('入座斟茶')){
    await action('walk diagonally from the lobby viewpoint to the tea table',()=>mobile
      ?touchHold(p.locator('#stick'),.29,-.29,prompt)
      :hold(['w','d'],prompt))
  }
  await prompt()
  await capture('tea-table')
  await press('e','互动')
  await state(p,'离席')
  await capture('seated')
  const pour=async()=>{
    await p.waitForTimeout(1220)
    await capture('pouring')
    await p.waitForTimeout(720)
  }
  await action('hold pour',()=>mobile?touchHold(visible('斟茶'),0,0,pour):hold(['j'],pour))
  if(mobile)await visible('品茶').waitFor()
  else await p.waitForTimeout(1150)
  await capture('cup')
  await press('Space','品茶')
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)??'{}').best?.[0]>0,saveKey('singapore','tea'))
  await capture('score')
  const earned=await read('tea')
  assert.ok(earned.record.best[0]>0)
  assert.equal(earned.coins,earned.record.best[0]>=92?45:0)
  await press('e','离席')
  await prompt()
  if(mobile)assert.equal(await visible('斟茶').count(),0)
  await capture('walking-restored')
  await start()
  const restored=await read('tea')
  assert.deepEqual(restored,earned)
  await capture('reload')
  return {earned,restored}
}

async function garlands(v){
  const {p,mobile,start,atlas,press,capture,read,visible}=v
  const recordKey=saveKey('singapore','garlands')
  const pattern=[2,2,0,1,1,0,2,2]
  await start()
  assert.deepEqual(await read('garlands'),{coins:0,record:null})
  await atlas('坎贝尔巷花摊','plugin-garlands:campbell-lane')
  await state(p,'亲手串花环')
  await capture('stall')
  await press('e','互动')
  await state(p,'收起花线')
  await capture('seated')
  let colour=2
  const string=async()=>{
    await press('j','串入')
    await p.waitForTimeout(920)
  }
  await string()
  await capture('first-flower')
  await press('Space','拆回')
  await capture('undo')
  for(const index of pattern){
    while(colour!==index){await press('f','选花');colour=(colour+1)%3;await p.waitForTimeout(100)}
    await string()
  }
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)??'{}').completed?.includes(0),recordKey)
  const earned=await read('garlands')
  assert.deepEqual(earned,{coins:60,record:{completed:[0],last:pattern}})
  await capture('first-garland')
  await press('Space','拆回')
  await string()
  assert.deepEqual(await read('garlands'),earned)
  await press('e','离开')
  await state(p,'亲手串花环')
  if(mobile)assert.equal(await visible('串入').count(),0)
  await capture('walking-restored')
  await start()
  const restored=await read('garlands')
  assert.deepEqual(restored,earned)
  await capture('reload')
  return {earned,restored}
}

let browser
let failed=false
try{
  browser=await launch()
  for(const [venue,drive] of Object.entries({tea,garlands})){
    if(kind!=='all'&&kind!==venue)continue
    for(const [mode,viewport] of Object.entries({desktop:{width:1280,height:720},portrait:{width:390,height:844}})){
      const mobile=mode==='portrait',run={venue,mode,viewport,requests:[],steps:[],errors:[]}
      reports.push(run)
      const p=await browser.newPage({viewport,hasTouch:mobile})
      p.on('request',event=>run.requests.push(event.url()))
      p.on('pageerror',error=>run.errors.push(error.message))
      p.on('console',entry=>{if(entry.type()==='error'&&!/favicon/i.test(entry.text()))run.errors.push(entry.text())})
      try{
        run.effects=await drive(liveVenue(p,run,mobile))
        assert.deepEqual(run.errors,[])
        assert.ok(run.requests.every(url=>url.startsWith(app.url)||url.startsWith('data:')))
      }catch(error){
        failed=true;run.failure=error.stack
        await p.screenshot({path:join(output,venue+'-'+mode+'-failure.png')})
      }finally{await p.close()}
      console.log(venue,mode,run.failure??JSON.stringify(run.effects))
    }
  }
}finally{
  await browser?.close()
  await app.close()
  await writeFile(join(output,'report.json'),JSON.stringify({build:release.id,url:app.url,reports},null,2))
}
if(failed)process.exitCode=1
