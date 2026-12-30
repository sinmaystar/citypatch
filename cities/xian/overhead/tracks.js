import {rectangle,local,position} from './survey.js'
import {separateTracks} from '../railway/separation.js'
import {curveTracks} from '../railway/curves.js'
import {turnouts} from '../railway/turnouts.js'
import {classifyTracks} from './routes.js'

const {min,max,abs,ceil,hypot}=Math

function section(site,rails,u,extra=2){
  const out=[]
  for(const f of rails){
    const p=f.pts
    for(let i=2;i<p.length;i+=2){
      const [a,b]=local(site,p[i-2],p[i-1]),[c,d]=local(site,p[i],p[i+1])
      if((a<u)===(c<u)||abs(b-d)>abs(c-a))continue
      const v=b+(u-a)*(d-b)/(c-a)
      if(abs(v)<site.d*.5+extra&&!out.some(z=>abs(z-v)<.76))out.push(v)
    }
  }
  return out.sort((a,b)=>a-b)
}

function edge(site,pts){
  const box=rectangle({pts})
  const [u,v]=local(site,box.x,box.z)
  return {u,v,w:box.w,d:box.d}
}

function fit(site,rails){
  const raw=section(site,rails,0)
  if(raw.length!==2)throw Error('Unexpected through tracks at '+site.id)
  const a=section(site,rails,-.39*site.w),b=section(site,rails,.39*site.w)
  const centers=raw.map((z,i)=>a.length===2&&b.length===2?(a[i]+z+b[i])/3:z)
  const small=site.line===0,gap=small?1.24:1.65
  const platforms=(site.survey??[]).map(p=>edge(site,p)).sort((a,b)=>a.v-b.v)
  const measured=platforms.length&&platforms[0].d>.9
  const island=platforms.length?platforms.length===1:centers[1]-centers[0]>(small?5:7)
  const junction=site.id===142037
  const far=site.d/2-.52
  // The two central roads at Junzhuang belong to a reserved branch.
  // Keep its track bed between the islands and the through pair outside.
  if(junction){
    centers[0]=platforms[0].v-platforms[0].d*.5-gap
    centers[1]=platforms[1].v+platforms[1].d*.5+gap
  }else if(measured){
    if(island){
      const {v,d}=platforms[0]
      centers[0]=v-d*.5-gap
      centers[1]=v+d*.5+gap
    }else{
      centers[0]=platforms[0].v+platforms[0].d*.5+gap
      centers[1]=platforms[1].v-platforms[1].d*.5-gap
    }
  }
  const minSpan=small?2.83:3.68
  const v=(centers[0]+centers[1])*.5
  const r=max(minSpan,centers[1]-centers[0])*.5
  const margin=max(0,far-gap-r)
  const mid=max(-margin,min(margin,v))
  centers[0]=mid-r;centers[1]=mid+r
  // Keep the end columns clear of the shuttle's swept envelope.
  const marginAtEnd=small?.947:.62
  site.d=max(site.d,2*(abs(mid)+r+gap+marginAtEnd))
  const stops=site.platforms=[]
  const width=site.w-1.16
  // A few OSM platform ways describe only the shelter. Keep their
  // transverse position but allow all six cars to open their doors.
  // At Chuangxingang board just east of the scissors crossover.
  const usable=small?18:111.6
  const target=site.id===-501?6.63:platforms.reduce((a,p)=>a+p.u,0)/max(1,platforms.length)
  const centre=max((usable-width)/2,min((width-usable)/2,target))
  site.halt=centre
  function add(i,lo,hi,left,right){
    const surveyed=platforms[i]
    const w=min(width,max(usable,surveyed?.w??width*(small?.9:.88)))
    const extra=(w-usable)*.5
    const desired=max(centre-extra,min(centre+extra,surveyed?.u??0))
    const u=max((w-width)/2,min((width-w)/2,desired))
    if(hi-lo<1.22)throw Error('Narrow boarding edge '+site.id)
    stops.push({u,w,v:(lo+hi)*.5,d:hi-lo,left,right})
  }
  if(junction){
    const branch=section(site,site.sidings,0)
    if(branch.length!==2)throw Error('Junzhuang branch tracks')
    site.branch=branch
    add(0,centers[0]+gap,branch[0]-gap,true,true)
    add(1,branch[1]+gap,centers[1]-gap,true,true)
  }else if(island)add(0,centers[0]+gap,centers[1]-gap,true,true)
  else{
    const x=centers[0]-gap,z=centers[1]+gap
    add(0,max(-far,measured?x-platforms[0].d:-far),x,false,true)
    add(1,z,min(far,measured?z+platforms[1].d:far),true,false)
  }
  site.center=centers
  return raw
}

