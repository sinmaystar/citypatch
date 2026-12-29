import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {PerspectiveCamera,Vector3} from 'three'
import {meter as readMeter} from './meter.js'
import {translator} from '../../src/engine/locale.js'
import en from './locales/en.json' with {type:'json'}
import tw from './locales/zh-TW.json' with {type:'json'}
import {openProgress,pluginSave,saveKey} from '../../src/engine/progress.js'
import {create} from './index.js'
import {t} from './messages.js'
import {check} from './build.mjs'

function view(x,y,z,tx,ty,tz,aspect=1248/740){
 const camera=new PerspectiveCamera(63.5,aspect,.35,18000)
 camera.position.set(x,y,z)
 camera.lookAt(tx,ty,tz)
 camera.updateMatrixWorld()
 return camera
}

const crown={
 id:'crown',name:'大堂吊灯',detail:'回廊中的三层水晶灯',
 centre:[-3055.726,10.34,-2185.11],width:4.653,height:4.463,margin:2.46,
 from:{x:-3049.251,y:2.568,z:-2180.914}
}
const vortex={
 id:'vortex',name:'雨漩涡',detail:'森林谷的室内瀑布',
 centre:[11986.86,16.6,-9412.2],width:13,height:34.28,margin:6.337,
 from:{x:11975.957,y:4.18,z:-9386.671},maxEye:52,maxRange:53.5,
 profiles:{skytrain:{centre:[11986.86,18.66,-9412.2],height:21.45,width:8.52,maxRange:124}},
 meter:{width:5.09,height:26.8,margin:2.62}
}
const cityConfig={landmarks:[crown,vortex],profiles:['skytrain']}
const print='data:image/jpeg;base64,mock'
const memory=()=>{
 const values=new Map()
 return {getItem:id=>values.get(id)??null,setItem:(id,data)=>values.set(id,data)}
}

function session({config=cityConfig,art,storage=memory(),city='bay',aspect,volatile=false,translate=t,elevation=2}={}){
 const camera=view(-3049.251,4.218,-2180.914,-3055.726,10.34,-2185.11,aspect)
 const player={x:-3049.251,y:2.568,z:-2180.914,yaw:0,pitch:0,low:0,grounded:true}
 const saved=pluginSave(city,'photography',{storage,earned:n=>{coins+=n},
   progress:openProgress(city,{defaults:()=>({coins:0}),storage})})
 const queued=[],originals=new Map(),sounds=[],messages=[],topics=new Map()
 const meter={blocked:false,distance:-new Vector3(...crown.centre).applyMatrix4(camera.matrixWorldInverse).z}
 let api,active=false,platform,time=0,coins=0,visible=true,moves=0
 const events={
   on:(id,fn)=>topics.set(id,fn),
   query:(id,payload)=>topics.get(id)?.(payload)
 }
 const focus={
   get owns(){return active},
   get platform(){return platform},
   start(){
     active=true
     if(api.enter()===false){active=false;return false}
     return true
   },
   end(){
     api.exit()
     active=false
     visible=true
     queued.length=0
   }
 }
 api=create({
   t:translate,
   config,city:{id:city,name:'海湾'},layers:art?{'photo-art':art}:undefined,events,focus,player,
   get time(){return time},
   get available(){return !active},
   get touch(){return camera.aspect<1},
   avatar:{pose(patch){visible=patch.visible??visible;Object.assign(player,patch)},walk(){moves++}},
   camera:{view:camera,cut(){},hideAvatar(){visible=false}},
   physics:{trace:(_from,_ray,length)=>length,clearance:(_from,_ray,length)=>length},
   terrain:{surface:()=>elevation,land:()=>elevation},
   'world-depth':{sample:()=>{
     const distances=meter.distances??[meter.blocked?.5:meter.distance]
     return {columns:1,rows:distances.length,distances}
   }},
   media:{capture(key,done){
     assert(active||platform?.role==='observation','only controlled or observation frames can be captured')
     queued.push({key,done})
   }},
   save:volatile?{read:()=>({}),write:()=>false,award:()=>false}:saved,
   sound:cue=>sounds.push(cue),notify:message=>messages.push(message),
   weather:()=>({hour:12,local:'12:00',rain:0,wet:0,night:0,altitude:1})
 })
 function update(dt=0,taps=[],keys=taps){
   time+=dt
   api.update(dt,{taps:new Set(taps),keys:new Set(keys)})
 }
 function present(){
   while(queued.length){
     const {key,done}=queued.shift()
     const id=typeof key==='function'?key():key
     if(id!=null){
       const original=print+'-'+(originals.size+1)
       originals.set(id,original)
       done(original)
     }
   }
 }
 function press(code){api.actions().find(x=>x.code===code).run()}
 return {
   api,events,camera,player,meter,queued,originals,sounds,messages,update,present,press,
   set platform(value){platform=value},
   get coins(){return coins},get visible(){return visible},get moves(){return moves}
 }
}

