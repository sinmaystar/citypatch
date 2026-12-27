import {site} from '../cities/singapore/art/sg-resort/jewel.js'
import {movingSteps} from '../cities/singapore/places/resort/escalator.js'
import {liftMotion} from './support/lift-motion.mjs'
import {makeActor} from '../src/models/actors/actors.js'
import {Vector3} from 'three'
import assert from 'node:assert/strict'
const {abs,hypot,sin,cos,max,PI}=Math
const {yaw,X,Z,escalators:E}=site
const c=cos(yaw),s=sin(yaw),boot=new Vector3()
const steps=movingSteps(site)
const g={sg:{jewelSteps:steps},t:0},host=liftMotion(g)
const local=(x,z)=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s]
const floor=(x,z)=>steps.shelf(...local(x,z))
const hero=makeActor()
const feet=hero.userData.paddles.slice(2)
const results=[]
function ride(bank,lane,hz,phase){
   const dt=1/hz
   const direction=lane*bank.dir
   const facing=yaw+(direction<0?0:PI)
   const x=bank.x+direction*E.lane
   const q=direction>0?E.lowerEnd:E.upperEnd
   const z=q+direction*(.82+phase*E.step)
   const p=hero.position
   hero.rotation.y=-facing
   p.set(X+x*c-z*s,site.slabs[bank.level+(lane<0?1:0)].y,Z+x*s+z*c)
   let time=0,frames=0,miss=0,slip=0,sink=0,lift=0,bias=0,peak=0
   const last=[]
   for(let i=1;i<=hz*24;i++){
      time+=dt
      g.t=time
      const {position,support:stairs}=host.contact(null,{position:p,type:'pedestrian',grounded:true},dt)
      p.copy(position)
      if(!stairs)break
      hero.userData.pose({t:time,dt,weapon:0,speed:0,casual:true,tread:stairs,floorAt:floor})
      hero.updateMatrixWorld(true)
      for(const [k,foot] of feet.entries()){
         const previous=last[k],current=last[k]=[]
         for(const [j,distance] of [.0717677,-.2218397].entries()){
            boot.set(0,-.1195,distance).applyMatrix4(foot.matrixWorld)
            const y=floor(boot.x,boot.z)
            current.push({x:boot.x-p.x,z:boot.z-p.z})
            if(i<hz*1.136)continue
            if(y==null)miss++
            sink=max(sink,y-boot.y)
            lift=max(lift,boot.y-y)
            const t=current[j],b=previous[j]
            const movement=hypot(t.x-b.x,t.z-b.z)
            slip=max(slip,movement)
            const span=hypot(stairs.ridingX,stairs.ridingZ)
            peak=max(peak,hypot(t.x,t.z))
            bias=max(bias,abs((t.x-stairs.centreX)*stairs.ridingX+(t.z-stairs.centreZ)*stairs.ridingZ)/span)
         }
      }
      frames++
   }
   results.push({direction,lane,hz,phase,miss,frames,sink,lift,slip,bias,peak})
}
for(const hz of [24,60,120])for(const bank of E.banks)for(const lane of [-1,1])for(const phase of [.031,.462,.718])ride(bank,lane,hz,phase)
const worst=s=>Math.max(...results.map(q=>q[s]))
console.log({runs:results.length,frames:results.reduce((n,q)=>n+q.frames,0),miss:worst('miss'),sink:worst('sink'),lift:worst('lift'),slip:worst('slip'),bias:worst('bias'),peak:worst('peak')})
console.log(results.sort((a,b)=>b.slip-a.slip)[0])
if(process.argv.includes('--strict')||process.env.CITYPATCH_STRICT_REGRESSION==='1'){
   assert(results.every(q=>q.frames>q.hz*18),'Each ride crosses the sloped bank')
   assert.equal(worst('miss'),0)
   assert.ok(worst('slip')<.00015)
   assert.ok(worst('sink')<.001)
   assert.ok(worst('lift')<.003)
   assert.ok(worst('bias')<E.step*.49)
}

