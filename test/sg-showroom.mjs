import {gameURL} from './game-url.mjs'
// Model fit and lighting, captured through the game's own renderer. Use
// name, pixel width, comma-separated model IDs, comma-separated angles.
import {launch} from './launch.mjs'
import {callFromGarage} from './road/garage.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {garage} from '../src/models/vehicles/fleet/cars.js'
import assert from 'node:assert/strict'
const [tag='fit',W=1280,which='altis,alphard,ioniq5',poses='front,back,side,driver,dash,controls',clock='14.17']=process.argv.slice(2)
const out='test/output/sg-showroom/'+tag+'/'
mkdirSync(out,{recursive:true})
const browser=await launch()
const page=await browser.newPage({viewport:{width:+W,height:Math.round(W*9/16)}})
const log={errors:[],warnings:[],cars:[]}
page.on('console',m=>{
 const key=m.type()==='error'?'errors':m.type()==='warning'?'warnings':null
 if(!key||/favicon|ReadPixels|violation|prefetch|preload/i.test(m.text()))return
 if(log[key].length<9&&!log[key].includes(m.text())){log[key].push(m.text()); console.log(m.text().slice(0,688))}
})
page.on('pageerror',e=>log.errors.push(e.stack?.slice(0,870)))
try{
 await page.goto(gameURL())
 await page.waitForSelector('#city:enabled',{timeout:80000})
 await page.evaluate(()=>qa.manual());await page.click('#city')
 const list=which==='all'?garage.map(q=>q.id):which.split(',')
 for(const id of list){
   await callFromGarage(page,id,{x:-3814.2,z:-313.116,raw:true,y:2.13,yaw:-1.013,pitch:-.15},{hour:+clock,mode:'clear'},24)
   const {shots,...res}=await page.evaluate(({id,poses,clock})=>{
     const {g,hud}=qa,renderer=g.renderer,canvas=renderer.domElement,gl=renderer.getContext()
     const shots={},trace=[]
     const camera=g.camera
     const check=stage=>{const e=gl.getError();if(e)trace.push([stage,e])}
     const mark=label=>{
       qa.render();check(label)
       shots[label]=canvas.toDataURL('image/png').split(',')[1]
     }
     const tap=k=>{qa.push(k);qa.step();qa.stop(k);qa.step()}
     check('dispatch')
     const delivery=g.vehicles.find(body=>body.id==='delivery')
     const wanted='驾驶'+delivery.spec.title
     for(let i=0;i<430&&g.near()?.text!==wanted;i++){
       const dx=delivery.p.x-g.p.x,dz=delivery.p.z-g.p.z
       const d=Math.atan2(dx,-dz)-g.yaw
       qa.look(Math.atan2(Math.sin(d),Math.cos(d)),0)
       qa.push('KeyW');qa.step()
     }
     qa.stop('KeyW')
     if(g.near()?.text!==wanted)return {id,error:['pickup',g.near()?.text,g.message],shots,trace}
     tap('KeyE')
     const driving=()=>g.plugins.states.driving
     const root=g.mount?.seat.parent.parent
     if(driving().active!==id||root?.userData.carSpec?.id!==id)return {id,error:[g.near()?.text,hud.note,driving().active],shots,trace}
     qa.advance(158);check('board')
     const s=root.userData.carSpec,loc=root.position.clone()
     const lens=(name,x,y,z,tx,ty,tz,vfov=36)=>{
       const p=root.localToWorld(loc.set(x,y,z))
       camera.position.copy(p)
       camera.lookAt(root.localToWorld(loc.set(tx,ty,tz)))
       camera.fov=vfov;camera.near=.04;camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
       mark(name)
     }
     const radius=s.length*.87,H=s.height*.47
     for(const key of poses.split(',')){
       const mode=key.replace(/^night-/,'')
       if(key!==mode||key==='night'){
          g.sg.weather.set({hour:20.144,mode:'clear',rate:0});g.updateLight()
       }else if(g.sg.weather.hour!==+clock){
          g.sg.weather.set({hour:+clock,mode:'clear',rate:0});g.updateLight()
       }
       const driver=['driver','turn','dash','left','hands','backseat'].includes(mode)
       const want=driver?1:mode==='hood'?2:0
       for(let i=0;i<3&&(driving().view||0)!==want;i++)tap('KeyF')
       if(driver){
         g.pitch=mode==='dash'?-.394:mode==='hands'?-.54:-.149
         g.yaw=driving().yaw-(mode==='left'?.82:mode==='dash'?.139:0)
         g.lastLook=g.t
         if(mode==='turn')qa.push('KeyD')
         qa.advance(mode==='turn'?24:4);qa.stop('KeyD')
         if(mode==='hands'){camera.fov=59;camera.updateProjectionMatrix()}
       }else{qa.advance(3);if(g.hero.userData.headJoint)g.hero.userData.headJoint.visible=true}
       if(mode==='back')lens(key,-radius*.898,1.528,radius,0,H,.23)
       else if(mode==='tail')lens(key,0,1.074,s.length*.5+2.273,0,H,s.length*.5)
       else if(mode==='side')lens(key,radius*1.266,1.018,.182,0,H,0,37)
       else if(mode==='controls')lens(key,.036,s.eye[1]-.1,s.eye[2]+.36,.065,s.driverSeat[1]+.408,-.917,62)
       else if(mode==='rim')lens(key,s.width*.5+1.103,.477,s.frontZ-.466,s.track/2,s.radius,s.frontZ,51)
       else if(mode==='cabin')lens(key,s.width*.5+1.537,s.eye[1]+.059,s.eye[2]-.299,.104,s.eye[1]-.218,s.eye[2]-.057,42)
       else if(mode==='windscreen')lens(key,-.313,s.eye[1]+.041,-s.length*.5-1.823,.011,s.eye[1]-.067,-.236,29)
       else if(mode==='front'||mode==='night')lens(key,radius*.848,1.127,-radius,0,H,-.19)
       else if(mode==='door'){
         root.userData.driverDoor(.991)
         lens(key,3.58,1.773,2.51,s.eye[0],s.eye[1]-.23,-.13,48)
         root.userData.driverDoor(0)
       }else mark(key)
     }
     const res={id:driving().active,paint:root.userData.enamel,trace,view:driving().view,shots}
     tap('KeyE');qa.advance(105)
     return res
   },{id,poses,clock})
   for(const [name,png] of Object.entries(shots))writeFileSync(out+id+'-'+name+'.png',Buffer.from(png,'base64'))
   log.cars.push(res);console.log(JSON.stringify(res))
 }
 assert.deepEqual(log.errors,[])
 for(const r of log.cars){assert(!r.error,JSON.stringify(r));assert.deepEqual(r.trace,[])}
}finally{
 writeFileSync(out+'result.json',JSON.stringify(log,null,2))
 await browser.close()
}
