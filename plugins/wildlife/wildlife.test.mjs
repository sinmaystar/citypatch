import test from 'node:test'
import assert from 'node:assert/strict'
import {trackingField,frameAnimal} from './test/field.mjs'

test('A herd in a declared habitat leaves trails and builds an independent wildlife record',()=>{
 const terrain={land:()=>3,surface:()=>3,cover:()=>0,inside:()=>null}
 const field=trackingField({terrain,config:{habitats:[{x:18,z:-34,radius:120}]}})
 const {plugin,cameraMode}=field
 field.tick()
 assert.equal(plugin.state.animals.filter(animal=>animal.visible).length,4)
 const stag=plugin.state.animals[0]
 assert.equal(plugin.near().text,'辨认蹄迹')
 plugin.near().fn()
 assert.match(field.messages.at(-1),/蹄迹.*雄性水鹿/)
 assert.equal(field.data.trail,1)
 assert.equal(field.photo(),undefined)

 cameraMode.active=true
 frameAnimal(field,stag)
 assert.equal(plugin.near(),undefined)
 assert.equal(field.trace(40,stag),undefined)
 const photo=field.photo()
 assert.equal(photo.id,'wild0')
 assert.equal(photo.name,'雄性水鹿')
 assert.ok(photo.score>70)
 assert.match(photo.caption,/野生影像/)
 assert.equal(field.coins,110)
 assert.equal(field.photo().id,'wild0')
 assert.equal(field.coins,110)

 cameraMode.active=false
 const track=field.trace(15,stag)
 assert.equal(track.id,stag.id)
 assert.ok(track.distance>3.5&&track.distance<4.1)
 assert.equal(field.hit(track),true)
 assert.equal(field.hit(track),undefined)
 assert.match(field.messages.at(-1),/追踪标记/)
 assert.equal(field.data.tag,1)
 assert.equal(plugin.atlas.markers.length,1)

 field.move(600,300)
 field.tick()
 assert(!plugin.state.animals.some(animal=>animal.visible))
 assert.equal(plugin.near(),undefined)
 assert.equal(plugin.atlas.markers.length,0)

 const reopened=trackingField({saved:field.data}),anotherCity=trackingField()
 assert.equal(reopened.plugin.record().photo,1)
 assert.equal(reopened.plugin.record().tag,1)
 assert.equal(anotherCity.plugin.record().photo,0)
 assert.equal(anotherCity.plugin.record().tag,0)
 field.close();reopened.close();anotherCity.close()
 assert.equal(field.scene.children.length,0)
 assert.equal(field.events.query('wildlife.subjects'),undefined)
})

test('Only unobstructed subjects can be photographed or tagged',()=>{
 let wall=false
 const field=trackingField({physics:{trace:(_origin,_direction,range)=>wall?Math.min(range,2):range}})
 field.tick()
 const stag=field.plugin.state.animals[0]
 frameAnimal(field,stag)
 assert.equal(field.trace(2,stag),undefined)
 assert.equal(field.trace(6,stag).id,stag.id)
 field.cameraMode.active=true
 wall=true
 assert.equal(field.photo(),undefined)
 assert.equal(field.coins,0)
 wall=false
 assert.equal(field.photo().id,'wild0')
 field.close()
})

test('Wildlife HUD uses touch and keyboard labels with optional photography and optics',()=>{
 for(const touch of [false,true]){
    const field=trackingField({touch})
    field.tick()
    const labels=[]
    const noop=()=>{}
    const canvas=new Proxy({fillText:label=>labels.push(label)},{get:(obj,key)=>obj[key]??noop})
    field.plugin.ambientDraw(canvas,800,840)
    assert.ok(labels.some(label=>label.includes(touch?'互动辨迹':'Z 蹲行')))
    assert.ok(labels.some(label=>label.includes(touch?'相机摄影':'C 摄影')))
    assert.ok(labels.every(label=>!label.includes('2 标记')))
    field.events.on('combat.optic',()=>({active:true,aiming:true,scoped:true}))
    field.plugin.ambientDraw(canvas,800,840)
    assert.ok(labels.includes('雄性水鹿'))
    field.close()
 }
})

test('field notes expose only progress that the installed tools can earn',()=>{
 for(const cameraEnabled of [true,false])for(const tracker of [true,false]){
   const field=trackingField({cameraEnabled,saved:{trail:1,photo:3,tag:4}})
   if(tracker)field.events.on('combat.optic',()=>({active:false}))
   const text=field.plugin.summary()
   assert.match(text,/辨迹 1 \/ 3/)
   assert.equal(text.includes('影像 2 / 3'),cameraEnabled)
   assert.equal(text.includes('标记 1 / 3'),tracker)
   field.close()
 }
 const field=trackingField({saved:{photo:1,tag:1},cameraEnabled:false})
 assert.equal(field.plugin.summary(),'')
 field.close()
})