test('an on-foot session exposes the camera controls, zooms while held, and restores on exit',()=>{
 const s=session({config:{}})
 assert.deepEqual(s.api.actions().map(({code,touch})=>[code,touch]),[['KeyC',true]])
 assert.equal(s.events.query('camera.active'),false)
 s.press('KeyC')
 assert.equal(s.visible,false)
 assert.equal(s.events.query('camera.active'),true)
 assert.equal(s.api.buttons.Mouse0,'快门')
 assert.equal(s.api.buttons.Mouse2,'变焦')
 s.update(.2,[],['KeyK'])
 assert.equal(s.api.eye(s.camera,0),true)
 assert.equal(s.moves,1)
 assert.equal(s.camera.fov,23)
 s.update(.2,[],[])
 s.api.eye(s.camera,0)
 assert.equal(s.camera.fov,63.5)
 s.update(0,['KeyE'])
 assert.equal(s.visible,true)
 assert.equal(s.events.query('camera.active'),false)
 assert.deepEqual(s.api.buttons,{})
})

for(const [label,aspect,score] of [['desktop',1248/740,91],['portrait screen',.46,99]]){
 test(label+' scores the chandelier from the hotel lobby and keeps the best print',()=>{
   const storage=memory(),s=session({storage,aspect})
   s.press('KeyC')
   assert.equal(s.api.state.subject,'crown')
   assert.equal(s.api.state.framed,true)
   s.meter.blocked=true
   s.update(0,['KeyJ'])
   assert.equal(s.queued.length,1)
   assert.equal(s.coins,0)
   s.present()
   assert.equal(s.originals.has('landmark-crown'),false)
   assert.deepEqual(s.api.record().landmarks,{})
   s.meter.blocked=false
   s.update(1,['Mouse0'])
   s.present()
   assert.equal(s.api.status(),'大堂吊灯   '+score+' 分   +90')
   assert.equal(s.coins,90)
   const best=s.originals.get('landmark-crown')
   assert.equal(s.api.record().landmarks.crown.src,best)
   assert.deepEqual(s.api.record({summary:true}).landmarks.crown,{score,time:{clock:'12:00',conditions:'day'}})
   s.update(1,['KeyJ'])
   s.present()
   assert.equal(s.api.status(),'大堂吊灯   '+score+' 分   保留最佳')
   assert.equal(s.originals.get('landmark-crown'),best)
   assert.equal(s.coins,90)
   assert.equal(session({storage}).api.record().landmarks.crown.src,best)
   assert.deepEqual(session({storage,city:'hills'}).api.record().landmarks,{})
 })
}

test('a photo keeps its score and capture conditions across a language change',()=>{
 const storage=memory()
 const capture=session({storage,translate:translator('plugin:photography',{en},'en',assert.fail)})
 capture.press('KeyC')
 assert.equal(capture.api.buttons.Mouse0,'Shoot')
 capture.update(0,['KeyJ'])
 capture.present()
 assert.match(capture.api.status(),/91 pts   \+90/)
 const observation=capture.api.record({summary:true}).landmarks.crown
 assert.deepEqual(observation,{score:91,time:{clock:'12:00',conditions:'day'}})
 const reopened=session({storage,translate:translator('plugin:photography',{en,'zh-TW':tw},'zh-TW',assert.fail)})
 reopened.press('KeyC')
 assert.equal(reopened.api.buttons.Mouse0,'快門')
 assert.deepEqual(reopened.api.record({summary:true}).landmarks.crown,observation)
 reopened.update(0,['KeyJ'])
 reopened.present()
 assert.match(reopened.api.status(),/91 分   保留最佳/)
 assert.equal(reopened.coins,0)
})

