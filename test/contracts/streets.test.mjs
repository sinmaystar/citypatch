import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Group,Vector3} from 'three'
import {V} from '../../src/engine/math.js'
import {index} from '../../src/engine/survey/data.js'
import {advanceStreetFall,streetBox,streetFall} from '../../src/engine/destruction/street-parts.js'
import {streetFixtureLayer,streets} from '../../src/models/destruction/streets.js'
import {streets as drawSurveyStreets} from '../../src/models/survey/streets.js'
import {surveyStreet} from '../support/survey-street.mjs'

function world(){
 const {data,space,way}=surveyStreet()
 const colliders=new Map(),effects=[]
 const solidIndex={set(owner,pieces){
   const previous=colliders.get(owner)
   if(previous)space.removeBlocks(new Set(previous.map(p=>p.box)))
   colliders.delete(owner)
   if(pieces.length)colliders.set(owner,pieces.map(piece=>({
     piece,box:space.block(piece.x,piece.z,piece.w*.5,piece.d*.5,piece.y,piece.top,piece.material,piece.yaw)
   })))
 }}
 const player={p:V(0,4,0)}
 const service=streets({data,space,solids:solidIndex,emit:(...event)=>effects.push(event)})
 const tick=n=>{for(let i=0;i<n;i++)service.step(1/60,player.p)}
 function shot(origin,direction,damage=22){
   const distance=space.trace(origin,direction,30),position=origin.clone().addScaledVector(direction,distance)
   for(const [owner,pieces] of colliders){
     for(const {piece,box} of pieces){
       if(box.distanceToPoint(position)>.003)continue
       if(box.rotated?.local.distanceToPoint(position.clone().applyMatrix4(box.rotated.toLocal))>.003)continue
       return service.impact({kind:'bullet',damage,force:3,origin,direction,distance,position,solid:piece,owner})
     }
   }
   return service.impact({kind:'bullet',damage,force:3,direction,distance,position})
 }
 return {service,tick,shot,colliders,effects,data,space,way}
}

const tile={id:2,x:0,z:0}

test('a lamp straddling a raised kerb lands and stops responding to gravity',()=>{
 const lamp={height:8.25,heel:.2,origin:V(0,2,0),parts:[streetBox(0,6.028,0,.22,8,.22)]}
 const kerb=(x,z)=>z<-.03?2.06:2
 for(const dt of [1/120,1/60,.045]){
   const fall=streetFall(lamp,V(0,0,-1),15,kerb)
   let elapsed=0
   while(!advanceStreetFall(lamp,fall,dt,kerb)&&elapsed<3)elapsed+=dt
   assert.ok(elapsed<3,'a rebound must settle')
   assert.ok(fall.angle>1.45)
   const head=V(0,8.028,0).applyQuaternion(fall.turn).add(fall.position)
   assert.ok(Math.abs(head.y-.11-kerb(head.x,head.z))<.03)
 }
})

test('a lamp falling uphill makes contact with the slope above the base of the post',()=>{
 const lamp={height:8.25,heel:.2,origin:V(0,0,0),parts:[streetBox(0,4.028,0,.22,8,.22)]}
 const grade=(x,z)=>Math.max(0,(-z-.2)*.18)
 const fall=streetFall(lamp,V(0,0,-1),15,grade)
 for(let i=0;i<150;i++)if(advanceStreetFall(lamp,fall,1/60,grade))break
 const corner=V(0,8.028,-.11).applyQuaternion(fall.turn).add(fall.position)
 assert.ok(Math.abs(corner.y-grade(corner.x,corner.z))<.03)
})

function tileWith(fixtures){
 const root=new Group()
 const layer=streetFixtureLayer(root,tile,'Street fixtures',false,()=>{
   const labels=[]
   return {
     show(x,y,z){labels.push(V(x,y,z))},
     put(group){
       for(const p of labels){
         const label=new Group()
         label.name='Street name'
         label.position.copy(p)
         group.add(label)
       }
     }
   }
 })
 describe(layer,fixtures)
 layer.finish()
 return root
}

function describe(layer,fixtures){
 for(const {kind,x,z,y=4,height=4,show=true} of fixtures){
   const h=height-.035,w=.14
   layer.add({kind,x,y,z,height,heel:.095,show,parts:[streetBox(x,y+.035+h*.5,z,w,h,w)],
     draw(kit,details){
       kit.box(0x899594,x,y+.035+h*.5,z,w,h,w)
       if(kind==='sign')details?.show(x,y+height,z)
     }
   })
 }
}

