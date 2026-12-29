import {dir} from './math.js'

// Local x is across the hull. Local -z is the nose. Only a handful of
// vehicles exist and their poses can change, so keep them out of the static
// terrain grid. Rows are half width, front, back, height above the axle/water.
function sections(v){
 const {sections,width,length,height}=v.spec
 return sections??[[width*.5,-length*.5,length*.5,height]]
}
const halfWidth=v=>v.spec.width*.5
const halfLength=v=>v.spec.length*.5
const fullHeight=v=>v.spec.height
// An enclosing circle stays valid at every yaw. Stepped bows can extend
// beyond the chassis that participates in vehicle-to-vehicle separation.
const radii=new WeakMap()
function reach({spec}){
  if(radii.has(spec))return radii.get(spec)
  let extent=Math.hypot(spec.width,spec.length)*.5
  for(const [r,front,back] of spec.sections??[]){
    extent=Math.max(extent,Math.hypot(r,Math.max(Math.abs(front),Math.abs(back))))
  }
  radii.set(spec,extent)
  return extent
}
function near(x,z,v,pad=0){
  const r=reach(v)+pad+1e-6
  return Math.abs(x-v.p.x)<=r&&Math.abs(z-v.p.z)<=r
}
const bound=(x,a,b)=>Math.max(a,Math.min(b,x))

export function deckHeight(vehicles,x,z,upTo,y){
  for(const v of vehicles){
    if(!near(x,z,v))continue
    const c=Math.cos(v.yaw),s=Math.sin(v.yaw),dx=x-v.p.x,dz=z-v.p.z
    const u=Math.abs(c*dx+s*dz),w=c*dz-s*dx
    for(const [r,front,back,h] of sections(v)){
      const top=v.p.y+h
      if(u<=r&&w>=front&&w<=back&&top<=upTo)y=Math.max(y,top)
    }
  }
  return y
}

// Circle vs the oriented, stepped hull. The pilot may land on the hood or
// fly above the roll cage. Resolve along the closest edge when a coasting
// vehicle has moved into a standing character between physics ticks.
function onFoot(pos,v,r,stepY){
  const c=Math.cos(v.yaw),s=Math.sin(v.yaw),dx=pos.x-v.p.x,dz=pos.z-v.p.z
  let x=c*dx+s*dz,z=c*dz-s*dx,hit=false
  for(const [w,front,back,h] of sections(v)){
    if(stepY>=v.p.y+h)continue
    const a=x-bound(x,-w,w),b=z-bound(z,front,back)
    const d=Math.hypot(a,b)
    if(d>=r-1e-6)continue
    hit=true
    if(d>1e-6){x+=a*(r/d-1);z+=b*(r/d-1)}
    else if(w-Math.abs(x)<Math.min(z-front,back-z))x=(x<0?-1:1)*(w+r)
    else z=z-front<back-z?front-r:back+r
  }
  if(hit){
    pos.x=v.p.x+x*c-z*s
    pos.z=v.p.z+x*s+z*c
  }
  return hit
}

// Separate two vehicle footprints along the shallowest of the four
// separating axes. In particular a parked vehicle catches the bumper
// before the driver's centre reaches the other windscreen.
function separate(pos,active,v){
  const dx=pos.x-v.p.x,dz=pos.z-v.p.z
  const ca=Math.cos(active.yaw),sa=Math.sin(active.yaw),cb=Math.cos(v.yaw),sb=Math.sin(v.yaw)
  const c=Math.abs(ca*cb+sa*sb),s=Math.abs(sa*cb-ca*sb)
  const wa=halfWidth(active),la=halfLength(active),wb=halfWidth(v),lb=halfLength(v)
  let depth=Infinity,mx=0,mz=0
  for(const [nx,nz,reach] of [
    [ca,sa,wa+c*wb+s*lb],[-sa,ca,la+s*wb+c*lb],
    [cb,sb,wb+c*wa+s*la],[-sb,cb,lb+s*wa+c*la]
  ]){
    const signed=dx*nx+dz*nz,d=reach-Math.abs(signed)
    if(d<=1e-6)return false
    if(d<depth){
      const correction=signed<0?-d:d
      depth=d;mx=nx*correction;mz=nz*correction
    }
  }
  pos.x+=mx;pos.z+=mz
  return true
}

