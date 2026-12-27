// Replay real ground-space positions through the same solver. Isolate
// the midair stride change as the player leaves walking speed.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {makeActor} from '../src/models/actors/actors.js'
import {Vector3} from 'three'
import {stepResponse} from '../src/engine/footwork.js'
const [tag='StrideFilm']=process.argv.slice(2).filter(arg=>!arg.startsWith('--'))
assert.match(tag,/^[a-z0-9_-]+$/i)
const real=JSON.parse(readFileSync('test/output/sg-hunt/'+tag+'/actions.json')).stroll
const floorAt=()=>2.113
const up=(a,b)=>Math.max(a,b)
const N=n=>Math.round(n*1000)
const hero=makeActor()
const boots=hero.userData.paddles.slice(2)
function sample(track,hz,window=0){
 const dt=1/hz
 let old=[],prior=[],rise=0,jump=0,highest=0,first=0,minHip=1.3
 const series=[]
 for(let i=-8;i<track.length;i++){
  const w=i>=0?track[i]:{...track[0],p:[-4193.05,2.113,-929.6],speed:0}
  hero.rotation.y=-w.face;hero.position.fromArray(w.p)
  hero.userData.pose({floorAt,t:w.t,dt,speed:w.speed,moveX:0,moveZ:-w.speed,casual:true,pushOff:w.force})
  hero.updateMatrixWorld(true)
  const points=boots.map(b=>b.getWorldPosition(new Vector3()))
  const hip=hero.children[0].children[0].position.y
  if(i<0){old=points;prior=points;continue}
  const step=points.map((p,j)=>p.distanceTo(old[j]))
  const jerk=points.map((p,j)=>p.clone().add(prior[j]).addScaledVector(old[j],-2).length())
  if(i<16*hz/60)first=up(first,up(...step))
  if(i>0)minHip=Math.min(minHip,hip)
  if(w.speed>0&&w.speed<4.6&&i>window&&i<window+13*hz/60){
   jump=up(jump,up(...step)*hz/60);rise=up(rise,up(...jerk)*hz/60)
  }
  if(track===real&&i>323&&i<342)series.push([i,...step.map(N),...jerk.map(N),N(hip)])
  highest=up(highest,up(...step))
  prior=old;old=points
 }
 if(track===real)console.table(series)
 return [hz,N(first),N(jump),N(rise),N(highest),N(minHip)]
}
const results=[sample(real,60,326)]
console.log(results[0])
for(const hz of [24,30,45,60,90,120,144]){
 let all=0,acc=0,hip=1e4
 for(let j=0;j<20;j++){
    const state={force:0},v={x:0,z:0},goal={x:0,z:0}
    const change=Math.round(hz*(.6+j/37)),stride=[]
    let z=-929.6
    for(let i=0;i<hz*1.68;i++){
       goal.z=i<change?-1.53:-4.52
       stepResponse(state,v,goal,1/hz)
       z+=state.dz
       stride.push({speed:-v.z,p:[-4193.05,2.113,z],face:0,t:i/hz,force:state.force})
    }
    const m=sample(stride,hz,change-1)
    all=up(all,m[2]);acc=up(acc,m[3]);hip=Math.min(hip,m[5])
 }
 console.log({hz,all,acc,hip})
 if(process.argv.includes('--strict'))assert.ok(hip>755&&all<285&&acc<370,`abrupt transition at ${hz} Hz`)
}
if(process.argv.includes('--strict'))assert.ok(results[0][2]<210&&results[0][3]<167)
