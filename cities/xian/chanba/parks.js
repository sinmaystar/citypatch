const {PI,sin,cos,hypot,atan2,max,ceil}=Math
export const tau=2*PI

export function plant(park,x,z,kind,h,y){
  park.trees.push({x,z,kind,h,y:y??park.data.land(x,z)})
}

export function row(park,a,b,n,kind,h){
  for(let i=0;i<n;i++){
    const t=i/(n-1),x=a[0]*(1-t)+b[0]*t,z=a[1]*(1-t)+b[1]*t
    plant(park,x,z,kind,h*(1+.13*sin(i*3.61+x+z)))
  }
}

export function cluster(park,x,z,r,n,species){
  for(let i=0;i<n;i++){
    const a=i*2.399+x*.411
    const d=r*Math.sqrt((i+.3)/n)
    const kind=species[i%species.length]
    const h=kind==='grass'?.34:kind==='shrub'?.78:kind==='pine'?5.23:6.55
    plant(park,x+cos(a)*d,z+sin(a)*d,kind,h*(1+.176*cos(a*4)))
  }
}

export function seat(park,x,z,angle,len=3.8,y=park.data.land(x,z)+.14){
  const item=park.add('seat',x,z,{y,angle,len})
  park.block(item,0,0,len,.67,.78)
}

export function lamp(park,x,z,angle,h=5.8,y=park.data.land(x,z)+.12){
  const item=park.add('lamp',x,z,{y,angle,h})
  park.block(item,0,0,.21,.21,h)
  park.lighting.add(item)
}

function roundCorners(pts){
  const out=[pts[0]]
  for(let i=1;i<pts.length;i++){
    const [x,z]=pts[i-1],[a,b]=pts[i]
    out.push([.75*x+.25*a,.75*z+.25*b],[.25*x+.75*a,.25*z+.75*b])
  }
  out.push(pts.at(-1))
  return out
}

// Path stations carry world-space coordinates, distance and a shared
// perpendicular. Adjacent paving bands meet even on a tight turn.
export function trail(park,line,width,finish='stone',options={}){
  const {curve=0,spacing=0,offset=.137,edge=.21}=options
  for(let i=0;i<curve;i++)line=roundCorners(line)
  const points=[],height=(x,z)=>park.data.land(x,z)+offset
  let length=0
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i]
    const du=a-x,dv=b-z,d=hypot(du,dv)
    if(d<.01)continue
    const angle=atan2(dv,du),n=max(1,ceil(d/5))
    for(let k=0;k<n;k++){
      const t=k/n
      points.push({x:x+du*t,z:z+dv*t,l:length+d*t})
    }
    const base={x:(x+a)*.5,z:(z+b)*.5,angle}
    park.plot(base,d+.4,width+.27,height)
    if(finish==='greenway')park.plot(base,d+6,width+.84,null)
    if(spacing&&d>1.1)park.walk([x,z],[a,b],height,spacing)
    length+=d
  }
  const [a,b]=line.at(-1)
  points.push({x:a,z:b,l:length})
  let x=0,z=0
  for(let i=0;i<points.length;i++){
    const p=points[i],prev=points[i-1]??p,next=points[i+1]??p
    const d=hypot(next.x-prev.x,next.z-prev.z)
    p.dx=(prev.z-next.z)/d;p.dz=(next.x-prev.x)/d
    x+=p.x;z+=p.z
  }
  return park.add('trail',x/points.length,z/points.length,{width,edge,points,finish,height})
}

// A shallow concentric overlay follows local grade rather than a fixed
// base. The plaza spans the slope from the main stadium to the two halls.
export function disc(park,x,z,r,finish='rose',offset=.192,inner=0){
  const height=(a,b)=>park.data.land(a,b)+offset
  const site=park.add('disc',x,z,{r,height,finish,inner})
  park.plot(site,2*r,2*r,(a,b)=>{
    const d=hypot(a-x,b-z)
    return d<=r&&d>=inner?height(a,b):0
  })
  return site
}

export function arc(x,z,r,start,turn,n){
  const points=[]
  for(let i=0;i<=n;i++){
    const a=start+turn*i/n
    points.push([x+r*cos(a),z+r*sin(a)])
  }
  return points
}
