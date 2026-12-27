import {Vector3} from 'three'

const {cos,sin,hypot,min,max,abs,atan2,ceil}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const ease=t=>(t=clamp(t),t*t*(3-2*t))

// The centreline controls both the rolling stock and the camera.
export function railway({path,center,level,origin:[x0,z0],yaw,platforms}){
 const rail=2.026,wheelbase=3.427,spacing=12.324
 const start=20.82,end=path.at(-1)[4]-21.84
 const dwell=12.41
 const c=cos(yaw),s=sin(yaw)
 const world=(x,y,z,out=new Vector3())=>out.set(x0+x*c-z*s,y,z0+x*s+z*c)
 const local=(p,out=new Vector3())=>out.set((p.x-x0)*c+(p.z-z0)*s,p.y,-(p.x-x0)*s+(p.z-z0)*c)
 function curve(distance,lateral){
  let left=0,right=path.length-1
  while(right-left>1){
    const k=(left+right)>>1
    if(path[k][4]<distance)left=k
    else right=k
  }
  const [x,z,u,v,d]=path[left],[X,Z,U,V,D]=path[right],l=D-d
  const t=clamp((distance-d)/l),k=t*t*(3-2*t)
  const a=l*t*(t-1),station=x+(X-x)*k+a*(u*(t-1)+U*t),call=z+(Z-z)*k+a*(v*(t-1)+V*t)
  const b=6*t*(1-t)/l,A=3*t*t-4*t+1,B=3*t*t-2*t
  const dx=(X-x)*b+A*u+B*U,dz=(Z-z)*b+A*v+B*V
  const scale=lateral/hypot(dx,dz)
  return [station-scale*dz,call+scale*dx]
 }
 function carriage(distance,lane=rail){
  const [a,b]=curve(distance-wheelbase,lane),[m,n]=curve(distance+wheelbase,lane)
  return {x:.5*(a+m),z:.5*(b+n),a:atan2(n-b,m-a),y:level}
 }
 // Integrate acceleration-limited speed along the running surface. Store
 // seconds once. Platform dwell is separate; reverse passes are symmetric.
 const timetable=[]
 let middle=0
 function timetableAt(){
  const count=ceil((end-start)/.219),step=(end-start)/count
  let last=0,elapsed=0
  for(let i=0;i<=count;i++){
    const d=start+i*step,q=abs(d-center),ramp=Math.sqrt(1.81*min(i,count-i)*step)
    const passage=3.84+6.373*ease((q-33)/76)
    const corners=6.747+4.5*ease((abs(q-158)-26)/52)
    const speed=min(ramp,passage,corners)
    if(i)elapsed+=2*step/(last+speed)
    if(d<=center)middle=elapsed
    timetable.push({elapsed,d,speed})
    last=speed
  }
  return elapsed
 }
 const duration=timetableAt()
 const circuit=2*(duration+dwell)
 const line={start,end,center,level,duration,dwell,circuit,middle,rail,spacing}
 function sample(time){
  const elapsed=clamp(time,0,duration)
  let left=0,right=timetable.length-1
  while(right-left>1){
     const k=(left+right)>>1
     if(timetable[k].elapsed<elapsed)left=k
     else right=k
  }
  const p=timetable[left],q=timetable[right],dt=elapsed-p.elapsed
  const dv=(q.speed-p.speed)*dt/(q.elapsed-p.elapsed)
  return {distance:p.d+(p.speed+.5*dv)*dt,speed:p.speed+dv}
 }
 function progress(t){
  const at=((t%circuit)+circuit)%circuit
  const sign=at<duration+dwell?1:-1
  const q=sign>0?at:2*duration+dwell-at
  return {...sample(q),sign,time:q,dwelling:q<0||q>duration}
 }
 return {line,platforms,yaw,world,local,carriage,progress}
}
