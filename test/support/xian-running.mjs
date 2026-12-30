import assert from 'node:assert/strict'
import {Scene} from 'three'
import {closest,key} from '../../src/engine/survey/data.js'
import {position} from '../../cities/xian/overhead/survey.js'
import {metroTraffic} from '../../cities/xian/railway/fleet.js'
import {coachPose} from '../../cities/xian/railway/motion.js'
import {moment,sample,timetable} from '../../cities/xian/railway/operation.js'
import {point} from '../../cities/xian/railway/routes.js'

const {abs,cos,floor,hypot,sin}=Math

// Test all four separating axes. Use the full length of the cab also on
// the intermediate cars, and include both square corners at each nose.
function apart(a,b,l,w){
  const dx=b.x-a.x,dz=b.z-a.z
  const c=abs(cos(a.yaw-b.yaw)),s=abs(sin(a.yaw-b.yaw))
  for(const q of [a,b]){
    const x=cos(q.yaw),z=-sin(q.yaw)
    if(abs(dx*x+dz*z)>l*(1+c)+w*s||abs(dx*z-dz*x)>w*(1+c)+l*s)return true
  }
  return false
}

function crossings(plan){
  const l=plan.line?9.71:3.711,w=plan.line?1.41:1.085
  const a={},b={},state={}
  let checked=0
  // After a headway the set of occupied positions repeats.
  for(let t=0;t<plan.interval;t+=.19){
    const trains=[]
    for(let j=0;j<plan.count;j++){
      if(!moment(plan,t+j*plan.interval,state))continue
      const {run,d}=state,q=point(run,d)
      for(const v of trains){
        if(hypot(v.x-q.x,v.z-q.z)>run.length+5)continue
        for(const s of run.cars){
          coachPose(run,d+s,a)
          for(const m of v.run.cars){
            coachPose(v.run,v.d+m,b)
            if(hypot(b.x-a.x,b.z-a.z)>2*l+3)continue
            assert.ok(apart(a,b,l,w),'overlapping trains on line '+plan.line)
            checked++
          }
        }
      }
      trains.push({...q,run,d})
    }
  }
  assert.ok(checked>0)
}

function profile(leg,back){
  const {run,nodes,calls}=leg
  assert.ok(leg.duration>0&&Number.isFinite(leg.duration))
  let last=-1
  for(const p of nodes){
    assert.ok(p.time>last&&p.v>=0&&p.v<=100/3.6)
    if(p.accel!=null)assert.ok(p.accel>=-1.171&&p.accel<=1.081)
    last=p.depart
  }
  for(const p of calls){
    if(!p.stop)continue
    const at=sample(leg,(p.time+p.depart)*.5)
    assert.ok(p.wait>=20&&at.speed===0&&at.stop===p.stop)
    assert.equal(at.d,p.stop.d)
  }
  if(run.switch){
    for(let i=-run.length*.5;i<=run.length*.5;i+=.5){
      const a=point(run,run.end+i),b=point(back,back.start-i)
      assert.ok(hypot(b.x-a.x,b.z-a.z,a.y-b.y)<.01,'jump at reversal')
    }
  }
  // The bogie chord must place each individual axle back on the rails.
  const pose={},q={},axles=run.line?[-7.4,-5.2,5.2,7.4]:[-2.2,2.2]
  let prior=0
  for(let d=0;d<run.distance;d+=.74){
    coachPose(run,d,pose)
    assert.ok(abs(pose.roll)<.0711&&abs(pose.roll-prior)<=.0034*.74+1e-6,'cant transition')
    prior=pose.roll
    const x=cos(pose.yaw),z=-sin(pose.yaw)
    for(const u of axles){
      point(run,d+u,q)
      assert.ok(abs((pose.x-q.x)*z-(pose.z-q.z)*x)<.1,'axle off centre')
    }
  }
  if(run.line===0)for(const {stop,d} of calls){
    if(!stop)continue
    for(let i=-18;i<=18;i++)assert.equal(coachPose(run,d+i,pose).roll,0,'level platform')
    if(stop.station.shuttle==='shidai'){
      const sign=run.outbound?1:-1
      assert.ok(sign*coachPose(run,d-sign*50,pose).roll>.055,'Shidai inward lean')
    }
  }
  return calls.filter(p=>p.stop).length
}

function portals(data){
  assert.equal(data.railPortals.length,8)
  for(const q of data.railPortals){
    for(const side of [-1,1]){
      for(let d=q.low;d<=q.w;d+=.5){
        const [x,z]=position(q,d,q.r*side)
        for(const f of data.lines.get(key(floor(x/64),floor(z/64)))??[]){
          if(f.type>19||f.flags&2)continue
          const hit=closest(f,x,z,12**2)
          if(hit)assert.ok(hit.d2>(f.h*.5+.29)**2,'tunnel wall on '+f.name)
        }
      }
    }
  }
}

function braking(data,plan,count,hz){
  const scene=new Scene(),size=count(),tick=metroTraffic(scene,data,{})
  const {run,calls}=plan.a
  const depart=calls.filter(c=>c.stop)[1].depart
  const t0=depart-plan.interval*.164
  const p=point(run,sample(plan.a,depart+21).d+run.length*.5)
  const track=()=>{
    // LOD swaps may reorder the children's groups during the approach.
    return Math.min(...scene.children[0].children.map(g=>g.children[0].position.distanceTo(p)))
  }
  const trace=[]
  for(let i=0;i<42*hz;i++){
    tick(t0+i/hz,p)
    if(i%hz===0)trace.push(track())
  }
  assert.ok(trace[12]>150&&trace[30]>6.48&&trace[30]<6.58)
  assert.ok(abs(trace[30]-trace[41])<.01)
  assert.ok(count()>size)
  for(let i=42*hz;i<55*hz;i++)tick(t0+i/hz,{...p,y:p.y-8})
  assert.ok(track()>26,'stationary after player stepped off')
  tick(t0+55,{x:0,y:410,z:0})
  assert.equal(scene.children.length,0)
  assert.equal(count(),size)
}

export function running(data,count){
  const plans=timetable(data)
  assert.equal(plans.length,6)
  let stops=0
  for(const plan of plans){
    stops+=profile(plan.a,plan.b.run)+profile(plan.b,plan.a.run)
    crossings(plan)
  }
  assert.equal(stops,102)
  portals(data)
  for(const hz of [20,60])braking(data,plans.find(p=>!p.line),count,hz)
  console.log('Elevated trains clear each other, align at 102 stops and brake for a player')
}
