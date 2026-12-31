// Surveyed corners of the straight runs between the bastions.
// A continuous pitch keeps a pier or a short survey edge from
// introducing an extra gap in the row over the gate.
const runs=[[-869.625,-752.25],[-730.125,-623.25],[-599.5,-489.75]]
const west=runs[0][0],east=runs.at(-1)[1]
export const faceOffset=.012
export const standardHeight=6,binHeight=.805
export const crest={sill:1.09,top:1.76,interval:2.7,opening:.56}
export function onWalk(a,b){
 return Math.min(a[0],b[0])>=west&&Math.max(a[0],b[0])<=east&&
  Math.min(a[2],b[2])>=830&&Math.max(a[2],b[2])<=864
}
export function section(a,b,style,len){
 if(!onWalk(a,b))return
 const lo=Math.min(a[0],b[0]),hi=Math.max(a[0],b[0])
 if(style==='inner')return {high:.88,wide:.45}
 if(style!=='outer'||a[0]===b[0]&&(a[0]===west||a[0]===east))return
 const run=runs.find(([l,r])=>lo>=l&&hi<=r&&lo<hi)
 const width=run?run[1]-run[0]:len
 const count=Math.max(1,Math.round(width/crest.interval)),pitch=width/count
 const phase=x=>(a[0]<b[0]?x-run[0]:run[1]-x)/pitch
 const start=run?phase(a[0]):0,end=run?phase(b[0]):count
 const gap=crest.opening/crest.interval/2
 const station=t=>len*(t-start)/(end-start)
 const merlons=[],slots=[]
 for(let i=Math.floor(start);i<end;i++){
  const l=Math.max(start,i+gap),r=Math.min(end,i+1-gap)
  if(r>l)merlons.push({l:station(l),r:station(r),span:[l,r,r,l]})
  const u=station(i+.5)
  if(u>.12&&u<len-.12)slots.push(u)
 }
 return {high:crest.sill,wide:.51,rise:crest.top-crest.sill,merlons,slots,span:[start,end,end,start]}
}

export function openBastion(side,mid){
 return side==='S'&&(mid===-611.375||mid===-741.1875)
}

// The outer tips of these two returns meet the lawn. A mature
// plane tree can reach 6.4 m from its trunk and through the parapet.
export function nearReturn(x,z){
 if(z<847||z>855)return false
 const [a,b]=runs[0]
 return x>=a&&x<=b&&Math.min(x-a,b-x)<6.5
}

export function crestFixtures(data,kit,{face}){
 function place(x,z,lamp){
  const y=kit.surface(x,z),r=lamp?.16:.24
  data.obstacle([x-r,z-r,x+r,z-r,x+r,z+r,x-r,z+r],y-1,(lamp?standardHeight:binHeight)+1,1)
  kit.place([x,y,z],{kind:'crestFixture',x,y,z,lamp})
 }
 // The lamp row continues past both platforms. Where the curtain
 // bends inwards, leave the pole base clear of the parapet.
 const pitch=15.09,anchor=-571.77
 const first=anchor+pitch*Math.ceil((west+.7-anchor)/pitch)
 for(let x=first;x<east-.7;x+=pitch)place(x,Math.min(848.27,face(x)-.84),true)
 // Leave the walk clear between the two bins by the sentry
 // and the row that starts opposite the first open platform.
 const bin=x=>place(x,face(x)-13.02,false)
 bin(-518)
 bin(-549.5)
 for(let x=-612.5;x>west;x-=31.5)bin(x)
}
