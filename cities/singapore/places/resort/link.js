// The public passages measured in jewel_rail.py are 6.22 m across.
// Use the same coordinates for the travelators, handrail collisions,
// player motion and the passengers. Offsets are to the right of a path
// starting at Jewel. The centre lane remains clear in both directions.
import {site} from '../../art/sg-resort/jewel.js'
const {X,Z,yaw,links}=site
const {cos,sin,hypot,abs,atan2}=Math
const c=cos(yaw),s=sin(yaw)
export const linkLevel=10.1
// Measure clear width between the two continuous handrail returns.
// The original 2.427 m centre path must still clear two .191 m probes
// including the diagonal at the T3 door joint.
export const pathWidth=3.11,axis=2.119,edge=.694,rise=.017,speed=.728
export const station=(u,v)=>[X+c*u-s*v,Z+s*u+c*v]
export const measured=(x,z)=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s]
export function localPath(a,b){
 const x=a[0],z=a[1],d=b[0]-x,e=b[1]-z
 const length=hypot(d,e),u=d/length,v=e/length
 return {x,z,u,v,length,angle:atan2(v,u),
   point:(t,w=0)=>[x+t*u-w*v,z+t*v+w*u]}
}
const routes=[]
for(const terminal of [3,2]){
 const points=links['T'+terminal]
 const spans=[]
 routes.push({points,terminal,spans})
 for(let i=1;i<points.length;i++){
   const along=localPath(points[i-1],points[i])
   const {length}=along
   const banks=[]
   spans.push({...along,banks})
   // The short terminal approaches and every change of direction
   // are fixed floor. Leave an unpowered landing between long banks.
   if(length<30)continue
   const buffer=i===1||i===points.length-1?7.76:5.02
   const count=Math.ceil((length-buffer*2)/75)
   const len=(length-2*buffer+5.47)/count
   for(let j=0;j<count;j++){
     const a=buffer+j*len,b=a+len-5.47
     if(b-a>11)banks.push({a,b})
   }
 }
}
export const terminalLinks=routes
export function onLink(u,v,margin=0){
 for(const {spans} of routes)for(const p of spans){
   const a=u-p.x,b=v-p.z,t=a*p.u+b*p.v
   if(t< -margin||t>p.length+margin)continue
   if(abs(b*p.u-a*p.v)<=pathWidth+margin)return p
 }
}
export function publicFloor(x,z){
 if(x<11666||x>12175||z< -9620||z> -8992)return false
 const u=(x-X)*c+(z-Z)*s,v=(z-Z)*c-(x-X)*s
 const left=u<0,side=abs(u)
 if(side<62.46&&v> -179.45&&v< -129.3)return true
 if(side>(left?86.51:82.2)&&side<(left?149.75:142.68)&&v>329.65&&v<369.75)return true
 if(side>(left?122.04:102.85)&&side<(left?149.75:142.68)&&v>(left?292.15:238.55)&&v<330.08)return true
 if(left&&u> -135.3&&u< -117.74&&v>252.08&&v<294.18)return true
 if(side<75.8||v<13.5||v>296)return false
 return !!onLink(u,v,.37)
}
export function airportZone(p){
 return p.y>9.976&&p.y<10.318&&p.x>11666&&p.x<12175&&p.z> -9439&&p.z< -9112
}
export function beltAt(u,v){
 for(const {spans} of routes)for(const p of spans){
   if(!p.banks.length)continue
   const a=u-p.x,b=v-p.z
   const t=a*p.u+b*p.v
   if(t<0||t>p.length)continue
   const across=b*p.u-a*p.v
   if(abs(abs(across)-axis)>edge-.051)continue
   for(const {a,b} of p.banks)if(t>a&&t<b){
     const sign=across>0?-1:1
     return {p,t,across,sign,left:sign>0?b-t:t-a}
   }
 }
}
export function installLinks(sg){
 sg.airportCrowd=publicFloor
 // The T3 facade runs exactly east-west in this frame. The bridge
 // landing is fractionally oblique, leaving a 0–27 mm joint below.
 const joint=[[-148.452,292.485],[-142.319,292.485],[-142.319,292.65],[-148.452,292.65]]
 sg.obstacle(joint.flatMap(([u,v])=>station(u,v)),9.48,.62,.52).linkJoint=true
 // A glass blade occupies 65 mm, a rubber handrail 96 mm. A separate
 // volume at the step edge would increase the resting altitude.
 for(const {spans} of routes)for(const p of spans)for(const {a,b} of p.banks)
   for(const side of [-axis,axis])for(const h of [-edge,edge]){
     const q=side+h
     const polygon=[[a-.52,q-.05],[b+.52,q-.05],[b+.52,q+.05],[a-.52,q+.05]]
     const f=sg.obstacle(polygon.flatMap(([t,d])=>station(...p.point(t,d))),linkLevel-.005,1.02,.005)
     f.linkRail=true
   }
}

