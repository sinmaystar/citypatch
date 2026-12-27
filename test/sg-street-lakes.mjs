// Map-derived grade and bank walk audits, independent of the renderer.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Singapore,X,Z,W,H} from '../cities/singapore/map/data.js'
import {installBoardwalks} from '../cities/singapore/streets/boardwalk.js'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const b=installBoardwalks(sg)
const {max,min,abs,hypot,ceil,round}=Math
const count={paths:b.ways.length,pontoons:b.closed.length,walk:0,wet:0,sills:0,lakes:0},issues=new Map(),worst={step:0,deck:0,projection:0}
function fail(label,msg){
  let r=issues.get(label)
  if(!r)issues.set(label,r={n:0,first:msg})
  r.n++
}
for(const lake of sg.lakes){
 if(!lake.y)continue
 count.lakes++
 for(const [a,b,z] of lake.rows){
    for(let x=a;x<b;x+=8){
       if(sg.water(x,z)!==lake.y)fail('stage '+lake.name,[x,z,sg.water(x,z),lake.y])
       count.wet++
    }
 }
}
for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){
   const k=i+j*W
   if(sg.classes[k])continue
   const m=sg.waterHeights[sg.waterPages[k>>8]+(k&255)]
   if(!m)continue
   for(const s of [k+1,k-1,k-W,k+W]){
     const a=sg.waterHeights[sg.waterPages[s>>8]+(s&255)]
     if(!sg.classes[s]&&a!==m)fail('spill',[i,j,m,a])
     if(sg.classes[s]){
       const h=sg.sample(s)
       if(h<m*.5-.001)fail('shore',[X+i*8,Z+j*8,m,h])
       count.sills++
     }
   }
}
let length=0
for(const w of b.ways){
 length+=w.length
 const road=w.f,id=sg.ways.indexOf(w.f)
 let last
 for(let j=1;j<w.points.length;j++){
    const A=w.points[j-1],B=w.points[j],samples=ceil((B.s-A.s)/.142)
    for(let m=0;m<samples;m++){
       const t=m/samples,x=A.x+(B.x-A.x)*t,z=A.z+(B.z-A.z)*t,y=A.y+(B.y-A.y)*t
       const pose={x,z},q=[id,w.style,+x.toFixed(2),+z.toFixed(2),+y.toFixed(2)]
       const surface=sg.surface(x,z,(last??y)+.421)
       const delta=abs(surface-y),projection=abs(road.civicY(x,z)-y)
       worst.deck=max(worst.deck,delta);worst.projection=max(worst.projection,projection)
       if(projection>.025)fail('centreline '+w.style,q.concat(projection))
       if(delta>.169)fail('surface '+w.style,q.concat(surface))
       if(last!==undefined){
          worst.step=max(worst.step,abs(last-surface))
          if(abs(last-surface)>.21)fail('rise '+w.style,q.concat(surface,last))
       }
       if(sg.push(pose,y,.316,1.76,.32))fail('blocked '+w.style,q.concat(sg.inside(x,z)?.name||'wall'))
       count.walk++;last=surface
    }
 }
}
assert.equal(b.ramps.length,2)
for(const r of b.ramps)for(const s of [-.261,0,.261]){
  let last
  for(let t=-1.6;t<r.end+1.8;t+=.087){
    const x=r.x+r.fx*t+s*r.fz,z=r.z+r.fz*t-s*r.fx
    const h=sg.surface(x,z,(last??r.profile(0))+.44)
    if(h<sg.land(x,z)-.002||last!=null&&abs(h-last)>.18||sg.push({x,z},h,.324,1.743,.34))
      fail('dock '+r.x,[x,z,h,last])
    count.walk++;last=h
  }
}
console.log({count,metres:round(length),worst})
for(const [label,data] of issues)console.log(label,JSON.stringify(data))
assert.equal(count.lakes,9)
assert.equal(issues.size,0)