test('an attached fixture stops a shot at its surface and ignores nearby ground impacts',()=>{
 const {service,space,shot}=world()
 const fixture={kind:'sign',x:10,y:4,z:0}
 const root=tileWith([fixture])
 const origin=V(3,6,0),direction=V(1,0,0)
 assert.equal(space.trace(origin,direction,20),20,'Preparing a partial tile adds no contact')
 service.attach(root)
 service.attach(root)
 assert(Math.abs(space.trace(origin,direction,20)-6.93)<.002)
 assert.equal(shot(V(3,6,.28),direction,200),false)
 assert.equal(service.isDown(tile,'sign',fixture),false)
 assert.equal(shot(origin,direction),true)
 assert.equal(service.isDown(tile,'sign',fixture),false)
 assert(root.getObjectByName('Street name'))
 assert.equal(shot(origin,direction),true)
 assert.equal(service.isDown(tile,'sign',fixture),true)
 assert.equal(root.getObjectByName('Street name'),undefined)
 assert(root.getObjectByName('Falling street sign'))
})

test('toppling replaces upright geometry and supports contacts in the settled pose',()=>{
 const {service,space,shot,tick,colliders,effects}=world()
 const fixture={kind:'lamp',x:20,y:4,z:0}
 const root=tileWith([fixture])
 const origin=V(14,6,0),direction=V(1,0,0)
 service.attach(root)
 for(let i=0;i<3;i++)assert(shot(origin,direction))
 assert.equal(service.isDown(tile,'lamp',fixture),false)
 assert(shot(origin,direction))
 assert.equal(service.lightVersion,1)
 tick(22)
 const halfway=new Box3().setFromObject(root)
 assert(halfway.max.x>20.8)
 assert(halfway.max.y>6)
 assert(halfway.max.y<7.96)
 tick(200)
 const settled=new Box3().setFromObject(root)
 assert(settled.max.x>23.6)
 assert(settled.max.y<4.37)
 assert(settled.min.y>3.96)
 assert(!root.getObjectByName('Falling street lamp'))
 assert.equal(space.trace(origin,direction,20),20,'The standing shaft is gone')
 assert(space.trace(V(22,7,0),V(0,-1,0),5)<2.95,'The downed shaft can be hit')
 assert([...colliders.values()].flat().every(({piece})=>!piece.traceOnly))
 assert(effects.some(([kind])=>kind==='creak'))
})

test('LOD replacement preserves partial damage, ongoing falls, and settled contacts',()=>{
 const {service,shot,tick,space}=world()
 const fixture={kind:'sign',x:10,y:4,z:0}
 const origin=V(5,6,0),direction=V(1,0,0)
 const first=tileWith([fixture])
 service.attach(first)
 assert(shot(origin,direction))
 service.drop(first)
 assert.equal(space.trace(origin,direction,10),10)
 const second=tileWith([fixture])
 service.attach(second)
 assert(shot(origin,direction))
 tick(18)
 service.drop(second)
 const lower=tileWith([{...fixture,show:false}])
 service.attach(lower)
 assert(lower.getObjectByName('Falling street sign'))
 assert(!lower.getObjectByName('Street name'))
 service.drop(lower)
 tick(220)
 const restored=tileWith([fixture])
 service.attach(restored)
 const height=new Box3().setFromObject(restored).max.y
 assert(height>4.05&&height<4.37)
 assert(!restored.getObjectByName('Street name'))
 assert.equal(space.trace(origin,direction,10),10)
 assert(space.trace(V(12,7,0),new Vector3(0,-1,0),4)<2.95)
})

test('blast exposure uses three-dimensional range and cover before changing any fixtures',()=>{
 const {service,space}=world()
 const open={kind:'lamp',x:5,z:1,y:4}
 const screened={kind:'lamp',x:5,z:5,y:4}
 const far={kind:'lamp',x:5,z:-7,y:4}
 const raised={kind:'sign',x:4,z:1,y:14}
 service.attach(tileWith([open,screened,far,raised]))
 space.block(4.5,3,.8,.14,4,9)
 const event={kind:'frag',position:V(4,4.8,0),damage:152,force:13,radius:8.7}
 service.explode(event)
 assert(service.isDown(tile,'lamp',open))
 assert(!service.isDown(tile,'lamp',screened))
 assert(!service.isDown(tile,'lamp',far))
 assert(!service.isDown(tile,'sign',raised))
})

