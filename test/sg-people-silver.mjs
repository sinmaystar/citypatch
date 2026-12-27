// Measure the service tray and cup against actual hand vertices. Every
// number is in metres in the tray or cup coordinate frame.
import {Matrix4,Vector3} from 'three'
import {pose,swatches} from '../cities/singapore/people/people-pose.js'
import {walkMesh} from '../src/models/people/model.js'
import {hotelPeople} from '../cities/singapore/people/people-raffles.js'
import {hotelPoint} from '../cities/singapore/places/heritage/raffles-plan.js'
import assert from 'node:assert/strict'
const g={p:{...hotelPoint(0,-13),y:2.568},t:0}
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const citizen=(style,r)=>({style,palette:swatches(style,r),rhythm:r()*6.28,phase:r(),speed:0,panic:0,attention:0,check:0,glance:0,chat:0,slopeX:0,slopeZ:0})
const lobby=hotelPeople(g,{},citizen,rng,(p,d)=>{p.phase=(p.phase+d*.915)%1})
lobby.update(0)
const F=new Float32Array(260),matrices=Array.from({length:14},()=>new Matrix4())
const temp=new Vector3(),origin=new Matrix4()
const {hypot,min,max}=Math
let reach=0,penetration=0
const curve=Array.from({length:11},(_,i)=>{
   const a=Math.PI*i/10
   return [.037+.024*Math.sin(a)+.007*Math.cos(a),.042+.022*Math.cos(a)]
})
function distance(x,y,z){
   let d=1
   for(let i=1;i<=10;i++){
      const [u,v]=curve[i-1],a=curve[i][0]-u,b=curve[i][1]-v
      const t=Math.min(1,Math.max(0,((x-u)*a+(y-v)*b)/(a*a+b*b)))
      const dx=x-u-a*t,dy=y-v-b*t
      d=min(d,dx*dx+dy*dy)
   }
   return Math.sqrt(d+z*z)-.0046
}
for(const w of lobby.guests){
 if(!w.cup&&w.role!=='waiter')continue
 const {position:p,jointID:j,swatch:s}=walkMesh(w.style).attributes
 const pts=[]
 for(let k=0;k<p.count;k++){
   const joint=j.getX(k)
   if(s.getX(k)===1&&(w.cup?joint===13:joint===11||joint===10))pts.push([joint,k])
 }
 let largest=-9,smallest=9,tooDeep=0,count=0,nearMin=1e9
 for(let i=0;i<325;i++){
    g.t+=1/30;lobby.update(1/30)
    pose(F,0,w,g.t)
    assert.ok(F.every(Number.isFinite))
    for(let j=0;j<14;j++)matrices[j].fromArray(F,j*16)
    origin.copy(matrices[12]).invert()
    for(const j of [10,11,13])matrices[j].premultiply(origin)
    let highest=[-1,-1],gap=9,intersect=0,near=0
    for(const [joint,k] of pts){
       const {x,y,z}=temp.fromBufferAttribute(p,k).applyMatrix4(matrices[joint])
       if(w.cup){
           const body=hypot(x,z)-(.02+min(.027,max(0,y*.446)))
           const handle=distance(x,y,z)
           gap=min(gap,handle)
           if(y>=.004&&y<.076&&body<0)intersect=max(intersect,-body)
           if(handle<.005)near++
       }else if(x*x+z*z<.193**2){
          highest[joint-10]=max(y,highest[joint-10])
          if(y>-.006)near++
       }
    }
    if(process.argv.includes('--trace')&&i%10===0&&w===lobby.guests[0])console.log(((g.t+w.cue*1.182)%10.19).toFixed(3),gap.toFixed(4),intersect.toFixed(4),near)
    if(process.argv.includes('--trace')&&i%10===0&&w===lobby.guests[16])console.log(w.phase.toFixed(2),highest.map(q=>Math.round(q*10000)))
    if(w.cup){smallest=min(smallest,gap);largest=max(largest,gap);tooDeep=max(tooDeep,intersect)}
    else{
      smallest=min(smallest,...highest);largest=max(largest,...highest)
      reach=max(reach,-min(...highest));penetration=max(penetration,...highest)
    }
    nearMin=min(nearMin,near);count+=near
 }
 console.log(w.role,{smallest,largest,tooDeep,avg:Math.round(count/325),nearMin})
 assert.ok(nearMin>=15)
 if(w.cup)assert.ok(smallest>-.0021&&largest<.0012&&tooDeep<.00065)
}
console.log({reach,penetration})
assert.ok(reach<.002&&penetration<.00165)
