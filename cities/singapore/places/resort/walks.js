// Closed passenger routes. Offset the link centre lines in the airport
// survey rather than interpolating world positions at a corner. On a belt
// the tread advances, not the feet. Keep the faster middle aisle free.
import {terminalLinks,localPath,axis,speed,rise} from './link.js'
const {sin,cos,abs,atan2,min,max,PI,hypot}=Math
const clamp=(k,lo,hi)=>min(max(k,lo),hi)
const step=x=>(x=clamp(x,0,1))*x*(3-2*x)
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
const unit=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],d=hypot(x,z);return [x/d,z/d,d]}
function round(points){
 const result=[points[0]]
 for(let i=1;i<points.length-1;i++){
   const old=points[i-1],q=points[i],next=points[i+1]
   const [u,v,len]=unit(q,old),[x,z,n]=unit(q,next)
   // One 40 cm section covers a flat landing all the way to its
   // modelled comb plate. The curve starts beyond the handrail.
   const r=min(len*.413,n*.413,2.327)
   const p=[q[0]+r*u,q[1]+r*v],e=[q[0]+r*x,q[1]+r*z]
   for(let j=0;j<=14;j++){
     const f=j/14
     result.push(mix(mix(p,q,f),mix(q,e,f),f))
   }
 }
 result.push(points[points.length-1])
 return result
}
function offset(points,s){
 return round(points.map((p,i)=>{
   const a=points[i-1],b=points[i+1]
   const [u,v]=a?unit(a,p):unit(p,b),[x,z]=b?unit(p,b):[u,v]
   const k=s*p[2]/(1.+u*x+v*z)
   return [p[0]-(v+z)*k,p[1]+(u+x)*k]
 }))
}
function turn(p,q){
 const [x,z,d]=unit(p,q),r=d*.5,points=[]
 for(let j=1;j<22;j++){
    const a=j*PI/22
    const across=r*(1-cos(a)),along=r*sin(a)
    points.push([p[0]+across*x+along*z,p[1]+across*z-along*x])
 }
 return points
}
function loop(points){
 const out=offset(points,-1),back=offset(points,1).reverse()
 return [...out,...turn(out.at(-1),back[0]),...back,...turn(back.at(-1),out[0]),out[0]]
}
// Keep cumulative distance on the straight spans and tight radii on
// the returns. Storing the rail intervals in distance units makes the
// change in walking speed independent of screen distance or frame rate.
function trace(id,cord,y,cruise,population,spans=[]){
 const parts=[],easing=[]
 let length=0
 for(let j=1;j<cord.length;j++){
   const p=localPath(cord[j-1],cord[j])
   if(p.length<.0001)continue
   p.a=length
   p.b=length+=p.length
   parts.push(p)
   if(p.length<5)continue
   for(const leg of spans){
     const d=p.u*leg.u+p.v*leg.v
     if(abs(d)<.9999)continue
     const forward=d>0
     const offset=(p.x-leg.x)*leg.u+(p.z-leg.z)*leg.v
     const across=(p.z-leg.z)*leg.u-(p.x-leg.x)*leg.v
     if(abs(across+(forward?axis:-axis))>.18)continue
     for(const bank of leg.banks){
       const a=p.a+(forward?bank.a-offset:offset-bank.b)
       const b=a+bank.b-bank.a
       if(a<p.a-.1||b>p.b+.1)continue
       easing.push({a,b})
     }
   }
 }
 function at(s,w){
   s=s<0?s+length:s>=length?s-length:s
   let l=0,h=parts.length-1
   while(l<h){
      let m=(l+h)>>1
      if(s>parts[m].b)l=m+1
      else h=m
   }
   const q=parts[l],t=s-q.a
   w.u=q.x+q.u*t;w.v=q.z+q.v*t
   w.dx=q.u;w.dz=q.v;w.y=y
   w.drive=0
   for(const e of easing){
     if(s<e.a-.677||s>e.b+.677)continue
     const reach=min(s-e.a,e.b-s)
     w.drive=step((reach+.584)/1.233)
     w.y+=rise*step((reach+.124)/.268)
     break
   }
   w.rate=cruise+(speed-cruise)*w.drive
   return w
 }
 return {id,y,at,length,parts,easing,population,cruise}
}
function route(id,points,y,cruise,population,spans){
 return trace(id,loop(points),y,cruise,population,spans)
}
function link(r){
 const sign=r.terminal===3?-1:1
 const p=[[sign*44.82,17.246,1.612],[sign*73.22,17.246,1.612]]
 p.push(...r.points.map(([u,v])=>[u,v,axis]))
 if(sign<0)p.push([-145.829,296.48,1.243],[-145.832,301.844,1.219])
 else p.push([111.166,243.744,1.823])
 return route('Link '+r.terminal,p,10.1,1.278,sign<0?71:64,r.spans)
}
export const passengerRoutes=terminalLinks.map(link)
function add(name,p,y,n=8,rate=1.166){passengerRoutes.push(route(name,p,y,rate,n))}
// From the T1 meeting hall through the vestibule and into Forest Valley.
// The return curves back before reaching the Rain Vortex photo ring.
add('T1 arrivals',[[0,-167.1,2.221],[0,-133.17,2.221],[0,-127,2.593],
   [.094,-95,2.97],[.093,-45,2.67],[0,-23.938,2.77]],4.18,41)
for(const side of [-1,1]){
 const prefix=side<0?'T3 ':'T2 '
 add('T1 belts '+side,[[side*14.147,-154.172,1.316],[side*54.961,-154.172,1.316]],4.18,12,1.187)
 add(prefix+'collection',[[side*97.791,350.267,1.251],[side*135.521,350.267,1.251]],4.18,11,1.235)
 add(prefix+'public',[[side*138.496,299.167,1.147],[side*138.496,342.799,1.147]],4.18,14,1.396)
 add(prefix+'departures',[[side*123.41,353.88,1.33],[side*135.3,353.88,1.33]],10.1,5)
}
add('T3 check-in',[[-136.247,296.425,1.463],[-136.247,347.354,1.463]],10.1,14,1.377)
add('T2 check-in',[[130.424,248.26,1.436],[130.424,310.374,1.436],[126.093,334.19,1.436]],10.1,21,1.372)
for(const side of [-1,1])add('T1 shops '+side,[[side*19.37,-40,.96],[side*19.37,-15.93,.96]],4.18,6,1.056)
// The hotel is slightly oblique to the terminal. On L1 walk under the
// adjacent bridge, then turn in front of the row of planters. Upstairs
// the stair lobby can be reached without crossing the reception.
const hotel=(u,v,r)=>[-121.655-.99973*u+.023218*v,274.689-.023218*u-.99973*v,r]
add('Hotel reception',[hotel(6.13,-26.808,1.021),hotel(6.13,-6.713,1.024),
 hotel(.021,-6.713,1.023),hotel(.021,8.978,1.022)],4.18,8,1.144)
add('Hotel upper',[hotel(6.13,-26.248,1.022),hotel(6.13,.84,.922),
 hotel(4.871,3.71,.91),hotel(4.871,12.11,.91)],10.1,7,1.192)

// A one-way walk inside the garden edge. Visitors pass viewers without
// a turn at either side of the acrylic or a suitcase across a table.
const promenade=Array.from({length:97},(_,i)=>{
 const a=2*PI*i/96,r=7.94+.11*cos(3*a)+.081*sin(a)
 return [r*cos(a),r*sin(a)]
})
passengerRoutes.push(trace('B2 waterfall gallery',promenade,-6.22,1.074,6))
