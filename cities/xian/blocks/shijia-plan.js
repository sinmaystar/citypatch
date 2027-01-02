import {edgeOf,frontage} from './bays.js'

// The folded north stair windows at Shijia. Horizontal distances use the
// door frontage. Rises are above the walkable deck, not above local grade.
const face=-.044,back=-.334
const stair={span:3,glass:2.08,wing:8.04,knee:.55,rise:4.42,face,fold:-.934,rear:-3.49,hood:-4.81,cap:5.04}
const {span,wing,knee,rise,fold,rear,hood,cap}=stair

function footprint({x,z,c,s},a,b,d,e,l=a,r=b){
  const p=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
  return [...p(a,d),...p(b,d),...p(r,e),...p(l,e)]
}

// Inset along both incident walls. The four surveyed plans are almost,
// but never quite, rectangular. Mitre the corners on the actual bisector.
function inset(a,b){
  return (1-a.c*b.c-a.s*b.s)/(a.c*b.s-a.s*b.c)
}

export function installShijia(data,f,m){
  if(m.style!=='tower'||f.type!==2||f.bot||f.flags&4||f.pts.length!==8||f.innerRings||
    f.x< -6865||f.x> -6670||f.z<7050||f.z>7170||m.width<10||m.width>=12||
    !/^绿地世纪城新里仕嘉公寓A区-(39|40|41|42)号楼$/.test(f.name))return false
  if(f.shijia)return true
  const edges=[]
  for(let i=6,j=0;j<8;i=j,j+=2)edges.push(edgeOf(f.pts,m.reverse,i,j))
  if(m.reverse)edges.reverse()
  if(edges.includes(undefined))return false
  if(!edges.every((e,i)=>Math.abs(inset(e,edges[(i+1)%4])+1)<.11))return false
  const front=edges.find(e=>e.c<-.95&&e.w>57&&e.w<68)
  if(!front)return false
  const {pitch,doors}=frontage(m,front)
  if(doors.length!==2)return false
  const cores=doors.map(i=>pitch*(i+.5))
  const rims=[],base=data.base(f),deck=base+f.h
  const parts=[]
  function add(pts,h){
    const piece=data.obstacle(pts,base,f.h+h,f.h)
    parts.push(piece)
    return piece
  }
  for(const [i,edge] of edges.entries()){
    const left=inset(edges[(i+3)%4],edge),right=inset(edge,edges[(i+1)%4])
    let a=face*left,l=back*left
    function rim(b,h,kind,r=b){
      const pts=footprint(edge,a,b,face,back,l,r)
      rims.push({pts:add(pts,h).pts,h,kind})
      a=l=b
    }
    if(edge===front){
      for(const u of cores){
        rim(u-wing,1.07)
        rim(u-7.49,1.93,'post')
        rim(u-span,1.26)
        a=l=u+span
        rim(u+7.49,1.26)
        rim(u+wing,1.93,'post')
      }
    }
    rim(edge.w-face*right,1.07,undefined,edge.w-back*right)
  }
  for(const u of cores){
    const slab=(d,e,h)=>add(footprint(front,u-span,u+span,d,e),h)
    slab(fold,rear,rise)
    slab(rear,hood,cap)
    // The survey traces polygonal prisms. Bound the error on a ray normal
    // to the slope to 4 cm. Ground and push use the continuous incline.
    const {x,z,c,s}=front
    function roofY(a,b){
      const d=(b-z)*c-(a-x)*s
      return deck+knee+(rise-knee)*Math.max(0,Math.min(1,(d-face)/(fold-face)))
    }
    const steps=12
    for(let i=0;i<steps;i++){
      const d=face+(fold-face)*i/steps
      slab(d,face+(fold-face)*(i+1)/steps,knee+(rise-knee)*(i+.5)/steps).roofY=roofY
    }
  }
  f.roofAttachments=parts
  f.shijia={front,cores,rims,stair}
  return true
}
