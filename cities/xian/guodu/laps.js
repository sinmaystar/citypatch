const {PI,cos,sin}=Math

// Measure the first lane 30 cm from the kerb. Two straights and
// two semicircles give a 400 m lap on either sports ground.
function track(radius,lanes){
  return {radius,lanes,straight:200-PI*(radius+.3)}
}

export const upper=track(39.1,4)
export const main=track(37.2,6)

export function circuit(q,x,z,{radius,straight},height){
  for(const offset of [.71,3.19]){
    const r=radius+offset,lanes=[]
    for(const side of [-1,1]){
      const start=[x+side*r,z+side*straight/2]
      const end=[x+side*r,z-side*straight/2]
      const path=q.path(start,end,27.83)
      Object.assign(path,{kind:'park',height,open:6,close:23})
      lanes.push(path)
      for(let i=1;i<=22;i++){
        const a=i*PI/22
        const to=[x+side*r*cos(a),z-side*(straight/2+r*sin(a))]
        lanes.push({to,kind:'park',height})
      }
    }
    for(let i=0;i<lanes.length;i++)lanes[i].next=()=>lanes[(i+1)%lanes.length]
  }
}
