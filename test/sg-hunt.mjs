// Headless survey integration. Browser controls and rendering are verified separately.
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {Singapore} from '../cities/singapore/map/data.js'
import {layer} from '../cities/singapore/layers/habitat.js'
import {frameAnimal,trackingField} from '../plugins/wildlife/test/field.mjs'
import settings from '../cities/singapore/plugins/wildlife.json' with {type:'json'}

const survey=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const habitat=layer(survey),{x,z}=settings.sites[0]
const field=trackingField({
 x,z,sites:settings.sites,config:settings.config,layer:habitat,
 terrain:{
    cover:(x,z)=>survey.cover(x,z),land:(x,z)=>survey.land(x,z),
    surface:(x,z)=>survey.surface(x,z),inside:(x,z)=>survey.inside(x,z)
 },
 water:{level:(x,z)=>survey.water(x,z)},
 roads:{nearest(x,z,radius,{paths}){
    const road=survey.road(x,z,radius,paths)
    return road&&{distance:road.d,width:road.f.h}
 }},
 physics:{trace:(origin,direction,limit)=>survey.trace(origin,direction,limit)}
})
const {plugin,camera,cameraMode}=field
const animals=()=>plugin.state.animals
field.tick()
assert.ok(animals().every(a=>a.visible))
const stag=animals()[0]
const p=new Vector3().copy(stag.focus).project(camera)
console.log('Initial projected target',p.toArray().map(v=>+v.toFixed(3)))
assert.ok(Math.abs(p.x)<.12&&Math.abs(p.y)<.12)
assert.equal(plugin.near().text,'辨认蹄迹')
plugin.near().fn()
assert.equal(field.data.trail,1)
cameraMode.active=true
assert.match(field.photo().caption,/雄性水鹿/)
assert.equal(field.data.photo,1)
assert.equal(field.photo().id,'wild0')
const first=field.coins
assert.equal(first,110)
assert.equal(field.trace(100,stag),undefined)
cameraMode.active=false
assert.equal(field.trace(6,stag),undefined)

const before=survey.streetTrees
const direction=new Vector3().copy(stag.focus).sub(camera.position).normalize()
survey.streetTrees=[{x:x+direction.x*8,y:field.player.y,z:z+direction.z*8,radius:2,height:7}]
cameraMode.active=true
assert.equal(field.photo(),undefined)
cameraMode.active=false
assert.equal(field.trace(survey.trace(camera.position,direction,100),stag),undefined)
survey.streetTrees=before
const hit=field.trace(100,stag)
assert.equal(hit.id,stag.id)
assert.ok(hit.distance>13&&hit.distance<20)
field.events.emit('combat.shot')
assert.equal(field.hit(hit),true)
assert.ok(animals()[0].tagged)
assert.equal(field.data.tag,1)
assert.equal(field.trace(100,stag),undefined)

let maxStep=0,maxYaw=0
for(let i=0;i<480;i++){
 const before=animals()
 field.tick()
 for(const [n,a] of animals().entries()){
    const {x,y,z}=a.position
    assert.ok(Number.isFinite(x+y+z+a.yaw+a.speed+a.grazing+a.eye.x))
    assert.equal(survey.inside(x,z),null)
    assert.ok(Math.abs(y-survey.surface(x,z))<.14)
    maxStep=Math.max(maxStep,new Vector3().copy(a.position).distanceTo(before[n].position))
    maxYaw=Math.max(maxYaw,Math.abs(a.yaw-before[n].yaw))
 }
}
console.log('Largest frame',maxStep,'m',maxYaw,'rad',JSON.stringify(field.data))
assert.ok(maxStep<.24&&maxYaw<.085)
assert.ok(animals()[0].distance>25)
assert.ok(plugin.state.marks.length>2)
field.move(-3074,-1295,2)
field.tick()
assert.ok(animals().every(a=>!a.active&&!a.visible))
assert.equal(plugin.near(),undefined)

field.move(x,z)
field.tick()
for(const i of [1,2,3,0]){
 const a=animals()[i]
 frameAnimal(field,a)
 cameraMode.active=true
 const balance=field.coins
 const photo=field.photo()
 assert.match(photo.caption,new RegExp(a.name))
 assert.equal(photo.id,'wild'+a.style)
 cameraMode.active=false
 const hit=field.trace(10,a)
 assert.equal(hit.id,a.id)
 assert.equal(field.hit(hit),true)
 assert.equal(field.hit(hit),undefined)
 if(i===0||i===3)assert.equal(field.coins,balance)
}
assert.equal(field.data.tag,7)
assert.equal(field.data.photo,7)
assert.equal(field.data.bonus,3)
assert.equal(field.coins,980)
console.log('Complete archive and collection rewards',field.coins,field.messages)

for(const [u,v] of [[-2460,5670],[-7410,-117],[-7245,-102],[-7519,-34],[-7320,-300],
 [-26430,1328],[-28390,1791],[-28920,5050],[-7312,-3960],[-7185,-3670],[-7462,-4195]]){
 field.move(u,v)
 for(let i=0;i<138;i++)field.tick()
 assert.ok(!animals().some(a=>a.active),'No large animals at '+u+','+v)
 assert.equal(plugin.near(),undefined)
}

// Substitute narrow piers in a known forest cell.
let veto=0
const blocked=(a,b)=>a>x+2&&a<x+8||b<z-8&&b>z-13
habitat.protectedGround=(a,b)=>{
 if(!blocked(a,b))return false
 veto++
 return true
}
field.move(x,z)
field.player.yaw=.27
field.tick()
assert.ok(animals().some(a=>a.active))
field.events.emit('combat.shot')
for(let i=0;i<930;i++){
 field.tick()
 for(const a of [...animals().filter(a=>a.active),...plugin.state.marks])
    assert.equal(blocked(a.position.x,a.position.z),false)
}
assert.ok(veto>=5)
console.log('Walkway and shoreline exclusions',veto,'blocked candidates')
field.close()
