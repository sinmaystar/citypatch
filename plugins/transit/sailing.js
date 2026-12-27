// CityPatch's boat routes. The clock uses arc length in metres rather than
// spline parameters, so separating two control points does not change speed.
// These are game routes. They are not for navigation.
import {CatmullRomCurve3,Vector3} from 'three'

const {min,max,atan2,abs,ceil,hypot,sqrt}=Math
const wrap=(a,b)=>a-b*Math.floor(a/b)
export const craft={
 bumboat:[13.54,3.67,2.41],ferry:[23.8,6.255,7.11],launch:[8.62,2.72,2.86],
 ship:[247,34.65,50],tanker:[193,32,37],buoy:[1.78,1.78,4.17]
}
export class Sailing{
 constructor(name,kind,points,count,cruise,wait=0,accel=0){
   const spacing=kind==='ship'?19:kind==='bumboat'?.74:2.44
   this.kind=kind;this.name=name
   this.count=count;this.stops=[]
   const knots=points.map(p=>new Vector3(p.bx??p[0],0,p.bz??p[1]))
   const course=new CatmullRomCurve3(knots,true),n=knots.length
   const curr=new Vector3(),prev=knots[0].clone(),tangent=new Vector3()
   const list=[]
   let d=0
   for(let i=0;i<n;i++){
     const steps=max(10,ceil(knots[i].distanceTo(knots[(i+1)%n])/spacing))
     for(let j=0;j<steps;j++){
       const t=(i+j/steps)/n
       course.getPoint(t,curr);course.getTangent(t,tangent)
       d+=prev.distanceTo(curr)
       if(j===0&&points[i].index!=null)this.stops.push({dock:points[i],s:d,index:list.length/5})
       list.push(d,curr.x,curr.z,tangent.x,tangent.z)
       prev.copy(curr)
     }
   }
   this.length=d+=prev.distanceTo(knots[0])
   list.push(d,list[1],list[2],list[3],list[4])
   this.table=new Float32Array(list)
   this.rate=cruise
   this.wait=wait
   this.time=0
   this.plan(accel||1.42)
 }
 plan(accel){
   const p=this.table,n=p.length/5-1,stops=this.stops
   const v=this.velocity=new Float32Array(n+1)
   const time=this.clock=new Float64Array(n+1)
   const turn=this.kind==='launch'?2.51:this.kind==='bumboat'?1.025:this.kind==='ferry'?1.28:.39
   // Low-pass the turn by a fraction of the waterline. This keeps the
   // heading smooth through the join of two different radius arcs.
   const r=craft[this.kind][0]*.213,a={},b={}
   const tangents=new Float32Array((n+1)*2)
   for(let i=0;i<=n;i++){
     this.pos(p[5*i]-r,a);this.pos(p[5*i]+r,b)
     const dx=b.x-a.x,dz=b.z-a.z,l=hypot(dx,dz)
     tangents[i*2]=dx/l;tangents[i*2+1]=dz/l
     const k=abs(a.fx*b.fz-a.fz*b.fx)/(2*r)
     v[i]=min(this.rate,sqrt(turn/max(.00001,k)))
   }
   for(let i=0;i<=n;i++){
     p[i*5+3]=tangents[i*2];p[i*5+4]=tangents[i*2+1]
   }
   for(const h of stops)v[h.index]=0
   for(let b=0;b<2;b++){
     v[n]=v[0]
     for(let i=n-1;i>=0;i--)v[i]=min(v[i],sqrt(v[i+1]**2+2*accel*(p[i*5+5]-p[i*5])))
     v[n]=v[0]
     for(let i=1;i<=n;i++)v[i]=min(v[i],sqrt(v[i-1]**2+2*accel*(p[i*5]-p[i*5-5])))
     v[0]=v[n]=min(v[0],v[n])
   }
   let j=0
   for(let i=0;i<n;i++){
     const dock=stops[j]?.index===i
     if(dock){
       const h=stops[j];h.t=time[i];h.next=stops[(j+1)%stops.length].dock;j++
     }
     time[i+1]=time[i]+(p[i*5+5]-p[i*5])*2/(v[i]+v[i+1])+(dock?this.wait:0)
   }
   this.duration=time[n]
   for(let i=0;i<stops.length;i++)stops[i].duration=(stops[i+1]?.t??this.duration)-stops[i].t
 }
 pos(s,p){
   const a=this.table
   if(s<0||s>=this.length)s=wrap(s,this.length)
   let i=0,j=a.length/5-1
   while(j-i>1){const m=(i+j)>>1;if(a[m*5]>s)j=m;else i=m}
   i*=5;j*=5
   const h=(s-a[i])/(a[j]-a[i])
   p.x=a[i+1]+h*(a[j+1]-a[i+1]);p.z=a[i+2]+h*(a[j+2]-a[i+2])
   p.fx=a[i+3]+h*(a[j+3]-a[i+3]);p.fz=a[i+4]+h*(a[j+4]-a[i+4])
   return p
 }
 // A stop has a real stationary dwell, a smooth acceleration away from
 // the pontoon and a braking phase ending at zero speed at the next berth.
 frame(v){
   const t=wrap(this.time+v.phase,this.duration)
   v.time=t
   const a=this.stops,p=this.table,clock=this.clock,speed=this.velocity
   let delay=0
   if(a.length){
     let i=0
     while(i+1<a.length&&a[i+1].t<=t)i++
     const h=a[i]
     v.here=h;v.remaining=h.t+h.duration-t;v.docked=t<h.t+this.wait
     if(v.docked){v.speed=0;v.s=h.s}
     if(t<clock[h.index+1])delay=this.wait
   }
   if(!v.docked){
     let i=0,j=clock.length-1
     while(j-i>1){const k=(i+j)>>1;if(clock[k]>t)j=k;else i=k}
     const r=t-clock[i]-delay
     v.speed=speed[i]+(speed[j]-speed[i])*r/(clock[j]-clock[i]-delay)
     v.s=p[i*5]+(speed[i]+v.speed)*.5*r
   }
   this.pos(v.s,v)
   v.yaw=atan2(v.fx,-v.fz)
   v.rx=-v.fz;v.rz=v.fx
 }
}

export function vessel(id,kind,scale=1){
 const [length,width,height]=craft[kind]
 return {id,kind,scale,p:new Vector3(),length:length*scale,width:width*scale,height:height*scale,speed:0,s:0,pitch:0,roll:0}
}
