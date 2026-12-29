const {hypot,atan2,min,max,ceil}=Math

function at(point,r){
  return [point.x+r*point.dx,point.z+r*point.dz]
}

function beam(park,a,b,w,lo,hi){
  const [x,z]=a,[u,v]=b
  const site={x:(x+u)/2,z:(z+v)/2,y:lo-8,angle:atan2(v-z,u-x)}
  return park.block(site,0,0,hypot(u-x,v-z),w,8+hi-lo,8)
}

// A pair of perpendiculars gives the bisector at a boardwalk turn.
// Adjacent planks, barriers and collision polygons share this same joint.
function mitre(points,i){
  const n=points.length,a=points[max(0,i-1)],b=points[i],c=points[min(n-1,i+1)]
  const normal=(a,b)=>{
    const d=hypot(a.x-b.x,a.z-b.z)
    return [(a.z-b.z)/d,(b.x-a.x)/d]
  }
  const [x,z]=i?normal(a,b):normal(b,c)
  const [u,v]=i===n-1?[x,z]:normal(b,c)
  const w=1+x*u+z*v
  b.dx=(x+u)/w
  b.dz=(z+v)/w
}

function station(park,[x,z,rise=.18]){
  return {x,z,y:park.data.grade(x,z)+rise}
}

function span(park,a,b,r,index,cap){
  const d=hypot(b.x-a.x,b.z-a.z)
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2,y=(a.y+b.y)/2
  const top=max(a.y,b.y),low=min(a.y,b.y)
  const height=(x,z)=>{
    const t=((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(d*d)
    return a.y+(b.y-a.y)*max(0,min(1,t))
  }
  const deck=[at(a,r),at(b,r),at(b,-r),at(a,-r)].flat()
  const plank=park.data.obstacle(deck,low-8,8+top-low,7.71)
  plank.roofY=height
  plank.platform=true
  const site=park.add('walkway',x,z,{y,a,b,r,index,cap})
  const frame={x,z,angle:atan2(b.z-a.z,b.x-a.x)}
  park.plot(frame,d+.1,2*r,height)
  park.plot(frame,d+2,2*r+2.55,null)
  for(const sign of [-1,1]){
    const rail=beam(park,at(a,r*sign),at(b,r*sign),.12,low-.26,top+1.12)
    rail.roofY=(x,z)=>height(x,z)+1.12
  }
  if(cap)beam(park,at(b,-r),at(b,r),.13,b.y-.28,b.y+.83)
}

export function walkway(park,line,width,{cap=false,spacing=0}={}){
  const points=[station(park,line[0])]
  for(let j=1;j<line.length;j++){
    const a=points.at(-1),b=station(park,line[j])
    const n=ceil(hypot(a.x-b.x,a.z-b.z)/8)
    for(let i=1;i<n;i++){
      const t=i/n
      points.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:a.y+(b.y-a.y)*t})
    }
    if(spacing){
      const d=hypot(a.x-b.x,a.z-b.z)
      const height=(x,z)=>a.y+(b.y-a.y)*hypot(x-a.x,z-a.z)/d
      park.paths.push({from:[a.x,a.z],to:[b.x,b.z],height,spacing,kind:'qujiang',open:6,close:22})
    }
    points.push(b)
  }
  for(let i=0;i<points.length;i++)mitre(points,i)
  for(let i=1;i<points.length;i++){
    span(park,points[i-1],points[i],width/2,i,cap&&i===points.length-1)
  }
}

export const westPier=[[5711,-12652],[5739,-12652,.21]]
export const libraryPier=[[5581,-13112],[5603,-13112,.49],[5617,-13108,.78],[5632,-13108,.78]]
export const eastPier=[[6178,-12962],[6169,-12962,.41],[6157,-12970,.66],[6129,-12970,.66]]
export const cloudPier=[[5695,-13727],[5714,-13727,.34],[5739,-13727,.55]]
export const bridgePier=[[5695,-12243],[5721,-12243,.46],[5733,-12237,.58],[5749,-12237,.58]]
export const marshWalk=[
  [5312,-17433],[5337,-17433,.68],[5376,-17458,1.4],[5408,-17458,1.66],
  [5437,-17440,1.91],[5472,-17440,1.91],[5509,-17465,2.21],[5542,-17465,2.21],
  [5587,-17441,1.59],[5627,-17441,.77],[5659,-17455]
]
export const northWalk=[
  [5336,-17767],[5350,-17764,.82],[5389,-17764,1.71],
  [5417,-17739,2.41],[5443,-17705,2.41],[5484,-17705,2.41],
  [5529,-17736,2.11],[5576,-17736,2.11],[5617,-17771,1.91],
  [5659,-17771,1.26],[5701,-17765,.65],[5728,-17748]
]