test('a blast from above reaches a long road before its owner tile is rendered',()=>{
 const {service,data,space,tick,colliders,way}=world()
 const open={kind:'lamp',x:5,z:1,y:4}
 const screened={kind:'lamp',x:5,z:5,y:4}
 const owner={...tile,x:512,ways:[way],points:[]}
 data.blocks.set(owner.id,owner)
 const unrelated={id:31,x:7936,z:0,ways:[way],points:[]}
 data.blocks.set(unrelated.id,unrelated)
 Object.assign(way,{x:520,z:0})
 space.block(4.5,3,.8,.14,4,9)
 data.destructionStreetFixtures=(source,layer)=>{
   assert.equal(source,owner)
   describe(layer,[open,screened])
 }
 const strike=()=>service.explode({position:V(4,4.8,0),kind:'bomb',damage:46,force:12,radius:8.7})
 strike()
 assert(!service.isDown(owner,'lamp',open),'one hit, even when the road crosses several search bins')
 strike()
 assert(service.isDown(owner,'lamp',open))
 assert(!service.isDown(owner,'lamp',screened))
 assert.equal(service.lightVersion,1)
 tick(180)
 assert.equal(colliders.size,0,'no invisible props are mounted')
 const loaded=tileWith([open,screened])
 service.attach(loaded)
 const top=post=>Math.max(...[...colliders].find(([f])=>f.origin.z===post.z)[1].map(p=>p.piece.top))
 assert(top(open)<4.5)
 assert(top(screened)>7)
 assert(!loaded.getObjectByName('Falling street lamp'))
 service.drop(loaded)
 assert.equal(colliders.size,0)
})

test('a hidden sign still falls when its distant street is bombed',()=>{
 const {service,colliders,tick}=world()
 const sign={kind:'sign',x:4,y:4,z:1,show:false}
 const root=tileWith([sign])
 service.attach(root)
 assert.equal(colliders.size,0)
 service.explode({kind:'bomb',position:V(4,5,0),damage:180,force:12,radius:10})
 assert(service.isDown(tile,'sign',sign))
 assert(root.getObjectByName('Falling street sign'))
 tick(180)
 assert.equal(colliders.size,1)
 assert(!root.getObjectByName('Falling street sign'))
})

test('standard streets expose all fixture types in compact detail at stable positions',()=>{
 const {service,data,way,colliders}=world()
 way.name='Harbour Road'
 way.pts=[0,-90,0,90];way.top=-90;way.bottom=90
 index(data.lines,way,4.4)
 const deck={type:16,flags:1,h:9,bot:1,pts:[22,-35,22,35],left:22,right:22,top:-35,bottom:35}
 const block={...tile,ways:[way,deck],points:[{type:25,x:0,z:0}]}
 const inactive=new Group()
 drawSurveyStreets(inactive,data,block,1)
 service.attach(inactive)
 assert.equal(colliders.size,0)
 data.destruction={streets:service}
 const mounted=detail=>{
   const root=new Group()
   drawSurveyStreets(root,data,block,detail)
   service.attach(root)
   return root
 }
 const poses=()=>[...colliders.keys()].map(({kind,origin})=>[kind,...origin.toArray()]).sort()
 const compact=mounted(1),expected=poses()
 assert.deepEqual(new Set(expected.map(([kind])=>kind)),new Set(['lamp','sign','signal','rail']))
 service.drop(compact)
 assert.equal(colliders.size,0)
 mounted(2)
 assert.deepEqual(poses(),expected)
})

