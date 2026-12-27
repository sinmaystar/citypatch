// Keep a side-street mouth open when traffic queues downstream. A
// one-way driveway can be incoming only: its junction then has *one*
// outgoing edge and does not appear to be a conflict in a route graph.
import {lanePose} from './path.js'
import {pedestrianRadius} from './contact.js'
const {abs,hypot,min,max,floor}=Math
const branches=new WeakMap()
function approaches(road,e){
 const known=branches.get(e)
 if(known!==undefined)return known
 const a=e.f.pts,i=e.last,j=i-e.step
 const x=a[i],z=a[i+1],dx=x-a[j],dz=z-a[j+1],len=hypot(dx,dz)
 const fx=dx/len,fz=dz/len,rx=-fz,rz=fx
 let result=null
 const rows=road.waysInCell(floor(x/64),floor(z/64))
 if(rows&&len>.08&&e.f.type<19&&!(e.f.flags&3))for(const f of rows){
   if(f===e.f||f.type>19||f.flags&3||f.h<2.6||f.type<e.f.type)continue
   if(x<f.left||x>f.right||z<f.top||z>f.bottom)continue
   const a=f.pts
   for(let k=0;k<a.length;k+=2){
     if(a[k]!==x||a[k+1]!==z)continue
     for(const side of [-2,2]){
       const h=k+side
       if(h<0||h>=a.length)continue
       const u=a[h]-x,v=a[h+1]-z,d=hypot(u,v)
       if(d<.16)continue
       const across=(u*rx+v*rz)/d
       if(abs(across)<.574)continue
       const along=(u*fx+v*fz)/d
       ;(result??=[]).push({x,z,fx,fz,rx,rz,f,across,along,local:f.type===19||f.type===18&&f.h<8.3})
     }
   }
 }
 branches.set(e,result)
 return result
}
const spans=new WeakMap()
function zone(v,p){
 const known=spans.get(p)
 if(known!==undefined)return known
 const e=p.e,to=p.out
 const rows=approaches(v.road,e)
 let region=null
 if(rows&&to){
   const a=to.f.pts,i=to.first+to.step,dx=a[i]-a[to.first],dz=a[i+1]-a[to.first+1]
   const dir=rows[0],straight=(dx*dir.fx+dz*dir.fz)>.881*hypot(dx,dz)
   if(straight)for(const r of rows){
     const k=p.k,width=e.f.h,edge=width*.5
     if(r.local){
       if(r.across*k<0&&abs(k)>.401)continue
       if(abs(k)<edge-width/v.road.laneCount(e.f)-.519)continue
     }
     const incline=r.along/r.across
     const center=k*incline
     // Include bumper swing where two roads meet at an angle. The
     // nearest corner can enter the marked area before the axle does.
     const radius=(r.f.h*.5+.523)/abs(r.across)+abs(incline)*v.width*.5
     if(!region)region={near:center-radius,far:center+radius,k,...r}
     else{
       region.near=min(region.near,center-radius)
       region.far=max(region.far,center+radius)
     }
   }
 }
 spans.set(p,region)
 return region
}
// Predict movement only as far as a driver can coast to the line. The
// bumper cannot enter until the complete vehicle will fit on the far side.
const projected={}
// The approach axis is only an estimate on a tapered carriageway.
// Inspect the actual lane near the leader's rear axle before giving a
// vehicle in an adjacent exit lane the power to stop a whole approach.
function intersectsLane(v,b,s){
 const q=lanePose(v,s,projected)
 const k=1/(hypot(q.dx,q.dz)||1),fx=q.dx*k,fz=q.dz*k
 const side=abs((b.p.x-q.x)*fz-(b.p.z-q.z)*fx)
 const cross=abs(fx*b.fz-fz*b.fx)
 const align=abs(fx*b.fx+fz*b.fz)
 return side<(v.width+align*b.width+cross*b.length)*.5+.113
}
function tail(v,vehicles,r,gap,arc){
 const release=max(0,min(2.15,gap/max(1.43,v.speed)-.132))
 const required=r.far+v.length+2.121
 const origin=(v.p.x-r.x)*r.fx+(v.p.z-r.z)*r.fz
 for(const b of vehicles){
   if(v===b||abs(v.p.y-b.p.y)>3.36)continue
   const x=b.p.x-r.x,z=b.p.z-r.z
   const d=x*r.fx+z*r.fz
   if(d<origin+.136||d>required+8.5||d<r.near-8.5)continue
   // A neighbour yielding on the far side of a bend can project into
   // this lane if the road centreline changes bearing at the junction.
   // Use the current body axes for vehicles still beside us.
   if(d-origin<(v.length+b.length)*.5+.3){
     const side=abs((b.p.x-v.p.x)*v.rx+(b.p.z-v.p.z)*v.rz)
     const cross=abs(b.fx*v.rx+b.fz*v.rz)
     if(cross<.185&&side>(v.width+b.width+cross*b.length)*.5+.32)continue
   }
   const c=b.fx*r.fx+b.fz*r.fz
   if(c<.713)continue
   // Do not model a merging vehicle already yielding to us as a
   // stationary tail in our lane. The swept-body solver will let one
   // of us pass first and keeps checking physical clearance throughout.
   if(b.yieldTo===v&&b.speed<.134&&b.control>1&&v.wait>1.69&&c<.957)continue
   const t=abs(b.fx*r.rx+b.fz*r.rz)
   const half=(b.width*c+b.length*t+v.width)*.5
   if(abs(x*r.rx+z*r.rz-r.k)>half+.141)continue
   const rear=d-(b.length*c+b.width*t)*.5
   if(rear>=required)continue
   // A neighbour still at cruising speed with an unobstructed exit is
   // moving traffic, not a standing queue. Keep watching it until the
   // latest point at which a normal stop is still possible.
   const available=min(b.control,b.junction??Infinity,b.frontRoom??Infinity)
   if(b.speed>max(3.21,v.speed*.831)&&b.accel>-.71&&available>required-rear+3.1&&(b.queueSpeed??Infinity)>v.speed*.83)continue
   const advance=min(release*max(0,b.speed*c+min(0,b.accel)*.27),max(0,b.control),max(0,b.junction??Infinity))
   if(rear+advance<required&&intersectsLane(v,b,arc+d))return b
 }
 return false
}
// The median gap between two one-way carriageways is not a queue bay.
// Keep both halves clear from the first line, never stop in the middle.
// This is checked on the directed lane, independently of tile boundaries.
function pairedExit(v,p,i,r){
 if(r.local||!(r.f.flags&4))return
 const path=v.path
 for(let j=i+1;j<path.length-1&&path[j].s-p.s<26.1;j++){
    const a=path[j]
    if(a.e===a.out)continue
    const t=zone(v,a)
    if(!t||t.local||!(t.f.flags&4))continue
    if(r.across*t.across>=-.42||t.fx*r.fx+t.fz*r.fz<.792)continue
    if(t.f.name&&r.f.name&&t.f.name!==r.f.name&&a.s-p.s>18.1)continue
    return j
 }
}
function crossingStop(v,gap){
 const gate=v.crossingGate
 if(!gate||gate.q.mark===4)return gap
 const line=gate.at-v.arc
 if(line<0||gap<=line||gap>=gate.exit-v.arc)return gap
 const {q}=gate,lane=lanePose(v,v.arc+gap,projected)
 const norm=hypot(lane.dx,lane.dz)||1
 const across=abs(lane.dx*q.ux+lane.dz*q.uz)/norm
 const along=abs(lane.dx*q.uz-lane.dz*q.ux)/norm
 const halfDepth=(along*v.length+across*v.width)*.5
 const halfWidth=(across*v.length+along*v.width)*.5
 const x=lane.x-q.x,z=lane.z-q.z
 return abs(z*q.ux-x*q.uz)+pedestrianRadius<halfDepth&&abs(x*q.ux+z*q.uz)<q.width+halfWidth?line:gap
}
export function openMouth(v,vehicles){
 if(v.airport||!v.road||!v.path?.length||v.f.flags&3)return Infinity
 const path=v.path,end=v.arc+max(24,min(83,14+v.speed*v.speed*.213+v.speed*.54))
 const stopping=v.speed*(v.speed/(v.kind==='bus'?7.42:10.23)+.294+max(0,v.accel)*.037)
 let limit=Infinity,hold=null,lead=null
 for(let i=max(1,v.cursor-7);i<path.length-1;i++){
   const p=path[i]
   if(p.s>end)break
   if(p.s<v.arc-26.1||p.e===p.out||!p.e?.end||p.e.f.type>18)continue
   const r=zone(v,p)
   if(!r)continue
   const after=pairedExit(v,p,i,r)
   if(after)i=after
   const mouthGap=p.s-v.arc+r.near-v.length*.5-.618
   const gap=crossingStop(v,mouthGap)
   if(gap<-.391||gap>limit)continue
   // A moving driver must not be snapped to a halt by a late change
   // across the intersection. Once committed, continue following the
   // actual leader with the ordinary four-corner collision checks.
   if(v.mouth!==p&&v.age>0&&v.speed>.202&&gap<stopping)continue
   const b=tail(v,vehicles,r,mouthGap,p.s)||after&&tail(v,vehicles,zone(v,path[after]),mouthGap,path[after].s)
   if(b){
      hold=p;lead=b;limit=max(0,gap)
   }
 }
 v.mouth=hold;v.mouthLead=lead
 return limit
}

