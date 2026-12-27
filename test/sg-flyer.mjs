import {gameURL} from './game-url.mjs'
import {boot,choose,press as tap,tick as advance,hold as walk} from './outing/simulation.mjs'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='test/output/sg-flyer',b=await launch(),w=1366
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
    gl:g.renderer.getContext().getError(),wheel:states.wheel,lift:states.lifts}
 })
 console.log(name,JSON.stringify(state));records.push({name,...state})
 await page.screenshot({path:out+'/'+name+'.png'})
 assert.equal(state.gl,0)
 return state
}
const tick=n=>advance(page,n)
const press=(key,n)=>tap(page,key,n)
const travel=(text,action='travel')=>choose(page,text,{action})
const hold=(keys,n)=>walk(page,keys,n)
try{
 await boot(page,gameURL())
 for(const [name,h,i] of [['空中走廊南入口',24,0],['空中走廊北入口',24,1],['擎天树观景台',51.8,2]]){
   await travel(name);await tick(35)
   const gate=await snap('garden'+i)
   assert.match(gate.near||'',/乘电梯/)
   await press('e',162)
   const top=await snap('canopy'+i)
   assert.ok(Math.abs(top.p[1]-h)<.6)
   assert.match(top.near||'',/乘电梯/)
   await press('e',154)
   assert.ok((await snap('down'+i)).p[1]<2.42)
 }
 const ride=async()=>{await travel('摩天轮登舱站');await tick(38);assert.match((await snap('entrance')).near||'',/搭乘/);await press('e',8);await press('q',278)}
 await ride();await snap('capsule')
 for(let i=1;i<=4;i++){
   await press('ArrowRight',115);const r=await snap('segment'+i)
   if(i===4)assert.ok(r.p[1]>161)
 }
 await press('f',12);await hold(['w','d'],58)
 assert.equal((await snap('markers')).wheel.chart,true)
 await press('c',16);assert.equal((await snap('clear')).wheel.hide,true);await press('c')
 await press('q',7);await press('q',6);await press('q',6)
 await tick(565)
 assert.equal(await page.evaluate(()=>qa.g.plugins.id),undefined)
 await snap('exit')
 await ride();await press('ArrowRight',126)
 await travel('鱼尾狮公园');await tick(20)
 assert.equal(await page.evaluate(()=>qa.g.plugins.id),undefined)
 await press('t',5)
 const before=await snap('bay')
 await hold(['w'],70)
 const after=await snap('stroll')
 const d=Math.hypot(after.p[0]-before.p[0],after.p[2]-before.p[2])
 assert.ok(d>1&&d<2.1,'Stroll distance '+d)
 assert.deepEqual(errors,[])
}finally{
 writeFileSync(out+'/route.json',JSON.stringify({records,errors},null,2))
 await b.close()
}