test('an observation platform can frame and capture a landmark without opening the on-foot camera',()=>{
 const s=session()
 s.camera.copy(view(11990,26,-9441.4,11986.86,18.66,-9412.2))
 const payload={profile:'skytrain'}
 assert.equal(s.events.query('camera.frame',payload),undefined)
 s.platform={role:'observation',profile:'skytrain'}
 s.meter.distance=30
 assert.deepEqual(s.api.actions(),[])
 assert.deepEqual(s.events.query('camera.frame',payload),{subject:'vortex',framed:true})
 s.events.query('camera.shutter',payload)
 assert.equal(s.events.query('camera.caption',payload),'雨漩涡   98 分   +90')
 assert.equal(s.events.query('camera.active'),false)
 s.present()
 assert.equal(s.api.record().landmarks.vortex.score,98)
 assert.equal(s.coins,90)
 s.camera.lookAt(s.camera.position.clone().setZ(-10000))
 s.camera.updateMatrixWorld()
 s.events.query('camera.shutter',payload)
 assert.equal(s.events.query('camera.caption',payload),undefined)
 assert.equal(s.coins,90)
})

test('a partial observation print earns credit and a full view scores higher',()=>{
 const tower={id:'tower',name:'Tower',centre:[0,14,-10],width:4,height:26,margin:1,from:{x:0,z:20},
   profiles:{window:{height:8}}}
 const s=session({config:{landmarks:[tower],profiles:['window']}})
 s.platform={role:'observation',profile:'window'}
 s.camera.copy(view(0,14,0,0,14,-10))
 s.meter.distance=10
 const payload={profile:'window'}
 assert.deepEqual(s.events.query('camera.frame',payload),{subject:'tower',framed:true})
 s.events.query('camera.shutter',payload)
 s.present()
 const partial=s.api.record().landmarks.tower
 assert(partial.score>0)
 assert.equal(s.coins,690)
 s.platform=undefined
 s.press('KeyC')
 s.camera.copy(view(0,14,4,0,14,-10))
 assert.match(s.api.status(),/把地标拍完整/)
 s.camera.copy(view(0,14,20,0,14,-10))
 s.meter.distance=30
 s.update(0,['KeyJ'])
 s.present()
 const full=s.api.record().landmarks.tower
 assert(full.score>partial.score+15)
 assert.notEqual(full.src,partial.src)
 assert.equal(s.coins,690)
})

test('a window hiding part of a transparent landmark lowers the grade of the same composition',()=>{
 const waterfall={id:'falls',name:'Falls',centre:[0,6,-15],width:2,height:12,margin:1,from:{x:0,z:0},
   meter:{mode:'curtain'}}
 function shoot(distances){
   const s=session({config:{landmarks:[waterfall]}})
   s.press('KeyC')
   s.camera.copy(view(0,6,0,0,6,-15))
   s.meter.distances=distances
   s.update(0,['KeyJ'])
   s.present()
   return s.api.record().landmarks.falls?.score??0
 }
 const clear=shoot([20,20,20,20,20]),occluded=shoot([1,20,20,20,1])
 assert(occluded>0&&clear>occluded+20)
})

test('Singapore Skytrain configuration lets an enabled camera score the Rain Vortex',t=>{
 const folder=new URL('../../cities/singapore/plugins/',import.meta.url)
 const trainPath=new URL('skytrain.json',folder),cameraPath=new URL('photography.json',folder)
 if(!existsSync(trainPath)||!existsSync(cameraPath))return t.skip('Singapore Skytrain or photography settings are absent')
 const train=JSON.parse(readFileSync(trainPath,'utf8')),camera=JSON.parse(readFileSync(cameraPath,'utf8'))
 if(!train.enabled||!camera.enabled)return t.skip('Both observation and camera plugins must be enabled')
 const {profile,subjectId:subject}=train.config.photo
 const landmark=camera.config.landmarks.find(p=>p.id===subject)
 assert(landmark,'Skytrain photography subject must exist in the photo book')
 assert(landmark.profiles?.[profile],'Skytrain profile '+profile+' needs a viewing aperture for '+subject)
 const s=session({config:{profiles:camera.config.profiles,landmarks:[landmark]}})
 s.camera.copy(view(11990,26,-9441.4,11986.86,18.66,-9412.2))
 s.platform={role:'observation',profile}
 s.meter.distance=60
 const payload={profile}
 assert.deepEqual(s.events.query('camera.frame',payload),{subject,framed:true})
 s.events.query('camera.shutter',payload)
 s.present()
 assert(s.api.record().landmarks[subject]?.score>0,'The authored observation should earn a landmark print')
})