// The source sometimes gives just the centre and two points outside the
// station. Snap only this stopping length to the measured boarding edges,
// then fade the lateral adjustment back to the survey over the approaches.
// Do this before longitudinal profiles, line bins and paving are built.
function divider(q,rails,raw){
  const span=ceil((q.w*.5+123)/6)
  const row=[]
  for(let i=-span;i<=span;i++){
    const points=section(q,rails,i*6,45)
    const [a,b]=points.length===2?points:raw
    row.push((a+b)*.5)
  }
  return u=>{
    const p=u/6+span,i=Math.floor(p)
    return row[i]+(row[i+1]-row[i])*(p-i)
  }
}

// On the east curve of Shidai Guangchang the survey leaves 67 m between
// points. Blending a straight line into the stop over only part of that
// chord creates a second, reverse bend. Fit a tangent parabola to the
// first two offsets from the straight boarding edge, then rejoin the main.
function eastCurve(site,f){
  const samples=[]
  for(let i=0;i<f.pts.length;i+=2){
    const [u,v]=local(site,f.pts[i],f.pts[i+1])
    if(u>24&&u<145&&abs(v)<72)samples.push([u,v])
  }
  samples.sort((a,b)=>a[0]-b[0])
  if(samples.length!==3)return
  const [[a,r],[b,s],[c,t]]=samples
  const centre=site.center[r<0?0:1]
  const ratio=Math.sqrt((centre-r)/(centre-s))
  const start=max(site.platforms[0].w*.5,(a-ratio*b)/(1-ratio))
  const k=(s-centre)/(b-start)**2
  return u=>{
    if(u<=b)return centre+k*max(0,u-start)**2
    const l=c-b,v=(u-b)/l
    return s+v*(t-s)+v*(1-v)**2*(2*k*(b-start)*l-(t-s))
  }
}

function align(site,f,middle,centers){
  // Tight turns on the short guideway often begin within 60 m of a stop.
  const run=site.line?115:43
  const bend=site.id===137883?eastCurve(site,f):null
  const out=[],p=f.pts,reach=site.w*.5+run+5
  function sample(x,z){
    const [u,v]=local(site,x,z)
    if(bend&&u>=0&&u<133&&abs(v)<70){
      out.push(...position(site,u,bend(u)))
      return
    }
    if(abs(u)>=reach||abs(v)>site.d*.5+43){out.push(x,z);return}
    const slot=v<middle(u)?0:1
    // Match both arms of the scissors at Chuangxingang to the same
    // approach. End the transition before the depot branch.
    const t=site.id===-501&&u<0?min(1,max(0,(129+u)/74)):min(1,(reach-abs(u))/run)
    const lateral=v+(centers[slot]-v)*t*t*(3-2*t)
    out.push(...position(site,u,lateral))
  }
  sample(p[0],p[1])
  for(let i=2;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z
    const [a]=local(site,x,z),[b]=local(site,x+dx,z+dz)
    const n=ceil(hypot(dx,dz)/(bend&&a+b>0&&a+b<280?4.1:9))
    for(let k=1;k<n;k++){
      const u=a+(b-a)*k/n
      if(abs(u)<reach+8||bend&&u>0&&u<140)sample(x+dx*k/n,z+dz*k/n)
    }
    sample(p[i],p[i+1])
  }
  const a=f.pts=Float32Array.from(out)
  f.left=f.right=a[0];f.top=f.bottom=a[1]
  for(let i=2;i<a.length;i+=2){
    f.left=min(f.left,a[i]);f.right=max(f.right,a[i])
    f.top=min(f.top,a[i+1]);f.bottom=max(f.bottom,a[i+1])
  }
}

export function alignTracks(data){
  const exposed=data.ways.filter(f=>f.type===22&&!(f.flags&2))
  classifyTracks(exposed)
  const rails=exposed.filter(f=>f.flags&1||f.rapid===14)
  for(const q of data.overhead.sites){
    if(q.line<0)continue
    const nearby=rails.filter(f=>f.right>q.f.left-172&&f.left<q.f.right+172&&
      f.bottom>q.f.top-172&&f.top<q.f.bottom+172)
    const main=nearby.filter(f=>f.name===q.route)
    q.sidings=q.id===142037?nearby.filter(f=>f.name?.indexOf(q.route)===0&&f.name!==q.route):[]
    const raw=fit(q,main)
    const mid=divider(q,main,raw)
    for(const f of main)align(q,f,mid,q.center)
    if(q.id===70){
      // A facing crossover starts 112 m east of Qinhanxincheng.
      for(const f of nearby)if(!f.name)align(q,f,mid,q.center)
    }
    if(q.branch){
      const split=divider(q,q.sidings,q.branch)
      for(const f of q.sidings)align(q,f,split,q.branch)
    }
    q.rails=[...main,...q.sidings]
    for(const f of q.rails)(f.stops??=[]).push(q)
  }
  curveTracks(exposed)
  separateTracks(exposed,data.ways)
  data.turnouts=turnouts(rails)
}
