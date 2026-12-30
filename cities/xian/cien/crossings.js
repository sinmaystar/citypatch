import {bridgeDecks} from '../geo/precinct.js'

const {hypot,atan2,ceil}=Math

// The pedestrian ways meet the deck outline halfway across each end.
// Follow both sides of the dogleg without closing those two mouths.
export function crossings(data,put,top){
  for(const {pts:p} of bridgeDecks){
    const runs=p.length===20?[[0,1,2,3],[5,6,7,8]]:[[2,3],[5,0]]
    for(const run of runs)for(let i=1;i<run.length;i++){
      const first=run[i-1]*2,last=run[i]*2
      const u=p[first],v=p[first+1],a=p[last],b=p[last+1]
      const x=(u+a)/2,z=(v+b)/2,y=top(x,z)
      const len=hypot(a-u,b-v),w=len/2
      const dx=(b-v)*.108/len,dz=(u-a)*.108/len
      const rail=data.obstacle([u-dx,v-dz,u+dx,v+dz,a+dx,b+dz,a-dx,b-dz],y-.3,1.217)
      const bays=ceil(len/1.97)
      rail.roofY=(x,z)=>{
        const s=((x-u)*(a-u)+(z-v)*(b-v))/len
        const joint=Math.round(s*bays/len)
        const post=Math.abs(s-len*joint/bays)<.113
        return top(x,z)+(post?joint===0||joint===bays?1.327:1.079:.917)
      }
      put(x,z,'balustrade',{x,z,y,w,d:.112,angle:atan2(b-v,a-u),
        left:top(u,v)-y,right:top(a,b)-y,last:i===run.length-1,bays})
    }
  }
}
