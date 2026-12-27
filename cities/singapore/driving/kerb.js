// Exit and camera tests use the actual oriented bus/vehicle footprint.
// On a bend the trailing corner is a long way behind the driver's seat.
const {abs,min,max,hypot}=Math
function traffic(g,p,radius){
 return (g.plugins?.bodies(null,p.x,p.z,radius)??[]).filter(v=>v.width&&v.length&&v.height).map(v=>{
   const c=Math.cos(v.yaw),s=Math.sin(v.yaw)
   return {...v,p:v.position,rx:c,rz:s,fx:s,fz:-c}
 })
}

export function exitClearance(g,p){
 let margin=4.5
 for(const v of traffic(g,p,46)){
   const x=p.x-v.p.x,z=p.z-v.p.z
   if(abs(x)>45||abs(z)>45||p.y+1.76<v.p.y||p.y>v.p.y+v.height+.16)continue
   const u=abs(x*v.rx+z*v.rz)-v.width*.5
   const a=x*v.fx+z*v.fz
   const d=max(-a,a-min(27,max(0,v.speed)*1.43))-v.length*.5
   margin=min(margin,hypot(max(u,0),max(d,0)))
 }
 return margin
}
// Slab intersection in a translating lane frame. Both present-time and
// anticipated stops are used so a passing bus cannot slice through a
// stationary camera or force a full-length correction in a single frame.
function face(u,d,r){
 if(abs(d)<1e-7)return abs(u)<=r?-1e5:1e5
 return (-Math.sign(d)*r-u)/d
}
function hit(x,y,z,du,dy,db,w,h,b,far){
 const a=max(0,face(x,du,w),face(y,dy,h),face(z,db,b))
 if(a>far)return far
 const t=min(-face(x,-du,w),-face(y,-dy,h),-face(z,-db,b))
 return a<=t?max(.16,a-.16):far
}
export function movingClearance(g,p,ray,far){
 let hard=far,desired=far
 for(const v of traffic(g,p,34)){
   const dx=p.x-v.p.x,dz=p.z-v.p.z
   if(abs(dx)>27||abs(dz)>27||p.y>v.p.y+v.height+far*.8||p.y<v.p.y-far*.8)continue
   const x=dx*v.rx+dz*v.rz,b=dx*v.fx+dz*v.fz
   const u=ray.x*v.rx+ray.z*v.rz,d=ray.x*v.fx+ray.z*v.fz
   const w=v.width*.5+.165,h=v.height*.5+.075,l=v.length*.5+.138,y=p.y-v.p.y-v.height*.5
   if(abs(x)>w+far*abs(u)+3.8||abs(b)>l+far*abs(d)+8.2)continue
   const direct=hit(x,y,b,u,ray.y,d,w,h,l,hard)
   const low=.16
   hard=min(hard,max(low,direct))
   const vx=g.vel.x,vz=g.vel.z
   const cross=vx*v.rx+vz*v.rz,along=vx*v.fx+vz*v.fz-v.speed
   for(let j=1;j<=8;j++){
     const t=j*.068,cost=max(0,t-.102)*10.66
     if(cost+low>=desired)break
     const depth=hit(x+t*cross,y,b+t*along,u,ray.y,d,w+.076,h+.074,l+.09,desired)
     desired=min(desired,max(low,depth)+cost)
   }
 }
 return {hard,desired:min(hard,desired)}
}