test('vehicle ramming distinguishes light scrapes from knockdowns, extinguishes lamps and persists across reload of tile',()=>{
 const {service,space,tick,colliders,effects}=world()
 const sign={kind:'sign',x:0,y:4,z:-4}
 const lamp={kind:'lamp',x:0,y:4,z:-12}
 const signal={kind:'signal',x:0,y:4,z:-20}
 const rail={kind:'rail',x:0,y:4,z:-28,height:2}
 const highRail={kind:'rail',x:0,y:13,z:-28,height:2}
 const screenedLamp={kind:'lamp',x:12,y:4,z:-12}
 const root=tileWith([sign,lamp,signal,rail,highRail,screenedLamp])
 service.attach(root)
 // Bicycle momentum cannot knock down street fixtures.
 assert.equal(service.ram({position:V(0,4,-4),yaw:0,width:.7,length:1.8,height:1.1,speed:12,mass:190,dt:1/60,direction:V(0,0,-1)}),false)
 assert.equal(service.isDown(tile,'sign',sign),false)
 // Slow car scrape sparks metal without knocking down the sign.
 assert.equal(service.ram({position:V(0,4,-4),yaw:0,width:1.8,length:4.6,height:1.5,speed:4.5,mass:1600,dt:1/60,direction:V(0,0,-1)}),false)
 assert.equal(service.isDown(tile,'sign',sign),false)
 assert(effects.some(([kind])=>kind==='metal'))
 tick(35)
 // Moderate car knocks over a street sign, not a heavy street lamp.
 assert.equal(service.ram({position:V(0,4,-4),yaw:0,width:1.8,length:4.6,height:1.5,speed:10.5,mass:1600,dt:1/60,direction:V(0,0,-1)}),true)
 assert.equal(service.isDown(tile,'sign',sign),true)
 assert.equal(service.ram({position:V(0,4,-12),yaw:0,width:1.8,length:4.6,height:1.5,speed:10.5,mass:1600,dt:1/60,direction:V(0,0,-1)}),false)
 assert.equal(service.isDown(tile,'lamp',lamp),false)
 tick(35)
 // Fast car knocks over the lamp and immediately switches off its night light.
 assert.equal(service.ram({position:V(0,4,-12),yaw:0,width:1.8,length:4.6,height:1.5,speed:14.5,mass:1600,dt:1/60,direction:V(0,0,-1)}),true)
 assert.equal(service.isDown(tile,'lamp',lamp),true)
 assert.equal(service.lightVersion,1)
 assert([...colliders.get([...colliders.keys()].find(f=>f.kind==='lamp'&&f.origin.x===0))].every(({piece})=>piece.traceOnly),
   'a newly rammed lamp stays passable while pitching away from the bumper')
 // Cover between vehicle and lamp blocks ramming through a wall.
 space.block(12, -10.5, 2, .12, 4, 9)
 assert.equal(service.ram({position:V(12,4,-9.5),yaw:0,width:3.2,length:5.1,height:2.5,speed:12,mass:42000,dt:1/60,direction:V(0,0,-1)}),false)
 assert.equal(service.isDown(tile,'lamp',screenedLamp),false)
 // Heavy tank at low speed crushes signal and grade rail without touching an overhead bridge rail.
 assert.equal(service.ram({position:V(0,4,-20),yaw:0,width:3.2,length:5.1,height:2.5,speed:4.5,mass:42000,dt:1/60,direction:V(0,0,-1)}),true)
 assert.equal(service.isDown(tile,'signal',signal),true)
 assert.equal(service.ram({position:V(0,4,-28),yaw:0,width:3.2,length:5.1,height:2.5,speed:4.5,mass:42000,dt:1/60,direction:V(0,0,-1)}),true)
 assert.equal(service.isDown(tile,'rail',rail),true)
 assert.equal(service.isDown(tile,'rail',highRail),false)
 tick(220)
 assert(!root.getObjectByName('Falling street lamp'))
 const settledLamp=[...colliders.keys()].find(f=>f.kind==='lamp'&&f.origin.x===0)
 assert(colliders.get(settledLamp).every(({piece})=>!piece.traceOnly))
 // Leave and return to the tile: lamp stays fallen and baked into the static batch.
 service.drop(root)
 const returned=tileWith([sign,lamp,signal,rail,highRail,screenedLamp])
 service.attach(returned)
 assert.equal(service.isDown(tile,'lamp',lamp),true)
 assert(!returned.getObjectByName('Falling street lamp'))
 assert(space.trace(V(0,6,-9),V(0,0,-1),6)===6,'standing lamp pole stays gone after returning')
})

test('melee strikes knock down light signs without toppling heavy lamps or signals',()=>{
 const {service,space,colliders}=world()
 const sign={kind:'sign',x:10,y:4,z:0}
 const lamp={kind:'lamp',x:16,y:4,z:0}
 const signal={kind:'signal',x:22,y:4,z:0}
 const root=tileWith([sign,lamp,signal])
 service.attach(root)
 const hitAt=(x,damage=20)=>{
   const origin=V(x-2,5.5,0),direction=V(1,0,0)
   const distance=space.trace(origin,direction,4),position=origin.clone().addScaledVector(direction,distance)
   for(const [owner,pieces] of colliders){
     for(const {piece,box} of pieces){
       if(box.distanceToPoint(position)>.003)continue
       return service.impact({kind:'melee',damage,force:3,direction,distance,position,solid:piece,owner})
     }
   }
   return false
 }
 assert.equal(hitAt(10,20),true)
 assert.equal(service.isDown(tile,'sign',sign),false)
 assert.equal(hitAt(10,20),true)
 assert.equal(service.isDown(tile,'sign',sign),true)
 for(let i=0;i<15;i++){
   assert.equal(hitAt(16,28),true)
   assert.equal(hitAt(22,28),true)
 }
 assert.equal(service.isDown(tile,'lamp',lamp),false)
 assert.equal(service.isDown(tile,'signal',signal),false)
})
