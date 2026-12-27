import {stepResponse} from '../src/engine/footwork.js'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const cases=[]
for(const hz of [30,60,90,120,144,240]){
 const state={force:0},v={x:0,z:0},dt=1/hz
 let x=0,z=0,y=0
 const section=(xGoal,zGoal,t)=>{
   const r=[],start=[x,z]
   for(let j=0;j<Math.round(t*hz);j++){
     stepResponse(state,v,{x:xGoal,z:zGoal},dt)
     x+=state.dx;z+=state.dz;y=Math.max(y,Math.abs(state.force))
     r.push({x,z,v:Math.hypot(v.x,v.z),t:(j+1)*dt})
     assert.ok(Number.isFinite(x+z+state.force))
     assert.ok(Math.hypot(v.x,v.z)<9.1001)
   }
   return {r,d:Math.hypot(x-start[0],z-start[1])}
 }
 const tap=section(0,-4.52,.1).d+section(0,0,1).d
 const stroll=section(0,-1.53,2)
 const sprint=section(0,-9.1,2)
 const ninety=sprint.r.find(q=>q.v>=.9*9.1).t
 const stop=section(0,0,1)
 const settle=stop.r.find(q=>q.v<.1).t
 const jog=section(4.52,0,2)
 const turn=section(0,-4.52,.5)
 const overrun=turn.r.at(-1).x-jog.r.at(-1).x
 const reverse=section(0,4.52,1)
 const alt=section(1.53,0,1)
 assert.ok(.4<ninety&&ninety<.5)
 assert.ok(.554<stop.d&&stop.d<.643)
 assert.ok(.277<settle&&settle<.35)
 assert.ok(.205<overrun&&overrun<.25)
 assert.ok(alt.r.at(-1).v<=1.531&&reverse.r.at(-1).v>4.45)
 assert.ok(.72<y&&y<.79&&tap>.27&&tap<.316)
 cases.push({hz,tap,stroll:stroll.d,sprint:sprint.d,ninety,stop:stop.d,settle,jog:jog.d,overrun})
}
for(const name of ['sprint','stop','jog','overrun']){
 const f=cases.map(c=>c[name])
 assert.ok(Math.max(...f)-Math.min(...f)<.00016)
}
console.table(cases)
const root='test/output/sg-gait/'
mkdirSync(root,{recursive:true})
writeFileSync(root+'velocity.json',JSON.stringify(cases,null,2))

