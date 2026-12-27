// Keep the marked bus and taxi lanes, overhead spans, doors, kerb gaps
// and the local/road height transition under independent regression.
import {strict as assert} from 'node:assert'
import * as T from 'three'
import {sg} from './sg-build-data.mjs'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {airportPoint as w,terminalPoint as p,JEWEL} from '../cities/singapore/places/resort/jewel.js'
const root=new T.Group()
buildIcons(root,sg)
const {abs,hypot,max,min,ceil}=Math
let count=0,failures=0
function lane(id,bias=0,width=1.04,height=2.84,range=[-Infinity,Infinity]){
 const f=sg.ways[id],pts=f.pts
 const errors=[],tests=[]
 let last,peak=0,delta=0,over=Infinity
 for(let i=2;i<pts.length;i+=2){
   const x0=pts[i-2],z0=pts[i-1],dx=pts[i]-x0,dz=pts[i+1]-z0
   const length=hypot(dx,dz)
   if(length<.003)continue
   const n=ceil(length/.36)
   for(let j=0;j<=n;j++){
     const x=x0+dx*j/n+bias*dz/length,z=z0+dz*j/n-bias*dx/length
     const [u,v]=p(x,z)
     if(v<range[0]||v>range[1])continue
     const y=sg.roadY(f,x,z),under=sg.ground(x,z,y+.396),head=sg.airportCeiling(x,z,y)
     const hit=sg.push({x,z},y,width,height,.391)
     if(head!=null)over=min(over,head-y)
     if(last)peak=max(peak,abs(y-last.y)/max(.021,hypot(last.x-x,last.z-z)))
     last={x,z,y}
     delta=max(delta,abs(under-y))
     if(hit||abs(under-y)>.209||head!=null&&head<y+height+.042){
        if(!errors.length||count-errors.at(-1).k>28)errors.push({u:+u.toFixed(2),v:+v.toFixed(2),y:+y.toFixed(3),under:+under.toFixed(3),head,hit,k:count})
        failures++
     }
     count++;tests.push(y)
   }
 }
 console.log(id,bias.toFixed(2),tests.length,peak.toFixed(3),delta.toFixed(3),over.toFixed(3),'clusters',errors.length)
 if(errors.length)console.log(JSON.stringify(errors.slice(0,6)))
}
for(const {id,width} of JEWEL.roadbeds){
 lane(id,0,1.275,3.514)
 if(width>7)lane(id,width*.5-1.943,1.275,3.514)
}
lane(106620,1.712,1.294,3.553,[340.73,666.66])
lane(106629,3.281,1.292,3.553,[347.83,505.22])
lane(146431,.523,1.286,3.413)
for(const id of [146456,146457,146434,140698,152093,152108,152102])lane(id,0,1.292,3.473)
for(const [x,z,y] of [[51.632,421.,4.18],[239.813,2441.01,4.18],[236.423,2519.,10.213],[236.49,2441.,4.065],[229.772,2519.,10.1]]){
 const [u,v]=w(x,z)
 assert.ok(abs(sg.ground(u,v,y+.312)-y)<.013)
 assert.ok(!sg.push({x:u,z:v},y,.426,1.88,.382))
}
console.log(count,'road samples',failures,'errors')
assert.equal(failures,0)

