import {Vector3} from 'three'

const {abs,min,max}=Math

export function riseAt(s,x,z){
  return s.riseX===undefined?0:s.riseX*(x-s.x)+s.riseZ*(z-s.z)
}

// The renderer and this index share a rigid local-to-world matrix.
// Transform the ray by its transpose, preserving world distances.
export function localPoint(pose,x,y,z,out,direction=false){
  const m=pose.elements
  if(!direction){x-=m[12];y-=m[13];z-=m[14]}
  return out.set(m[0]*x+m[1]*y+m[2]*z,m[4]*x+m[5]*y+m[6]*z,m[8]*x+m[9]*y+m[10]*z)
}

// Bound the transformed local box. The original prism remains available
// for exact cap and side hits, even if the plate turns past vertical.
export function fitBounds(f){
  const a=f.local,m=f.body.pose.elements
  const x=(a.left+a.right)*.5,y=(a.maxY+a.minY)*.5,z=(a.top+a.bottom)*.5
  const w=a.right-x,h=a.maxY-y,d=a.bottom-z
  const cx=m[0]*x+m[4]*y+m[8]*z+m[12],dx=abs(m[0])*w+abs(m[4])*h+abs(m[8])*d
  const cy=m[1]*x+m[5]*y+m[9]*z+m[13],dy=abs(m[1])*w+abs(m[5])*h+abs(m[9])*d
  const cz=m[2]*x+m[6]*y+m[10]*z+m[14],dz=abs(m[2])*w+abs(m[6])*h+abs(m[10])*d
  f.left=cx-dx;f.right=cx+dx;f.minY=cy-dy;f.maxY=cy+dy;f.top=cz-dz;f.bottom=cz+dz
  f.hull=undefined
}

// Clip a moving convex prism to the height the pedestrian or car
// occupies. Its whole shadow would block the space under a falling wall.
export function projectSolid({local,body},low,high){
  const {pts,solid}=local,{pose}=body
  const points=[]
  let y=Infinity,top=-Infinity
  function edge(a,b){
    if(a.y>b.y){const t=a;a=b;b=t}
    if(a.y>high||b.y<low)return
    for(const bound of [low,high]){
      if(bound<=a.y||bound>=b.y)continue
      const t=(bound-a.y)/(b.y-a.y)
      points.push([a.x+t*(b.x-a.x),a.z+t*(b.z-a.z)])
    }
  }
  const caps=[]
  for(const base of [solid.y,solid.top]){
    const cap=[]
    for(let i=0;i<pts.length;i+=2){
      const x=pts[i],z=pts[i+1]
      const p=new Vector3(x,base+riseAt(solid,x,z),z).applyMatrix4(pose)
      y=min(y,p.y);top=max(top,p.y)
      if(p.y>=low&&p.y<=high)points.push([p.x,p.z])
      if(caps.length)edge(caps[0][cap.length],p)
      cap.push(p)
    }
    for(let i=0;i<cap.length;i++)edge(cap[i],cap[(i+1)%cap.length])
    caps.push(cap)
  }
  if(top<=low||y>=high||points.length<3)return
  const ring=outline(points)
  if(ring.length>=6)return {...solid,y,top,pts:ring,riseX:undefined,riseZ:undefined}
}

function outline(points){
  points.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  function chain(points){
    const ring=[]
    for(const p of points){
      while(ring.length>1){
        const a=ring.at(-2),b=ring.at(-1)
        if((b[0]-a[0])*(p[1]-b[1])-(b[1]-a[1])*(p[0]-b[0])>1e-9)break
        ring.pop()
      }
      ring.push(p)
    }
    ring.pop()
    return ring
  }
  return chain(points).concat(chain(points.reverse())).flat()
}
