import {District} from '../tang/layout.js'
import {forecourt} from './south.js'
import {hanyuan} from './hanyuan.js'
import {courts,lakeside} from './north.js'

// First surveyed vertex. Two unrelated mounds share a name in this extract.
const footprints=new Set([
  [1412.875,-2416],[1091.5,-2409.875],[1668.125,-2416.25],
  [976.5,-2414.125],[1961.75,-2411.5],[1522.25,-2878.625],[1578.375,-2864.625],
  [1476,-3101.5],[1422.375,-3079.875],[1582.25,-3083],
  [1445.625,-3185.5],[1572.875,-3175.25],[1805.75,-3069.125],
  [1161,-3467.5],[1199.375,-3444.75],[1323,-3448.625],[1332.25,-3448.75],
  [1677.625,-3447.5],[1823,-3421.375],[1864.75,-3448.375],
  [1480,-3433.875],[1366.625,-3519.875],[1613.625,-3534.875],
  [1484.375,-3648.375],[897,-4015.875]
].map(([x,z])=>x+z*524288))

export function claimsDaming(f){
  return f.x>875&&f.x<2100&&f.z< -2400&&f.z> -4050&&footprints.has(f.pts[0]+f.pts[1]*524288)
}

const {min,max,hypot,atan2,ceil,abs}=Math

// Sizes in the plan are full spans in metres. Masonry facades use half-spans.
class Park extends District{
  banks=[]
  bankLimit=-Infinity
  bank(x,z,w,d,height,step){
    const s=this.site('paving',x,z,w,d,{height,step,finish:'grass'})
    this.plot(s,w,d,height)
    // A camera ray against a solid box hits the maximum height even
    // at the toe. The ground occlusion query samples the slope instead.
    const f=this.block(s,0,0,w,d,0)
    f.platform=f.noLens=true
    f.roofY=height
    this.banks.push(f)
    this.bankLimit=max(f.bottom,this.bankLimit)
  }
  surface(x,z,upTo,y){
    const level=this.museum?.floor(x,z,upTo)
    if(level!==undefined)return level
    return super.surface(x,z,upTo,y)
  }
  site(kind,x,z,width,depth,options={}){
    return this.add(kind,x,z,{w:width*.5,d:depth*.5,y:this.data.land(x,z)+.12,...options})
  }
  pave(x,z,w,d,finish='stone',lift=.12,angle=0){
    const height=(x,z)=>this.data.land(x,z)+lift
    const s=this.site('paving',x,z,w,d,{finish,angle,height})
    this.plot(s,w,d,height)
  }
  slab(x,z,w,d,y,depth,finish='brick',options={}){
    // A battered exterior at the high plinths, with the walkable
    // footprint following the coping rather than the wider foundation.
    const flare=finish==='brick'&&depth>4?depth*.093:0
    const s=this.site('slab',x,z,w,d,{y,depth,finish,flare,...options})
    const f=this.block(s,0,0,w+2*flare,d+2*flare,0)
    f.platform=true
    if(flare)f.roofY=(u,v)=>y-depth*min(1,max(0,abs(u-x)-s.w,abs(v-z)-s.d)/flare)
    this.plot(s,w,d,()=>y)
    return s
  }
  flight(x,start,end,width,from,to,finish='brick'){
    return this.run([x,start],[x,end],width,from,to,finish)
  }
  run(low,high,width,from,to,finish,clearance=0){
    if(to<from)return this.run(high,low,width,to,from,finish,clearance)
    const [x,z]=low,[u,v]=high,dx=u-x,dz=v-z,length=hypot(dx,dz)
    const rise=to-from,n=max(1,ceil(rise/.152))
    // At a steep stone stair the capsule reaches the terrace while its
    // centre is still over the penultimate tread. Extend the top tread.
    const landing=finish==='brick'&&length>3&&rise/length>.53 ? .38 : 0
    const s=this.site(finish==='incline'?'incline':'stair',(x+u)/2,(z+v)/2,width,length,
      {y:from,rise,n,landing,finish,angle:atan2(dx,-dz)})
    const height=(a,b)=>{
      const t=((a-x)*dx+(b-z)*dz)/(length*(length-landing))
      if(finish==='incline')return from+rise*min(1,max(0,t))
      return from+rise*min(n,max(0,ceil(t*n)))/n
    }
    const base=clearance?{...s,y:from-clearance}:s
    const f=this.block(base,0,0,width,length,rise+clearance,clearance)
    f.platform=f.noLens=true
    f.roofY=height
    s.height=height
    this.plot(s,width,length,height)
    return s
  }
  rail(x,z,u,v,y,finish='stone',rise=0,clearance=0){
    const width=hypot(u-x,v-z)
    const s=this.site('rail',(x+u)/2,(z+v)/2,width,.16,{angle:atan2(v-z,u-x),y,rise,finish})
    const base=clearance?{...s,y:y-clearance}:s
    const height=finish==='parapet'?.925:1.12
    const f=this.block(base,0,0,width,.16,clearance+height+rise,clearance)
    if(rise)f.roofY=(a,b)=>y+height+rise*((a-x)*(u-x)+(b-z)*(v-z))/(width*width)
  }
  object(kind,x,z,w,d,h,options={}){
    const s=this.site(kind,x,z,w,d,options)
    this.block(s,0,0,w,d,h)
    this.plot(s,w+2,d+2)
    return s
  }
  tree(x,z,h,kind='scholar',y=this.data.land(x,z)){
    this.trees.push({x,z,h,kind,y})
  }
  visitors(from,to,spacing=8,open=8,close=19){
    this.paths.push({from,to,spacing,kind:'temple',open,close,
      height:(x,z)=>this.surface(x,z,Infinity,this.data.land(x,z))})
  }
}

export function installDaming(data){
  if(data.daming)return data.daming
  const park=new Park(data)
  forecourt(park)
  hanyuan(park)
  courts(park)
  lakeside(park)
  return data.daming=park
}
