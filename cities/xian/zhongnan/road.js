import {fillets} from './bends.js'
import {index,key} from '../../../src/engine/survey/data.js'
import {kerbSection} from '../../../src/engine/survey/kerbs.js'
import {profile} from '../geo/ribbon.js'
import {blend} from '../geo/grade.js'

const {abs,atan2,ceil,floor,hypot,min,max,sqrt}=Math
const cell=(x,z)=>key(floor(x/64),floor(z/64))

function joinedWays(data){
  const result=[]
  let x=2208.5,z=26702.875
  while(x!==2724||z!==29674.625){
    const f=data.lines.get(cell(x,z)).find(f=>f.type===18&&f.pts[0]===x&&f.pts[1]===z)
    if(!f||result.includes(f))throw Error('Interrupted Nanwutai road at '+x+','+z)
    result.push(f)
    x=f.pts.at(-2)
    z=f.pts.at(-1)
  }
  return result
}

function align(ways){
  const legs=[]
  let length=0
  for(const f of ways){
    const p=f.pts
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],a=p[i],b=p[i+1],d=hypot(a-x,b-z)
      const n=ceil(d/kerbSection)
      legs.push({f,x,z,i,ux:(a-x)/d,uz:(b-z)/d,d,step:d/n,n,length,
        left:min(x,a),right:max(x,a),top:min(z,b),bottom:max(z,b)})
      length+=d
    }
  }
  // Reduce the pitch through a tight turn. Its inside tyre crosses
  // the bisector several metres before the vehicle centre reaches it.
  for(let i=1;i<legs.length;i++){
    const a=legs[i-1],b=legs[i]
    const turn=abs(a.ux*b.uz-a.uz*b.ux)/(1+a.ux*b.ux+a.uz*b.uz)
    a.exit=b.entry=min(18,turn*3.46)
  }
  return legs
}

// Filter along the road, never across the intervening valley or the
// next hairpin. Pin the two junctions and the top parking court.
function levels(data,legs,start,end,beside,share=102,reverse=false){
  const last=legs.at(-1),length=last.length+last.d
  const points=[],fixed=[0]
  for(const leg of legs){
    leg.offset=points.length
    const {x,z,ux,uz,step,n,d}=leg
    if(!beside&&(x===1837.625&&z===27698.5||x===1442.5&&z===28809))fixed.push(points.length)
    for(let i=0;i<n;i++){
      const s=leg.length+step*i,raw=data.grade(x+ux*i*step,z+uz*i*step)+.065
      const limit=!beside&&s<8650?.151:.224
      const offset=reverse?length-s:s
      const fade=(offset-share)/min(54,share*1.5)
      const next=fade<1?beside?.(x+ux*i*step,z+uz*i*step):null
      const low=max(i*step,leg.entry??0),high=min((i+1)*step,d-(leg.exit??0))
      // Keep the two arms of the narrow Y junction level until their
      // inside tyres have left the overlap.
      const fork=leg.f.type===19&&hypot(x+ux*i*step-1777.125,z+uz*i*step-27974.25)<4.55
      const allowed=fork||leg===last&&!beside?0:max(0,high-low)*limit
      points.push({s,raw:next==null?raw:blend(next,raw,fade),pinned:beside&&offset<share+7,change:allowed})
    }
  }
  fixed.push(points.length)
  points.push({s:last.length+last.d,raw:end,change:0})
  const h=points.map(({s,raw,pinned},i)=>{
    if(pinned)return raw
    let sum=raw,w=1
    for(const dir of [-1,1]){
      for(let j=i+dir;j>=0&&j<points.length;j+=dir){
        const t=abs(points[j].s-s)/106
        if(t>=1)break
        const weight=(1-t*t)**2
        sum+=weight*points[j].raw
        w+=weight
      }
    }
    return sum/w
  })
  const bound=(i,j)=>{
    const slack=points[min(i,j)].change
    h[i]=max(h[j]-slack,min(h[j]+slack,h[i]))
  }
  h[0]=start
  for(let k=1;k<fixed.length;k++){
    const a=fixed[k-1],b=fixed[k]
    h[b]=points[b].raw
    for(let i=b-1;i>a;i--)bound(i,i+1)
    for(let i=a+1;i<b;i++)bound(i,i-1)
  }
  for(const p of legs)p.elevation=h.slice(p.offset,p.offset+p.n+1)
}

function along(p,u){
  const start=p.entry??0,end=p.d-(p.exit??0)
  if(u<=start)return p.elevation[0]
  if(u>=end)return p.elevation[p.n]
  const i=floor(u/p.step),a=max(start,p.step*i),b=min(end,p.step*(i+1))
  return p.elevation[i]+(p.elevation[i+1]-p.elevation[i])*(u-a)/(b-a)
}

function nearest(roads,x,z,raw){
  const list=roads.get(cell(x,z))
  if(!list)return raw
  let closest=22*22,road,u,cap=Infinity
  for(const p of list){
    const dx=x-p.x,dz=z-p.z
    const t=min(p.d,max(0,dx*p.ux+dz*p.uz))
    const r=(dx-p.ux*t)**2+(dz-p.uz*t)**2
    if(raw!=null&&r<105){
      const bed=along(p,t)-.64
      const margin=sqrt(r)-p.f.h*.5
      cap=min(cap,bed+1.38*max(0,margin-3.41)**2)
    }
    if(r<closest){
      closest=r
      road=p
      u=t
    }
  }
  if(!road)return raw
  const elevation=along(road,u)
  if(raw==null)return elevation
  const margin=sqrt(closest)-road.f.h*.5
  return min(cap,blend(elevation-.64,raw,(margin-4.26)/14.6))
}

