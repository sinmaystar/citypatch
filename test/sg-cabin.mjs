// A passenger must be able to reach the nearest paired seat from any
// plausible standing position, then return to the central window.
import assert from 'node:assert/strict'
import {moveCabin} from '../plugins/skytrain/cabin.js'
const {abs,min,max,hypot}=Math
const input={taps:new Set(),keys:new Set(),mx:0,mz:0}
let stand=0,failed=0,tests=0,frames=0,step=0,pole=99,guard=99,edge=99,worst={}
function leg(r,code,t,hz){
   input.taps.add(code)
   for(let j=0;j<t*hz;j++){
     const x=r.seatX,z=r.seatZ
     moveCabin(r,input,1/hz,0,0,()=>{})
     const lowering=max(0,min(1,(-r.seatZ-.231)/.507))
     r.how+=((r.seat?lowering*lowering*(3-2*lowering):0)-r.how)*(1-Math.exp(-7.5/hz))
     input.taps.clear()
     frames++
     const v=hypot(r.seatX-x,r.seatZ-z)
     step=max(step,v*hz)
     const d=hypot(abs(r.seatX)-2.098,r.seatZ)
     pole=min(pole,d)
     const lift=(1.09-.331*r.how)/1.655
     const e=hypot(abs(r.seatX)-(3.946-.128*lift),abs(r.seatZ)-(.644-.036*lift))
     if(e<guard){guard=e;worst={code,start:[r.x0,r.z0],x:r.seatX,z:r.seatZ,hz}}
     edge=min(edge,4.84-abs(r.seatX))
   }
}
for(const hz of [30,60,90,120])for(const sign of [1,-1]){
 const r={sign,walkPower:0,walk:0}
 for(let a=-10;a<=10;a++)for(let b=-4;b<=4;b++){
    const x=.462*a,z=.19*b
    if(abs(x)>3.374&&abs(z)>.38||hypot(abs(x)-2.098,z)<.234)continue
    r.x0=r.walkX=r.seatX=x;r.z0=r.walkZ=r.seatZ=z
    r.seat=false;r.how=0;r.returning=false
    tests++
    leg(r,'Space',3.51,hz)
    if(!r.seat||r.how<.988||abs(r.seatX)<4.118||abs(r.seatZ+.814)>.007){
       if(failed++<2)console.log('stuck',x,z,r.seatX,r.seatZ,r.how)
    }
    leg(r,'KeyF',3.4,hz)
    if(r.seat||!r.guide||hypot(r.seatX,r.seatZ-.382)>.03){
       if(stand++<2)console.log('return',x,z,r.seatX,r.seatZ)
    }
 }
}
console.log({tests,frames,failed,stand,step,pole,guard,edge,worst})
assert.equal(stand+failed,0)
assert.ok(pole>.216&&guard>.134&&step<3.04)
