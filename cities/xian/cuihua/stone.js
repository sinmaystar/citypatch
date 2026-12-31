import {key} from '../../../src/engine/survey/data.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'

const {min,max,abs,cos,sin,floor,hypot,atan2}=Math

// Work in a unit block. Each fracture clips all exposed faces and
// adds one new face. Shared edges stay closed, including on the soffit.
function split(faces,[a,b,c,d]){
  const section=[],next=[]
  const side=p=>p[0]*a+p[1]*b+p[2]*c-d
  for(const polygon of faces){
    let p=polygon[polygon.length-1],s=side(p),ring
    for(let i=0;i<polygon.length;i++){
      const q=polygon[i],t=side(q)
      // Most old faces survive a new fracture untouched. Copy the
      // retained prefix only at the first crossing or rejected vertex.
      if(s*t<0){
        const u=s/(s-t)
        const point=[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u]
        ring??=polygon.slice(0,i)
        ring.push(point)
        section.push(point)
      }
      if(t>0)ring??=polygon.slice(0,i)
      else if(ring)ring.push(q)
      if(!t)section.push(q)
      p=q;s=t
    }
    if(!ring)next.push(polygon)
    else if(ring.length>=3)next.push(ring)
  }
  if(!section.length)return next
  // Sort in the projection with the largest remaining area.
  const axes=abs(b)>max(abs(a),abs(c))?[0,2]:abs(a)>abs(c)?[2,1]:[0,1]
  const [u,v]=axes,centre=i=>section.reduce((s,p)=>s+p[i],0)/section.length
  const x=centre(u),z=centre(v)
  const ang=p=>atan2(p[v]-z,p[u]-x)
  section.sort((p,q)=>ang(p)-ang(q))
  const ring=section.filter((p,i)=>{
    const q=section[(i+1)%section.length]
    return abs(p[u]-q[u])+abs(p[v]-q[v])>.00001
  })
  if(ring.length>=3)next.push(ring)
  return next
}

function blocks(seed){
  const corners=[]
  for(const x of [-.5,.5])for(const y of [0,1])for(const z of [-.5,.5])corners.push([x,y,z])
  const square=(...ix)=>ix.map(i=>corners[i])
  let faces=[square(0,1,3,2),square(4,6,7,5),square(0,4,5,1),square(2,3,7,6),
    square(0,2,6,4),square(1,5,7,3)]
  function clip(...plane){
    faces=split(faces,plane)
  }
  for(const i of [-1,1])for(const j of [-1,1]){
    const k=.56+seed()*.7
    clip(i,.29*(seed()-.5),j*k,(.32+seed()*.13)*(1+k))
  }
  const dip=(seed()-.5)*.53
  for(const a of [-1,1]){
    clip(a,.74*(seed()-.27),seed()*.25-.125,.51)
    clip(dip,1,a*(.25+.54*seed()),1.026+seed()*.19)
    clip(a*(.23+seed()*.45),1,-dip,1.04+seed()*.11)
    clip(seed()-.5,-1,a,.21+seed()*.24)
  }
  return faces
}

// Slabs tip in two directions. Projected triangles on the upper
// envelope supply the exact bearing plane even on the leaning faces.
function caps(faces,centre){
  const cap=[]
  for(const [p,q,r] of faces){
    const x=p[0],y=p[1],z=p[2]
    const a=q[0]-x,b=q[1]-y,c=q[2]-z,u=r[0]-x,h=r[1]-y,w=r[2]-z
    const nx=b*w-c*h,ny=c*u-a*w,nz=a*h-b*u
    if(abs(ny)<.000001)continue
    const sx=nx/ny,sz=nz/ny,y0=y+x*sx+z*sz
    if(centre[1]+centre[0]*sx+centre[2]*sz<=y0)cap.push([sx,sz,y0])
  }
  return cap
}

