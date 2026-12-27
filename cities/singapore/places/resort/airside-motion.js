// Cinematic, simulated civil traffic. Position, pitch, roll and landing
// gear are interpolated from the same continuous path in metre space.
// No live calls, schedules, aircraft identifiers or player data.
import curves from '../../art/sg-resort/airside-motion.json' with {type:'json'}

const {floor,max,min,sin,cos}=Math
export const tracks=curves.map(q=>q.events)
export function sampleFlight(track,t,dst){
 const {events,frames}=curves[track],duration=events.duration
 const s=(t-floor(t/duration)*duration)*(frames.length-1)/duration
 const i=min(frames.length-2,floor(s)),u=s-i
 const A=frames[max(0,i-1)],B=frames[i],C=frames[i+1],D=frames[min(frames.length-1,i+2)]
 const blend=j=>{
    const b=B[j],c=C[j],a=i>0?A[j]:2*b-c,d=i+2<frames.length?D[j]:2*c-b
    return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
 }
 dst.x=blend(0);dst.y=blend(1);dst.z=blend(2);dst.a=blend(3)
 dst.pitch=blend(4);dst.bank=blend(5);dst.gear=max(0,min(1,blend(6)))
 return dst
}
export function manifest(){
 return tracks.flatMap(({depart,duration,arrival},track)=>{
   const count=track?5:4
   return Array.from({length:count},(_,n)=>({
      t0:(track?arrival+1.78:depart+1.68)+n*duration/count,track,n,
      colour:[0,3,6,1,2][n],kind:[0,2,3].includes(n)?'longhaul':'regional',level:-1}))
 })
}
export function traffic(ground){
 const active=manifest()
 return t=>{
    for(const f of active){
      sampleFlight(f.track,t+f.t0,f)
      if(f.y>5.3||f.z<1660.||f.z>1820.)continue
      // A small grade change on the southern apron. Follow the three
      // contact points instead of rocking a jet around the radome.
      const x=f.x,z=f.z,c=cos(f.a),s=sin(f.a)
      const long=f.kind==='longhaul'
      const span=long?5.294:3.798,forward=long?27.96:13.113
      const left=ground(x-c*span,z-s*span)
      const right=ground(x+c*span,z+s*span)
      const front=ground(x+s*forward,z-c*forward)
      const y=(left+right)*.5
      f.y=y+.066
      f.bank=(right-left)/(span*2)
      f.pitch+=(front-y)/forward
    }
    return active
 }
}
