// Run the same kilometre against independent traffic phases. Only this
// diagnostic suite uses fixed-step controls, never the production proof.
import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import {driveCommute} from './road/commute.mjs'
import {checkPace} from './road/pace-check.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const seconds=process.argv.slice(2).map(Number)
if(!seconds.length)seconds.push(0,6,14,23,35,47,65,82)
assert(seconds.every(s=>Number.isInteger(s)&&s>=0&&s<=240)&&new Set(seconds).size===seconds.length,'Use distinct delays of 0 to 240 seconds')
console.log('FINLAYSON',checkPace())
const out=resolve(process.env.SG_COMMUTE_OUT||'test/output/commute',Date.now().toString())
mkdirSync(out,{recursive:true})
console.log('COMMUTE',out)
const browser=await launch()
const results=[]
try{
 for(const delay of seconds){
  const ctx=await browser.newContext({viewport:{width:1248,height:740}})
  const p=await ctx.newPage()
  const item={delay,errors:[]}
  results.push(item)
  p.on('pageerror',e=>item.errors.push(e.message))
  const click=sel=>p.locator(sel).click()
  const ticks=n=>p.evaluate(n=>qa.advance(n),n)
  const press=async(k,n=1)=>{await p.keyboard.press(k);await ticks(n)}
  const hold=async(k,n)=>{await p.keyboard.down(k);await ticks(n);await p.keyboard.up(k)}
  const snap=async(label='arrival')=>p.screenshot({path:out+'/'+delay+'-'+label+'.jpg',quality:91})
  try{
   await p.goto(gameURL(),{timeout:110000})
   await p.locator('#city:enabled').waitFor({timeout:155000})
   await p.evaluate(()=>qa.manual())
   await click('#city')
   await ticks(20)
   await p.keyboard.press('Shift+m')
   await click('[data-walk="road"]')
   await click('[data-leg="drive"]')
   await click('[data-trip-go]')
   await ticks(38+delay*60)
   item.result=await driveCommute({p,click,ticks,press,hold,snap,onRoad:r=>{item.result=r}})
   assert.equal(item.result.initial,0)
   assert.equal(item.result.impacts,0,'Driver hit a roadside obstacle')
   assert.equal(item.result.trafficHits,0,'Driver hit moving traffic')
   assert.deepEqual(item.errors,[])
   item.ok=true
  }catch(error){
   await snap('failure').catch(()=>{})
   item.error=error.stack
   console.error('FAIL',delay,error.message.slice(0,220))
  }finally{
   await ctx.close()
   writeFileSync(out+'/report.json',JSON.stringify(results,null,2)+'\n')
  }
 }
}finally{await browser.close()}
console.log('COMPLETED',results.filter(r=>r.ok).length,'/',seconds.length)
assert(results.every(r=>r.ok),'See '+out)
