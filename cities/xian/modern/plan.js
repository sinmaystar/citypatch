import {METAL} from './finishes.js'
// World X/Z, heights above a common local datum. Rings run from west
// to east on the south facade. A left normal in X/Z faces the street.
const {sin,cos,PI,hypot,min,max,round,atan2}=Math

export function frame(x,z,a=0){
  return {x,z,c:cos(a),s:sin(a)}
}

export function at({x,z,c,s},u,v){
  return [x+c*u-s*v,z+s*u+c*v]
}

export function front([x,z],[u,v],depth=.13,t=.5){
  const a=atan2(v-z,u-x)
  return frame(x+t*(u-x)-sin(a)*depth,z+t*(v-z)+cos(a)*depth,a)
}

export function rectangle(x,z,w,d,a=0){
  const f=frame(x,z,a),u=w*.5,v=d*.5
  return [at(f,-u,v),at(f,u,v),at(f,u,-v),at(f,-u,-v)]
}

export function oval(x,z,r,n=8,depth=r,angle=PI/n){
  return Array.from({length:n},(_,i)=>{
    const a=angle-i*2*PI/n
    return [x+cos(a)*r,z+sin(a)*depth]
  })
}

export function footprint(f){
  const ring=[]
  let area=0
  for(let i=0,j=f.pts.length-2;i<f.pts.length;j=i,i+=2){
    const x=f.pts[i],z=f.pts[i+1]
    area+=f.pts[j]*z-f.pts[j+1]*x
    ring.push([x,z])
  }
  return area>0?ring.reverse():ring
}

export function offset(ring,x,z){
  return ring.map(([a,b])=>[a+x,b+z])
}

// Round surveyed corners with quadratic fillets. Limit setbacks so adjacent
// fillets still share a straight wall, even at a narrow wedge.
export function roundCorners(ring,radius,steps=5){
  const n=ring.length,result=[]
  for(let i=0;i<n;i++){
    const [x,z]=ring[i],[a,b]=ring[(i+n-1)%n],[u,v]=ring[(i+1)%n]
    const p=hypot(a-x,b-z),q=hypot(u-x,v-z)
    const r=min(p*.47,q*.47,Array.isArray(radius)?radius[i]:radius)
    for(let k=0;k<=steps;k++){
      const t=k/steps,l=r*(1-t)**2/p,h=r*t*t/q
      result.push([x+(a-x)*l+(u-x)*h,z+(b-z)*l+(v-z)*h])
    }
  }
  return result
}

export class Site{
  parts=[]
  yards=[]
  trees=[]
  pools=[]
  posts=[]
  mirrors=[]
  reflect(x,z,w,d,h){
    this.mirrors.push({x,z,w,d,top:this.y+h})
    this.pool(x,z,max(w,d)*.97,.064,.82)
  }
  constructor(data,x,z){
    this.data=data
    this.x=x
    this.z=z
    this.y=data.land(x,z)+.1
  }
  block(ring,lo,hi){
    return this.data.obstacle(ring.flat(),this.y,hi,lo)
  }
  solid(ring,lo,hi,kind,color,rows=1,bay=1.6,roof=0x737c81){
    const wall=this.block(ring,lo,hi)
    this.parts.push({ring,lo,hi,kind,color,rows,bay,roof})
    return wall
  }
  yard(x,z,w,d,a=0,kind,tint){
    this.yards.push({...frame(x,z,a),w,d,kind,tint})
  }
  walkway(ring,h,roofY){
    const deck=this.block(ring,0,h)
    deck.platform=true
    deck.roofY=roofY
    const {left,right,top,bottom}=deck
    this.yards.push({...frame((left+right)/2,(top+bottom)/2),w:right-left,d:bottom-top,deck})
  }
  pool(x,z,r,night,shade=.18){
    this.pools.push({x,z,scale:1/(r*r),night,shade})
  }
  post(x,z,h=3.8){
    const base=this.data.land(x,z)-this.y+.1
    this.posts.push({x,z,base,h})
    this.block(oval(x,z,.19),0,base+h)
    this.pool(x,z,2.5*h,.37,.43)
  }
  hedge(x,z,w,d,a=0,kind='ginkgo'){
    this.pool(x,z,4.6,.038,.68)
    const rim=roundCorners(rectangle(x,z,w,d,a),.65,2)
    const base=this.data.land(x,z)-this.y+.1
    this.solid(rim,0,base+.54,METAL,0xafa595,1,1,0x564736)
    const f=frame(x,z,a),n=max(1,round(w/.94)),m=max(1,round(d/.97)),y=this.y+base+.47
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const [x,z]=at(f,((i+.5)/n-.5)*w,((j+.5)/m-.5)*d)
      this.trees.push({x,z,y,kind:'shrub',h:.68+.13*sin(i*8+j*.8)})
    }
    if(kind)this.trees.push({x,z,y,kind,h:6.2+sin(x*.1)})
  }
}
