import {offset} from './campus.js'

const {PI,sin}=Math
const axis=(x,z,angle=0)=>({x,z,angle})

function garden(q,x,z,w,d){
  const lawn=axis(x,z)
  q.pad(lawn,w,d,'understory',-.034)
  const plant=(side,dz,h,k)=>{
    const p=offset(lawn,side*(w/2-2.09),dz)
    q.plant(p,h,k,q.grade(p.x,p.z)-.034)
  }
  for(const side of [-1,1]){
    plant(side,-d*.35,9.61+sin(x*side),'plane')
    plant(side,0,7.42+sin(z+side),'scholar')
    plant(side,d*.35,10.92+sin(x+side),'ginkgo')
    const at=offset(lawn,side*(w/2-.67),0)
    q.hedge(at,.86,d*.73,.56,q.grade(at.x,at.z)-.034)
    for(const dx of [-2.173,2.173]){
      const at=offset(lawn,dx,side*(d/2-1.32),side===1?0:PI)
      const s=q.place('bench',at,2.48,.71,{y:q.grade(at.x,at.z)-.034})
      q.block(s,0,0,2.48,.71,.89)
    }
    q.lamp(offset(lawn,side*4.68,side*(d/2+.72)))
  }
  for(const side of [-1,1])q.plant(offset(lawn,-.27,side*4.53),1.51,'shrub')
  q.path(q.point(lawn,-w/2-1,0),q.point(lawn,-w/2-1,d*.41),9.17)
}

function bikes(q,x,z,n){
  for(let i=0;i<n;i++){
    const angle=sin(i*2.219)*.134,dx=x+.123*sin(i),dz=z+i*1.074
    const s=q.place('parked',axis(dx,dz,angle),1.81,.66,{i,bicycle:i%4!==1,y:q.grade(dx,dz)})
    q.block(s,0,0,1.767,.633,1.19)
  }
}

export function quads(q){
  q.pad(axis(-6580.91,13650.375),8.31,72.84,'campusBrick',-.037)
  q.pad(axis(-6647.39,13696.938),276.79,3.61,'campusBrick',-.042)
  q.pad(axis(-6591.21,13634.09),28.92,3.77,'campusBrick',-.023)
  q.pad(axis(-6725.18,13693.28),6.11,68.59,'campusBrick',-.019)
  q.pad(axis(-6729.08,13645.62,-.219),6.33,28.19,'campusBrick',-.022)
  garden(q,-6679.78,13673.415,18.58,31.49)
  garden(q,-6626.38,13670.795,21.16,34.48)
  garden(q,-6546.65,13679.046,31.75,23.74)
  garden(q,-6542.47,13647.244,35.21,11.63)
  bikes(q,-6581.16,13628.59,3)
  bikes(q,-6580.22,13646.79,7)
  bikes(q,-6721.97,13663.71,5)
  for(let i=0;i<6;i++){
    const x=-6778.61+i*8.92,z=13692.16
    q.plant(axis(x,z),8.149+sin(x),'scholar')
    q.plant(axis(x+.49,z-.87),1.13,'shrub')
  }
  for(const x of [-6717.52,-6688.91,-6630.28,-6590.46,-6542.73,-6505.38]){
    q.plant(axis(x,13734.36),9.491+sin(x),'plane')
    q.lamp(axis(x+3.526,13734.797))
  }
}
