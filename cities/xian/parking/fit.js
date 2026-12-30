import {key} from '../../../src/engine/survey/data.js'
import {reserved,clearOfRoads,freeOfWalls} from '../streets/verge.js'

const {cos,sin,floor,abs,round}=Math

// A radius big enough to embrace the corners also extends past the
// painted end of an observed bay. Test its whole boundary at 12 cm
// intervals instead. The extra 7 cm accounts for the sampling interval.
function measured(data,x,z,c,s,w,d){
  for(const sense of [-1,1]){
    for(const along of [true,false]){
      const span=along?d:w,n=Math.ceil(span/.12)
      for(let i=0;i<=n;i++){
        const t=span*(i/n-.5)
        const u=along?w*sense/2:t,v=along?t:d*sense/2
        if(!clearOfRoads(data,x+c*u-s*v,z+s*u+c*v,.07))return false
      }
    }
  }
  return clearOfRoads(data,x,z,1)
}

// The near and far corners of a saloon fit in this chain of circles.
// The same test guards shutters and gateposts on the way out.
export function barrier(data,landing,x,z,c,s,w,d,marked=false){
  const base=data.land(x,z)
  if(!Number.isFinite(base)||data.shore.signed(x,z)<4.1)return 'shore'
  if(marked&&!measured(data,x,z,c,s,w,d))return 'roads'
  const inset=d*.5-.51
  const margin=Math.max(1.32,w*.5+.064)
  for(const v of [0,inset,-inset,inset*.5,-inset*.5]){
    const a=x-s*v,b=z+c*v
    if(landing(a,b)||reserved(data,a,b))return 'reserved'
    if(!marked&&!clearOfRoads(data,a,b,margin+.21))return 'roads'
    if(!freeOfWalls(data,a,b,margin))return 'walls'
    if(abs(base-data.land(a,b))>.21||abs(data.grade(a,b)-data.land(a,b))>.085)return 'grade'
  }
  for(const v of [-inset-1.93,-inset-3.9]){
    const a=x-s*v,b=z+c*v
    if(!freeOfWalls(data,a,b,1.44)||data.shore.signed(a,b)<2||
      abs(data.land(a,b)-base)>.54||reserved(data,a,b))return 'access'
  }
  for(const v of [-d/2,0,d/2]){
    const a=x-s*v,b=z+c*v
    const l=data.land(a-c*w/2,b-s*w/2),r=data.land(a+c*w/2,b+s*w/2)
    if(abs(l-r)>.193||abs((l+r)*.5-data.land(a,b))>.038)return 'slope'
  }
}

// Keep a free manoeuvring zone in front of every bay, including where
// two mapped lots meet or differently angled aisle segments overlap.
function overlap(p,q){
  const extra=2.61
  const x=q.x-p.x-p.s*extra*.5,z=q.z-p.z+p.c*extra*.5
  const a=abs(p.c*q.c+p.s*q.s),b=abs(p.c*q.s-p.s*q.c)
  const depth=p.d+extra*.5
  return abs(x*p.c+z*p.s)<p.w+q.w*a+q.d*b&&
    abs(-x*p.s+z*p.c)<depth+q.w*b+q.d*a&&
    abs(x*q.c+z*q.s)<q.w+p.w*a+depth*b&&
    abs(-x*q.s+z*q.c)<q.d+p.w*b+depth*a
}

export function occupancy(){
  const index=new Map()
  return (x,z,c,s,w,d)=>{
    const p={x,z,c,s,w:w*.5-.012,d:d*.5-.012}
    const i=floor(x/12),j=floor(z/12)
    for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++){
      const list=index.get(key(a,b))
      if(!list)continue
      for(const q of list){
        if((x-q.x)**2+(z-q.z)**2>100)continue
        if(overlap(p,q)||overlap(q,p))return false
      }
    }
    const id=key(i,j)
    if(!index.has(id))index.set(id,[])
    index.get(id).push(p)
    return true
  }
}

export function fit(data,sites,reservations){
  const occupy=occupancy()
  const summary={},lots=[]
  for(const [id,method,capacity,rows] of sites){
    const bands=[]
    let spaces=0
    for(const [x,z,a,n,w,d] of rows){
      const c=cos(a),s=sin(a)
      let row
      for(let i=0;i<n;i++){
        if(capacity&&spaces>=capacity)break
        let u=round(1000*(x+i*w*c)),v=round(1000*(z+i*w*s)),depth=d
        let cause=barrier(data,reservations,u/1000,v/1000,c,s,w,d,method===0)
        if(method===0&&cause==='roads'){
          // If a generic road width intrudes, shorten the painted
          // mouth inside the surveyed bounds. Never move a road.
          for(let trim=.1;trim<.67&&d-trim>=4.8;trim+=.1){
            const px=round((x-s*trim/2)*1000),pz=round((z+c*trim/2)*1000)
            cause=barrier(data,reservations,px/1000,pz/1000,c,s,w,d-trim,true)
            if(!cause){u=px;v=pz;depth=d-trim;break}
          }
        }
        if(!cause&&!occupy(u/1000,v/1000,c,s,w,depth))cause='overlap'
        if(cause){
          summary[cause]=(summary[cause]||0)+1
          row=null
          continue
        }
        if(!row){
          row=[u,v,round(a*1e6),0]
          if(method===0||method===3)row.push(round(w*1000),round(depth*1000))
          bands.push(row)
        }
        row[3]++
        spaces++
      }
    }
    if(spaces){
      lots.push([id,method,...bands])
      const k=['marked','aisle','estimated','strip'][method]
      summary[k]=(summary[k]||0)+spaces
    }
  }
  return {lots,summary}
}
