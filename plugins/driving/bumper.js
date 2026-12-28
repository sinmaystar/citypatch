// Oriented bumpers. Gaps are measured along the direction of travel
// between the two envelopes, not between vehicle centres.
const {min,max,abs,cos,sin}=Math
const big=1e5
function interval(d,r,v){
 if(abs(v)<1e-7)return abs(d)<=r?-big:big
 return (d-Math.sign(v)*r)/v
}
export function closingDistance(car,other,reverse=false,anticipate=false,margin=0){
 const a=car.spec,b=other.spec||other,dir=reverse?-1:1
 const fx=sin(car.yaw),fz=-cos(car.yaw)
 const gx=other.fx??sin(other.yaw),gz=other.fz??-cos(other.yaw)
 const x=other.p.x-car.p.x,z=other.p.z-car.p.z
 const c=abs(fx*gx+fz*gz),s=abs(fx*gz-fz*gx)
 const H=a.length*.5+margin,W=a.width*.5+margin,h=b.length*.5,w=b.width*.5
 // Relative velocity per metre of forward travel. At low speed allow
 // cross traffic a short head start instead of predicting a frozen lane.
 const advance=anticipate?(other.speed||0)/max(1.71,abs(car.speed)):0
 const dx=dir*fx-advance*gx,dz=dir*fz-advance*gz
 const u=z*fx-x*fz,v=x*fx+z*fz,r=z*gx-x*gz,t=x*gx+z*gz
 const U=dz*fx-dx*fz,V=dx*fx+dz*fz,R=dz*gx-dx*gz,T=dx*gx+dz*gz
 const A=W+c*w+s*h,B=H+c*h+s*w,C=w+c*W+s*H,D=h+c*H+s*W
 const start=max(interval(u,A,U),interval(v,B,V),interval(r,C,R),interval(t,D,T))
 const end=-max(interval(u,A,-U),interval(v,B,-V),interval(r,C,-R),interval(t,D,-T))
 if(end<max(0,start)||end<.0001||start<0&&v*dir<0)return Infinity
 return max(0,start)
}
// Return both the live distance (for the display) and the distance at
// which present paths would cross (for an approaching object).
export function senseTraffic(v,traffic,reverse=false,limit=7){
 let gap=limit,conflict=limit,bearing=0
 for(const other of traffic||[]){
    if(!other||other===v||!(other.spec||other.width))continue
    const x=other.p.x-v.p.x,z=other.p.z-v.p.z
    if(abs(x)>29||abs(z)>29||other.p.y>v.p.y+v.spec.height-.18||other.p.y+(other.spec||other).height<v.p.y+.27)continue
    const live=closingDistance(v,other,reverse)
    if(live<gap){
       gap=live
       bearing=x*cos(v.yaw)+z*sin(v.yaw)
    }
    if( (other.speed||0)<.069&&live>=limit)continue
    const when=closingDistance(v,other,reverse,true,.066)
    conflict=min(conflict,when)
 }
 return {gap,conflict,bearing}
}


// The attempted pose is still available before the road solver rolls it
// back. Use its separating axis to distinguish a scrape from a square hit.
export function bumperImpact(car,other,padding=0){
 const a=car.spec??car,b=other.spec??other
 const {x,y,z}=car.p,q=other.p
 const dx=q.x-x,dz=q.z-z
 if(abs(dx)>12||abs(dz)>12||y+a.height<=q.y-.12||y>=q.y+b.height)return
 const ca=cos(car.yaw),sa=sin(car.yaw),cb=cos(other.yaw),sb=sin(other.yaw)
 const c=abs(ca*cb+sa*sb),s=abs(sa*cb-ca*sb)
 const w=a.width*.5,l=a.length*.5,u=b.width*.5,d=b.length*.5
 let depth=Infinity,nx=0,nz=0
 for(const [ax,az,reach] of [[ca,sa,w+c*u+s*d],[-sa,ca,l+s*u+c*d],
   [cb,sb,u+c*w+s*l],[-sb,cb,d+s*w+c*l]]){
   const offset=dx*ax+dz*az,gap=reach+padding-abs(offset)
   if(gap<=0)return
   if(gap<depth){depth=gap;nx=(offset<0?-1:1)*ax;nz=(offset<0?-1:1)*az}
 }
 const vs=car.speed??0,os=other.speed??0
 const speed=(vs*sa-os*sb)*nx+(os*cb-vs*ca)*nz
 const reach=w*abs(nx*ca+nz*sa)+l*abs(nz*ca-nx*sa)
 return {speed,point:{x:x+nx*reach,y:max(y,q.y)+min(a.height,b.height)*.55,z:z+nz*reach}}
}
