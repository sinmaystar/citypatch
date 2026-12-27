import assert from 'node:assert/strict'
import test from 'node:test'
import {PerspectiveCamera,Scene,Vector3} from 'three'
import {mountPlugins} from '../../src/engine/plugins.js'
import {create} from './index.js'

function harbour({state={},config={},platform,sites,allow=()=>true,depth=()=>5,ground=(x,z)=>-depth(x,z)}={}){
 let time=0,writes=structuredClone(state),owned,launch,rewarded=0
 const pulses=[]
 const data={x:0,y:0,z:0,yaw:0,pitch:0,visible:true,swimming:!platform,seated:!!platform,velocity:{x:0,y:0,z:0}}
 const stage=new Scene(),camera=new PerspectiveCamera(62,1.5,.11,300)
 camera.position.set(2,2.5,3);camera.updateMatrixWorld(true)
 const notices=[],captures=[],vessels=[]
 const sound=Object.assign(()=>{},{pulse:(...args)=>pulses.push(args)})
 const def={id:'diving',overlays:['deck']}
 const plan=platform?[{id:'launch'},def]:[def]
 const mapSites=sites??[{id:'recorder',name:'试验浮标',x:0,z:-1.3,entryDistance:4}]
 function mount(entry,focus,available){
   if(entry.id==='launch'){launch=focus;return {api:{platform}}}
   owned=focus
   return {api:create({
     get available(){return available()},
     get player(){return {...data,velocity:{...data.velocity}}},
     get time(){return time},
     focus,config,sites:mapSites,touch:false,reducedMotion:false,
     terrain:{bounds:{west:-60,east:60,north:-60,south:60},ground,surface:(x,z)=>-depth(x,z)},
     water:{level:()=>0,depth,wave:()=>0,vessels:(x,z,r)=>vessels.filter(q=>Math.hypot(q.x-x,q.z-z)<r)},
     weather:()=>({day:.8}),camera:{view:camera,cut:()=>{}},
     avatar:{settle(){},pose({position,velocity,...patch}){
       assert.ok(focus.owns)
       if(position)Object.assign(data,{x:position.x,y:position.y,z:position.z})
       if(velocity)data.velocity={x:velocity.x,y:velocity.y,z:velocity.z}
       for(const key of ['yaw','pitch','swimming','visible'])if(patch[key]!=null)data[key]=patch[key]
     }},
     stage:{add:item=>stage.add(item).children.at(-1),remove:item=>stage.remove(item),refresh:()=>{}},
     sound,notify:text=>notices.push(text),
     media:{mount:()=>{},capture(key,complete){
       captures.push(key)
       complete('data:image/jpeg;base64,/9j/2Q==')
     }},save:{read:()=>writes,award(amount,data){if(!allow())return false;rewarded+=amount;writes=structuredClone(data);return true}}
   })}
 }
 const runtime=mountPlugins(plan,mount,{acquire(){
   const visible=data.visible,lens=camera.fov
   return ()=>{data.visible=visible;camera.fov=lens}
 }})
 if(launch)launch.start()
 function step(seconds,{keys=[],taps=[],mx=0,mz=0}={}){
   const count=Math.ceil(seconds/.02),dt=seconds/count
   for(let i=0;i<count;i++){
     time+=dt
     runtime.tick(dt,{keys:new Set(keys),taps:new Set(i?[]:taps),mx,mz})
   }
 }
 function render(){
   runtime.eye(camera,.02)
   runtime.current.composite({
     width:800,height:480,
     render(scene,view){
       assert.ok(scene.isScene&&view.isCamera)
       scene.updateMatrixWorld(true)
     }
   })
 }
 return {data,runtime,owned,camera,stage,notices,captures,vessels,step,render,
   get state(){return runtime.states.diving},
   get writes(){return writes},
   get reward(){return rewarded},
   get pulses(){return pulses}
 }
}

test('open water offers a plunge and a shallow shelf has no interaction prompt',()=>{
 const q=harbour()
 assert.equal(q.runtime.near()?.text,'潜水')
 q.step(.02,{taps:['KeyE']})
 assert.equal(q.state.active,true)
 assert.equal(q.data.visible,false)
 assert.ok(q.state.depth>.6)
 q.step(.51);q.render()
 assert.ok(q.camera.fov>=73)
 assert.ok(q.pulses.length>2)
 q.runtime.dispose()
 const platform=harbour({ground:()=>2.25})
 Object.assign(platform.data,{swimming:false,y:2.25})
 assert.equal(platform.runtime.near(),undefined,'Never enter the sea through a solid deck')
 platform.runtime.dispose()
 const shallow=harbour({depth:()=>.4})
 assert.equal(shallow.runtime.near(),undefined)
 shallow.step(.02,{taps:['KeyZ']})
 assert.equal(shallow.state.active,false)
 assert.match(shallow.notices.at(-1),/水浅/)
 shallow.runtime.dispose()
})

