import {gameURL} from './game-url.mjs'
// Drive through the playable parking portals. Use gameplay actions and
// analogue steering. No position or yaw corrections after calling a car.
import {launch} from './launch.mjs'
import {callFromGarage} from './road/garage.mjs'
import {bayPoint} from '../cities/singapore/driving/carpark.js'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='access',width=1280,list='in,out']=process.argv.slice(2)
const out='test/output/sg-motor/'+tag+'/'
mkdirSync(out,{recursive:true})
const browser=await launch()
const page=await browser.newPage({viewport:{width:+width,height:Math.round(width*9/16)}})
const log={errors:[],runs:[]}
page.on('console',m=>{if(m.type()==='error'&&!/favicon/i.test(m.text()))log.errors.push(m.text().slice(0,480))})
page.on('pageerror',e=>log.errors.push(e.stack?.slice(0,750)))
try{
 await page.goto(gameURL())
 await page.waitForSelector('#city:enabled', {timeout:80000})
 await page.evaluate(()=>qa.manual());await page.click('#city')
 for(const mode of list.split(',')){
  const [name,id='altis']=mode.split('.')
  const wet=name.startsWith('rain'),entry=name==='in'||wet,night=name==='night'||name==='dark'||name==='rainnight'
  const rev=name==='reverse'||name==='dark'||name==='cockpit',seat=name==='cockpit'||name==='dark'||wet
  const x=entry?-1.324:rev?-.156:12.05,b=entry?10.714:rev?45.82:42.162
  await callFromGarage(page,id,{...bayPoint(x,b),raw:true,yaw:entry?Math.PI-1.013:-1.013,pitch:-.178},
     {hour:night?20.517:13.514,mode:wet?'squall':'clear'})
  const {images,...r}=await page.evaluate(({mode,id,x,wet,entry,rev,seat})=>{
    const {g,hud}=qa,canvas=g.renderer.domElement,images=[],trail=[]
    const c=Math.cos(1.013),s=Math.sin(1.013)
    const loc=p=>[(p.x+3862)*c-(p.z+333)*s,(p.x+3862)*s+(p.z+333)*c,p.y]
    const camera=()=>g.camera.position.clone()
    const fmt=a=>a.map(n=>+n.toFixed(3))
    const driving=()=>g.plugins.states.driving
    const track=()=>[...fmt(loc(g.p)),+g.yaw.toFixed(3),+(driving().speed??0).toFixed(3),...fmt(loc(camera()))]
    const mark=name=>{qa.render();images.push([name,canvas.toDataURL('image/jpeg',.95).split(',')[1]])}
    const tap=k=>{qa.push(k);qa.step();qa.stop(k);qa.step()}
    const before=g.plugins.records.driving.bays
    const here=g.near()?.text,msg=hud.note
    mark('call')
    tap('KeyE')
    if(!driving().active)return {images,mode,error:msg+' / '+here,from:track()}
    let peak=0,delta=0,clip=0,passed=false
    const from=track(),to=entry?50.916:rev?50.917:4.616
    const sign=entry||rev?1:-1,key=rev?'KeyS':'KeyW'
    qa.advance(158)
    if(seat)tap('KeyF')
    if(wet){qa.advance(7);mark('dash')}
    const gl=g.renderer.getContext()
    for(let i=0;i<660;i++){
       const [u,b]=loc(g.p),t=sign*(to-b),speed=driving().speed*(rev?-1:1)
       const goal=Math.min(rev?3.68:7.2,Math.sqrt(Math.max(0,t-.045)*24))
       if(speed<goal-.12&&t>.082)qa.push(key)
       else qa.stop(key)
       if(speed>goal+.241||t<.082)qa.push('Space')
       else qa.stop('Space')
       const tx=entry?(-1.324+1.136*Math.min(1,Math.max(0,(b-32)/9))):x
       const angle=(entry?Math.PI-1.013:-1.013)-sign*Math.atan2(tx-u,3.313)
       const steer=Math.atan2(Math.sin(angle-driving().yaw),Math.cos(angle-driving().yaw))
       qa.input.mx=(rev?-1:1)*Math.max(-1,Math.min(1,steer*3.7))
       const eye=camera()
       qa.step()
       if(wet&&(i<66&&i%6===0||i>=34&&i<=42))mark('wet'+String(i).padStart(2,'0'))
       else if(i%7===0)qa.render()
       peak=Math.max(peak,Math.abs(driving().speed))
       delta=Math.max(delta,eye.distanceTo(camera()))
       if(g.camera.position.y<g.sg.land(g.camera.position.x,g.camera.position.z)+.13)clip++
       if(i%3===0)trail.push(track())
       if(i===70)mark('drive')
       if(!passed&&(rev?b>46.47:(b-28)*sign>0)){
         passed=true;mark('portal')
         if(seat&&!wet){
           const pitch=g.pitch,yaw=g.yaw
           g.pitch=-.345;g.yaw-=.573
           qa.step();mark('rear');g.pitch=pitch;g.yaw=yaw;qa.step()
         }
       }
       if(t<.31&&Math.abs(driving().speed)<.08)break
    }
    qa.clear();qa.advance(68);mark('parked')
    const toPoint=track(),result=driving()
    const [slot,score]=Object.entries(g.plugins.records.driving.bays).find(([key,value])=>value>(before[key]??0))??[]
    const overlay=document.createElement('canvas')
    overlay.width=canvas.width;overlay.height=canvas.height
    const ctx=overlay.getContext('2d')
    ctx.drawImage(canvas,0,0);ctx.drawImage(hud.canvas,0,0,canvas.width,canvas.height)
    images.push(['hud',overlay.toDataURL('image/jpeg',.95).split(',')[1]])
    tap('KeyE')
    qa.advance(30);mark('foot')
    return {mode,images,from,toPoint,to,score,slot,impacts:result.impacts,trafficHits:result.trafficHits,motor:result.active,errorId:id!==result.active,foot:track(),passed,peak,delta,clip,trail,near:g.near()?.text,aboard:g.plugins.id==='driving',gl:gl.getError()}
  },{mode,id,x,wet,entry,rev,seat})
  for(const [stage,jpg] of images)writeFileSync(out+mode+'-'+stage+'.jpg',Buffer.from(jpg,'base64'))
  log.runs.push(r)
  const {trail,...rest}=r
  console.log(JSON.stringify(rest))
 }
 for(const r of log.runs){
   assert(!r.error,r.error)
   assert(r.passed)
   assert(Math.abs(r.toPoint[1]-r.to)<.48)
   assert(!r.errorId&&r.impacts===0&&r.trafficHits===0)
   assert(!r.clip&&!r.aboard&&!r.gl)
 }
 assert.deepEqual(log.errors,[])
}finally{
 await browser.close()
 writeFileSync(out+'result.json',JSON.stringify(log,null,2))
 if(log.errors.length)console.error(log.errors.slice(0,3))
}
