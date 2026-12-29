// Clockwise timber stair. The top landing also covers the approach to the
// first flight, so it has to be a slab with space underneath.
const core=1.25,edge=2.85,mid=(core+edge)/2,count=12
const axes=[[1,0],[0,1],[-1,0],[0,-1]]

function winding(x,z,deck,top){
 const runs=[],rise=(top-deck)/4
 for(const [k,[a,b]] of axes.entries()){
  const low=deck+k*rise,high=low+rise
  const point=(u,v=-mid)=>[x+u*a-v*b,z+u*b+v*a]
  const along=(u,v)=>(u-x)*a+(v-z)*b
  const from=(u,v)=>(v-z)*a-(u-x)*b
  const height=u=>low+Math.max(1,Math.min(count,Math.ceil((u+core)*count/(core*2))))*rise/count
  runs.push({point,along,from,height,low,high,count,edge,core})
 }
 return runs
}

export function joinery(site,block){
 const {colX,colZ,deck}=site
 const bell=site.id==='bell'
 const x=bell?4.62:-11.62,z=bell?4.62:4.42
 const w=colX-2.3,d=colZ-2.3,top=deck+9.01
 const span=colX-.8,depth=colZ-.8
 const local=(a,b)=>{
  const {c,s}=site.base,dx=a-site.x,dz=b-site.z
  return [dx*c+dz*s,dz*c-dx*s]
 }
 const inside=p=>p.y>=site.y+deck-.12&&p.y<site.y+top+8&&
  Math.abs(p.x-site.x)<colX&&Math.abs(p.z-site.z)<colZ
 function enclosed(p){
  if(!inside(p))return false
  const [u,v]=local(p.x,p.z)
  return Math.abs(u)<w&&Math.abs(v)<d
 }
 function stairs(p){
  if(!inside(p)||p.y>site.y+top+.35)return false
  const [u,v]=local(p.x,p.z)
  return Math.abs(u-x)<edge+.32&&Math.abs(v-z)<edge+.32
 }

 const opening=1.37
 for(const sign of [-1,1]){
  for(const side of [-1,1]){
   block(side*(w+opening)/2,d*sign,(w-opening)/2,.128,top+5.31,deck)
   block(w*sign,side*(d+opening)/2,.128,(d-opening)/2,top+5.31,deck)
   block(side*(opening+.096),sign*(d-.59),.085,.53,top+2.29,deck)
   block(sign*(w-.59),side*(opening+.096),.53,.085,top+2.29,deck)
  }
  block(0,sign*depth,span,.099,top+.94,top)
  block(sign*span,0,.099,depth,top+.94,top)
  for(const [floor,lintel,cap] of [[deck,3.35,top-.38],[top,2.18,top+5.31]]){
   block(0,d*sign,opening,.128,cap,floor+lintel)
   block(w*sign,0,.128,opening,cap,floor+lintel)
  }
  block(0,sign*(d+.75),span,.75,26.7,top+2.87)
  block(sign*(w+.75),0,.75,d,26.7,top+2.87)
 }
 block(0,0,w,d,26.7,top+7.4)
 const boards=[
  [-span,-depth,span,z-edge],[-span,z+edge,span,depth],
  [-span,z-edge,x-edge,z+edge],[x+edge,z-edge,span,z+edge],
  [x-edge,z-edge,x-core,z-core]
 ]
 for(const [l,t,r,b] of boards)block((r+l)/2,(b+t)/2,(r-l)/2,(b-t)/2,top,top-.38)
 const posts=[]
 for(const a of bell?[-4.62,4.62]:[-11.62,-4.24,4.24,11.62])for(const b of [-z,z]){
  if(a===x&&b===z)continue
  block(a,b,.221,.221,top+3,deck)
  posts.push([a,b])
 }
 block(x,z,core,core,top+.96,deck)
 const rect=(p,q,h,y,margin=0)=>block((p[0]+q[0])/2,(p[1]+q[1])/2,
  Math.abs(p[0]-q[0])/2+margin,Math.abs(p[1]-q[1])/2+margin,h,y)
 const runs=winding(x,z,deck,top)
 for(const [i,run] of runs.entries()){
  const {point,high,height,along}=run
  const stair=rect(point(-core,-edge),point(core,-core),high,deck)
  stair.roofY=(a,b)=>site.y+height(along(...local(a,b)))
  stair.noLens=true
  if(i<3)rect(point(core,-edge),point(edge,-core),high,deck)
  const end=i===3?core:edge
  const begin=i===0?-core:-edge
  const rail=rect(point(begin,-edge),point(end,-edge),high+.94,deck,.055)
  rail.noLens=true
  rail.roofY=(a,b)=>stair.roofY(a,b)+.94
  rect(point(begin,-edge),point(end,-edge),top+.94,top,.055)
 }
 rect([x-core,z-edge],[x-core,z-core],top+.94,top,.055)

 function surface(a,b,maxY,y){
  const u=a-x,v=b-z
  if(maxY>=site.y+top&&Math.abs(a)<=span&&Math.abs(b)<=depth&&
    (Math.abs(u)>=edge||Math.abs(v)>=edge||u<=-core&&v<=-core))return Math.max(y,site.y+top)
  if(Math.abs(u)>edge||Math.abs(v)>edge)return y
  for(const {from,along,height} of runs){
   if(from(a,b)>-core||along(a,b)<-core)continue
   const step=site.y+height(along(a,b))
   if(step<=maxY)y=Math.max(y,step)
  }
  return y
 }
 return {x,z,core,opening,top,span,depth,posts,boards,runs,stairs,enclosed,surface}
}
