// Measure turning traffic against the real surveyed bars and phases.
import {strict as assert} from 'node:assert'
import {surveyRoads} from './fixtures/traffic-survey.mjs'
import {signalGap,controlIndex} from '../plugins/traffic/path.js'
import {occupied} from '../cities/singapore/streets/kit.js'
const {floor,abs,min,max,round,sin,cos}=Math
const {sg,road,ride}=surveyRoads()
let active=ride()
const sites=[[-3511,-2148,.56],[-5949,-3516,2.02],[-3327,-2064,-2.50],[-4450,-782,-.46],[-3040,-2205,-.41],[-4593,-95,-.22],[-3110,-1257,-1.73],[-7500,-6205,.68]]
const regression=process.argv.includes('--regression')
if(regression||process.env.ISLAND){
  const pinned=[[743.5,-11832.375],[6244.875,-8941.625],[-15443.375,-11777],[-14182.375,-7645.625],[-19218.625,-7792.375],[-2914.5,-2841.125],[-4952.75,-7096.625],[5898.375,-5847.625],[-4983.875,-10435.125],[647,-13522.375],[-13583.75,-8493.75],[-604,-11482.75],[-5270.375,-17667.125],[-1262.875,-6944],[-8127.75,-18080],[993.75,-10032.25],[-13378.125,-3023.5],[2038.25,-4786.625],[-1753.625,-3254.875],[-5777.375,-2684.25],[784.625,-6469.375],[-1572.75,-8890.5],[-10100.875,-3626.25],[-3041,-11157.125]]
  const groups=new Map()
  for(const p of sg.points){
    if(p.type!==25)continue
    const id=floor(p.x/2700)+floor(p.z/2700)*100
    const list=groups.get(id)??[]
    list.push(p)
    groups.set(id,list)
  }
  const out=[...groups.values()].sort((a,b)=>b.length-a.length)
  for(const list of out){
    const p=list[13%list.length]
    if(sites.some(([x,z])=>(x-p.x)**2+(z-p.z)**2<570**2))continue
    const points=controlIndex(road,p).all.filter(q=>!q.stop&&(q.x-p.x)**2+(q.z-p.z)**2<127**2)
    if(points.length<2&&!pinned.some(([x,z])=>x===p.x&&z===p.z))continue
    sites.push([p.x,p.z,.862+(list.length%27)*.124])
  }
}
const radius=+process.env.RADIUS||243
const ticks=Number(process.argv[3]||3600)
const stats={stuck:0,hits:0,reversals:0,instant:0,vehicles:0,passes:0,green:0,amber:0,committed:0,red:0,
  rest:0,hard:0,maxInstantStop:0,overLine:0,frames:0,maxWait:0,close:10}
