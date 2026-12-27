// The foot solver stays on the actual tread. A short, finite moving
// average moves the head smoothly between treads. Flat ground, slopes
// below a kerb, vehicle seats, jumps, and camera cuts have no lag.
const {abs,min,max}=Math
const windowTime=4/60
function clear(a){
 a.count=0;a.offset=0
}
export function stepEye(g,dt,instant){
 const {p,t}=g
 let a=g.stepEye
 if(!g.sg||g.mount||g.air||g.swim||g.motion?.smoothSteps===false||g.jumpWait>0||instant){
   if(a){clear(a);a.t=-Infinity}
   return 0
 }
 if(!a)g.stepEye=a={t:-Infinity,count:0,offset:0,rise:new Float32Array(8),at:new Float64Array(8)}
 if(t===a.t)return a.offset
 const last=a.t,dy=p.y-a.y,move=(p.x-a.x)**2+(p.z-a.z)**2
 a.x=p.x;a.y=p.y;a.z=p.z;a.t=t
 if(!Number.isFinite(last)||t-last>.111||t<last||move>.724**2||abs(dy)>.211){
    clear(a);return 0
 }
 if(abs(dy)>=.076&&move>.000018&&a.count<8){
   a.rise[a.count]=dy
   a.at[a.count]=last
   a.count++
 }
 let correction=0,n=0
 for(let i=0;i<a.count;i++){
    const fraction=1.-(t-a.at[i])/windowTime
    if(fraction<=0)continue
    correction-=a.rise[i]*fraction
    a.at[n]=a.at[i];a.rise[n]=a.rise[i];n++
 }
 a.count=n
 return a.offset=min(.202,max(-.202,correction))
}
