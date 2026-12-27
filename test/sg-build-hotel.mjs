// Standing headroom along the T3 link and across each lane of the
// mapped terminal roads beneath the two hotel masses.
import {strict as assert} from 'node:assert'
import * as T from 'three'
import {sg} from './sg-build-data.mjs'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {airportPoint as w,terminalPoint as p,JEWEL} from '../cities/singapore/places/resort/jewel.js'
const root=new T.Group()
buildIcons(root,sg)
for(const i of JEWEL.hotelKeys)assert.equal(sg.buildings[i].resortIcon,true)
let failures=0,total=0
function path(label,steps,width,top,height){
 let hits=0,first=null,closest=Infinity
 for(let i=1;i<steps.length;i++){
    const [a,b]=steps[i-1],[u,v]=steps[i]
    const L=Math.hypot(u-a,v-b),D=Math.ceil(L/.156)
    for(let k=0;k<=D;k++){
      const t=k/D,X=a+(u-a)*t,Z=b+(v-b)*t
      const y=height(X,Z)
      for(const f of [-.47,-.224,0,.224,.47]){
          const x=X+(v-b)/L*f*width,z=Z-(u-a)/L*f*width
          const test={x,z}
          const push=sg.push(test,y,.191,top,.29)
          const roof=sg.soffit(x,z,y)
          if(roof!=null)closest=Math.min(closest,roof-y)
          if(push||roof!=null&&roof-y<top){
            hits++
            first??={coord:p(x,z),world:[x,z],forced:p(test.x,test.z),y,roof}
          }
          total++
      }
    }
 }
 console.log(label,{hits,clearance:closest,first})
 failures+=hits
}
for(const id of [102216,102220,102222,102234]){
   const q=sg.ways[id],steps=[]
   for(let i=0;i<q.pts.length;i+=2)steps.push([q.pts[i],q.pts[i+1]])
   path(q.name||String(id),steps,q.h,4.434,(x,z)=>sg.roadY(q,x,z))
}
path('T3 to Jewel',[w(-146.372,82.887),w(-145.411,284.42)],2.427,1.88,()=>10.1)
const door=(u,v)=>w(-121.655-.99973*u+.023218*v,274.689-.023218*u-.99973*v)
let previous=4.18,step=0
const follow=(x,z)=>{
    const y=sg.ground(x,z,previous+.362)
    const change=Math.abs(y-previous)
    if(change>step){step=change;if(step>.265)console.log('abrupt step',p(x,z),previous,y)}
    previous=y
    return y
}
path('T3 arrival to reception and back',[
   w(-136.67,343.54),w(-136.67,300.617),w(-128.39,297.81),
   ...[[6.1,-19.17],[6.1,-7.62],[0,-7.62],[0,10.05],[4.16,11.125],
       [4.27,1.45],[0,1.45],[0,-7.62],[6.,-7.62],[6.,-19.171]].map(([u,v])=>door(u,v))
],.886,1.88,follow)
const link=[
     w(-145.692,285.22),w(-145.55,297.381),w(-128.289,297.615),
     ...[[6.1,-19.17],[6.1,1.173],[12.692,1.173],[12.692,14.818],
       [5.115,14.818],[5.115,10.372],[.5,10.269]].map(([u,v])=>door(u,v))]
previous=10.1
path('L2 Jewel walkway to Crowne Plaza check-in',link,.921,1.88,follow)
assert.ok(Math.abs(previous-4.18)<.012)
path('L1 check-in to L2 Jewel walkway',link.slice().reverse(),.921,1.88,follow)
assert.ok(Math.abs(previous-10.1)<.012)
console.log({step})
assert.ok(step<=.265)
console.log({total,failures})
assert.equal(failures,0)
