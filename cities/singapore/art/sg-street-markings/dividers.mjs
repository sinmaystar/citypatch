// Estimate the kerb correction only for individually-mapped, adjacent
// one-way carriageways. Each offset gives way to the opposing lanes in
// proportion to its share of the overlapping envelope. Source centrelines
// and the kerb used by bus stops and property entrances remain unchanged.
import {Singapore} from '../../map/data.js'
import {gunzipSync,gzipSync} from 'node:zlib'
import {writeFileSync,readFileSync} from 'node:fs'
import {installLaneSurvey,laneCount} from '../../streets/survey.js'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
installLaneSurvey(sg)
const raw=new Uint8Array(sg.ways.length)
const {min,max,abs,hypot,floor,ceil,round}=Math
const bins=new Map()
let accepted=0,corners=0,minWidth=10
const ok=f=>f.type<=18&&(f.flags&4)&&!(f.flags&3)&&laneCount(f)>1
const coord=(x,z)=>floor(x/48)+floor(z/48)*4096
for(const f of sg.ways){
 if(!ok(f))continue
 const a=f.pts
 for(let i=2;i<a.length;i+=2){
   const x=a[i-2],z=a[i-1],dx=a[i]-x,dz=a[i+1]-z,d=hypot(dx,dz)
   if(d<.002)continue
   const row={x,z,fx:dx/d,fz:dz/d,d,f,touch:0}
   for(let u=floor((min(x,a[i])-22)/48);u<=floor((max(x,a[i])+22)/48);u++)
   for(let v=floor((min(z,a[i+1])-22)/48);v<=floor((max(z,a[i+1])+22)/48);v++){
     const k=u+v*4096
     if(!bins.has(k))bins.set(k,[])
     bins.get(k).push(row)
   }
 }
}
const severe=[]
for(const f of sg.ways){
 if(!ok(f))continue
 const a=f.pts,limits=[]
 let span=0
 for(let i=2;i<a.length;i+=2){
    const ux=a[i]-a[i-2],uz=a[i+1]-a[i-1],d=hypot(ux,uz)
    if(!d)continue
    const count=max(2,ceil(d/4))
    for(let j=0;j<count;j++){
       const t=(j+.5)/count,dx=ux/d,dz=uz/d
       const x=a[i-2]+t*ux,z=a[i-1]+t*uz
       const group=bins.get(coord(x,z))
       let best
       for(const q of group){
         if(q.f===f||q.f.name!==f.name||q.f.type!==f.type)continue
         const align=dx*q.fx+dz*q.fz
         if(align>-.967)continue
         const rx=x-q.x,rz=z-q.z
         const s=rx*q.fx+rz*q.fz
         if(s<-.67||s>q.d+.67)continue
         const separation=rz*q.fx-rx*q.fz
         const above=(f.h+q.f.h)*.5-separation
         if(separation<3.2||above<-.12)continue
         if(separation<(laneCount(f)+laneCount(q.f))*.895)continue
         const need=(above+.35)*f.h/(f.h+q.f.h)
         if(!best||best.need<need)best={need,q,separation}
       }
       if(best)limits.push({weight:d/count,...best})
       span+=d/count
    }
 }
 const support=limits.reduce((a,b)=>a+b.weight,0)
 if(support<min(span*.45,5.5))continue
 limits.sort((a,b)=>b.need-a.need)
 const q=limits[min(floor(limits.length*.065),1)]
 const n=laneCount(f),cap=f.h-n*2.58
 if(cap<.2)continue
 const shift=min(q.need,cap)
 if(shift>.13){
   raw[f.laneKey]=max(1,round(32*shift))
   accepted++
   minWidth=min(minWidth,(f.h-shift)/n)
   if(q.need>cap+.31){corners++;severe.push([f.laneKey,f.name,q.q.f.laneKey,+(q.need-cap).toFixed(1)])}
 }
}
if(process.env.WRITE)writeFileSync(new URL('./dividers.json',import.meta.url),JSON.stringify({ways:raw.length,bytes:gzipSync(raw).toString('base64')})+'\n')
console.log({accepted,corners,minWidth,hill:[238181,238239,238259,238266].map(i=>raw[i]/32),bytes:gzipSync(raw).length})
if(process.env.TRACE)console.log(severe.slice(0,10))

