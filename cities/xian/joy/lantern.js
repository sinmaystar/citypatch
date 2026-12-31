import {at,solid} from '../mall/shape.js'
import {street} from './decks.js'

export const facets=[
  [[-8.66,3.82,.21],[0,3.82,1.94],[8.66,3.82,.21]],
  [[-10.83,11.8,.35],[0,11.8,11.71],[10.83,11.8,.35]],
  [[-11.68,19.4,.12],[0,19.4,2.284],[11.68,19.4,.12]]
]

export function kite(draw){
  for(const k of [0,2])for(const j of [0,1]){
    const a=facets[j][k],b=facets[j][1],c=facets[j+1][k],d=facets[j+1][1]
    if(j===0){
      draw(a,b,d)
      draw(a,c,d)
    }else{
      draw(a,b,c)
      draw(b,d,c)
    }
  }
}

// The central point protrudes over the walk. Preserve headroom by slicing
// the underside. Above that point the four roof planes meet on exact edges.
function diamond(data,f){
  const [bottom,middle,top]=facets
  const t=middle[1][1],n=32
  const point=([x,,z])=>at(f,x,z)
  for(let i=0;i<n;i++){
    const blend=(a,b)=>a.map((v,k)=>v+(b[k]-v)*(i+.5)/n)
    const outline=[blend(bottom[0],middle[0]),blend(bottom[0],middle[1]),
      blend(bottom[1],middle[1]),blend(bottom[2],middle[1]),blend(bottom[2],middle[2])]
    const y=j=>street+bottom[0][1]+(t-bottom[0][1])*j/n
    data.obstacle(outline.flatMap(point),0,y(i+1),y(i))
  }
  function cap(a,b,c){
    const [x,h,z]=a
    const dx=b[0]-x,dz=b[2]-z,du=c[0]-x,dv=c[2]-z
    const det=dx*dv-dz*du
    const slopeX=((b[1]-h)*dv-(c[1]-h)*dz)/det
    const slopeZ=((c[1]-h)*dx-(b[1]-h)*du)/det
    const triangle=data.obstacle([a,b,c].flatMap(point),0,street+top[0][1],street+t)
    triangle.roofY=(u,v)=>{
      const l=(u-f.x)*f.c+(v-f.z)*f.s-x,r=(v-f.z)*f.c-(u-f.x)*f.s-z
      return street+Math.max(t,Math.min(top[0][1],h+l*slopeX+r*slopeZ))
    }
  }
  for(const k of [0,2]){
    cap(middle[k],middle[1],top[k])
    cap(middle[1],top[1],top[k])
  }
  cap(...top)
}

export function doorStructure(data,f){
  if(f.door===1)diamond(data,f)
  solid(data,f,0,.216,f.span+.53,1.52,street+3.781,street+4.041)
  solid(data,f,0,.061,f.span,.31,street+3.186,street+3.806)
  const width=f.width
  f.bays=width>6?3:1
  for(let i=1;i<f.bays;i++){
    solid(data,f,(i/f.bays-.5)*width,.013,.286,.173,street-.035,street+3.19)
  }
}