function verges(area,legs){
  const {data}=area
  for(const p of legs){
    const {x,z,ux,uz,d,f}=p
    const a=x+ux*d*.5,b=z+uz*d*.5
    const y=along(p,d*.5),angle=atan2(uz,ux)
    const site=area.add('verge',a,b,{angle,y,leg:p,edges:[]})
    area.plot(site,d+.06,f.h+1.18,(x,z)=>f.zhongnanProfile(x,z)-.014)
    area.plot(site,d+4.5,f.h+4.8)
    if(p.length>9258||p.length<12)continue
    const sample=profile(data,f,p)
    for(const k of [-1,1]){
      const offset=k*(f.h*.5+.417)
      const at=u=>{
        const [a,,b]=sample(u,offset)
        return [a,b]
      }
      const shift=u=>{
        const [a,b]=at(u)
        return (a-x)*ux+(b-z)*uz
      }
      const n=ceil(d/4.12)
      for(let i=0;i<n;i++){
        const low=d*i/n,high=d*(i+1)/n,mid=(low+high)*.5
        const [m,q]=at(mid),h=along(p,mid)
        const delta=data.grade(m-uz*k*4.6,q+ux*k*4.6)-h
        const free=t=>{
          const near=data.road(...at(t),5)
          return near&&near.d>near.f.h*.5+.265
        }
        if(abs(delta)<1.62||!free(low)||!free(high)||!free(mid))continue
        const rail=delta<0
        const height=rail?.826:min(2.07,.28+delta*.28)
        const start=shift(low),stop=shift(high)
        const wall=area.block({...site,y:h},(start+stop-d)*.5,offset,stop-start,.169,height+(stop-start)*.114)
        wall.noLens=rail
        wall.roofY=(a,b)=>f.zhongnanProfile(a,b)+height
        site.edges.push({low,high,offset,rail,height})
      }
    }
  }
}

// Close the end of a narrow road where the paving gives way to a
// footpath. The landing extends underneath both the last tyre width
// of asphalt and the first level part of the path.
function landing(area,leg,start){
  const {x,z,d,ux,uz}=leg
  const t=start?-.97:d+.97
  const site={x:x+ux*t,z:z+uz*t,angle:atan2(uz,ux)}
  area.terrace(site,0,0,3.16,5.12,along(leg,start?0:d)-.046,3.46)
}

export function mountainRoad(area){
  const {data}=area
  const survey=joinedWays(data),ways=fillets(data,survey)
  const main=align(ways),bins=new Map()
  const bottom=data.grade(2208.5,26702.875)+.065,top=data.grade(2716.25,29670.5)+.065
  levels(data,main,bottom,top)
  for(const p of main)index(bins,p,22)
  const lookup=(x,z)=>nearest(bins,x,z)??data.grade(x,z)+.065
  function service(x,z){
    return data.lines.get(cell(x,z)).find(f=>f.type===19&&f.pts[0]===x&&f.pts[1]===z)
  }
  const turn=service(2518.125,29485.875)
  const fork=fillets(data,[turn])
  const branch=align(fork)
  branch.at(-1).exit=3.92
  levels(data,branch,lookup(2518.125,29485.875),data.grade(2540.25,29640.5)+.065,lookup)
  for(const p of branch)index(bins,p,22)
  // Shengshou lies down a pair of narrow service ways. Share the
  // height at each mouth before following its own side of the ridge.
  const path=[service(1752.625,28122.75),service(1834.375,27715.25)]
  const side=service(1777.125,27974.25)
  const tracks=fillets(data,path),bend=fillets(data,[side])
  const access=align(tracks),spur=align(bend)
  // Level the two ends beside the footways for a car length so the
  // rear bumper clears the first stair before the front tyres descend.
  access[0].entry=4.55
  spur.at(-1).exit=4.55
  levels(data,access,data.grade(1752.625,28122.75)+.065,lookup(1837.625,27698.5),lookup,12,true)
  for(const p of access)index(bins,p,22)
  levels(data,spur,lookup(1777.125,27974.25),data.grade(1727,27857.625)+.065,lookup,6.5)
  for(const p of spur)index(bins,p,22)
  const lower=service(1808.25,26865)
  const arc=fillets(data,[lower])
  const lane=align(arc)
  lane[0].entry=4.52
  lane[6].exit=lane[7].entry=3.62
  levels(data,lane,data.grade(1808.25,26865)+.065,data.grade(1897.625,26592)+.065)
  for(const p of lane)index(bins,p,22)
  for(const f of [...survey,...ways,turn,...fork,...path,side,...tracks,...bend,lower,...arc]){
    f.zhongnanProfile=lookup
    f.noKerb=true
  }
  area.road=(x,z,y)=>nearest(bins,x,z,y)
  verges(area,[...main,...branch,...access,...spur,...lane])
  landing(area,branch.at(-1),false)
  landing(area,access[0],true)
  landing(area,spur.at(-1),false)
  landing(area,lane[0],true)
  return top
}
