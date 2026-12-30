import {closest,key} from '../../../src/engine/survey/data.js'
import {clearOfRoads,freeOfWalls} from '../streets/verge.js'
import {local,position} from '../overhead/survey.js'
import {slab} from '../overhead/foundations.js'
import points from './crossings.json' with {type:'json'}

const {floor,abs,hypot,min,max}=Math

function tangent({f:{pts:p},i}){
  const x=p[i]-p[i-2],z=p[i+1]-p[i-1],d=hypot(x,z)
  return [x/d,z/d]
}

function atGrade(f,x,z,clear){
  if(!f.profile?.ramp)return
  const {y,starts}=f.profile,p=f.pts
  for(let i=2;i<p.length;i+=2){
    const a=p[i-2],b=p[i-1],dx=p[i]-a,dz=p[i+1]-b
    const start=starts[i/2-1],count=starts[i/2]-start
    for(let j=0;j<=count;j++){
      const u=a+dx*j/count,v=b+dz*j/count
      const h=max(0,hypot(x-u,z-v)-clear)*.049
      y[start+j]=min(h,y[start+j])
    }
  }
}

function register(data,rails,[id,x,z,barrier]){
  const bin=key(floor(x/64),floor(z/64))
  const hits=[]
  for(const f of data.lines.get(bin)??[]){
    if(f.type>=20||f.flags&3||f.gate)continue
    const q=closest(f,x,z,1.36**2)
    if(q&&abs(data.roadY(f,x,z)-data.grade(x,z))<.28)hits.push(q)
  }
  if(!hits.length)return
  const street=hits.sort((a,b)=>a.d2-b.d2||a.f.type-b.f.type)[0]
  const [c,s]=tangent(street),road=street.f
  const tracks=[]
  for(const f of rails.get(bin)??[]){
    if(f.flags&3||f.rapid!=null)continue
    const hit=closest(f,x,z,1.36**2)
    if(!hit||abs(data.roadY(f,x,z)-data.grade(x,z))>1.96)continue
    const [a,b]=tangent(hit),sin=abs(a*s-b*c)
    if(sin<.34)continue
    const r=(road.h/2+.73)/sin
    atGrade(f,x,z,r+6)
    const list=f.planks??=[]
    list.push({x,z,a,b,r})
    tracks.push(f)
  }
  if(!tracks.length)return
  return {id,x,z,c,s,y:data.roadY(road,x,z),road,tracks,barrier,underside:0,posts:[]}
}

function marker(data,q,rails,direction,span){
  const r=q.road.h/2
  for(const dist of [6.25,8.57,10.25,13.54,16.84]){
    const u=direction*dist
    const [a,b]=position(q,u,0)
    if(!data.lines.get(key(floor(a/64),floor(b/64)))?.some(f=>
      f.type<20&&!(f.flags&3)&&closest(f,a,b,1.41**2)))return
    for(const reach of [1.11,1.78,2.41]){
      const v=-direction*(r+reach)
      const [x,z]=position(q,u,v)
      if(!clearOfRoads(data,x,z,.57)||!freeOfWalls(data,x,z,.52)||!clearOfRoads(data,x,z,2.36,rails))continue
      const h=data.land(x,z)-q.y
      slab(data,q,u,v,.286,.286,h-.19,h+3.79)
      q.posts.push({u,v,h,direction,span})
      return
    }
  }
}

export function crossings(data,rails){
  const sites=[]
  for(const record of points){
    const q=register(data,rails,record)
    if(q)sites.push(q)
  }
  for(const q of sites){
    let before=0,after=0
    for(const other of sites){
      if(other===q||abs(other.x-q.x)>24||abs(other.z-q.z)>24)continue
      const [u,v]=local(q,other.x,other.z)
      if(abs(v)>1.89||abs(u)>22.6||abs(u)<.34)continue
      if(u<0)before++
      else after++
    }
    if(!before)marker(data,q,rails,-1,after)
    if(!after)marker(data,q,rails,1,before)
    const id=data.tile(q.x,q.z).id,{tiles}=data.overhead
    if(!tiles.has(id))tiles.set(id,[])
    tiles.get(id).push(q)
  }
  data.railGates=sites
}
