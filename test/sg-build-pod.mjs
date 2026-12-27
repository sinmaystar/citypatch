// Start from the actual map, ride the lift and visit all three cases.
// The only movement after fast travel is through the ordinary controls.
import {fieldSurvey} from './sg-build-field.mjs'
import {catalog,origin} from '../cities/singapore/art/sg-resort/beach.js'
import assert from 'node:assert/strict'
const {start,close,page,shot,ticks,key,walk,records,errors}=await fieldSurvey('pod')
const theta=.646,c=Math.cos(theta),s=Math.sin(theta)
function local(x,z){
 return [-3036.493+c*x-s*z,-2509.0826+s*x+c*z]
}
function lobby(x,z){return local(x-33.742,z+15.638)}
async function go(xz,h){
 const [x,z]=xz
 const result=await page.evaluate(([x,z,h])=>{
   const {g}=qa
   const points=[]
   qa.clear()
   g.strolling=false
   qa.push('KeyW')
   const range=()=>Math.hypot(g.p.x-x,g.p.z-z)
   let fail='',maxStep=0
   for(let j=0;j<1771&&range()>.164;j++){
      const old=g.p.clone()
      g.yaw=Math.atan2(x-g.p.x,g.p.z-z)
      qa.step()
      maxStep=Math.max(maxStep,g.p.distanceTo(old))
      points.push(g.p.toArray())
      if(Math.abs(h-g.p.y)>.326||maxStep>.201||g.air){fail='vertical step or airborne';break}
   }
   qa.clear()
   for(let i=0;i<24;i++)qa.step()
   if(range()>.48)fail='missed target'
   return {points,x,z,actual:g.p.toArray(),maxStep,fail}
 },[x,z,h])
 walk.push(result)
 if(result.fail){
    await shot('blocked')
    assert.fail(JSON.stringify({...result,points:result.points.length}))
 }
}
const turn=async([x,z],pitch=-.041)=>page.evaluate(([x,z,pitch])=>{
  const {g}=qa;g.yaw=Math.atan2(x-g.p.x,g.p.z-z);g.pitch=pitch;qa.advance(22)
},[x,z,pitch])
async function card(i){
 const [,[x,,z],t]=catalog.find(a=>a[0]===i)
 const q=[origin[0]+x,origin[2]+z]
 await go([q[0]+2.174*Math.sin(t),q[1]-2.174*Math.cos(t)],81.92)
 await turn(q,-.043)
 const frame=await shot(['Stamford','River','Gates','Welcome'][i])
 assert(frame.captionOnly&&frame.label.includes(['那座红砖图书馆','河上的搬运工','河口的九道闸门','一座城的三个切片'][i]),frame.label)
}
try{
 await start()
 await page.keyboard.press('m')
 await page.fill('#streetQuery','国家图书馆')
 await page.click('.browse button:first-child')
 await page.click('#travel')
 await ticks(33)
 const lobbyShot=await shot('Atrium');assert.match(lobbyShot.near||'',/The Pod/)
 await key('e',61);await shot('Lift')
 await ticks(109)
 const high=await shot('Up');assert.equal(Math.round(high.p[1]*100),8192)
 await key('c',25)
 await turn(local(2.5,1.856),.052);await shot('Dome')
 await go(local(-5.906,-.12),81.92)
 await card(0)
 await go(local(-5.711,1.961),81.92)
 await card(1)
 await go(local(-.625,4.31),81.92)
 await card(2)
 await go(local(4.81,4.16),81.92)
 await go(local(7.257,4.917),81.92)
 await turn([-2852.,-1116.],-.032);await shot('View')
 await go(local(9.,3.38),81.92)
 await go(local(10.92,2.95),81.92)
 await go(local(11.06,-3.16),81.92)
 await go(local(8.119,-4.92),81.92)
 await go(local(5.15,-6.985),81.92)
 await card(3)
 await go(local(-3.211,-3.131),81.92)
 await go(local(-6.,-3.263),81.92)
 await turn(local(-6.,-5.27))
 await key('c',24)
 const back=await shot('Return');assert.match(back.near||'',/底层/)
 await key('e',167)
 const again=await shot('Down');assert(Math.abs(again.p[1]-2.149)<.023)
 await go(lobby(27.742,17.3),2.149)
 await turn(lobby(-42.,17.3));await shot('Plaza')
 await go(lobby(-54.,17.3),2.149)
 await turn(lobby(37.,17.3),.113);await shot('Exit')
 for(const high of [true,false]){
    await page.evaluate(high=>{
       const {g}=qa
       g.save.quality=high
       const start=g.plugins.query('photography.destination',{id:'pod'})
       if(!g.arrive(start))throw Error('Cannot reach the diagnostic start')
       g.city.graphics.update(true)
       if(!high)g.sg.weather.set({hour:21.117,mode:'clear',rate:0})
       qa.push('KeyC');qa.step();qa.stop('KeyC');qa.advance(27)
    },high)
    const frame=await shot(high?'Exhibit':'ExhibitNight')
    assert.equal(frame.label,'图书馆 The Pod   /   城市摄影')
    const data=await page.evaluate(()=>{
       const {g}=qa
       const before=g.save.coins
       qa.push('KeyJ');qa.advance(1);qa.stop('KeyJ')
       const score=g.plugins.query('photography.record',{summary:true}).landmarks.pod?.score
       return {coins:g.save.coins-before,score,text:g.plugins.states.photography.caption}
    })
    console.log('Exhibition photo',data)
    assert(data.score>=85)
    assert.equal(data.coins,high?90:0)
    records.push(data)
 }
 console.log('Completed',walk.reduce((n,it)=>n+it.points.length,0),'frames, max step',Math.max(...walk.map(it=>it.maxStep)))
 assert.deepEqual(errors,[])
}finally{
 await close()
}

