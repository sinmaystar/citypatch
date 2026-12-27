// Sustained 1v1 QA. Every frame follows the game state, including steals,
// shot fake, alternating offence and reset. A short exercise with the ball
// already in the hand does not expose the transitions at possession changes.
import * as T from 'three'
import assert from 'node:assert/strict'
import {pickup} from '../plugins/basketball/match.js'
import {hoopPlayer} from '../plugins/basketball/motion.js'
const {hypot,max,min,abs}=Math
const hz=Number(process.argv.find(x=>/^\d+$/.test(x))||60)
const root=new T.Group(),assembly=[hoopPlayer(root,false),hoopPlayer(root,true)]
const timed=process.argv.includes('--drill')
const game=pickup({width:15,length:28,arc:6.75},()=>{},0x24ce),v=game.state,dt=1/hz
game.restart(timed?2:1)
const rest=()=>({p:new T.Vector3(),Q:new T.Quaternion(),e:new T.Vector3(),y:0,tag:'start'})
const last=assembly.map(()=>[rest(),rest()])
const peaks=[],motion={},high=[],track=process.argv.indexOf('--tracking')
let frame=0
const steps=process.argv.includes('--short')?7.3:280
let was=false,peak=0,spin=0,exceed=0
const toFixed=(x)=>Math.round(10*x)/10
while(frame<hz*steps&&v.phase!=='end'){
  const p=v.home,attack=v.owner===p,defend=v.owner===v.away
  const b=v.ball,t=defend?v.away:attack?p:b.p
  const aim=attack?{x:p.x,z:v.clear?v.court.arc+.67:p.z}:defend?{x:t.x*.746,z:t.z*.738}:t
  const fire=v.phase==='handle'&&attack&&!v.wait&&!v.clear&&p.recover<.04&&(!p.shot||p.shot.age<p.shot.ideal-.014)
  const press=fire&&!was
  const x=+(p.x<aim.x-.32)-(p.x>aim.x+.32)
  const y=+(p.z>aim.z+.32)-(p.z<aim.z-.32)
  const block=defend&&t.shot&&t.shot.age>.21||!attack&&!defend&&!b.through&&b.p.y>1.86&&b.p.y<3.03&&b.v.y<0
  const swap=defend&&!t.shot&&hypot(p.x-b.p.x,p.z-b.p.z)<.79&&b.p.y>.476
  game.update(dt,{press,shoot:fire,x,y,block,swap})
  was=fire
  for(const [i,obj] of assembly.entries())obj.draw(v.players[i],v,dt)
  root.updateMatrixWorld(true)
  for(const [i,obj] of assembly.entries()){
    const p=v.players[i],{avatar:a,o}=obj
    if(!a.root.visible)continue
    const tag=p.shot&&p.shot.age>=0?p.shot.released?'follow':'shoot':v.owner===p?'handle':p.pry?'pry':p.block?'jump':v.owner?'defend':v.phase
    for(const [j,arm] of a.arms.entries()){
       const prev=last[i][j],P=arm.hand.getWorldPosition(new T.Vector3()),Q=arm.hand.getWorldQuaternion(new T.Quaternion()).normalize()
       const E=arm.elbow.getWorldPosition(new T.Vector3())
       const velocity=P.distanceTo(prev.p)*hz,omega=Q.angleTo(prev.Q)*hz,elbow=E.distanceTo(prev.e)*hz
       const orientation=abs(Math.atan2(Math.sin(p.yaw-prev.y),Math.cos(p.yaw-prev.y)))*hz
       const k=prev.tag+'>'+tag
       if(frame>0){
          const r=motion[k]??={count:0,moving:0,vel:0,omega:0,elbow:0,frame:0}
          r.count++
          if(velocity>r.vel){r.frame=frame;r.vel=toFixed(velocity)}
          if(omega>r.omega)r.omega=toFixed(omega)
          if(elbow>r.elbow)r.elbow=toFixed(elbow)
          if(velocity>14.2||omega>42.5||elbow>16.8)r.moving++
          peak=max(peak,velocity);spin=max(spin,omega)
          const event=[frame,(i?'away':'home')+(j?'R':'L'),k,...[velocity,omega,elbow,orientation,P.distanceTo(v.ball.p)].map(toFixed)]
          if(track>0&&frame>=+process.argv[track+1]&&frame<=+process.argv[track+2])console.log(...event,'pos',P.toArray().map(toFixed),'target',(j?o.right:o.left).toArray().map(toFixed),'dt',v.caught?(v.time-v.caught.at).toFixed(3):null,'cycle',p.cycle.toFixed(3),'b',v.ball.p.toArray().map(toFixed),'run',p.vx.toFixed(2),p.vz.toFixed(2),p.block)
          if(velocity>14.2||omega>42.5||elbow>16.8){high.push(event);exceed++}
       }
       prev.tag=tag;prev.p.copy(P);prev.Q.copy(Q);prev.e.copy(E);prev.y=p.yaw
    }
  }
  frame++
}
console.log(hz,frame,v.phase,v.home.score,v.away.score,'peak',toFixed(peak),toFixed(spin),'events',exceed)
for(const [k,r] of Object.entries(motion))if(r.moving||process.argv.includes('--all'))console.log(k,r.count,r.moving,'speed / angle / elbow',r.vel,r.omega,r.elbow,r.frame)
if(process.argv.includes('--events'))high.slice(0,30).forEach(row=>console.log(...row))
if(process.argv.includes('--strict')){
  assert.equal(v.phase,'end')
  assert.ok(timed?v.home.score===45:v.home.score>=11||v.away.score>=11)
  assert.ok(peak<17&&spin<57)
}
