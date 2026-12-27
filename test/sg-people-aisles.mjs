// Long-running numerical regression on the walking lines. The paired
// browser test samples the actual gallery floor and solid clearances.
import {avenuePeople} from '../cities/singapore/people/people-avenue.js'
import assert from 'node:assert/strict'
const generator=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function project(hz){
  const sg={ground:()=>2.123,push:()=>false,peopleAnchors:[],weather:{night:0,hour:12}}
  const g={t:0,p:{x:-2968,y:2.123,z:-2104}}
  const club=avenuePeople(g,sg,(style,r)=>{for(let j=0;j<13;j++)r();return {style,attention:0}},generator,()=>{})
  club.update(0,[])
  const crew=club.guests.map((p,i)=>({p,i,initial:p.s,start:p.x,rest:0,wait:0,turns:0,step:0,total:0}))
  const dt=1/hz,hyp=Math.hypot
  let min=10,worst,clash=0,max=0,fast
  for(let k=0;k<Math.floor(710*hz);k++){
    for(const a of crew){a.x=a.p.x;a.z=a.p.z;a.d=a.p.flip}
    g.t+=dt
    club.update(dt,[])
    for(const {p,i} of crew){
       if(!p.route)continue
       const a=crew[i],v=hyp(a.x-p.x,a.z-p.z)/dt
       if(v>max){max=v;fast={i,k}}
       if(a.d!==p.flip)a.turns++
       a.total+=v*dt
       a.rest=v<.029?a.rest+dt:0
       if(a.rest>a.wait){
          a.wait=a.rest;a.x0=p.x;a.z0=p.z;a.dir=p.flip
          let q=10
          for(const w of crew)if(w!==a){
             const d=hyp(p.x-w.p.x,p.z-w.p.z)
             if(d<q){
                q=d;a.near=w.i;a.dx=w.p.x-p.x;a.dz=w.p.z-p.z
             }
          }
       }
       for(let j=i+1;j<crew.length;j++){
          const b=crew[j].p,d=hypot2(p,b)
          if(d>=min*min&&d>.519*.519)continue
          if(d<min*min){
             min=Math.sqrt(d);worst={i,j,k,x:p.x,z:p.z,s:p.s,b:b.s,pos:[b.x,b.z],offset:[p.offset,b.offset]}
          }
          if(d<.519*.519)clash++
       }
    }
  }
  const stuck=crew.filter(a=>a.wait>4.71)
  for(const a of stuck)console.log('blocked',a.i,a.wait.toFixed(2),a.turns,a.total.toFixed(1),a.x0,a.z0,a.dir,a.near,a.dx.toFixed(3),a.dz.toFixed(3))
  console.log({hz,clash,min,worst,max,fast,n:stuck.length})
  if(process.argv.includes('--strict')){
     assert.equal(clash,0);assert.equal(stuck.length,0);assert.ok(max<3.76)
  }
}
function hypot2(p,q){return (p.x-q.x)**2+(p.z-q.z)**2}
for(const hz of process.argv.includes('--strict')?[16,30,60]:[25])project(hz)

