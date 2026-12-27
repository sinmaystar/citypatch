// The centreline comes from Blender. Stations run along the wooden deck
// from Telok Blangah Hill to Mount Faber. Positive offsets face the waves.
import {ridgePathways} from './henderson-paths.js'
import {axis,bays} from '../../art/sg-street-henderson/parts.js'
const {min,max,floor,abs,hypot,atan2,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t
export const length=274
export {bays}
const last=axis.length-1
const samples=axis.map(([x,z,y],i)=>{
  const a=axis[max(0,i-1)],b=axis[min(last,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],d=hypot(dx,dz)
  return {x,z,y,dx:dx/d,dz:dz/d}
})
export function frame(s,out={}){
  const i=min(last-1,max(0,floor(s*.5))),r=s*.5-i,a=samples[i],b=samples[i+1]
  out.x=mix(a.x,b.x,r);out.z=mix(a.z,b.z,r);out.y=mix(a.y,b.y,r)
  out.dx=mix(a.dx,b.dx,r);out.dz=mix(a.dz,b.dz,r)
  return out
}
export function point(s,v=0,h=0){
  const f=frame(s)
  return {x:f.x+f.dz*v,z:f.z-f.dx*v,y:f.y+h,yaw:atan2(f.dx,-f.dz),s,v}
}
export function project(x,z,edge=6){
  if(x< -7532-edge||x> -7307+edge||z< -227-edge||z> -81+edge)return
  // The spline is monotone in longitude. First bracket by easting, then
  // iterate in the local frame. One correction suffices on most of the deck.
  let i=0,j=last
  while(i+1<j){
    const k=(i+j)>>1
    if(x<samples[k].x)j=k;else i=k
  }
  let s=i*2+(x-samples[i].x)/samples[i].dx
  const q={}
  for(let n=0;n<4;n++){
    frame(s,q)
    const t=(x-q.x)*q.dx+(z-q.z)*q.dz
    if(abs(t)<.0001)break
    s+=t
  }
  if(s< -edge||s>length+edge)return
  // Interpolating the two unit tangents slightly shortens the section.
  const v=((x-q.x)*q.dz-(z-q.z)*q.dx)/(q.dx*q.dx+q.dz*q.dz)
  if(abs(v)>edge)return
  q.v=v;q.s=s
  return q
}
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export const edgeAt=s=>s<=41?.413+3.126*ease((41-s)/12):s>=242?.413+3.126*ease((s-242)/17):.41
export const benches=[]
for(const [kind,s,l,h] of bays){
  if(h<=0)continue
  const spans=h>5?[[7.04,17.14],[18,26.25],[27.13,36.61],[37.45,l-7.12]]:[[6.259,l-6.259]]
  for(const [a,b] of spans)benches.push([s+a,s+b])
}
export const piers=[41,65,89,113,137,194,218,242,259]
export function support(s,sg){
  // Each pier terminates on the low side of the hillside. A chamfered
  // footing goes down far enough for all four corners to meet the slope.
  const p=point(s,-1.117)
  let y=Infinity
  for(const ds of [-1.76,1.76])for(const dv of [-3.02,3.02]){
    const r=point(s+ds,-1.117+dv)
    y=min(y,sg.land(r.x,r.z))
  }
  return {...p,under:min(p.y-4.66,y-.256)}
}
function outline(a,b,p,q,r,t){
  return [point(a,p),point(b,q),point(b,r),point(a,t)].flatMap(f=>[f.x,f.z])
}
const closeToDeck=(x,z)=>x> -7568&&x< -7268&&z> -274&&z< -15
export function installHenderson(sg){
  if(sg.henderson)return
  const bridge=sg.ways.find(f=>f.name==='Henderson Waves Bridge')
  if(!bridge)return
  const approach=[],publicSeats=[],viewpoints=[],paths=[]
  const ground=(x,z,upTo)=>{
    if(!closeToDeck(x,z))return
    const f=project(x,z,5.4)
    if(f&&f.s>=-.08&&f.s<=274.07&&f.v>=-3.84&&f.v<=edgeAt(f.s)+.17&&f.y<=upTo+.002)return f.y
    return approach.find(q=>q.test(x,z,upTo))?.y(x,z)
  }
  const old=sg.plazaY
  sg.plazaY=(x,z,upTo=Infinity)=>ground(x,z,upTo)??old?.(x,z,upTo)
  // Keep the original OSM feature and identifiers. Pedestrians use a
  // smooth lane, shifted away from the mesh guard at the three valleys.
  const walk=[]
  for(let s=0;s<=length;s+=2){
    const t=point(s,-1.421*ease(s/16)*ease((length-s)/19))
    walk.push(t.x,t.z)
  }
  bridge.civic='Henderson'
  bridge.civicWalk=Float32Array.from(walk)
  bridge.civicY=(x,z)=>project(x,z,10)?.y??sg.land(x,z)+.065
  bridge.h=2.77
  for(const f of sg.ways){
    if(f===bridge||f.type!==20||f.left> -7271||f.right< -7565||f.top> -24||f.bottom< -244)continue
    const p=f.pts
    if(p.at(-2)===-7503&&p.at(-1)===-194.75&&p[0]<-7600){
      f.pts=p.slice(0,-4)
      f.civicWalk=f.pts
    }
    if(p[0]===-7511.125&&p[1]===-195.375&&p.length===4){
      paths.push(f);f.civic='Waves spur'
    }
    if((p[0]===-7307.375&&p[1]===-81.125||p[0]===-7293.625&&p[1]===-66.75)){
      paths.push(f)
    }
  }
  // bot is an absolute void here. Setting it on all elevated pieces keeps
  // the street below navigable and prevents the walls blocking bus routes.
  const wall=(a,b,v,w,width,h)=>{
    const ha=frame(a).y,hb=frame(b).y
    sg.obstacle(outline(a,b,v,w,w+width,v+width),0,max(ha,hb)+h,min(ha,hb)-.1)
  }
  for(let s=0;s<274;s+=2){
    if(s!==36)wall(s===38?38.8:s,s+2,-3.925,-3.925,.391,1.173)
    // West access opens toward the two short OSM stairs.
    if(s>=32)wall(s,s+2,edgeAt(s),edgeAt(s+2),.137,1.123)
  }
  for(const [a,b] of benches){
    const count=max(1,floor((b-a)/3.75))
    for(let i=0;i<count;i++){
      const s=mix(a,b,(i+.5)/count),p=point(s,1.182)
      p.height=.459;p.yaw+=PI*.5
      if(i===0)viewpoints.push(p)
      else{
        publicSeats.push(p)
        ;(sg.bankSeats??=new Map()).set(p.x+','+p.z,p)
      }
    }
  }
  for(const s of piers){
    const {y,under}=support(s,sg)
    sg.obstacle(outline(s-.81,s+.81,-3.469,-3.469,1.226,1.226),under,y-under-1.021)
  }
  sg.henderson={
    tile:sg.tile(bridge.x,bridge.z).id,paths,approach,bridge,publicSeats,viewpoints,ground,
    fit(o,bound){
      const q=project(o.x,o.z,145)
      if(!q||q.s< -26||q.s>294)return
      const height=bound[1],r=bound[0]
      const d=abs(q.v),rise=q.y-o.y
      const aisle=ease((q.s-52)/64)*ease((264-q.s)/49)
      const inner=ease((41-d)/24)
      const view=aisle*ease((105-d)/61)
      // Crown tops brush walking height on both valley shoulders. Vary
      // crown height in groves rather than flattening a band to one datum.
      const grove=(.5+.5*Math.cos(q.s*.13+q.v*.067))*ease((d-12)/13)
      const cap=max(5.7,rise+5.6-(7.1-4.6*grove)*view+.036*d)
      o.yScale=min(o.yScale,mix(height*o.yScale,cap,max(.81*inner,view))/height)
      if(q.s> -4&&q.s<279&&d<26){
        // Use the full width of the ribs and rail, with skirt clearance.
        o.s=min(o.s,max(.165,(d-4.396)/r))
        if(d<5.14&&rise>22)o.s=min(.79,max(.43,(rise-12.3)/height))
        if(d<13.61)o.yScale=min(o.yScale,max(.23,(rise-1.789)/height+.099*d/13))
      }
      o.s=min(o.s,o.yScale*1.298)
      o.yScale=min(o.yScale,o.s*1.43)
    },
    clear(x,z,s=1){
      if(!closeToDeck(x,z))return false
      const q=project(x,z,19)
      if(q&&q.s> -4&&q.s<278){
        const dy=q.y-sg.land(x,z)
        if(dy<22&&abs(q.v)<4.2+min(5.519,6.224*s))return true
        if(abs(q.v+1.117)<5.3&&piers.some(t=>abs(t-q.s)<4.4))return true
      }
      if(approach.some(k=>k.clear(x,z,1.08+min(.68,s))))return true
      return (x+7300)**2+(z+76)**2<14.4**2||(x+7308)**2+(z+100)**2<9.7**2
    }
  }
  ridgePathways(sg,sg.henderson,point)
}

