import {gameURL} from './game-url.mjs'
import {boot,choose,press as tap,tick as advance} from './outing/simulation.mjs'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='test/output/sg-transit',b=await launch(),w=1366
mkdirSync(out,{recursive:true})
const page=await b.newPage({viewport:{width:w,height:768}})
const errors=[],records=[]
page.setDefaultTimeout(6000)
page.on('console',e=>{if(e.type()==='error'||/INVALID_|Shader Error/.test(e.text()))errors.push(e.text().slice(0,450))})
page.on('pageerror',e=>{console.error(String(e.stack).slice(0,460));errors.push(String(e.stack))})
const snap=async(name)=>{
 const state=await page.evaluate(()=>{
  const {g,playing}=qa
  if(playing)qa.render()
  const {id,states}=g.plugins
  return {p:g.p.toArray().map(x=>+x.toFixed(2)),yaw:+g.yaw.toFixed(2),owner:id,
    near:g.near()?.text,wp:g.waypoint?.name,status:document.querySelector('#play-status').textContent,
    gl:g.renderer.getContext().getError(),rail:states.rail,lift:states.lifts}
 })
 console.log(name,JSON.stringify(state));records.push({name,...state})
 await page.screenshot({path:out+'/'+name+'.png'})
 assert.equal(state.gl,0)
 return state
}
const tick=n=>advance(page,n)
const press=(key,n)=>tap(page,key,n)
const travel=(text,action='travel')=>choose(page,text,{action})
try{
 await boot(page,gameURL())
 if(!process.argv.includes('rail')){
  await travel('金沙观光电梯');await tick(29)
  assert.match((await snap('hotel')).near||'',/前往空中/)
  await press('e',76);await snap('up')
  await tick(101)
  const sky=await snap('roof');assert.match(sky.near||'',/乘电梯下楼/)
  assert.ok(sky.p[1]>208)
  await press('e',171);assert.ok((await snap('back')).p[1]<2.3)
 }
 for(const stop of ['EW9','NS24','CG2','EW4']){
   await travel(stop);await tick(24)
   const r=await snap(stop)
   assert.ok(r.near?.includes(stop),stop+': '+r.near)
   await press('e',66);const next=await snap(stop+'Platform')
   assert.equal(next.rail?.phase,'platform')
   assert.match(next.near||'',/候车|上车|出站|换乘/)
   await press('Space',50)
   assert.equal((await snap(stop+'Exit')).rail,null)

 }
 assert.deepEqual(errors,[])
}finally{
 writeFileSync(out+'/route.json',JSON.stringify({records,errors},null,2))
 await b.close()
}
