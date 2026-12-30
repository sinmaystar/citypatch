import {field} from './sports.js'

const {PI,cos,sin}=Math
const x=-6959.52,z=13726.09
export const radius=39.1
// Measure lane one 30 cm out from the kerb. Four 1.22 m lanes and
// the two straights complete a 400 m lap within the surveyed roof.
export const straight=200-PI*(radius+.3)

function stairs(q,y){
  for(const [side,lo,hi,flights,steps] of [[-1,-7008.76,-6996.31,3,8],[1,-6904.13,-6915.93,2,11]]){
    const v=13639.09,depth=Math.abs(hi-lo)
    const inside=side<0?-6987.81:-6926.11
    q.flight({x:(lo+hi)/2,z:v,angle:-side*PI/2},5.12,depth,y,flights,steps,1.55)
    q.deck({x:(hi+inside)/2,z:v,angle:0},Math.abs(inside-hi),6.22,y)
    const at=side<0?-7016.47:-6902.57
    q.pad({x:(at+lo)/2,z:v,angle:0},Math.abs(at-lo),6.22)
  }
}

function perimeter(q,y){
  function wire(a,b,c,d){
    const w=Math.hypot(a-c,b-d)
    const site={x:(a+c)/2,z:(b+d)/2,angle:Math.atan2(d-b,c-a),y}
    const s=q.place('wire',site,w,.096,{height:()=>y,chain:true})
    q.block(s,0,0,w,.096,3.06,.01)
  }
  const corners=[[-6996.31,13642.2],[-7016.47,13642.2],[-7016.47,13809.98],
    [-6902.57,13809.98],[-6902.57,13642.2],[-6915.93,13642.2]]
  for(let i=1;i<corners.length;i++)wire(...corners[i-1],...corners[i])
  const rail=[[-6996.31,13635.98],[-6987.81,13635.98],[-6987.81,13637.25],
    [-6926.11,13637.25],[-6926.11,13635.98],[-6915.93,13635.98]]
  for(let i=1;i<rail.length;i++)wire(...rail[i-1],...rail[i])
}

function rackets(q,y){
  const pitches=[]
  for(const u of [-21,0,21])for(const v of [-18.46,18.46]){
    const site={x:x+u,z:z+v,y,angle:0}
    const s=q.place('tennis',site,18.04,35.32)
    pitches.push(s)
    for(const sign of [-1,1])q.block(s,sign*6.399,0,.092,.092,1.11,.01)
    q.block(s,0,0,12.8,.048,1.023,.01)
  }
  for(const u of [-12.37,12.37]){
    for(const v of [-52.88,52.88])pitches.push(field(q,x+u,z+v,y))
  }
  return pitches
}

function circuit(q,y){
  for(const offset of [.71,3.19]){
    const r=radius+offset,lanes=[]
    for(const side of [-1,1]){
      const start=[x+side*r,z+side*straight/2]
      const end=[x+side*r,z-side*straight/2]
      const path=q.path(start,end,27.83)
      Object.assign(path,{kind:'park',y,open:6,close:23})
      lanes.push(path)
      for(let i=1;i<=22;i++){
        const a=i*PI/22
        const to=[x+side*r*cos(a),z-side*(straight/2+r*sin(a))]
        lanes.push({to,kind:'park',y})
      }
    }
    for(let i=0;i<lanes.length;i++)lanes[i].next=()=>lanes[(i+1)%lanes.length]
  }
}

export function athletics(q,y){
  stairs(q,y)
  perimeter(q,y)
  q.place('oval',{x,z,y,angle:0},113.9,167.78,{pitches:rackets(q,y)})
  circuit(q,y)
  // Keep the small structure in the southeast infill inside a service hut.
  const hut=q.place('storage',{x:-6911.12,z:13782.54,angle:0,y},7.51,10.15)
  q.solid(hut,0,.01,0,7.51,3.12,10.15,'cream')
}
