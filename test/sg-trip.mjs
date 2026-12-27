import {gameURL} from './game-url.mjs'
import {boot,choose,press as tap,tick as advance,hold as walk} from './outing/simulation.mjs'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='test/output/sg-trip',b=await launch(),w=1366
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
  const {active,mode,speed,bank}=states.flight
  return {p:g.p.toArray().map(x=>+x.toFixed(2)),yaw:+g.yaw.toFixed(2),owner:id,
    near:g.near()?.text,wp:g.waypoint?.name,status:document.querySelector('#play-status').textContent,
    gl:g.renderer.getContext().getError(),cycle:states.cycling,flight:{active,mode,speed,bank},fishing:states.fishing}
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
 assert.match((await snap('begin')).near,/摩托/)
 await press('e')
 await hold(['w','a'],44)
 assert.equal((await snap('moto')).cycle.kind,'moto')
 await press('e',24)
 await page.keyboard.press('m')
 await page.waitForSelector('#islandMap');await snap('map')
 await page.click('.zooms button:last-child');await snap('island')
 await page.fill('#streetQuery','Orchard Road')
 await page.click('.browse button:first-child');await snap('choice')
 await page.click('#route')
 await tick(5);await snap('nav')
 await travel('鱼尾狮公园')
 await press('y',215)
 const pickup=await snap('pickup')
 assert.match(pickup.wp??'',/红隼.*接驳/)
 await page.evaluate(()=>{
   const {g}=qa
   const aircraft=g.plugins.states.flight.planes.find(p=>p.name==='红隼 12')
   const {x,z}=aircraft.position,angle=Math.atan2(x-g.p.x,g.p.z-z)
   const turn=Math.atan2(Math.sin(angle-g.yaw),Math.cos(angle-g.yaw))
   qa.look(turn,0)
 })
 await page.keyboard.down('w')
 try{
   await page.evaluate(()=>{
     for(let i=0;i<650&&!qa.g.near()?.text.includes('红隼');i++)qa.step()
     qa.render()
   })
 }finally{await page.keyboard.up('w')}
 assert.match((await snap('arrive')).near??'',/红隼/)
 await press('e',69)
 assert.equal((await snap('seat')).flight.active,'红隼 12')
 await hold(['w'],210);await snap('launch')
 await hold(['w','Shift','Space'],290);await snap('boost')
 await hold(['a','w'],133);await snap('flight')
 for(let i=0;i<9;i++){
  await press('l',1)
  if(await page.evaluate(()=>qa.g.plugins.states.flight.mode==='landing'))break
  await hold(['w'],97)
 }
 assert.equal((await snap('landing')).flight.mode,'landing')
 await tick(1320);assert.equal((await snap('field')).flight.mode,'park')
 await press('e',5)
 const walk=await snap('walk')
 assert.ok(!walk.owner)
 await press('7',5)
 await snap('cycle')
 await press('e',4);await hold(['w'],95)
 assert.equal((await snap('pedal')).cycle.kind,'bike')
 await travel('勿洛码头垂钓')
 await snap('bedok')
 await press('5');await press('e',146)
 assert.match((await snap('water')).fishing.stage,/wait|bite/)
 await press('e',10)
 await travel('武吉知马');await snap('forest')
 await travel('牛车水');await snap('street')
 await travel('滨海湾金沙');await snap('sands')
 await travel('南岬航母');await snap('deck')
 assert.deepEqual(errors,[])
}finally{
 if(errors.length)console.log(errors.slice(0,3))
 writeFileSync(out+'/itinerary.json',JSON.stringify({errors,records},null,2))
 await b.close()
}
