// Gameplay invariants on surveyed surfaces, independent of the renderer.
import * as T from 'three'
import assert from 'node:assert/strict'
import {sg} from './sg-data.mjs'
import {installPinnacle} from '../cities/singapore/streets/pinnacle-data.js'
import {installCourts} from '../cities/singapore/map/street-courts.js'
import {installRails} from '../cities/singapore/transit/rail-data.js'
import {installParking} from '../cities/singapore/streets/parking.js'
import {pickup} from '../plugins/basketball/match.js'
import {gameBall,stepBall,drop,arc} from '../plugins/basketball/flight.js'
import {courtCamera} from '../plugins/basketball/court.js'
import {hoopPlayer} from '../plugins/basketball/motion.js'
const V=(...a)=>new T.Vector3(...a)
const {abs,max,min,hypot}=Math
installRails(sg);installParking(sg);installPinnacle(sg)
const {basketball}=installCourts(sg)
const bad=[]
const stats={matches:0,courts:0,halves:0,ends:0,shots:0,points:0,steps:0,players:0,camera:0,fov:0,ball:0,rim:0}
const root=new T.Group(),cam=new T.PerspectiveCamera(49,16/9,.07,7000)
const eye=V(),probe=V(),prev=V()
const track=(p)=>{probe.copy(p).applyMatrix4(root.matrixWorld).project(cam);return max(abs(probe.x),abs(probe.y))}
const review=(key,value,id)=>{if(value>stats[key]){stats[key]=value;stats[key+'At']=id}}
for(const q of basketball){
 const same=sg.courts.at(q.spawn.x,q.spawn.z,.09,q.y+.27)
 if(same!==q)bad.push(['at',q.osm,same?.osm])
 stats.courts++;if(q.half)stats.halves++
 for(const hoop of q.hoops){
   const theta=q.yaw+(hoop.side>0?0:Math.PI)
   root.position.set(hoop.rim.x,q.y,hoop.rim.z);root.rotation.y=-theta;root.updateMatrixWorld(true)
   const match=pickup(q)
   const v=match.state
   Object.assign(v,{angle:theta,hoop,view:{},model:{root},impact:0,high:false})
   const p=q.local(...[root.position.x,root.position.z])
   assert.ok(abs(p.u)<.0001&&abs(p.v*hoop.side-q.length*.5+1.575)<.0001)
   assert.ok(abs(hoop.rim.y-q.y-3.05)<.0001)
   const ends=[1.78,.462,1.15]
   cam.aspect=ends[(stats.ends++)%3]
   const h=v.home,b=v.ball
   match.restart(2)
   const dt=1/60
   let frame=0
   for(;v.phase!=='end'&&frame<5200;frame++){
      const a=h.shot
      prev.copy(b.p)
      const x=h.x,z=h.z
      match.update(dt,{press:v.phase==='handle'&&!a,shoot:!a||a.age<a.ideal-.015})
      stats.steps++
      if(Math.hypot(x-h.x,z-h.z)>.112||prev.distanceTo(b.p)>.32)bad.push(['jump',q.osm,frame])
      const check=frame<190||v.attempts%3===0||v.phase==='reset'||v.elapsed<1.1
      if(!check)continue
      eye.copy(cam.position)
      const fov=cam.fov
      courtCamera(cam,dt,v,sg)
      if(frame>0){
        review('camera',cam.position.distanceTo(eye),[q.osm,cam.aspect,frame])
        review('fov',abs(cam.fov-fov),[q.osm,cam.aspect,frame])
      }
      if(v.phase==='reset'||v.phase==='end')continue
      const meta=[q.osm,cam.aspect,frame]
      review('ball',track(b.p),meta)
      review('rim',track(probe.set(0,3.05,0)),meta)
      review('players',max(track(probe.set(h.x,h.jump+.084,h.z)),track(probe.set(h.x,h.jump+1.78,h.z))),meta)
   }
   stats.matches++;stats.shots+=v.attempts;stats.points+=h.score
   if(v.phase!=='end'||v.made!==15||h.score!==45)bad.push(['drill',q.osm,frame,v.phase,v.made,h.score])
 }
}
// A real miss, direct long shot and a bank against the glass.
const impacts={}
for(const [dist,err,board] of [[7.5,0,false],[7.5,.82,false],[1.94,0,true],[5,.175,false]]){
 const b=gameBall();b.p.set(.107,2.446,dist)
 const flight=arc(b,0,err,board)
 let seen=0,through=false
 for(let i=0;i<730;i++){
   const v=b.v.length(),air=b.floor
   stepBall(b,1/240,(k,x)=>{impacts[k]=(impacts[k]||0)+1;if(k==='basket')seen++})
   if(b.floor>0)assert.equal(b.inNet,false)
   if(air&&b.p.y>2.43)assert.ok(b.v.length()<=v+.049,'no second net impulse')
   if(b.through)through=true
 }
 if(board)assert.ok(b.board&&flight.board)
 assert.ok(seen<=1)
 if(!err)assert.ok(through,'clean shot')
 if(err>.5)assert.equal(seen,0)
}
// Force a bounce to pass the height of the net after having already
// touched the floor. The velocity may change only under gravity here.
{
 const b=gameBall()
 b.p.set(1.63,2.719,.568);drop(b,V(1.64,.018,.56),V())
 b.through=true;b.floor=1
 for(let i=0;i<38;i++)stepBall(b,1/240,()=>{})
 assert.ok(abs(b.v.x-1.64)<1e-9&&abs(b.v.z-.56)<1e-9)
}
const pose=hoopPlayer(new T.Group(),false)
let contact=0,delta=0,minPalm=1,peak=0
for(const hz of [30,60,90,120]){
 const game=pickup(basketball.find(q=>q.width>=14.9)),v=game.state,p=v.home
 const palm=pose.avatar.arms[1].hand,last=new T.Quaternion(),current=new T.Quaternion()
 for(let i=0;i<hz*2;i++){
   const a=p.shot
   game.update(1/hz,{press:i===0,shoot:!a||a.age<a.ideal-.01})
   pose.draw(p,v,1/hz)
   palm.getWorldQuaternion(current)
   const t=p.shot?.age
   if(t!=null&&t>=0&&t<.873)peak=max(peak,current.angleTo(last)*hz)
   last.copy(current)
   if(t>=0&&p.shot&&!p.shot.released){
      const d=palm.getWorldPosition(probe).distanceTo(v.ball.p)
      minPalm=min(minPalm,d);delta=max(delta,abs(d-.145));contact++
   }
 }
}
console.log({stats,impacts,contact,delta,minPalm,peak,issues:bad.length,first:bad.slice(0,6)})
assert.equal(bad.length,0)
assert.ok(basketball.some(q=>q.raised))
assert.ok(contact>100&&delta<.006)
assert.ok(stats.players<.977&&stats.rim<.975&&stats.ball<.99)
assert.ok(stats.fov<2.511&&stats.camera<.269)

