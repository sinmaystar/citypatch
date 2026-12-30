const {abs,hypot,min,max,sqrt}=Math

// A long wall that faces the courtyard divides the plan into wings.
// Keep at most two cuts so the roof still fits three skyline instances.
function cuts(points,w,h,axis){
  let first=0,second=0,a=0,b=0
  const across=1-axis
  for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
    const u=points[i+axis],v=points[j+axis]
    const length=abs(points[i+across]-points[j+across])
    const x=(u+v)*.5
    if(length<h*.17||abs(u-v)>length*.16||w*.5-abs(x)<4)continue
    if(length>a){
      if(abs(x-first)>4){b=a;second=first}
      a=length;first=x
    }else if(length>b&&abs(x-first)>4){b=length;second=x}
  }
  if(!a)return
  if(b&&abs(first-second)<=4)b=0
  return {weight:a+b,stops:b?[-w*.5,min(first,second),max(first,second),w*.5]:[-w*.5,first,w*.5]}
}

// Integrate the signed area and first moment of a strip. This keeps
// exactly the occupied area even on facades with small balconies.
function span(points,axis,low,high){
  let area=0,moment=0
  const across=1-axis
  for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
    const u=points[j+axis],v=points[i+axis]
    const x=min(high,max(low,u)),y=min(high,max(low,v))
    if(x===y)continue
    const base=points[j+across],slope=(points[i+across]-base)/(v-u)
    const a=base+slope*(x-u),b=base+slope*(y-u)
    area+=(y-x)*(a+b)*.5
    moment+=(y-x)*(a*a+a*b+b*b)/6
  }
  return [abs(area)/(high-low),moment/area]
}

function wings(p,x,z,c,s,w,h){
  const points=new Float64Array(p.length)
  for(let i=0;i<p.length;i+=2){
    const dx=p[i]-x,dz=p[i+1]-z
    points[i]=dx*c+dz*s
    points[i+1]=dz*c-dx*s
  }
  const along=cuts(points,w,h,0),across=cuts(points,h,w,1)
  if(!along&&!across)return
  const axis=!along||across&&across.weight>along.weight?1:0
  const {stops}=axis?across:along
  const parts=[]
  for(let i=1;i<stops.length;i++){
    const lo=stops[i-1],hi=stops[i],mid=(lo+hi)*.5
    const [depth,centre]=span(points,axis,lo,hi)
    if(!(depth>=2.6))return
    const limit=max(0,((axis?w:h)-depth)*.5)
    const shift=min(limit,max(-limit,centre))
    const u=axis?shift:mid,v=axis?mid:shift
    const dx=axis?depth:hi-lo,dz=axis?hi-lo:depth
    parts.push([x+u*c-v*s,z+u*s+v*c,c*dx,s*dx,dz/dx])
  }
  return parts
}

// The single-box representation is also used for sorting by apparent
// size. Only substantial, irregular buildings need multiple volumes.
export function outline(f,parts){
  const p=f.pts
  let length=0,c=0,s=0,area=0
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const x=p[i]-p[j],z=p[i+1]-p[j+1],d=x*x+z*z
    area+=p[i]*p[j+1]-p[i+1]*p[j]
    if(d>length){c=x;s=z;length=d}
  }
  area=abs(area)*.5
  if(area<12||!length)return
  length=sqrt(length)
  c/=length;s/=length
  let l=Infinity,t=Infinity,b=-Infinity,r=-Infinity
  for(let i=0;i<p.length;i+=2){
    const u=p[i]*c+p[i+1]*s,v=p[i+1]*c-p[i]*s
    l=min(l,u);r=max(r,u);t=min(t,v);b=max(b,v)
  }
  const w=r-l,h=b-t
  if(w<.15||h<.15)return
  const span=sqrt(area/(w*h))*w
  const x=((r+l)*c-(b+t)*s)*.5,z=((r+l)*s+(b+t)*c)*.5
  const box=[x,z,c*span,s*span,h/w]
  if(parts){
    const split=f.h>20&&area>=265&&p.length>=12&&area<w*h*.85
    const group=split&&wings(p,x,z,c,s,w,h)
    if(group)parts.push(...group)
    else parts.push(box)
  }
  return box
}

function inside(box,x,z){
  const u=x-box[0],v=z-box[1],a=box[2],b=box[3]
  const span=(a*a+b*b)*.5
  return abs(u*a+v*b)<=span&&abs(v*a-u*b)<=span*box[4]
}

export function plantRoom(f,parts){
  const p=f.blockRoof?.pts
  if(!p||f.h<23||p.length!==8)return
  for(let i=0;i<8;i+=2){
    if(!parts.some(box=>inside(box,p[i],p[i+1])))return
  }
  const x=(p[0]+p[4])*.5,z=(p[1]+p[5])*.5
  if(parts.length>1&&!parts.some(box=>inside(box,x,z)))return
  const a=p[2]-p[0],b=p[3]-p[1]
  const k=hypot(p[4]-p[2],p[5]-p[3])/hypot(a,b)
  if(k>0&&Number.isFinite(k))return [x,z,a,b,k]
}
