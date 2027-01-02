import {closest,ringContains} from '../survey/data.js'
import {riseAt} from './rigid.js'

const {abs}=Math

function polygonCenter(pts){
  let x=0,z=0
  for(let i=0;i<pts.length;i+=2){x+=pts[i];z+=pts[i+1]}
  return [x*2/pts.length,z*2/pts.length]
}

export function slab(plan,top,roof=false){
  const {pts,style}=plan
  const [x,z]=polygonCenter(pts)
  const y=plan.f.voidDeck&&top===plan.first?plan.f.voidDeck.ceiling:top-(roof?.28:.22)
  return {kind:'slab',x,z,pts,top,y,level:top,roof,material:roof&&style.metalRoof?'metal':'stone'}
}

export function slabPatch(piece,pts){
  const [x,z]=polygonCenter(pts)
  const shift=riseAt(piece,x,z)
  return {...piece,pts,x,z,y:piece.y+shift,top:piece.top+shift}
}

// Follow the facade's diagonal from the first eave to the opposite ridge.
// On a tapered lot the two triangles of one side have different gradients.
export function roofSlopes(plan){
  const {pts,roof,style:{ridge}}=plan
  const {ax,az,bx,bz,rise,ends}=ridge
  const cap=slab(plan,roof,true),slopes=[]
  function triangle(eave,a,b,c,high){
    const u=b[0]-a[0],v=b[1]-a[1],s=c[0]-a[0],t=c[1]-a[1]
    const det=u*t-v*s
    if(abs(det)<.00001)return
    const riseX=((high?t:0)-v)*rise/det,riseZ=(u-(high?s:0))*rise/det
    const part=slabPatch(cap,[...a,...b,...c])
    const drop=rise*(high?1:2)/3
    // Fraction across the original roof face at each corner is (0,1,1)
    // below the diagonal and (0,1,0) above it. Keep its gradient through cuts.
    const span={eave,dx:(t-(high?0:v))/det,dz:((high?0:u)-s)/det,reverse:det>0}
    slopes.push({...part,riseX,riseZ,top:roof-drop,y:cap.y-drop,span})
  }
  const A=[ax,az],B=[bx,bz]
  for(const [i,near,far] of [[ends[0],A,B],[ends[1],B,A]]){
    const j=(i+2)%pts.length
    const a=[pts[i],pts[i+1]],b=[pts[j],pts[j+1]]
    triangle(i,a,b,far,false)
    triangle(i,a,far,near,true)
  }
  return slopes.length?slopes:undefined
}

function faceAt(slopes,x,z){
  for(const face of slopes)if(ringContains(face.pts,x,z))return face
  const edge={d2:Infinity}
  for(const face of slopes)closest(face,x,z,edge.d2,true,edge)
  return edge.f
}

export function localRoof(plan,x,z){
  if(!plan.slopes)return plan.roof
  const face=faceAt(plan.slopes,x,z)
  return face.top+riseAt(face,x,z)
}

// A terrace roof has only four triangles before a shot breaks it up.
// Test their planes directly, without instantiating a structure or a mesh.
export function intactRoof(f,roof,ridge){
  const plan={f,pts:f.pts,roof,style:{ridge}}
  const slopes=plan.slopes=roofSlopes(plan)
  if(!slopes)return
  return {
    peak:roof,
    height:(x,z)=>localRoof(plan,x,z),
    incidence(x,z,d){
      const {riseX,riseZ}=faceAt(slopes,x,z)
      return (riseX*d.x+riseZ*d.z-d.y)/Math.hypot(riseX,1,riseZ)
    },
    trace(o,d,len){
      for(const face of slopes){
        const rate=d.y-face.riseX*d.x-face.riseZ*d.z
        if(rate>=-1e-9)continue
        const t=(face.top+riseAt(face,o.x,o.z)-o.y)/rate
        if(t<=0||t>=len)continue
        const x=o.x+t*d.x,z=o.z+t*d.z
        if(ringContains(face.pts,x,z)||closest(face,x,z,1e-12,true))len=t
      }
      return len
    }
  }
}
