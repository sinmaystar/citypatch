import {index,key} from '../../../src/engine/survey/data.js'
import {blend} from '../geo/grade.js'

const {min,max,hypot,floor,sin,cos,ceil,atan2,abs,PI,sqrt}=Math
const tau=PI*2

// A public mountain stair is a polyline of flat lookouts and flights.
// Both arms of a hairpin meet the same disk. Short level tongues at each
// opening meet the first and last riser squarely even at an oblique turn.
export class Incline{
  earth=new Map()
  constructor(area){
    this.area=area
  }
  cut(site,height){
    const {x,z,w,d,angle}=site
    const c=cos(angle),s=sin(angle)
    const dx=(abs(c*w)+abs(s*d))*.5,dz=(abs(s*w)+abs(c*d))*.5
    index(this.earth,{site,c,s,left:x-dx,top:z-dz,right:x+dx,bottom:z+dz,height},6)
  }
  floor(x,z,y){
    const list=this.earth.get(key(floor(x/64),floor(z/64)))
    if(!list)return y
    for(const {site,c,s,height} of list){
      const a=x-site.x,b=z-site.z
      const u=a*c+b*s,v=b*c-a*s
      const distance=max(abs(u)-site.w*.5,abs(v)-site.d*.5)
      if(distance>6)continue
      const low=height(v)-.32
      if(y>low)y=blend(low,y,(distance-1.3)/4.7)
    }
    return y
  }
  pad(x,z,w,d,angle,y){
    const p=this.area.add('lookout',x,z,{y,w,d,angle,palace:true})
    this.area.deck(p,0,0,w,d,y)
    this.cut(p,()=>y)
    return p
  }
  node(x,z,y,r=1.93,open=false){
    const {area}=this
    if(!r)return {x,z,y,r,angle:0}
    const p=area.add('landing',x,z,{r,y,w:r*2,d:r*2,open,arms:[],palace:true})
    const ring=[]
    for(let i=0;i<24;i++){
      const t=tau*i/24
      ring.push(x+cos(t)*r,z+sin(t)*r)
    }
    area.plot(p,p.w,p.d,(a,b)=>(a-x)**2+(b-z)**2<=r*r+.001?y:-Infinity)
    const stone=area.data.obstacle(ring,y,0,-13)
    stone.platform=true
    // A player's collision capsule reaches an edge before their feet.
    // Continue the grade for that short probe outside the actual deck.
    stone.roofY=(a,b)=>y-max(0,hypot(a-x,b-z)-r)*1.36
    this.cut(p,()=>y)
    return p
  }
  mouth(p,angle,width){
    const {r}=p
    if(!r)return
    const u=width*.5,v=sqrt(max(.19,r*r-u*u))
    const facing={...p,angle}
    const end=this.area.deck(facing,0,r*.5,width,r,p.y)
    end.roofY=(x,z)=>p.y-max(0,(z-p.z)*cos(angle)-(x-p.x)*sin(angle)-r)*1.36
    const bearing=atan2(-sin(angle),cos(angle))
    p.arms.push({angle,v,width,bearing,spread:atan2(u,v)})
  }
  fence(p){
    if(p.open||!p.r)return
    const {arms,r}=p
    arms.sort((a,b)=>a.bearing-b.bearing)
    p.arcs=[]
    for(let i=0;i<arms.length;i++){
      const a=arms[i],b=arms[(i+1)%arms.length]
      const start=a.bearing+a.spread
      const end=b.bearing-b.spread+(i===arms.length-1?tau:0)
      if(end-start<.083)continue
      const n=ceil((end-start)*r/1.014)
      p.arcs.push({start,end,n})
      const step=(end-start)/n
      for(let j=0;j<n;j++){
        const angle=-(start+(j+.5)*step)
        this.area.block({...p,angle},0,r*cos(step*.5),r*2*sin(step*.5),.128,1.09,-2)
      }
    }
  }
  link(a,b,width=2.38){
    const [high,low]=a.y>b.y?[a,b]:[b,a]
    const dx=low.x-high.x,dz=low.z-high.z
    const angle=atan2(-dx,dz),length=hypot(dx,dz)-a.r-b.r
    const climb=high.y-low.y
    const [x,z]=this.area.point({...high,angle},0,high.r+length*.5)
    this.mouth(high,angle,width)
    this.mouth(low,angle+PI,width)
    const y=high.y,site={x,z,y,angle}
    const n=max(1,ceil(climb/.163)),run=length/n,rise=climb/n
    const p=this.area.steps(site,0,0,width,n,run,rise,0,y)
    Object.assign(p,{palace:true,mountain:true})
    const height=v=>y-climb*min(1,max(0,v/length+.5))
    this.cut(p,height)
    for(const j of [-1,1]){
      const edge=this.area.block(p,j*(width*.5-.039),0,.104,length,1.083,-climb-4)
      edge.roofY=(a,b)=>height((b-z)*cos(angle)-(a-x)*sin(angle))+1.083
      edge.noLens=true
    }
    if(length>9&&climb>1.3){
      const tread=(a,b)=>{
        const t=(b-z)*cos(angle)-(a-x)*sin(angle)+length/2
        return y-rise*max(0,min(n-1,floor(t/run)))
      }
      this.area.visitors(p,0,1.56-length/2,0,length/2-1.56,tread,20.28,false)
    }
    return p
  }
  route(points,width=2.38){
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      const d=hypot(b.z-a.z,b.x-a.x)
      if(d<25||abs(b.y-a.y)<7||a.r>4||b.r>4){
        this.link(a,b,width)
        continue
      }
      const m=this.node((a.x+b.x)/2,(a.z+b.z)/2,(a.y+b.y)/2,1.44)
      this.link(a,m,width)
      this.link(m,b,width)
      this.fence(m)
    }
    for(const p of points)this.fence(p)
  }
}
