// Surveyed corners of the straight runs between the bastions.
// A continuous pitch keeps a pier or a short survey edge from
// introducing an extra gap in the row over the gate.
const runs=[[-869.625,-752.25],[-730.125,-623.25],[-599.5,-489.75]]
const west=runs[0][0],east=runs.at(-1)[1]
export const faceOffset=.012
export const crest={sill:1.09,top:1.76,interval:2.7,opening:.56}
export function section(a,b,style,len){
 const lo=Math.min(a[0],b[0]),hi=Math.max(a[0],b[0])
 if(lo<west||hi>east||a[2]<830||a[2]>864||b[2]<830||b[2]>864)return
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

export function crestFixtures(data,kit,{face,spurs}){
 function place(x,z,lamp){
  const y=kit.surface(x,z),r=lamp?.16:.28
  data.obstacle([x-r,z-r,x+r,z-r,x+r,z+r,x-r,z+r],y-1,lamp?6.49:1.94,1)
  kit.place([x,y,z],{kind:'crestFixture',x,y,z,lamp})
 }
 // Keep the entrances to the two platforms clear. On the north side
 // the bins stand beyond the drains against the low wall.
 const pitch=6.225,anchor=-552
 const first=anchor+pitch*Math.ceil((west+.7-anchor)/pitch)
 for(let x=first;x<east-.7;x+=pitch){
  if(spurs.every(p=>x<p.lo-.8||x>p.hi+.8))place(x,face(x)-1.03,true)
 }
 for(let x=-498;x>west;x-=24)place(x,face(x)-12.98,false)
}
