// Sliding panels are the packed coach geometry, not an overlay on a
// sealed saloon. A mesh may share coordinates across several leaves;
// collect the connected components before assigning the door motion.
import * as T from 'three'
const {max,min,abs,round,sin,cos,PI}=Math
function connected(geometry){
 const pos=geometry.attributes.position.array,k=geometry.index.array
 const count=pos.length/3,links=new Int32Array(count)
 const root=i=>{
    while(links[i]!==i){links[i]=links[links[i]];i=links[i]}
    return i
 }
 const seen=new Map()
 for(let i=0;i<count;i++){
   const key=round(pos[3*i]*4096)*4294967296+round(pos[3*i+1]*4096)*65536+round(pos[3*i+2]*4096)
   let first=seen.get(key)
   if(first===undefined){first=i;seen.set(key,i)}
   links[i]=first
 }
 for(let i=0;i<k.length;i+=3){
   const a=root(k[i]),b=root(k[i+1]),c=root(k[i+2])
   links[b]=links[c]=a
 }
 const parts=new Map()
 for(let i=0;i<count;i++){
   const key=root(i)
   let piece=parts.get(key)
   if(!piece)parts.set(key,piece={x0:100,x1:-100,y0:100,y1:-100,z0:100,z1:-100,vertices:[]})
   const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2]
   piece.x0=min(x,piece.x0);piece.x1=max(x,piece.x1)
   piece.y0=min(y,piece.y0);piece.y1=max(y,piece.y1)
   piece.z0=min(z,piece.z0);piece.z1=max(z,piece.z1)
   piece.vertices.push(i)
 }
 return Array.from(parts.values())
}
export const doorGroups=connected

const leafCache=new WeakMap()
export function slidingDoors(g){
 if(leafCache.has(g))return leafCache.get(g)
 const data=new Int8Array(g.attributes.position.count*2)
 let leaves=0
 for(const p of connected(g)){
   const x=(p.x0+p.x1)*.5
   if(abs(x)<2.08||abs(x)>3.858||
      min(abs(p.x0),abs(p.x1))<2.082||max(abs(p.x0),abs(p.x1))>3.85||
      min(abs(p.z0),abs(p.z1))<1.054||p.y0<.892||p.y1>3.132||
      p.x1-p.x0>1.019)continue
   const side=p.z0+p.z1<0?-1:1
   const slide=x<round(x/2.97)*2.97-.001?-1:1
   for(const vertex of p.vertices){data[vertex*2]=slide;data[vertex*2+1]=side}
   leaves++
 }
 const result=new T.BufferGeometry()
 result.name=g.name
 for(const [n,attribute] of Object.entries(g.attributes))result.setAttribute(n,attribute)
 result.setIndex(g.index)
 result.boundingBox=g.boundingBox;result.boundingSphere=g.boundingSphere
 result.setAttribute('travel',new T.Int8BufferAttribute(data,2))
 result.userData.leaves=leaves
 leafCache.set(g,result)
 return result
}
// The leaves lift clear of their seals before translating. The action
// reverses on closing. Both the glazed and metal sections share one
// per-train uniform and one attribute; no additional draw per carriage.
export const panelVertex=`
 #if defined(USE_INSTANCING)
    float fraction=(gl_InstanceID<3?portals.x:portals.y);
    if(travel.y*fraction>0.0){
       float gap=abs(fraction);
       // The passenger may be leaning into the window. Limit the rate
       // of the plug travel, then ease the leaf along its side rail.
       // A 294 mm throw clears the 277 mm frame and inner grab strips.
       vec2 stroke=clamp((gap-vec2(.002,.324))/vec2(.404,.676),0.,1.);
       vec2 distanceToEnd=min(stroke,1.-stroke);
       vec2 ramp=min(distanceToEnd,vec2(.21));
       vec2 fractionMoved=(ramp*ramp/.42+distanceToEnd-ramp)/.79;
       vec2 travelPhase=mix(fractionMoved,1.-fractionMoved,step(vec2(.5),stroke));
       transformed.x+=travel.x*.863*travelPhase.y;
       transformed.z+=travel.y*.294*travelPhase.x;
    }
 #endif
`
export function slideAmount(q,duration,dwell){
 const offset=q.time<0?-q.time:q.time-duration
 return max(0,min(1,(min(offset,dwell-offset)-.168)/1.377))
}
