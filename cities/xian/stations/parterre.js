import earcut from 'three/src/extras/lib/earcut.js'
import {street,signs} from './plan.js'
import {STONE,PANEL,AMBER,POOL,SPRAY,BLOOM} from './finishes.js'

const {cos,sin,PI}=Math

export function flowerbed(m,{ring,beds}){
  const top=street+.49
  const triangles=earcut(ring.flat())
  const soil=ring.map(([x,z])=>[x,top-.07,z])
  for(let i=0;i<triangles.length;i+=3){
    const a=soil[triangles[i]],b=soil[triangles[i+1]],c=soil[triangles[i+2]]
    m.face(a,c,b,null,BLOOM,0x536135)
  }
  for(let i=0;i<ring.length;i++){
    const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length]
    m.face([a,street,b],[c,street,d],[c,top,d],[a,top,b],STONE,0x918477)
    if(m.level<0)continue
    m.beam([a,top,b],[c,top,d],.32,0xbdb3a0,STONE,.13)
    if(m.detail)m.beam([a,top-.12,b],[c,top-.12,d],.067,0xffce82,AMBER,.048)
  }

  // Each planted lobe has a raised centre and a band of marigolds.
  const n=m.close?30:m.detail?18:10
  for(const [i,[cx,cz]] of beds.entries()){
    function at(j,r,h){
      const angle=2*PI*j/n
      const spread=r*(1+.055*cos(angle*5+i)+.045*sin(angle*3+i))
      const a=cx+spread*cos(angle),b=cz+spread*sin(angle)
      return [a,top+h+.057*sin(3.7*a+5.1*b),b]
    }
    const color=i===6?0xffc341:0xcd3c4b
    for(let j=0;j<n;j++){
      const inner=at(j,2.31,.25),next=at(j+1,2.31,.25)
      const band=at(j,2.91,.071),outer=at(j+1,2.91,.071)
      m.face(inner,at(0,0,.58),next,null,BLOOM,color)
      m.face(band,inner,next,outer,BLOOM,0xedaf34)
      m.face(at(j,3.16,-.07),band,outer,at(j+1,3.16,-.07),BLOOM,0x506c35)
      if(!m.close)continue
      for(const r of [1.36,2.1,2.64]){
        const h=.52-.142*r
        const tip=at(j+.23,r,h+.1+.047*sin(i+j*2.5))
        m.face(at(j,r-.12,h-.06),tip,at(j+.5,r+.09,h-.095),null,BLOOM,r>2.4?0xe2a439:color)
      }
    }
  }
}

export function fountain(m,{x,z,w,d,rim,water}){
  const light=0xeee0b9
  m.flat(x,z,w-.48,d-.48,water,0x417477,POOL)
  for(const side of signs){
    const a=x+side*(w*.5-.22),b=z+side*(d*.5-.22)
    m.slab(a,z,.44,d-.88,street,rim,0x7a7675,STONE)
    m.slab(x,b,w,.44,street,rim,0x7a7675,STONE)
    if(m.level<0)continue
    m.slab(a,z,.53,d-.97,rim-.078,rim+.012,0xaea499,STONE)
    m.slab(x,b,w+.09,.53,rim-.078,rim+.012,0xaea499,STONE)
    m.slab(a,z,.051,d-.99,rim+.013,rim+.022,light,AMBER)
    m.slab(x,b,w-.42,.051,rim+.013,rim+.022,light,AMBER)
  }
  if(m.level<0)return
  const count=12
  for(let j=0;j<count;j++){
    const angle=2*PI*j/count,c=cos(angle),s=sin(angle)
    const r=4.86,h=j%2===0?1.18:.73
    const u=x+r*c,v=z+r*s
    m.post(u,v,water-.01,water+.085,.125,0xada191,PANEL,.063)
    const at=(t,k,y=0)=>[u-t*2.77*c-k*s,water+.06*(1-t)+4*t*(1-t)*h+y,v-t*2.77*s+k*c]
    const segments=m.close?13:7
    for(let i=0;i<segments;i++){
      const a=i/segments,b=(i+1)/segments
      const r=.019+.049*a*a,t=.019+.049*b*b
      m.face(at(a,-r),at(a,r),at(b,t),at(b,-t),SPRAY,0xc4dbe4)
      if(m.detail)m.face(at(a,0,-r),at(a,0,r),at(b,0,t),at(b,0,-t),SPRAY,0xc4dbe4)
    }
    if(m.detail)for(let i=0;i<11;i++){
      const offset=.21*cos(i*4+j)
      m.face(at(.99,offset*.4),at(1.027,offset,.423+.123*sin(i*2)),at(1.02,offset*.3),null,SPRAY,0xe4f7f4)
    }
  }
}
