const {cos,sin,abs,min,max}=Math
export const center={x:5905,z:-12014.69,angle:.204}
export const reach=316
export const bay=182
export const shoe=17.69
export const width=28
const c=cos(center.angle),s=sin(center.angle)
const along=(x,z)=>(x-center.x)*c+(z-center.z)*s

export function suspended(f,x,z){
  if((f.type!==17&&f.type!==20)||!f.profile||z< -12130||z> -11900)return false
  const v=(z-center.z)*c-(x-center.x)*s
  const t=along(x,z)
  return abs(v)<width&&abs(t)<reach-6&&(f.type===17||t> -276)
}

export function wire(t){
  const u=abs(t)
  if(u<=bay){
    const a=(u/bay)**2
    return [t,7.56+77.52*a,shoe-(shoe-2.9)*a]
  }
  const r=(reach-u)/(reach-bay)
  return [t,4.18+80.9*r*(.51+.49*r),shoe-(shoe-2.9)*r*r]
}

// Elevation, transverse offset, half breadth and half length of a tower leg.
export const pylon=[
  [-2.14,shoe,1.89,6],[10,shoe,1.81,5.95],[21,16.24,1.92,5.81],
  [35,13.21,2.13,5.63],[49,10.07,2.15,5.42],[64,7.14,2.11,5.2],
  [76,4.8,2.14,5.08],[84.52,2.87,2.61,4.96]
]
export const braces=[[26.4,16],[41.6,13],[56.8,10],[69.9,7.6],[78.6,5.8]]
const endpoints=[
  [5907.375,-12024.125],[5592.125,-12069.375],
  [6215.625,-11959.25],[5902.625,-12005.25],
  [5635.375,-12095.5],[5626.75,-12047.5]
]

export function bridge(park){
  const {x,z}=center
  const {data}=park
  const spans=data.ways.filter(f=>f.profile&&f.z< -11900&&f.z> -12100&&f.x>5500&&f.x<6300)
  const lanes=endpoints.map(([a,b])=>spans.find(f=>f.pts[0]===a&&f.pts[1]===b))
  const grade=(t,side)=>{
    const road=lanes[(t<0?0:2)+(side<0?0:1)]
    return data.roadY(road,x+t*c-side*9.7*s,z+t*s+side*9.7*c)
  }
  const y=grade(0,1)
  // The west bicycle tracks dip toward the two bank ramps sooner than
  // the traffic lanes do. Taper the shoulder down to meet those tracks.
  const deck=(t,side,r=0)=>{
    const road=grade(t,side)
    if(t> -217||r<=21.88)return road-y-.108
    const track=lanes[side<0?4:5]
    const bike=data.roadY(track,x+t*c-s*side*24.4,z+t*s+c*side*24.4)
    const taper=min(1,(r-21.88)*.62)
    return road+min(0,bike-road)*taper-y-.108
  }
  const site=park.add('suspension',x,z,{...center,y,deck})
  const base={...site,y:y-19}
  const level=(a,b)=>{
    const v=(b-z)*c-(a-x)*s
    return y+deck(along(a,b),v<0?-1:1,abs(v))
  }
  for(let t=4-reach;t<reach;t+=8){
    const a=max(t-4,-reach),b=min(t+4,reach)
    const k=(b+a)/2
    const h=deck(k,1)+19
    const girder=park.block(base,k,0,b-a+.01,k< -276?39.7:width*2,h+.44,h-2.34)
    girder.roofY=level
    girder.platform=true
    if(k< -276)continue
    for(const side of [-1,1]){
      park.block(base,k,side*27.54,b-a,.24,h+1.23,h-.31)
    }
  }
  for(const sign of [-1,1]){
    const t=sign*bay
    park.block(base,t,0,12,48,17.06)
    for(const [a,w] of braces)park.block(base,t,0,8.2,w*2,21.2+a,19+a)
    park.block(base,t,0,8.42,12,129.6,106.97)
    for(const side of [-1,1]){
      for(let i=1;i<pylon.length;i++){
        const [a,z]=pylon[i-1],[b,v,r,len]=pylon[i]
        park.block(base,t,side*(z+v)/2,len*2,2*r+z-v,19+b,19+a)
      }
      park.block(base,sign*(reach-4),side*shoe,8,2.93,24.1,18.67)
    }
  }
}
