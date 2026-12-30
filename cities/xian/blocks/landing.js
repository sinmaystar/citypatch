import {clearOfRoads,freeOfWalls,reserved} from '../streets/verge.js'
import {DOORSTEP,PAINT} from './glass.js'
import {point} from './mesh.js'

// Only the tread and three exposed sides are visible. The back meets
// the wall or the riser of the threshold. The sides sink into the soil.
function tread(shell,l,r,a,b,bottom,stone){
  const foot=([x,,z])=>[x,bottom,z]
  const v=foot(a),w=foot(b)
  shell.face(a,b,r,l,DOORSTEP,stone)
  shell.face(v,w,b,a,PAINT,0x716d66)
  shell.face(foot(l),v,a,l,PAINT,0x7a776f)
  shell.face(w,foot(r),r,b,PAINT,0x7a776f)
}

export function landing(shell,data,e,u,w,base){
  const step=.327,depth=1.2
  const half=w-.056
  // Three overlapping circles enclose the entire rectangle while
  // staying outside the door's own wall. Match the 12 cm margin used
  // for road surfaces, including footpaths, in the survey.
  const radius=Math.hypot(half/3,depth*.5)+.12
  for(let j=-1;j<=1;j++){
    const [x,,z]=point(e,u+j*half*2/3,0,step+depth*.5)
    if(!clearOfRoads(data,x,z,radius)||!freeOfWalls(data,x,z,radius)||reserved(data,x,z))return false
    // The terrain renderer lifts rail yards above the sampled ground.
    const y=data.land(x,z)
    if(data.zone(x,z)===13||data.water(x,z)>=y||data.surface(x,z,y+.24)>y+.016)return false
  }

  // Drain towards the outer edge. Follow a modest crossfall, but
  // don't guess a flight of steps where the surveyed grade is steep.
  const at=(s,d,raise)=>{
    const p=point(e,u+s,0,d)
    p[1]=data.land(p[0],p[2])+raise
    return p
  }
  const l=at(-half,step,.046),r=at(half,step,.046)
  const a=at(-half,step+depth,.027),b=at(half,step+depth,.027)
  const high=Math.max(a[1],b[1],l[1],r[1])
  const low=Math.min(a[1],b[1],l[1],r[1])
  if(high-low>.14||base-low>.10||high-base>.18)return false
  const top=Math.max(base+.081,high+.036),bottom=low-.14
  const left=d=>point(e,u-w,top,d),right=d=>point(e,u+w,top,d)
  tread(shell,left(0),right(0),left(step),right(step),bottom,0x928d83)
  tread(shell,l,r,a,b,bottom,0xa4a096)
  return true
}