test('portrait consent needs two interactions, checks faces, and awards only a successful composition',()=>{
 const pair={
   id:'park-pair',site:'公园',title:'回到公园',name:'晓敏',friend:'家祺',feature:'喷泉',
   from:[0,0,0],back:[0,2.5,-12],ask:'可以拍张合照吗？',thanks:'谢谢！'
 }
 let pose,bystanders=[]
 const rig={
   id:pair.id,x:0,y:0,z:-6,yaw:Math.PI,
   subjects:[{x:-.314,y:0,z:-6,height:.957,visible:true,group:pair.id},{x:.314,y:0,z:-6,height:1.048,visible:true,group:pair.id}],
   arrange(value){pose=value},gesture(){}
 }
 const s=session({config:{portraits:[pair]},art:{rigs:[rig],bystanders:()=>bystanders}})
 Object.assign(s.player,{x:0,y:0,z:-4})
 assert.match(s.api.near().text,/打招呼/)
 s.api.near().fn()
 assert.equal(s.events.query('crowd.corridor'),undefined)
 assert.match(s.api.near().text,/接过手机/)
 s.api.near().fn()
 assert.deepEqual(s.events.query('crowd.corridor'),{x:0,y:0,z:-6,from:{x:0,y:0,z:0},startRadius:1.581,endRadius:2.304})
 s.press('KeyC')
 s.camera.copy(view(0,1.65,0,0,1.65,-12))
 s.update(0,['KeyJ'])
 s.present()
 assert.equal(s.api.status(),'再退几步，把两个人都拍全')
 assert.equal(s.originals.size,0)
 assert.equal(s.coins,0)
 s.player.z=0
 bystanders=[{x:-.157,y:0,z:-3,visible:true,height:1,width:1}]
 s.update(1,['KeyJ'])
 s.present()
 assert.match(s.api.status(),/有人挡住了脸/)
 assert.equal(s.coins,0)
 bystanders=[]
 s.update(1,['KeyJ'])
 s.present()
 assert.deepEqual(pose,{awake:true,posing:false})
 assert.equal(s.api.status(),'晓敏  ·  谢谢！  93 分  +105')
 assert.equal(s.events.query('crowd.corridor'),undefined)
 assert.equal(s.api.record().portraits[pair.id].score,93)
 assert.equal(s.coins,105)
 s.press('KeyC')
 s.player.z=-4
 assert.match(s.api.near().text,/重拍/)
 s.api.near().fn()
 s.api.near().fn()
 s.api.near().fn()
 assert.equal(s.events.query('crowd.corridor'),undefined)
})

test('failed photo credit leaves no record and a retry still earns exactly one award',()=>{
 const storage=memory(),write=storage.setItem
 let blocked=true
 storage.setItem=(key,value)=>{
   if(blocked&&key===saveKey('bay'))throw Error('quota')
   write(key,value)
 }
 const s=session({storage,aspect:1248/740})
 s.press('KeyC')
 s.update(1,['KeyJ'])
 s.present()
 assert.equal(s.coins,0)
 assert.match(s.api.status(),/未保存/)
 assert.doesNotMatch(s.api.status(),/\+90/)
 assert.deepEqual(s.api.record().landmarks,{})
 assert.deepEqual(session({storage}).api.record().landmarks,{})
 blocked=false
 s.update(1,['KeyJ'])
 s.present()
 assert.equal(s.coins,90)
 assert.ok(session({storage}).api.record().landmarks.crown)
 assert.equal(JSON.parse(storage.getItem(saveKey('bay'))).coins,90)
})

test('free and wildlife shots use different keys and volatile storage reports the temporary print',()=>{
 const s=session({config:{},volatile:true})
 s.press('KeyC')
 s.events.on('wildlife.photo',()=>({id:'deer',name:'水鹿',score:68,caption:'水鹿 · 野生影像 68 分'}))
 s.update(0,['KeyJ'])
 s.present()
 assert.equal(s.originals.has('wildlife-deer'),true)
 assert.equal(s.api.status(),'水鹿 · 野生影像 68 分 · 照片仅本次保留')
 s.events.on('wildlife.photo',()=>null)
 s.update(1,['KeyJ'])
 s.present()
 assert.equal(s.originals.has('free'),true)
 assert.equal(s.api.status(),'风景照已保存 · 照片仅本次保留')
})

