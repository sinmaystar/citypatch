import {gameURL} from './game-url.mjs'
import assert from 'node:assert/strict'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const [tag='first',start='DT15',end='CE2']=process.argv.slice(2)
const root='test/output/sg-journeys/'+tag+'/'
mkdirSync(root,{recursive:true})
const browser=await launch()
const p=await browser.newPage({viewport:{width:1366,height:768}})
const errors=[],states=[]
p.on('console',e=>{if(e.type()==='error'&&!/favicon/i.test(e.text()))errors.push(e.text().slice(0,450))})
p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
const snap=async(name)=>{
 const info=await p.evaluate(()=>{
   const {g}=qa,p=g.plugins.states.rail
   return {phase:p?.phase,hint:g.near()?.text,advice:p?.advice,station:p?.station,
     plan:p?.journey,status:document.querySelector('#play-status').textContent,gl:g.renderer.getContext().getError()}

 })
 states.push({name,...info});console.log(name,JSON.stringify(info))
 await p.screenshot({path:root+name+'.png'});return info
}
const press=async(k,t=14)=>{if(k)await p.keyboard.press(k);await p.evaluate(t=>qa.advance(t),t)}
const search=async code=>{
 await p.keyboard.press('m')
 await p.fill('#streetQuery',code)
 await p.locator('[data-stop="rail-'+code.toLowerCase()+'"]').click()
}
try{
 await p.goto(gameURL(),{timeout:90000})
 await p.waitForSelector('#city:enabled',{timeout:90000})
 await p.evaluate(()=>qa.manual());await p.click('#city')
 await search(start);await p.click('#travel');await press(null)
 assert.match((await snap('entrance')).hint??'',new RegExp(start))
 await search(end);await p.getByRole('button',{name:'地铁线路',exact:true}).click();await snap('map')
 assert.ok(await p.locator('.atlasAction').isEnabled(),'Planned rail route cannot be started from the paused atlas')
 await p.click('.atlasAction')
 await press('e',21)
 let cur=await snap('platform')
 assert.equal(cur.station,start)
 assert.ok(cur.plan>0&&cur.advice)
 for(let i=0;i<55&&cur.phase;i++){
   if(cur.phase==='waiting'){await press(null,242);cur=await snap('wait'+i);continue}
   if(cur.phase==='aboard'){
     if(cur.hint?.startsWith('下车')&&cur.station!==end&&!/^下车换乘|^下车出站/.test(cur.advice)){
       await press(null,100);cur=await snap('depart'+i);continue
     }
     if(cur.station===end||/^下车换乘|^下车出站/.test(cur.advice)){
       await press('e',12)
       cur=await snap('leave'+i)
       continue
     }
     await press('e',14);cur=await snap('ride'+i);continue
   }
   if(cur.station===end||/已到达/.test(cur.advice)){await press('Space');cur=await snap('exit');break}
   if(/换乘/.test(cur.advice)&&cur.advice.startsWith('换乘'))await press('r')
   else if(/换方向/.test(cur.advice))await press('v')
   else if(/切换/.test(cur.advice))await press('f')
   else await press('e')
   cur=await snap('metro'+i)
 }
 assert.ok(states.some(s=>s.phase==='aboard'))
 assert.ok(states.some(s=>s.station===end))
 assert.equal(cur.phase,undefined)
}finally{
 await browser.close();writeFileSync(root+'report.json',JSON.stringify({states,errors},null,2))
 assert.deepEqual(errors,[]);assert.equal(states.some(s=>s.gl),false)
}