export function parkContact(vehicles,p,pos,r,h,step,kind){
  const active=kind==='foot'?null:vehicles.find(v=>v.p===p)
  const pad=active?reach(active):r
  let hit=false
  for(const v of vehicles){
    if(v.p===p||!near(pos.x,pos.z,v,pad))continue
    if(p.y+h<=v.p.y-.15||p.y>=v.p.y+fullHeight(v))continue
    if(active?separate(pos,active,v):onFoot(pos,v,r,p.y+step))hit=true
  }
  return hit
}

// The long ends of a tracked vehicle can swing into a wall even when its
// centre stays still. Test both hull axes and both world axes before moving.
export function roadBlocked(space,v,step,h){
  const {x,y,z}=v.p,w=halfWidth(v),l=halfLength(v)
  const c=Math.cos(v.yaw),s=Math.sin(v.yaw),ca=Math.abs(c),sa=Math.abs(s)
  const dx=w*ca+l*sa,dz=w*sa+l*ca
  if(space.map.data?.destruction?.solids.blocksHull(v.p,w,l,c,s,dx,dz,step,h))return true
  if(space.map.push){
   const padding=.143
   for(const side of [-1,1])for(const end of [-1,-.5,0,.5,1]){
    const u=side*(w-padding+.025),b=end*(l-padding+.025)
    const sample={x:x+c*u-s*b,z:z+s*u+c*b}
    if(space.map.push(sample,y,padding,h,step))return true
   }
   for(const end of [-1,1]){
     const sample={x:x-s*end*(l-.307),z:z+c*end*(l-.307)}
     if(space.map.push(sample,y,.323,h,step))return true
   }
  }
  for(let i=Math.floor((x-dx)/10);i<=Math.floor((x+dx)/10);i++)
    for(let j=Math.floor((z-dz)/10);j<=Math.floor((z+dz)/10);j++){
      const cell=space.cells.get(i*65536+j)
      if(!cell)continue
      for(const box of cell){
        if(box.disabled)continue
        const a=box.min,b=box.max
        if(a.y>=y+h||b.y<=y+step||x+dx<=a.x||x-dx>=b.x||z+dz<=a.z||z-dz>=b.z)continue
        if(box.rotated){
          if(box.rotated.intersects(x,z,w,l,c,s))return true
          continue
        }
        const rx=(b.x-a.x)*.5,rz=(b.z-a.z)*.5
        const u=x-a.x-rx,t=z-a.z-rz
        if(Math.abs(c*u+s*t)<w+ca*rx+sa*rz&&Math.abs(c*t-s*u)<l+ca*rz+sa*rx)return true
      }
    }
  for(const parked of space.vehicles){
    if(parked===v||!near(x,z,parked,reach(v))||y+h<=parked.p.y-.15||y>=parked.p.y+fullHeight(parked))continue
    if(separate({x,z},v,parked))return true
  }
  return false
}

export function dismountPoint(space,v){
  // Find a real foothold. Both sides may be blocked by walls or a parked bike.
  const side=Math.max(1.18,halfWidth(v)+.48),end=Math.max(1.73,halfLength(v)+.48)
  for(const [angle,distance] of [[1,side],[-1,side],[2,end],[0,end],[1,side+.67],[-1,side+.67]]){
    const vdir=dir(v.yaw+angle*Math.PI/2)
    const foot=v.p.clone().addScaledVector(vdir,distance)
    if(space.trace(v.p.clone().setY(v.p.y+.9),vdir,distance,false)<distance)continue
    const {west,east,north,south}=space.map.bounds
    if(foot.x<west||foot.x>east||foot.z<north||foot.z>south)continue
    const floor=space.ground(foot.x,foot.z,foot.y+.45)
    if(!Number.isFinite(floor)||floor<foot.y-1.25)continue
    if(floor<space.map.water(foot.x,foot.z)+.05&&!space.map.underpass?.(foot.x,foot.z,floor))continue
    foot.y=floor
    if(space.move(foot,0,0,.35,1.81,.2))continue
    return foot
  }
}
