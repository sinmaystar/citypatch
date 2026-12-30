import {hipLevel} from './pitch.js'

const {abs}=Math

// Both halls have five front bays. Preserve the mapped roof outline,
// leave the centre open and use a deeper terrace at the Mahavira Hall.
export function sanctuary(data,site,kind){
 const {x,z,y,w,d,h}=site
 const main=kind==='mahavira'
 const risers=main?6:5,rise=.154,going=.377,deck=.079+risers*rise
 const a=w-1.465,b=d-2.866,front=d-1.349
 const core=main?2.252:2.351,turn=(a-core)*.541+core
 const columns=[-a,-turn,-core,core,turn,a]
 const eave=main?6.483:6.451,ceiling=eave-.573
 const roof={w,d,eave,peak:h-1.017,kick:main?.799:.743,rise:main?1.038:1.172,run:main?2.927:3.121}
 const terrace={w:w-.601,north:-d+.694,south:d+(main?1.026:.763)}
 const gap=core-.426
 const entrance=terrace.south+going*risers
 const stair={half:main?3.093:2.947,rise,going,risers,entrance}
 if(main)stair.panel={half:.764,lower:.248,upper:deck+.169}
 const tables=[{x:0,z:-1.986,w:main?3.873:3.037,d:1.427,h:1.046},
  {x:0,z:.316,w:main?3.116:2.77,d:.436,h:1.031}]
 const posts=[]
 const fixtures=[]
 function solid(u,v,du,dv,top,bottom=0){
  const l=x+u-du,r=x+u+du,t=z+v-dv,q=z+v+dv
  return data.obstacle([l,t,r,t,r,q,l,q],y,top,bottom)
 }
 const floor=solid(0,(terrace.south+terrace.north)/2,terrace.w,(terrace.south-terrace.north)/2,deck)
 floor.platform=true
 const length=going*risers
 const stairway=solid(0,entrance-length/2,stair.half,length/2,stair.panel?.upper??deck)
 stairway.platform=stairway.noLens=true
 stairway.roofY=(u,v)=>{
  const run=Math.max(0,Math.min(length,entrance+z-v))
  if(stair.panel&&abs(u-x)<stair.panel.half){
   const {lower,upper}=stair.panel
   return y+lower+(upper-lower)*run/length
  }
  return y+.079+rise*Math.min(risers,Math.floor(run/going)+1)
 }
 function pillar(u,v,r){
  posts.push({u,v,r})
  solid(u,v,r*1.203,r*1.203,ceiling,deck)
 }
 for(const side of [-1,1]){
  solid(side*(a+gap)*.5,b,(a-gap)*.5,.118,ceiling,deck)
  solid(side*a,0,.161,b+.136,ceiling,deck)
  solid(side*gap,b+.37,.067,.532,deck+3.215,deck)
  for(const v of [-b,0,b])pillar(a*side,v,.189)
  for(const u of [turn,core])pillar(side*u,-b,.183)
 }
 solid(0,-b,a,.14,ceiling,deck)
 if(main){
  solid(0,-b-.207,core,.122,deck+.718,deck)
  solid(0,-b-.344,.367,.301,deck+2.619,deck)
 }
 solid(0,b,gap,.132,ceiling,deck+3.215)
 for(const u of columns)pillar(u,front,.202)
 for(const t of tables){
  solid(t.x,t.z,t.w,t.d,deck+t.h,deck)
  if(t.z<0)solid(t.x,t.z,t.w-.52,t.d-.262,ceiling-.292,deck+t.h)
 }
 for(const side of [-1,1]){
  const u=(a-.717)*side,w=b-.648,top=deck+.712,back=main?1.96:2.917
  fixtures.push({side,z:-side*u,w,back})
  solid(u,0,.559,w,top,deck)
  solid(u+side*.31,0,.081,w,top+back+.086,top)
  if(main)solid(u,0,.333,w-.112,top+1.51,top)
 }
 const span=solid(0,0,w,d,h,ceiling)
 span.roofY=(u,v)=>y+hipLevel(roof,abs(u-x),abs(v-z))
 site.sanctuary={main,deck,front,terrace,roof,stair,ceiling,gap,posts,tables,fixtures}
 site.rooms={
  enclosed:p=>abs(p.x-x)<a&&abs(p.z-z)<b&&p.y>=y+deck-.28&&p.y<y+ceiling,
  stairs:p=>abs(p.x-x)<stair.half&&p.z-z>=terrace.south-.4&&p.z-z<entrance+.23&&p.y<y+deck+.43
 }
 Object.assign(site,{columns,a,b,colY:ceiling})
 return site
}
