import {gameURL} from './game-url.mjs'
import {boot,choose,press as tap,tick as advance} from './outing/simulation.mjs'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='test/output/sg-walks',b=await launch(),w=1366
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
    gl:g.renderer.getContext().getError(),lift:states.lifts}
 })
 console.log(name,JSON.stringify(state));records.push({name,...state})
 await page.screenshot({path:out+'/'+name+'.png'})
 assert.equal(state.gl,0)
 return state
}
const tick=n=>advance(page,n)
const press=(key,n)=>tap(page,key,n)
const travel=(text,action='travel')=>choose(page,text,{action})
const failures=[]
const check=(ok,label)=>{if(!ok)failures.push(label)}
const temple=[-4203,-717,Math.atan2(.879,.477)]
const gallery=[-3358,-1722,1.055]
const clock=[-3385,-1479,.968]
let axis
const warp=async(ax,u,b,pitch=.027)=>{
 axis=ax
 const [x,z,r]=ax,s=Math.sin(r),c=Math.cos(r)
 await page.evaluate(({x,z,yaw,pitch})=>{
   const {g}=qa
   g.arrive({x,z,y:2.09,yaw,pitch,raw:true})
   g.city.graphics.update(true);qa.advance(32)
 },{x:x+c*u+b*s,z:z-u*s+b*c,yaw:-r,pitch})
}
const march=async(end,key='w',maxTicks=1157,sign=true)=>{
 await page.keyboard.down(key)
 const result=await page.evaluate(({ax,end,key,maxTicks,sign})=>{
   const {g}=qa,[x,z,r]=ax,s=Math.sin(r),c=Math.cos(r),start=g.p.toArray()
   let ticks=0,drift=0,air=0,jump=0,recoil=0,preceding=g.p.y
   const snap=()=>{
    const u=(g.p.x-x)*c-(g.p.z-z)*s,b=(g.p.x-x)*s+(g.p.z-z)*c
    return {u,b,h:g.p.y}
   }
   let current=snap()
   for(;ticks<maxTicks;ticks++){
     const dim=key==='w'||key==='s'?current.b:current.u
     if((key==='w'||key==='a')?dim<=end:dim>=end)break
     qa.step()
     current=snap();drift=Math.max(drift,Math.hypot(g.p.x-start[0],g.p.z-start[2]))
     jump=Math.max(jump,Math.abs(g.p.y-preceding));preceding=g.p.y
     if(g.air)air++
     if(g.swim)recoil++
   }
   qa.render()
   return {current,drift,ticks,air,jump,recoil}
 },{ax:axis,end,key,maxTicks,sign})
 await page.keyboard.up(key)
 check(result.ticks<maxTicks&&result.jump<.34&&result.recoil===0,'walk '+end+' '+key+' '+JSON.stringify(result))
 records.push(result);return result.current
}
try{
 await boot(page,gameURL())
 await warp(gallery,3.577,31.166,.212)
 await march(22.68);await snap('upsteps')
 check(Math.abs((await march(11.268)).h-6.18)<.03,'Old City Hall entry')
 await snap('colonnade')
 await march(31.336,'s');await snap('exit')
 await warp(gallery,-108.376,36.473,.187)
 check(Math.abs((await march(17.924)).h-6.18)<.03,'Supreme Court entry')
 await snap('court')
 await warp(gallery,-64.101,36.872,.157)
 await march(7.872);await snap('atrium')
 await march(-50.4);await snap('atriumExit')
 await warp(clock,-2.348,41.221,.183)
 await march(22.476);await snap('clock')
 await march(1.96);await snap('theatre')
 await march(-32.233);await snap('lane')
 await warp(temple,0,44.715,.238)
 check(Math.abs((await march(34.621)).h-2.728)<.026,'gate')
 await snap('gate')
 await march(28.865);await snap('lanterns')
 await march(1.853,'d');await march(22.996);await snap('offerings')
 await travel('金沙观光电梯');await tick(36);await press('e',167);assert.ok((await snap('view')).p[1]>208,'elevator reaches SkyPark')
 check(!errors.length,'graphics')
 assert.deepEqual(failures,[])
}finally{
 writeFileSync(out+'/route.json',JSON.stringify({records,errors,failures},null,2))
 await b.close()
}
