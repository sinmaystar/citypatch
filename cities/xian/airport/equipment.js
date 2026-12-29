import {key} from '../../../src/engine/survey/data.js'
import {frame,strips,nearby} from './layout.js'
const {cos,sin,abs,hypot,floor,atan2,PI}=Math

function fixture(index,x,z,part){
  const id=key(floor(x/256),floor(z/256))
  if(!index.has(id))index.set(id,[])
  index.get(id).push(part)
}

function block(data,item,w,d,high){
  const {x,z,y,yaw}=item
  const u=cos(yaw),v=sin(yaw)
  const p=(a,b)=>[x+a*u-b*v,z+a*v+b*u]
  data.obstacle([...p(-w,-d),...p(w,-d),...p(w,d),...p(-w,d)],y,high)
}

export function airfieldFixtures(data){
  const dots=new Map(),stands=new Map(),signs=[]
  function socket(x,z,y,kind){
    fixture(dots,x,z,{x,z,y,kind})
  }
  for(const f of data.ways){
    if(f.type!==21||!f.name||!nearby(f.x,f.z)||f.h>=35)continue
    const p=f.pts
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z
      if(hypot(dx,dz)<5)continue
      for(const s of strips){
        const a=s.across(x,z),b=s.across(x+dx,z+dz)
        if(abs(b-a)<abs(dx*s.dx+dz*s.dz)*.86)continue
        for(const side of [-1,1]){
          const cut=side*(s.width*.5+69)
          const t=(cut-a)/(b-a)
          if(t<0||t>=1)continue
          const coord=s.along(x+dx*t,z+dz*t)
          if(coord<0||coord>s.length)continue
          const stop=s.point(coord,cut)
          if(signs.some(q=>hypot(stop[0]-q.stop[0],stop[1]-q.stop[1])<23))continue
          const [u,v]=s.point(coord+side*(f.h*.5+5.5),cut)
          const yaw=atan2(s.dx,-s.dz)-side*PI/2
          const entry={x:u,z:v,y:data.grade(u,v),yaw,stop,ref:f.name,strip:s.name.replace('/','-')}
          signs.push(entry)
          block(data,entry,2.53,.254,1.23)
          fixture(stands,u,v,entry)
        }
      }
    }
  }
  const socks=[]
  for(const [u,v] of [[398,-82],[3373,-85],[358,506],[2660,499],
    [-161,2804],[2913,2809],[698,3182],[2990,3182]]){
    const [x,z]=frame.point(u,v)
    const entry={x,z,y:data.grade(x,z),yaw:atan2(frame.dx,-frame.dz),mast:true}
    socks.push(entry)
    fixture(stands,x,z,entry)
    block(data,entry,.2,.2,7.18)
  }
  return data.airfield={stands,signs,socks,dots,socket}
}
