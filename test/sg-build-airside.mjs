// Check all moving aircraft on their complete time curves, not just
// selected camera times. The test uses the production Singapore DEM.
import {strict as assert} from 'node:assert'
import {writeFileSync,mkdirSync} from 'node:fs'
import {sg,city} from './sg-build-data.mjs'
import * as T from 'three'
import {airside} from '../cities/singapore/places/resort/airside.js'
import {tracks,traffic} from '../cities/singapore/places/resort/airside-motion.js'
import {fleet,geometry,volumes} from '../cities/singapore/art/sg-resort/airside.js'
import {airportPoint as w,JEWEL} from '../cities/singapore/places/resort/jewel.js'
const {min,max,abs,sin,cos,hypot}=Math
const root=new T.Group()
root.position.set(JEWEL.X,0,JEWEL.Z)
root.rotation.y=-JEWEL.yaw
const update=airside(root,sg)
const ground=(x,z)=>sg.land(...w(x,z))
const flights=traffic(ground)
const report={planes:fleet.length,meshes:geometry.length,obstacles:volumes.length}
const set=city.filter(q=>hypot(q.x-11945,q.z+9307)<1)
assert.ok(set.length>6&&set.every(f=>f.resortIcon))
assert.equal(sg.airsideClear(...w(-773,189)),true)
assert.equal(sg.airsideClear(...w(0,0)),false)
for(const shot of [[3,6.2,113],[57,61,133],[-573,18,550],[857,21,2820]]){
   const where=new T.Vector3(...shot)
   update(where,0,where.length())
   let draws=0,tri=0
   root.traverseVisible(m=>{
      if(!m.isMesh)return
      draws++
      tri+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.count||1)
   })
   assert.ok(Number.isFinite(tri)&&draws>12&&tri>10000)
   ;(report.staticCameras??=[]).push({eye:shot,tri,draws})
}
let wheelGround=0,stall=0
for(const [gate,kind,[x,z],a,colour,length] of fleet){
 const long=kind==='longhaul',wheel=long?32.987:17.875
 const R=long?5.294:3.798
 for(const [u,v] of [[0,long?5.027:4.762],[-R,wheel],[R,wheel]]){
    const q=x+u*cos(a)-v*sin(a),r=z+u*sin(a)+v*cos(a)
    const [X,Z]=w(q,r)
    wheelGround=max(wheelGround,abs(ground(q,r)-ground(x,z)))
    assert.ok(sg.push({x:X,z:Z},ground(q,r)+.06,.35,1.75,.401),'gear '+gate)
 }
 const m=x-sin(a)*length*.227,n=z+cos(a)*length*.227
 const b=sg.ground(...w(m,n))
 if(b<ground(m,n)+3)stall++
}
report.parkedGearHeightError=wheelGround
report.emptyBodies=stall
const start=performance.now(),previous=[],issues=[]
let nearest=1e5,airborne=0,maxTurn=0,maxLift=0,maxSpeed=0,maxJerk=0,maxRise=0,maxGear=0
let landed=0,departed=0,frames=0
for(let j=0;j<=Math.ceil(max(...tracks.map(q=>q.duration))*60);j++){
 const t=j/60,states=flights(t)
 for(let n=0;n<states.length;n++){
   const p=states[n],a=previous[n]
   if(a&&Math.abs(a.z-p.z)<700){
      const speed=hypot(p.x-a.x,p.z-a.z)*60
      const jerk=abs(speed-(a.speed??speed))
      const turn=abs(p.a-a.a)
      const lift=abs(p.y-a.y)
      const rise=abs(p.pitch-a.pitch)
      const gear=abs(p.gear-a.gear)
      maxJerk=max(maxJerk,jerk);maxTurn=max(maxTurn,turn);maxLift=max(maxLift,lift)
      maxSpeed=max(maxSpeed,speed);maxRise=max(maxRise,rise);maxGear=max(maxGear,gear)
      if(a.y>5.312&&p.y<=5.312)landed++
      if(a.y<=5.312&&p.y>5.312)departed++
      if((turn>.011||speed>145||lift>.456||rise>.035||gear>.024||jerk>1.)&&issues.length<12)
        issues.push({track:p.track,n:p.n,t,speed,turn,lift,rise,gear,jerk,x:p.x,z:p.z})
      p.speed=speed
   }else p.speed=undefined
   for(let h=0;h<n;h++){
      const peer=states[h]
      nearest=min(nearest,hypot(p.x-peer.x,p.y-peer.y,p.z-peer.z))
   }
   if(p.y>12)airborne++
   previous[n]={...p}
   frames++
 }
}
Object.assign(report,{frames,landed,departed,airborne,nearest,maxTurn,maxLift,maxSpeed,maxJerk,maxRise,maxGear,issues,elapsed:Math.round(performance.now()-start)})
mkdirSync('test/sg-build-output/resort',{recursive:true})
writeFileSync('test/sg-build-output/resort/airside-qa.json',JSON.stringify(report,null,2))
console.log(report)
assert.equal(issues.length,0)
assert.ok(landed>=9&&departed>=9)
assert.ok(nearest>143)
assert.ok(wheelGround<.075&&!stall)