function hull(points){
  const turn=([x,z],[a,b],[u,v])=>(a-x)*(v-z)-(b-z)*(u-x)
  function chain(list){
    const a=[]
    for(const p of list){
      while(a.length>1&&turn(a[a.length-2],a[a.length-1],p)<.000001)a.pop()
      a.push(p)
    }
    return a.slice(0,-1)
  }
  points.sort(([x,z],[a,b])=>x-a||z-b)
  return [...chain(points),...chain(points.reverse())]
}

// Check against the actual route strips, including the inside of
// bends. A large exposed slab can straddle several narrow stair runs.
function clear(area,x,z,ring,r,pad){
  for(let i=floor((x-r)/64);i<=floor((x+r)/64);i++){
    for(let j=floor((z-r)/64);j<=floor((z+r)/64);j++){
      const list=area.plots.get(key(i,j))
      if(!list)continue
      for(const p of list){
        if(!p.height||x+r<p.left||x-r>p.right||z+r<p.top||z-r>p.bottom)continue
        let l=Infinity,t=Infinity,e=-l,b=-t
        for(const [a,h] of ring){
          const u=(a-p.x)*p.c+(h-p.z)*p.s,v=(h-p.z)*p.c-(a-p.x)*p.s
          l=min(l,u);e=max(e,u);t=min(t,v);b=max(b,v)
        }
        if(l<p.rx+pad&&e> -p.rx-pad&&t<p.rz+pad&&b> -p.rz-pad)return false
      }
    }
  }
  return true
}

// The obstruction uses the projected hull, with its top on the same
// fracture planes as the render mesh. A suspended block keeps its
// underside open for pedestrians, head clearance and rain shelter.
export function slab(area,x,z,w,d,angle,options){
  const {low,top,tilt=0,lean=0,ceiling,shade=.94,pad=.08,check=true}=options
  const height=top-low
  const seed=random(spotSeed(x*128,z*128))
  let faces=blocks(seed)
  if(options.joints)for(const plane of options.joints)faces=split(faces,plane)
  const c=cos(angle),s=sin(angle)
  const dip=options.dip??(seed()-.5)*.98,rake=options.rake??(seed()-.5)*.88
  const shear=(seed()-.5)*.48
  const local=([a,h,b])=>[w*(a+b*shear)+h*lean,h+a*dip+b*rake,d*b+h*tilt]
  const world=([a,,b])=>[x+a*c-b*s,z+a*s+b*c]
  const points=new Map(),mid=local([0,.5,0])
  let lo=Infinity,hi=-Infinity,r=0
  for(const face of faces)for(const p of face){
    if(points.has(p))continue
    const a=local(p)
    lo=min(lo,a[1]);hi=max(hi,a[1]);r=max(r,hypot(a[0],a[2]))
    points.set(p,a)
  }
  // Clip produces pairs of matching cut vertices. Project them only
  // once before measuring the collision hull.
  const list=Array.from(points.values()),ring=hull(list.map(world))
  r+=max(0,pad)
  if(check&&!clear(area,x,z,ring,r,pad))return
  for(const p of [...list,mid])p[1]=height*(p[1]-lo)/(hi-lo)
  const polygons=faces.map(pts=>pts.map(p=>points.get(p))),cap=caps(polygons,mid)
  const roof=(u,v)=>{
    const dx=u-x,dz=v-z,p=dx*c+dz*s,q=dz*c-dx*s
    let y=height
    for(const [a,b,d] of cap)y=min(y,d-a*p-b*q)
    return low+y
  }
  const base=ceiling??low
  const rock=area.data.obstacle(ring.flat(),base,top-base,low-base)
  rock.platform=true
  rock.roofY=roof
  if(ceiling!=null)area.shelter(rock)
  const block=area.add('rock',x,z,{angle,y:low,polygons,w,d,height,shade,
    granite:floor(7*seed()),quartz:options.quartz,wet:options.wet,roof})
  area.plot(block,w,d)
  return block
}
