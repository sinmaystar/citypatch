// Test a 60 Hz ground-following camera, both ways, independent of rendering.
import assert from 'node:assert/strict'
import {stepEye} from '../cities/singapore/streets/step-eye.js'
const dt=1/60,close=(a,b)=>assert(Math.abs(a-b)<1e-5,String(a)+' != '+String(b))
const make=()=>({p:{x:0,y:0,z:0},sg:{},t:0})
const walk=(g,dy,move=.113,instant=false)=>{
 g.p.y+=dy;g.p.z+=move;g.t+=dt
 return stepEye(g,dt,instant)
}
let peak=0,frames=0
for(const dir of [-1,1]){
 const g=make()
 close(walk(g,0),0)
 close(walk(g,dir*.16),dir*-.12)
 close(stepEye(g,0),dir*-.12)
 for(let j=1;j<=3;j++)close(walk(g,0),dir*-.04*(3-j))
 let y=g.p.y
 for(let j=0;j<114;j++){
   const offset=walk(g,j%2?0:.164*dir)
   const next=g.p.y+offset
   assert((next-y)*dir>=-1e-6)
   assert((next-y)*dir<=.0821)
   peak=Math.max(peak,Math.abs(offset))
   y=next;frames++
 }
 for(let j=0;j<6;j++)walk(g,0)
 close(walk(g,0),0)
}
for(const state of [{air:true},{mount:{}},{swim:true},{jumpWait:.08},{motion:{smoothSteps:false}}]){
 const g=make()
 walk(g,0);walk(g,.177)
 Object.assign(g,state)
 close(walk(g,.19),0)
}
{
 const g=make()
 for(const dy of [.011,.075,.24,-.239,-.036])close(walk(g,dy),0)
 close(walk(g,.19,.859),0)
 close(walk(g,.191,0),0)
 close(walk(g,.16,.21,true),0)
 for(let i=0;i<14;i++)assert(Math.abs(walk(g,.2,.25))<=.202)
}
console.log({frames,peak})