test('city configuration rejects repeated subjects and undeclared observation or geometry references',()=>{
 assert.throws(()=>check({config:{landmarks:[crown,crown]},layers:new Set()}),/Repeated photography subject ID crown/)
 assert.throws(()=>check({config:{landmarks:[vortex]},layers:new Set()}),/undeclared observation profile skytrain/)
 assert.throws(()=>check({config:{portraits:[{id:'pair'}]},layers:new Set()}),/photo-art scenery layer/)
 assert.doesNotThrow(()=>check({config:cityConfig,layers:new Set()}))
})

test('a high plain keeps the street in frame while an elevated seat retains depth precision',()=>{
 for(const [seated,height] of [[false,414],[true,414],[true,1414]]){
   const s=session({config:{},elevation:414})
   s.player.seated=seated
   s.player.y=height
   if(seated)s.platform={role:'ride',speed:0,eyeHeight:1.67}
   s.press('KeyC')
   assert.equal(s.api.eye(s.camera,0),true)
   if(!seated){
     const kerb=new Vector3(s.player.x,height,s.player.z-3.1).project(s.camera)
     assert.ok(kerb.z>=-1&&kerb.z<=1,'a nearby kerb is clipped')
   }
   assert.equal(s.camera.near,height>1000?12:.35)
 }
})

for(const role of ['ride','deck']){
 test(role+' returns the camera to a stopped seat and does not walk the mounted player',()=>{
   const s=session({config:{},translate:translator('photography',{en},'en')})
   s.player.seated=true
   s.platform={role,speed:4,eyeHeight:1.98}
   s.press('KeyC')
   assert.equal(s.events.query('camera.active'),false)
   assert.deepEqual(s.messages,[en.brakeFirst])
   s.platform={role,speed:0,eyeHeight:1.98}
   s.press('KeyC')
   assert.equal(s.api.steer,false)
   assert.equal(s.api.eye(s.camera,0),true)
   assert.equal(s.camera.position.y,s.player.y+1.98)
   s.player.yaw=.51
   s.update(.2,['KeyJ'],['KeyJ','KeyW'])
   s.present()
   assert.equal(s.api.status(),en.scenerySaved)
   assert(s.originals.has('free'))
   assert.equal(s.moves,0)
   s.press('KeyC')
   assert.equal(s.visible,true)
   assert.equal(s.player.seated,true)
   assert.equal(s.player.yaw,0)
   assert.equal(s.api.steer,true)
   assert.equal(s.events.query('camera.active'),false)
 })
}

test('the landmark camera requires solid footing or an explicit viewing platform',()=>{
 const s=session()
 const available=()=>s.api.actions().some(action=>action.code==='KeyC')
 assert.equal(available(),true)
 Object.assign(s.player,{grounded:false,airborne:true})
 assert.equal(available(),false)
 Object.assign(s.player,{airborne:false,swimming:true})
 assert.equal(available(),false)
 Object.assign(s.player,{grounded:true,swimming:false})
 assert.equal(available(),true)
})


test('solid subjects and transparent curtains interpret the same view distances differently',()=>{
 const camera=view(0,0,0,0,0,-10)
 const place={id:'subject-a',centre:new Vector3(0,0,-10)}
 const frame={place,x:0,y:0,w:1,h:1,d:10,margin:2}
 const surface={sample(crop){
   assert.deepEqual(crop,{x:.5,y:.5,width:.71,height:.79})
   return {columns:4,rows:1,distances:[2,9,40,NaN]}
 }}
 assert.deepEqual(readMeter(surface,camera,frame),{visible:1/3,blocked:1/3,obscured:false})
 place.id='new-city-subject'
 place.mode='curtain'
 assert.deepEqual(readMeter(surface,camera,frame),{visible:2/3,blocked:1/3,obscured:false})
})

test('a beam hiding a distant subject prevents credit without treating distant sky gaps as walls',()=>{
 const camera=view(0,0,0,0,0,-600)
 const place={centre:new Vector3(0,0,-600)}
 const frame={place,x:0,y:0,w:.3,h:.3,d:600,margin:80}
 const sample=fn=>readMeter({sample:()=>({columns:15,rows:15,
   distances:Array.from({length:225},(_,i)=>fn(i%15,Math.floor(i/15)))})},camera,frame)
 assert.equal(sample(x=>x<6?4:600).obscured,true)
 assert.equal(sample(x=>x>=6&&x<=8?4:600).obscured,true)
 assert.equal(sample(x=>x===0?3:600).obscured,false)
 assert.equal(sample(x=>x<=8?1500:600).obscured,false)
})
