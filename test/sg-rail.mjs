import {measureCast} from './support/measure-cast.js'
// Deterministic checks on the actual Singapore geometry. No test fixtures
// substitute simulated coordinates for the compiled route or station points.
import * as T from 'three'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {Singapore,contains} from '../cities/singapore/map/data.js'
import {layer} from '../cities/singapore/layers/rail.js'
import settings from '../cities/singapore/plugins/rail.json' with {type:'json'}
import {across,along,CAR,railPoint,DOORS,centre,connected,networkOf} from '../plugins/rail/network.js'
import {carriage,services} from '../plugins/rail/service.js'
import {harness,installCanvas} from '../plugins/rail/sdk-fixture.mjs'

installCanvas()
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const guests=measureCast(sg)
const geometry=layer(sg),network=networkOf(geometry,settings.config)
services(network)
const h=harness(geometry,settings.config)
const {player:p,camera,plugin:rail,tick,tap}=h
const advance=(n=20)=>h.run(n)
const closed=()=>!rail.state&&p.visible&&camera.layers.mask===1
const {min,max,abs,hypot}=Math
let locations=0,points=0,inBuildings=0,maxPlatform=0,maxOffset=0,maxSlope=0,remap=0,stairs=0
for(const line of network.lines){
 for(let d=-71;d<line.length+71;d+=1.5)if(!line.tunnel(d)){
   const q=line.at(d)
   maxSlope=max(maxSlope,abs(q.pitch))
   for(const sign of [-1,1])for(const offset of [-1.451,0,1.451]){
     const w=q.w*sign+offset,x=q.x+q.rx*w,z=q.z+q.rz*w
     for(const f of sg.walls.get(Math.floor(x/64)+Math.floor(z/64)*4096)??[]){
       if(contains(f,x,z)&&sg.base(f)+f.h>q.y&&sg.base(f)+f.bot<q.y+3.85)inBuildings++
     }
     points++
   }
 }
 for(const q of line.stations){
   assert.equal(network.entry(q.entrance)?.code,q.code,'entrance '+q.code)
   assert.ok(!sg.inside(q.entrance.x,q.entrance.z),'obstructed '+q.code)
   for(const mount of q.signMounts){
     const edgeDistance=Math.abs(across(q,mount))-q.edge
     assert.ok((q.side?edgeDistance:-edgeDistance)>.4,q.code+' departure board clips the platform screen')
   }
   for(const dir of [-1,1])for(let j=0;j<line.count;j++){
     const y=carriage({s:q.d,service:{route:line},dir,speed:0},j)
     maxPlatform=max(maxPlatform,abs(y.y-q.y))
     maxOffset=max(maxOffset,abs(across(q,y)+dir*q.w),abs(along(q,y)-dir*(centre(line)-j)*CAR))
     for(const u of DOORS){
       const [x,_,z]=railPoint(y,q.side?-1.6:1.6,u),v={x,z}
       const distance=abs(abs(across(q,v))-q.edge)
       assert.ok(distance>.014&&distance<.243,q.code+' unsafe door clearance '+distance)
     }
   }
   if(q.stair){
     const a=q.stair
     let y=a.y
     for(let j=0;j<130;j++){
       const t=j/129
       const [x,_,z]=railPoint(q,q.stairX,a.start+(a.end-a.start)*t)
       const Y=sg.surface(x,z,y+.53)
       assert.ok(Math.abs(Y-y)<.54,q.code+' stair jump '+Y+' m after '+y)
       y=Y
     }
     assert.ok(abs(y-q.y)<.11,q.code+' stair top')
     stairs++
   }
 }
}
assert.equal(inBuildings,0)
assert.ok(maxPlatform<.08&&maxOffset<.19&&maxSlope<.043)
console.log('Rail geometry',{points,stairs,maxPlatform,maxOffset,maxSlope,inBuildings})
function loopFor(q,dir){
 return q.index>=q.route.firstLoop&&!(q.index===q.route.firstLoop&&dir<0)
}
function enter(q,dir=1){
 h.place(q.entrance)
 h.ctx.navigation.mark(connected(q,dir,loopFor(q,dir))?.entrance??null)
 tick(1)
 tap();advance(13)
 assert.equal(rail.state?.station,q.code)
 assert.equal(rail.state.phase,'platform')
}
function board(){h.board()}
for(const q of network.stations){
 for(const dir of [1,-1]){
   const dest=connected(q,dir,loopFor(q,dir))
   if(!dest)continue
   enter(q,dir)
   board()
   assert.equal(rail.state.dir,dir)
   assert.equal(rail.state.nextStation,dest.code)
   tick(rail.state.departIn+4.7);advance(6)
   assert.ok(rail.state.speed>2.6&&rail.state.doors===0)
   tap()
   assert.equal(rail.state?.station,dest.code,q.code+' → '+dest.code)
   assert.equal(rail.state.phase,'platform')
   assert.ok(abs(p.y-dest.y)<.155,dest.code+' off platform')
   advance(24);tap('Space')
   assert.ok(closed(),q.code+' exit')
   locations++
 }
 if(q.other){
   enter(q);tap('KeyR')
   assert.equal(rail.state.station,q.other.code)
   tap('Space');assert.ok(closed())
   remap++
 }
}
let triple=0
for(const q of network.stations){
 const transfers=sg.rail.codes.get(q.code).transfers
 if(!transfers||transfers.length<2)continue
 enter(q)
 const seen=new Set()
 for(let i=0;i<=transfers.length;i++){
   seen.add(rail.state.station)
   tap('KeyR');advance(19)
 }
 assert.equal(rail.state.station,q.code,'return via R at '+q.code)
 assert.equal(seen.size,1+transfers.length,'all transfer peers at '+q.code)
 tap('Space');assert.ok(closed())
 triple++
}
// The reverse leg back onto the Circle spur, plus an intentional change
// to loop service. Both share the CC4 platform and track approach.
for(const circle of [false,true]){
 const q=network.codes.get('CC4');enter(q,-1)
 assert.equal(rail.state.loop,false)
 if(circle)tap('KeyF')
 assert.equal(rail.state.loop,circle)
 board()
 const target=circle?'CE1':'CC3'
 assert.equal(rail.state.nextStation,target)
 tick(rail.state.departIn+4.7);advance(6)
 tap();advance(24)
 assert.equal(rail.state.station,target)
 tap('Space');assert.ok(closed())
}
console.log('Inter-station travel and transfers',{locations,remap,triple})
let maxJump=0,maxYaw=0,maxJolt=0
for(const code of ['EW9','EW11','NS18','CG1','DT35','NE4','TE30','CC3','CE1']){
 const q=network.codes.get(code);enter(q);board()
 const before=new T.Vector3(p.x,p.y,p.z)
 const expected=rail.state.nextStation
 let yaw=p.yaw,speed=rail.state.speed
 for(let i=0;i<23200;i++){
   tick(1/60)
   maxYaw=max(maxYaw,abs(p.yaw-yaw));maxJump=max(maxJump,before.distanceTo(p));maxJolt=max(maxJolt,abs(rail.state.speed-speed))
   yaw=p.yaw;before.copy(p);speed=rail.state.speed
   if(rail.state.docked&&rail.state.station===expected)break
 }
 assert.equal(rail.state.station,expected,'no arrival '+code)
 assert.ok(rail.state.docked)
 tap();advance(22);tap('Space')
}
assert.ok(maxJump<.45&&maxYaw<.006&&maxJolt<.024,JSON.stringify({maxJump,maxYaw,maxJolt}))
console.log('Continuous 60 Hz passenger runs',{maxJump,maxYaw,maxJolt})
assert(guests()>0,'No passenger reached the crowd renderer')
