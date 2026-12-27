import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const [tag='routes',width=1312]=process.argv.slice(2)
const out='test/output/sg-roadplay/'+tag+'/'
mkdirSync(out,{recursive:true})
const browser=await launch(),log=[],errors=[]
try{
 const p=await browser.newPage({viewport:{width:+width,height:Math.round(width*9/16)}})
 p.on('pageerror',e=>errors.push(String(e.message).slice(0,290)))
 p.on('console',m=>{if(m.type()==='error'&&!/favicon/i.test(m.text()))errors.push(m.text().slice(0,590))})
 await p.goto(gameURL(),{timeout:96000})
 await p.waitForSelector('#city:enabled',{timeout:95000})
 await p.evaluate(()=>qa.manual())
 await p.click('#city')
 const select=async(label,button)=>{
    await p.keyboard.press('m')
    await p.fill('#streetQuery',label)
    await p.click('.browse button:first-child')
    await p.click(button)
    await p.evaluate(()=>qa.advance(13))
 }
 const shot=name=>p.screenshot({path:out+name+'.jpg',type:'jpeg',quality:95})
 await select('丝丝街','#travel')
 for(const [name,place] of [['airport','星耀樟宜'],['summit','武吉知马峰顶'],['jetty','勿洛码头'],['foot','牛车水']]){
   if(name==='foot')await select('克拉码头','#travel')
   await select(place,'#route')
   const meta=await p.evaluate(()=>{
     const {guidance,waypoint,renderer}=qa.g,path=guidance.path
     return {target:waypoint.name,street:path?.stop?.f.name,
         mode:path?.part,road:path?.length,walk:path?.exit?.length,via:path?.exit&&[...new Set(path.exit.names)],
         next:guidance.next,gl:renderer.getContext().getError()}
   })
   log.push(meta);console.log(JSON.stringify(meta))
   assert.equal(meta.gl,0)
   assert(meta.road)
   if(name==='airport')assert(meta.via?.includes('星耀樟宜连廊'))
   if(name==='jetty')assert(meta.via?.includes('Bedok Jetty'))
   if(name==='summit')assert(meta.via?.includes('Summit Path'))
   if(name==='foot')assert(meta.mode==='walk')
   await shot(name)
   await p.keyboard.press('m');await p.waitForSelector('#islandMap');await shot(name+'-map')
   await p.keyboard.press('Escape');await p.evaluate(()=>qa.advance(7))
 }
 assert.deepEqual(errors,[])
}finally{
 writeFileSync(out+'test.json',JSON.stringify({log,errors},null,2))
 await browser.close()
}
