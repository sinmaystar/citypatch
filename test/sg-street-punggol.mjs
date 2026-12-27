import {Singapore} from '../cities/singapore/map/data.js'
import {strict as assert} from 'node:assert'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {reserveSigns} from '../cities/singapore/places/punggol/punggol-signs.js'
import {P,linkBanks,landing,D,H,stairY,stairU,lower,edge} from '../cities/singapore/places/punggol/punggol-plan.js'
const {min,max,abs,hypot,ceil}=Math
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
linkBanks(sg)
reserveSigns(sg)
const summary=[]
let bad=0
function section(name,points,lanes=[-.327,0,.327]){
  let count=0,hits=0,worst=0,steep=0,headroom=Infinity,first
  for(const r of lanes){
    let y=points[0][1]
    for(let i=1;i<points.length;i++){
      const [a,g,c]=points[i-1],[b,h,d]=points[i],u=b-a,v=d-c,l=hypot(u,v),n=ceil(l/.044)
      for(let j=0;j<=n;j++){
        const [x,target,z]=P(a+u*j/n-r*v/l,g+(h-g)*j/n,c+v*j/n+r*u/l)
        const q={x,z}
        const s=sg.ground(x,z,y+.28)
        const head=(sg.soffit(x,z,s)??Infinity)-s
        const failed=sg.push(q,s,.342,1.738,.276)||head<1.85||s<.641||abs(s-y)>.201||abs(s-target)>.24
        if(failed){hits++;first??={name,prev:y,s,target,r,head,at:P.at(x,z),after:P.at(q.x,q.z)}}
        count++;headroom=min(headroom,head)
        steep=max(steep,abs(s-y));worst=max(worst,abs(s-target));y=s
      }
    }
  }
  bad+=hits
  if(first)console.log('Obstruction',first)
  summary.push({name,count,hits,steep:+steep.toFixed(4),worst:+worst.toFixed(4),headroom:+headroom.toFixed(4)})
}
const path=[[-6,H,-6],[0,H,-4.16],...[...Array(101)].map((_,i)=>[0,landing(D*i/100),D*i/100]),[0,H,D+2.23]]
for(const rev of [false,true]){
  const direction=rev?'reverse':'forward'
  const run=(name,q,lanes)=>section(direction+' '+name,rev?q.reverse():q,lanes)
  run('bridge',path.slice(1),[-.871,-.541,0,.577,.881])
  run('underpass',Array.from({length:80},(_,i)=>[i*.532-20,1.076,lower(i*.532-20)]),[-.813,-.408,0,.459,.781])
  run('stair',[...[...Array(145)].map((_,i)=>{const v=33.86+i*.1;return[stairU(v),stairY(v),v]}),[4.43,H,50.69],[0,H,D]],[-.436,0,.412])
  for(const i of [37872,37873]){
     const f=sg.ways[i],points=[]
     for(let j=0;j<f.pts.length;j+=2){
       const [u,v]=P.at(f.pts[j],f.pts[j+1])
       points.push([u,H,v])
     }
     run('fork '+i,points)
  }
}
console.table(summary)
const limits=[Infinity,-Infinity]
let maximum=0,minDepth=99
for(let i=0;i<1401;i++){
 const u=-40+i*.057
 const [x,,z]=P(u,0,(edge(u,true)+edge(u,false))/2)
 minDepth=min(minDepth,sg.water(x,z)-sg.land(x,z))
 for(const n of [true,false]){
    const v=edge(u,n)
    const [x,,z]=P(u,0,v)
    const residual=sg.land(x,z)
    limits[0]=min(limits[0],residual);limits[1]=max(limits[1],residual)
 }
}
for(let z=-15240;z<=-14973;z+=2)for(let x=2328;x<=2592;x+=2){
 for(const [a,b] of [[x-.0001,z],[x,z-.0001]]){
    maximum=max(maximum,abs(sg.land(x,z)-sg.land(a,b)))
 }
}
console.log({headroom:min(...summary.map(q=>q.headroom)),samples:summary.reduce((s,q)=>s+q.count,0),maxGap:maximum,limits,minDepth})
assert.equal(bad,0)
assert.ok(maximum<.002)
assert.ok(minDepth>1.13)

// QA both edges and centre along nearby road surfaces. The new public walk
// should not alter bus or taxi tyre contact on Punggol North Avenue.
let sampled=0,shift=0
for(const f of sg.ways)if(f.type<=19&&f.left<2592&&f.right>2336&&f.bottom> -15232&&f.top< -14976){
 for(let i=2;i<f.pts.length;i+=2){
   const U=f.pts[i-2],V=f.pts[i-1],dx=f.pts[i]-U,dz=f.pts[i+1]-V,d=hypot(dx,dz)
   if(!d)continue
   const n=ceil(d/.19)
   for(let t=0;t<=n;t++)for(const s of [-1,0,1]){
      const q=s*f.h*.5/d,x=U+dx*t/n+dz*q,z=V+dz*t/n-dx*q
      if(x>2592||x<2336||z< -15232||z> -14976)continue
      shift=max(shift,abs(sg.land(x,z)-sg.bare(x,z)));sampled++
   }
 }
}
console.log({sampled,shift})
assert.ok(shift<.002&&sampled>2000)

