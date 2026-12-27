// Verify the exported plant sheets independently of the game.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canopyShading} from '../cities/singapore/places/heritage/raffles-planters.js'
const buf=gunzipSync(readFileSync(new URL('../cities/singapore/art/sg-heritage/raffles.gz',import.meta.url)))
let ptr=buf.indexOf(10)+1
const meta=JSON.parse(buf.subarray(0,ptr).toString())
const yaw=.976
const X=-.23*Math.cos(yaw)-33.408*Math.sin(yaw)
const Z=.23*Math.sin(yaw)-33.408*Math.cos(yaw)
const c=Math.cos(yaw-.014),s=Math.sin(yaw-.014)
const urns=[-3.926,3.926].flatMap(x=>[-10.761,10.713].map(b=>({x,b,n:0,r:0,top:0})))
let paired=0,lowTips=0
for(const [level,n,tri] of meta.batches){
 const size=n<65536?2:4
 if(level!==4){ptr+=n*6+tri*(3*size+4);continue}
 const [x,y,z]=meta.microOrigin
 const p=[]
 for(let i=0;i<n;i++){
   const pos=[x+buf.readInt16LE(ptr)*.001,y+buf.readInt16LE(ptr+2)*.001,z+buf.readInt16LE(ptr+4)*.001]
   p.push(pos);ptr+=6
   const dx=pos[0]-X,dz=pos[2]-Z,u=c*dx-s*dz,v=s*dx+c*dz
   const pot=urns.find(q=>Math.abs(q.x-u)<.9&&Math.abs(q.b-v)<.9)
   assert.ok(pot,'Unexpected off-axis leaf '+[u,v])
   // Stay outside the inner vertical face of the water tank. The
   // lip and deck below the plant are both kept at their old positions.
   assert.ok(Math.abs(v)>9.916||Math.abs(u)>4.011)
   assert.ok(pos[1]>11.102)
   // Report drooping leaves below the lower bead of the urn.
   if(Math.round(1000*(pos[1]-11.102))<835)lowTips++
   pot.n++;pot.r=Math.max(pot.r,Math.hypot(u-pot.x,v-pot.b))
   pot.top=Math.max(pot.top,pos[1]-11.102)
 }
 const vi=new Uint32Array(tri*3),rgb=new Uint8Array(tri*9),norm=new Int8Array(tri*9)
 const intensity=Array.from({length:256},(_,i)=>Math.round(255*(i<11?i/3294.6:((i/255+.055)/1.055)**2.4)))
 for(let i=0;i<tri;i++){
    const points=[]
    for(let j=0;j<3;j++){
       const v=vi[i*3+j]=buf.readUIntLE(ptr,size)
       points.push(p[v]);ptr+=size
    }
    assert.equal(buf[ptr+3],19)
    const [a,b,d]=points,v=a.map((r,l)=>b[l]-r),w=a.map((r,l)=>d[l]-r)
    const normal=[0,1,2].map(j=>v[(j+1)%3]*w[(j+2)%3]-v[(j+2)%3]*w[(j+1)%3])
    const h=Math.hypot(...normal)
    for(let j=0;j<9;j++){
       rgb[9*i+j]=intensity[buf[ptr+(j%3)]]
       norm[9*i+j]=Math.round(127*normal[j%3]/(h||1))
    }
    ptr+=4
 }
 canopyShading(vi,norm,rgb,n)
 let bad=0
 for(let i=0;i<tri*3-5;i+=3){
   if(vi[i]!==vi[i+5]||vi[i+1]!==vi[i+4]||vi[i+2]!==vi[i+3])continue
   for(let k=0;k<3;k++){
      const u=(i+k)*3,v=(i+5-k)*3
      const len=Math.hypot(norm[u],norm[u+1],norm[u+2])
      if(len<119)bad++
      for(let j=0;j<3;j++)assert.equal(Math.abs(norm[u+j]+norm[v+j]),0)
   }
   paired++;i+=3
 }
 console.log({paired,bad,lowTips,urns})
 assert.equal(bad,0)
}
assert.equal(paired,4*136*110)
for(const urn of urns)assert(urn.n>10000&&urn.r<.92&&urn.top>1.69&&urn.top<2.18)
assert.equal(ptr,buf.length)
