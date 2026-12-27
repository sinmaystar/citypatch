// Deterministic boarding and 30-minute rotation test. 
// Drive the real controller, real scene graph and the game's wall resolver.
import * as T from 'three'
import {strict as assert} from 'node:assert'
import {sg} from './sg-build-data.mjs'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {create} from '../plugins/wheel/index.js'
import {layer} from '../cities/singapore/layers/wheel.js'
import settings from '../cities/singapore/plugins/wheel.json' with {type:'json'}
import {shuttleSDK} from './support/shuttle-sdk.js'
import {FLYER as f,TAU,PITCH,stationWorld,stationLocal,cabinPosition} from '../cities/singapore/places/resort/orbit.js'

const vec=()=>new T.Vector3()
const p=vec(),q=vec(),v=vec(),centre=vec(),root=new T.Group()
const tick=buildIcons(root,sg,p)
const rotor=root.getObjectByName('Singapore Flyer • rotating ladder truss')
const others=root.getObjectByName('Pod / sealed exterior glazing')
const occupiedName='Singapore Flyer • occupied capsule'
assert.equal(root.getObjectByName(occupiedName),undefined)
assert.equal(others.count,28)
const release=[]
const art=layer(sg,{onDispose:cleanup=>release.push(cleanup)})
const sdk=shuttleSDK({layer:{wheel:art},config:settings.config,clock:58.177,position:p})
const {state:player,input,ctx}=sdk
const wheel=sdk.use(create)
await wheel.ready
const occupied=root.getObjectByName(occupiedName)
const gate=occupied.getObjectByName('Left gate / portal').parent
const gallery=stationWorld(vec(),f.lobby,.113,f.lobbyZ)
const track=(x,y,z)=>stationWorld(q,x,y,z)
let samples=0
function close(x,y,delta=.0001){
  assert.ok(Math.abs(x-y)<delta,'actual '+x+' expected '+y+' ± '+delta)
}
function segment(a,b){
 const len=Math.hypot(...a.map((element,i)=>b[i]-element))
 const n=Math.ceil(len/.091)
 for(let i=0;i<=n;i++){
    const row=a.map((element,j)=>element+(b[j]-element)*i/n)
    const loc=track(...row)
    const y=sg.ground(loc.x,loc.z,loc.y+.345)
    close(y,loc.y,.218)
    assert.equal(sg.push(loc,y,.439,1.838,.45),false,'corridor clearance at '+row.join(','))
    samples++
 }
}
segment([f.lobby,.113,f.lobbyZ],[f.stair,.113,f.lane])
segment([f.stair,.113,f.lane],[f.landing,f.platform,f.lane])
segment([f.landing,f.platform,f.lane],[0,f.platform,f.lane])
console.log('Flyer ticket hall, 84 stairs and upper boarding platform',samples,'walk samples')
function step(n=1,key,dt=1/60){
 if(key)input.taps.add(key)
 for(let i=0;i<n;i++){
   sdk.step(dt,false)
 }
}
function geometry(flying=true){
  tick(p,player.time)
  assert.ok(occupied.visible)
  assert.equal(others.count,27)
  const {phase,cabin}=wheel.state
  const expected=cabinPosition(centre,phase)
  assert.ok(expected.distanceTo(occupied.position)<.000001)
  cabinPosition(v,rotor.rotation.z+cabin*PITCH)
  assert.ok(v.distanceTo(occupied.position)<.000001)
  assert.ok(wheel.eye(player.camera))
  assert.equal(player.visible,false)
  assert.ok(Number.isFinite(player.pitch)&&Number.isFinite(player.yaw)&&Number.isFinite(p.length()))
  close(player.camera.position.y-p.y,1.596,.015)
  if(!flying)return
  occupied.updateWorldMatrix(true,false)
  const local=occupied.worldToLocal(v.copy(p))
  close(local.y,f.floor)
  assert.ok(Math.abs(local.x)<=1.145&&Math.abs(local.z)<=2.951)
  assert.ok(Math.hypot(local.x,Math.max(0,Math.abs(local.z)-1.646))>.637)
}
function board(from){
 p.copy(from);player.yaw=.909;player.pitch=.044
 tick(p,player.time)
 const old=rotor.rotation.z
 const entrance=wheel.near()
 assert.ok(entrance)
 entrance.fn()
 assert.ok(ctx.focus.owns)
 geometry(false)
 close(Math.cos(old),Math.cos(rotor.rotation.z))
 close(Math.sin(old),Math.sin(rotor.rotation.z))
}
function disembarked(){
 assert.ok(!ctx.focus.owns&&player.visible)
 assert.ok(gallery.distanceTo(p)<.00001)
 assert.equal(wheel.eye(player.camera),false)
 tick(p,player.time)
 assert.ok(!occupied.visible)
 assert.equal(others.count,28)
 assert.ok(!wheel.near())
 step(45)
 assert.ok(wheel.near())
}
board(gallery)
let door=0,maximum=0,entry=0
for(let i=0;i<835;i++){
 const old=p.clone()
 step()
 geometry(false)
 const opening=-gate.position.x/.877
 maximum=Math.max(opening,maximum)
 assert.ok(old.distanceTo(p)<.243)
 assert.ok(Math.abs(opening-door)<.042)
 if(opening>.91&&Math.abs(stationLocal(v,p).z+3.34)<.33)entry++
 door=opening
}
close(maximum,1)
assert.ok(entry>=7)
assert.ok(wheel.state.phase>0&&wheel.state.phase<.009)
close(gate.position.x,0)
console.log('Smooth cabin pickup, sliding gates, level horizon and camera passed')
const segmentAngle=TAU/8
for(let i=1;i<=7;i++){
 step(111,'ArrowRight');geometry()
 close(wheel.state.phase,i*segmentAngle,.002)
 if(i===4)close(occupied.position.y+f.y+2,167,.02)
}
for(let i=6;i>=1;i--){
 step(111,'ArrowLeft');geometry()
 close(wheel.state.phase,i*segmentAngle,.002)
}
for(const multiplier of [12,60,120,1]){
 step(100,'KeyQ')
 const old=wheel.state.phase
 step(30)
 close((wheel.state.phase-old)/(TAU/f.period*.5),multiplier,.002)
}
for(const yaw of [.427,1.477,2.579,3.114,5.879]){
 for(const key of ['KeyA','KeyW','KeyD','KeyS']){
   input.keys.add(key);player.yaw=yaw;player.pitch=-.18
   for(let i=0;i<48;i++){step(4);geometry()}
   close(player.yaw,yaw);close(player.pitch,-.18)
   input.keys.clear()
 }
}
console.log('Prev/next, 4 rates, free look, seat, walls and end doors passed')
wheel.near().fn();step(38)
disembarked()
board(track(-.012,f.platform,f.lane))
step(70,'KeyQ')
geometry()
assert.ok(ctx.focus.end('reset'))
disembarked()
board(track((f.stair+f.landing)*.5,.113+(f.platform-.113)*.5,f.lane))
step(121,'KeyQ')
geometry()
assert.ok(ctx.focus.end('reset'))
disembarked()
board(gallery)
step(201,'KeyQ')
geometry()
assert.ok(wheel.state.phase<.003)
const start=wheel.state.phase
const left=Math.floor((TAU-start)/TAU*f.period*60)
let spent=0
while(spent<left){
  const n=Math.min(60,left-spent);spent+=n;step(n);geometry()
  close(wheel.state.phase,start+TAU*spent/(60*f.period),.00001)
}
assert.ok(ctx.focus.owns)
step(42);disembarked()
console.log('Full-speed lap (1:1), all alternate entrances and normal exit passed,',spent,'steps')
for(const cleanup of release.reverse())cleanup()
assert.equal(root.getObjectByName(occupiedName),undefined)
assert.equal(root.getObjectByName('Pod fittings / aisle and handrails'),undefined)
tick(p,58)
const angle=rotor.rotation.z
tick(p,118)
close(rotor.rotation.z-angle,TAU*60/f.period)
assert.equal(others.count,28)