test('a blocked credit keeps the same underwater recorder available for retry',()=>{
 let blocked=true
 const q=harbour({allow:()=>!blocked,sites:[{id:'recorder',name:'试验浮标',x:0,z:-1,entryDistance:4}]})
 q.step(.02,{taps:['KeyZ']})
 q.step(.55,{keys:['KeyQ'],taps:['KeyQ']})
 q.step(1.54,{keys:['KeyZ']})
 q.step(1.3,{keys:['KeyE']})
 assert.deepEqual(q.runtime.records.diving,{recovered:[]})
 assert.deepEqual(q.writes,{})
 assert.equal(q.reward,0)
 blocked=false
 q.step(1.3,{keys:['KeyE']})
 assert.deepEqual(q.writes.recovered,['recorder'])
 assert.equal(q.reward,1150)
 q.runtime.dispose()
})

test('holding recovery records the nearest recorder once, rewards and survives a fresh mount',()=>{
 const q=harbour({sites:[{id:'recorder',name:'试验浮标',x:0,z:-1,entryDistance:4}]})
 q.step(.02,{taps:['KeyZ']})
 q.step(.55,{keys:['KeyQ'],taps:['KeyQ']})
 assert.equal(q.state.range>1.94,true)
 q.step(1.54,{keys:['KeyZ']})
 assert.ok(q.state.range<1.94)
 q.step(.5,{keys:['KeyE']})
 assert.deepEqual(q.writes,{})
 q.step(.8,{keys:['KeyE']})
 assert.deepEqual(q.writes.recovered,['recorder'])
 assert.deepEqual(q.runtime.records.diving,{recovered:['recorder']})
 assert.equal(q.reward,1150)
 q.step(1.3,{keys:['KeyE']})
 assert.equal(q.reward,1150)
 q.step(3,{keys:['Space']})
 assert.equal(q.state.active,false)
 assert.equal(q.data.visible,true)
 assert.equal(q.data.y,0)
 assert.equal(q.data.swimming,true)
 assert.match(q.notices.at(-1),/回到水面/)
 const next=harbour({state:q.writes})
 assert.equal(next.runtime.describe(next.runtime.destinations[0]).label,'已取回记录仪')
 next.runtime.dispose()
 q.runtime.dispose()
})

test('oxygen ends a dive at the last clear surface point when a hull blocks ascent',()=>{
 const q=harbour({config:{airSeconds:8}})
 q.step(.02,{taps:['KeyZ']})
 q.step(1.5,{keys:['KeyZ']})
 q.vessels.push({x:0,z:0})
 q.step(1.9,{keys:['Space']})
 assert.equal(q.state.active,true)
 assert.match(q.state.toast,/头顶/)
 q.step(9)
 assert.equal(q.state.active,false)
 assert.equal(q.data.y,0)
 assert.ok(Math.hypot(q.data.x,q.data.z)>=2.66)
 assert.match(q.notices.at(-1),/氧气不足/)
 q.runtime.dispose()
})

test('a moving deck rejects a dive before changing foreground ownership',()=>{
 const q=harbour({platform:{role:'deck',speed:8}})
 q.step(.02,{taps:['KeyZ']})
 assert.equal(q.runtime.id,'launch')
 assert.equal(q.state.active,false)
 assert.match(q.notices.at(-1),/减速/)
 q.runtime.dispose()
})

test('Look and shutter store a JPEG under a dive-specific key',()=>{
 const q=harbour({sites:[]})
 q.step(.02,{taps:['KeyZ']})
 q.step(.66)
 for(const pitch of [-.15,.1,.32,-.32]){
   q.data.pitch=pitch
   for(let i=0;i<32&&!q.state.subject;i++){
     q.data.yaw=i*Math.PI/16
     q.render()
   }
   if(q.state.subject)break
 }
 assert.ok(q.state.subject)
 q.step(.02,{taps:['KeyJ']});q.render()
 const [[id,picture]]=Object.entries(q.writes.photos)
 assert.equal(q.captures[0],'dive-'+id)
 assert.ok(picture.rating>0)
 assert.ok(Number.isFinite(picture.x)&&Number.isFinite(picture.z))
 assert.equal(picture.name,undefined)
 assert.equal(picture.site,undefined)
 assert.ok(picture.src.startsWith('data:image/jpeg;base64,'))
 assert.equal(q.reward,170)
 q.runtime.dispose()
})
