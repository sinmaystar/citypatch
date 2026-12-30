import {riverColumn} from './bahe.js'

const {min,max}=Math
const limestone=0xb6b5ac,formwork=0xa9a99f,cap=0xa7a89f

// Local X crosses the tracks. The same pier section is used below both
// ends of a portal, with a wider shaft where it meets the top member.
function pier(k,q,p,top,level){
  const {x,y,z,r}=p
  const h=top-y
  if(level<1){
    k.box(limestone,x,y+h*.5-.09,z,1.58*r,h+.23,1.4*r,q.yaw)
    return
  }
  function ring(width,depth,w){
    const u=r*width,v=r*depth,b=r*.23
    return [[-u+b,v],[u-b,v],[u,v-b],[u,-v+b],[u-b,-v],[-u+b,-v],[-u,-v+b],[-u,v-b]]
      .map(([a,d])=>[x+q.c*a-q.s*d,w,z+q.s*a+q.c*d])
  }
  const spread=min(2.32,h*.41)
  const bottom=ring(.858,.744,y-.165)
  const mid=ring(.858,.744,top-spread)
  const high=ring(1.63,.882,top+.044)
  for(let j=0;j<8;j++){
    const i=(j+1)%8
    k.face(limestone,bottom[j],bottom[i],mid[i],mid[j],j%2?.972:1)
    k.face(formwork,mid[j],mid[i],high[i],high[j])
  }
  if(level<2||h<2.63)return
  k.box(0x82847e,x,y+.137,z,r*1.84,.484,r*1.61,q.yaw)
  for(const side of [-1,1]){
    const dx=side*r*.749
    const a=x-q.s*dx,b=z+q.c*dx
    k.box(0x828680,a,y+.653,b,1.16*r,.556,.019,q.yaw)
    for(let j=-1;j<=1;j++){
      k.box(0xe2bc56,a,y+.636+j*.164,b,1.11*r,.069,.027,q.yaw)
    }
    for(let f=y+2.36;f<top-spread-.08;f+=3.14){
      k.box(0x9c9e97,a,f,b,r*1.21,.027,.012,q.yaw)
    }
  }
}

function crosshead(k,q,y,d){
  const {x,z,c,s,a,b,thick}=q
  const foot=y-thick
  const point=(u,t,h)=>[x+c*u-s*t,h,z+s*u+c*t]
  const edge=d*.5
  const start=a-.16,end=b+.16
  const pigment=0xcac4b3
  for(const t of [-edge,edge]){
    const A=point(a,t,y),B=point(b,t,y),C=point(end,t,foot),D=point(start,t,foot)
    k.face(pigment,A,B,C,D)
    for(let u=a+.65;u<b-.65;u+=1.64){
      const f=t*1.006
      k.face(0xa6a399,point(u,f,y),point(u+.015,f,y),point(u+.015,f,foot),point(u,f,foot))
    }
  }
  for(const [u,v] of [[a,start],[b,end]]){
    k.face(0xc6c1b4,point(u,edge,y),point(u,-edge,y),point(v,-edge,foot),point(v,edge,foot))
  }
  k.face(pigment,point(a,edge,y),point(b,edge,y),point(b,-edge,y),point(a,-edge,y))
  k.face(0x888478,point(start,edge,foot),point(end,edge,foot),point(end,-edge,foot),point(start,-edge,foot))
}

export function drawColumn(k,q,level){
  if(q.river)return riverColumn(k,q,level)
  const {x,y,z,yaw,columns,twin,rapid,a,b,thick}=q
  const thin=rapid===0,depth=thin?1.342:1.741
  const top=y-.214
  for(const p of columns)pier(k,q,p,top-thick,level)
  const span=b-a,middle=(a+b)*.5
  const u=x+q.c*middle,v=z+q.s*middle
  const flared=thin&&span<9&&thick>.87
  if(flared)crosshead(k,q,top,depth)
  else k.box(cap,u,top-thick*.5,v,span,thick,depth,yaw)
  if(level>0&&!flared){
    k.box(0xc0beb5,u,top-.078,v,span+.047,.137,depth+.077,yaw)
    k.box(0x878980,u,top-thick+.049,v,span+.018,.066,depth+.044,yaw)
  }
  for(const side of twin?[-1,1]:[0]){
    const rise=max(0,q.diff*side)
    const w=thin?.799:1.079
    const s=x+q.c*side*twin*.5,t=z+q.s*side*twin*.5
    k.box(0x878a81,s,top+(rise+.116)*.5,t,w+.34,rise+.146,depth-.192,yaw)
    k.box(0x424841,s,y+rise-.044,t,w,.158,depth-.349,yaw)
  }
}
