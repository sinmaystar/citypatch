// Exercise the actual baked path graph and city collision in Node. No
// game-state reset, user save or debug switches in the shipping build.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Singapore} from '../cities/singapore/map/data.js'
import {cityPeople} from '../cities/singapore/people/people.js'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const points=[
 ['Merlion',-3074,-1295],['Waterfront',-3104,-1199],['CBD',-3758,-1283],['Orchard',-5381,-3096],['Chinatown',-4192,-972],
 ['Punggol',2762,-14558],['Gardens',-1968,-702],['Forest',-10527,-8434],['Bedok',6703.3,-3347.3]
]
const g={p:new T.Vector3(),t:0,scene:new T.Scene(),camera:new T.PerspectiveCamera(56,1,.1,200),
    save:{quality:true},notify(text){this.text=text},audio:{play(){}}}
const update=cityPeople(g,sg),dt=1/60
let inside=0,jump=0,maxJump=0,maxTurn=0,stuck=0,anglers=0,roundTrips=0,below=0,talks=0,walkers=0,scared=0,pulses=0,cost=[]
for(const [name,x,z] of points){
 g.p.set(x,sg.land(x,z),z)
 g.camera.position.copy(g.p);g.camera.position.y+=1.67
 g.t+=dt;update(dt)
 const previous=new Map(),distance=new Map()
 const initial=update.crowd.map(p=>({p,x:p.x,z:p.z}))
 const nearest=initial.reduce((a,b)=>Math.hypot(a.x-x,a.z-z)<Math.hypot(b.x-x,b.z-z)?a:b,{x:Infinity,z:Infinity})
 if(nearest.p){
   const p=nearest.p
   g.p.set(p.x,p.y,p.z-.98)
   const interaction=update.near()
   assert(interaction?.text.includes('聊聊'))
   interaction.fn();talks++
   assert.ok(g.text)
 }
 const duration=Number(process.argv[2]||14)
 for(let i=0;i<60*duration;i++){
   g.t+=dt
   if(i===370)g.lastShot=g.t
   const start=performance.now()
   update(dt)
   cost.push(performance.now()-start)
   for(const p of update.crowd){
      pulses++
      assert.ok(Number.isFinite(p.x+p.y+p.z+p.yaw+p.speed+p.phase+p.glance))
      if(p.scare>0)scared++
      const src=previous.get(p)
      if(src){
        const d=Math.hypot(src.x-p.x,src.y-p.y,src.z-p.z)
        const a=Math.abs(src.yaw-p.yaw)
        distance.set(p,(distance.get(p)||0)+d)
        maxJump=Math.max(maxJump,d);maxTurn=Math.max(maxTurn,a)
        if(d>.23)jump++
      }
      previous.set(p,{x:p.x,y:p.y,z:p.z,yaw:p.yaw})
      if(sg.inside(p.x,p.z)){
         if(!inside)console.log('First building overlap',name,p.x,p.z,p.path.f.name,p.path.f.type)
         inside++
      }
      if(sg.land(p.x,p.z)>p.y+.18)below++
   }
 }
 const distances=initial.filter(q=>update.crowd.includes(q.p)).map(q=>Math.hypot(q.x-q.p.x,q.z-q.p.z))
 walkers+=initial.length
 // Net displacement labels a walker who returned to an intersection as
 // stuck. Measure full path length and keep the two fishers separate.
 let immobile=0
 for(const q of initial)if(update.crowd.includes(q.p)){
    if(q.p.style===6){anglers++;continue}
    if((distance.get(q.p)||0)<.61)immobile++
    else if(Math.hypot(q.x-q.p.x,q.z-q.p.z)<.61)roundTrips++
 }
 stuck+=immobile
 console.log(name,'density',initial.length,'first',+Math.hypot(nearest.x-x,nearest.z-z).toFixed(1),'stationary',immobile,'travel',+distances.reduce((a,b)=>a+b,0).toFixed(2))
}
g.p.y=241;update(dt);assert.equal(update.crowd.length,0)
assert.ok(g.scene.children.every(m=>!m.visible))
cost.sort((a,b)=>a-b)
console.log({walkers,pulses,talks,scared,inside,jump,maxJump,maxTurn,below,stuck,roundTrips,anglers,medianMs:cost[cost.length>>1],p99ms:cost[Math.floor(cost.length*.99)]})
assert.ok(walkers>55&&scared>0&&talks>=6)
assert.ok(!inside&&!below&&!jump&&maxTurn<.2)