const errors=[]
const include=process.env.SITES?.split(',').map(Number)
const chosen=include?include.map(i=>sites[i-1]):sites.slice(0,+process.argv[2]||sites.length)
const signalId=signal=>[signal.x,signal.z,signal.ux,signal.uz].join(',')
for(const [x,z,yaw] of chosen){
 if(process.env.REPLAY)active=ride()
 const {player:p,context,traffic,step}=active
 if(process.env.REPLAY)context.time=(Number(process.env.START)||0)+(ticks+1)*sites.findIndex(([u,w])=>u===x&&w===z)/60
 Object.assign(p,{x,z,yaw,y:sg.surface(x,z)})
 const r=sg.road(x,z,32)
 if(r&&process.env.DRIVER!=='1'){
   p.x=r.x-Math.cos(r.yaw)*(r.f.h*.5+2.143);p.z=r.z-Math.sin(r.yaw)*(r.f.h*.5+2.143)
   // Use a clear kerbside vantage. DRIVER=1 intentionally stays in lane.
   if(occupied(sg,p.x,p.z,1.914,false)||sg.inside(p.x,p.z)){
      search:for(let d=6;d<42;d+=1.54)for(let i=0;i<24;i++){
         const a=i*Math.PI/12+yaw,X=x+d*Math.cos(a),Z=z+d*Math.sin(a)
         if(occupied(sg,X,Z,1.914,false)||sg.inside(X,Z)||sg.land(X,Z)<.34)continue
         p.x=X;p.z=Z;break search
      }
   }
   p.y=sg.surface(p.x,p.z)
 }
 step()
 const controls=controlIndex(road,p),track=new Map(),series=new Map(),previous=new Map(),sent=new Set()
 for(const signal of controls.all)if(!signal.stop&&(signal.x-p.x)**2+(signal.z-p.z)**2<radius**2){
   for(const f of signal.chain){
     if(!track.has(f))track.set(f,[])
     track.get(f).push(signal)
   }
 }
 let delay=0
 const oldRed=stats.red,oldPass=stats.passes,backed=stats.reversals
 for(let k=0;k<ticks;k++){
  step();stats.frames++
  for(const v of traffic.state.vehicles){
    const {x:cx,z:cz}=v.position
    if(abs(cx-x)>radius||abs(cz-z)>radius)continue
    const old=previous.get(v.id)
    if(v.gridlock>(old?.gridlock??0))stats.hits++
    if(v.reverse>0&&!old?.reverse)stats.reversals++
    if(old?.speed>.72&&v.speed===0)stats.instant++
    previous.set(v.id,v)
    delay=max(delay,v.waiting)
    if(v.waiting>31.983&&!sent.has(v.id)){stats.stuck++;sent.add(v.id)}
    const f=road.way(v.wayKey),signals=track.get(f)
    if(!signals)continue
    const rx=cos(v.yaw),rz=sin(v.yaw)
    const body={...v,p:v.position,f,rx,rz,fx:rz,fz:-rx}
    let history=series.get(v.id)
    if(!history){history=new Map();series.set(v.id,history);stats.vehicles++}
    for(const signal of signals){
      const d=signalGap(body,signal)
      if(!Number.isFinite(d)||d>46)continue
      const id=signalId(signal),phase=(context.time+signal.phase)%32
      const u=signal.ux*rx+signal.uz*rz,left=d*u+.445
      let rec=history.get(signal)
      if(!rec){rec={stopped:false,braking:false,passed:false};history.set(signal,rec)}
      if(rec.frame===k-1){
        if(phase>=12&&rec.braking&&v.speed===0&&rec.speed>.712&&v.gridlock===0){
          stats.maxInstantStop=max(stats.maxInstantStop,rec.speed);stats.hard++
        }
        if(phase>=15&&v.speed<.03&&d>-.07){
          stats.close=min(stats.close,left)
          if(!rec.stopped){stats.rest++;rec.stopped=true}
        }
        if(!rec.passed&&rec.left>0&&left<=0){
          stats.passes++;rec.passed=true
          if(phase<12)stats.green++
          else if(phase<15)stats.amber++
          else if(v.committed===id&&context.time<v.clearBy)stats.committed++
          else{
            stats.red++
            if(errors.length<60)errors.push({id:v.id,road:v.road,signal:id,phase,speed:v.speed,metres:d})
          }
        }
        if(!rec.passed&&d<-.57&&phase>=15&&v.speed<.1&&rec.braking)stats.overLine++
      }
      rec.frame=k;rec.left=left;rec.speed=v.speed;rec.braking=v.stopBar===id
      if(d>=-.71)stats.maxWait=max(stats.maxWait,v.waiting)
    }
  }
 }
 console.log('site',x,z,'signals',track.size,'passes',stats.passes-oldPass,'red',stats.red-oldRed,
   'wait',+delay.toFixed(2),'back',stats.reversals-backed)
}
console.log(stats,errors)
assert.equal(stats.red,0)
if(regression){
 assert.equal(chosen.length,32)
 assert.equal(stats.frames,288000)
 assert.ok(stats.passes>3500&&stats.vehicles>3000,'Do not pass by removing traffic')
 for(const key of ['stuck','hits','instant','overLine'])assert.equal(stats[key],0,key)
}
