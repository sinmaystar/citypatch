import {clearOfRoads} from '../streets/verge.js'
import {District} from '../tang/layout.js'
import {park} from './park.js'
import {northCampus} from './north.js'
import {southCampus} from './south.js'

// Match only the original shells. Names recur on the other campuses.
const id=(x,z)=>x+z*8192
const shells=new Set([
  [3208.625,913.625],[3244.875,967.75],[3325,967.25],[3307.375,979.875],[3372.875,955.75],
  [3206.375,955.625],[3381.75,971.75],
  [3251.375,1064.75],[3270.5,1114.625],[3172.875,1094.125],[3386.625,1015.625],
  [3317.25,1163.375],[3251.75,1316.5],
  [3291.125,1662.625],[3256.125,1618.375],[3330.625,1616.125],[3292,1616]
].map(p=>id(...p)))

export function claimsXingqing(f){
  return f.left>3150&&f.right<3470&&f.top>868&&f.bottom<1670&&shells.has(id(f.pts[0],f.pts[1]))
}

const {min,max,ceil,cos,sin}=Math

class Campus extends District{
  grade=(x,z)=>this.data.grade(x,z)+.137

  court(x,z,w,d,finish='flags'){
    const site=this.add('court',x,z,{w,d,finish,height:this.grade})
    this.plot(site,w,d,this.grade)
    return site
  }
  bank(x,z,w,d,finish){
    const site=this.court(x,z,w,d,finish)
    // The shoreline survey puts the bed under part of the promenade.
    // Carry its skirt down to the bed and keep the cap on the paving grade.
    const n=ceil(d/12)
    for(let i=0;i<n;i++){
      const v=d*((i+.5)/n-.5)
      const footing=this.block({...site,y:site.height(x,z+v)},0,v,w,d/n,0,-4.2)
      footing.platform=true
      footing.roofY=site.height
    }
  }
  mass(kind,x,z,w,d,h,options={}){
    const s=this.add(kind,x,z,{w,d,h,...options})
    const f=this.block(s,0,0,w,d,h,s.base??0)
    if(kind==='class'||kind==='portico'){
      const a=cos(s.angle),b=sin(s.angle)
      const rise=s.rise=kind==='class'?min(2.94,d*.164):2.63
      f.h+=rise
      f.roofY=(u,v)=>{
        const dx=u-x,dz=v-z
        const edge=min(w/2-Math.abs(dx*a+dz*b),d/2-Math.abs(dz*a-dx*b))
        return s.y+h+rise*(edge+.61)/(min(w,d)*.5+.61)
      }
    }
    this.plot(s,w,d)
    return s
  }
  // Fixed slabs can either sit on the ground or bridge an active street.
  slab(s,w,d,thickness){
    const ground=this.grade(s.x,s.z)
    const top=s.y-ground
    const f=thickness?this.block({...s,y:ground},0,0,w,d,top,top-thickness):this.block(s,0,0,w,d,0,-4)
    f.platform=true
    this.plot(s,w,d,()=>s.y)
  }
  steps(x,z,w,d,y,count,angle=0,style='stone'){
    const s=this.add('step',x,z,{w,d,y,count,angle,style})
    const a=cos(angle),b=sin(angle)
    // A walker touches the first riser before their centre reaches it.
    // Sample across the sloping paving, not just on the building axis.
    let bottom=Infinity
    for(let i=-4;i<=4;i++)bottom=min(bottom,this.grade(...this.point(s,w*i/8,d*.5+.55)))
    const rise=s.rise=(y-bottom)/count
    const f=this.block(s,0,0,w,d,0,-6)
    f.platform=f.noLens=true
    f.roofY=(u,v)=>y-rise*max(0,min(count-1,ceil((d*.5+(v-z)*a-(u-x)*b)*count/d)-1))
    this.plot(s,w,d,f.roofY)
    return s
  }
  route(from,to,spacing=6.1,indoor=false){
    this.paths.push({from,to,kind:'college',spacing,indoor,open:6.5,close:22.5,
      height:(x,z)=>this.data.surface(x,z,Infinity)})
  }
  round(site,r,h){
    const pts=[]
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12
      pts.push(site.x+r*cos(a),site.z+r*sin(a))
    }
    return this.data.obstacle(pts,site.y,h)
  }
  tree(x,z,h,kind='plane',y=this.data.land(x,z)){
    if(clearOfRoads(this.data,x,z,.49))this.trees.push({x,z,h,kind,y})
  }
  bikeStand(x,z,n,angle=0){
    const w=n*.76
    return this.mass('bikes',x,z,w,1.84,1.04,{n,angle})
  }
  lamp(x,z){
    this.mass('lamp',x,z,.21,.21,4.27)
  }
  hedge(x,z,w,d,h=.76){
    this.mass('hedge',x,z,w,d,h)
  }
  readingTables(s){
    s.tables=[]
    for(const sign of [-1,1]){
      for(const window of [true,false]){
        const table=window?
          {x:sign*8.17,z:s.d/2-.584,w:8.52,d:.77}:
          {x:sign*5.92,z:-.084,w:4.43,d:1.172}
        const {x,z,w,d}=table
        this.block(s,x,z,w,d,.756)
        const chairs=[]
        for(const side of window?[-1]:[-1,1]){
          const seats=window?6:4
          for(let j=0;j<seats;j++){
            const u=x+w*((j+.5)/seats-.5)
            const v=z+side*(d*.5+.12)
            chairs.push({u,v,side})
            this.block(s,u,v,.48,.51,.86)
          }
        }
        s.tables.push({...table,window,chairs})
      }
    }
    this.route(this.point(s,-13.88,2.26),this.point(s,13.88,2.26),6.8,true)
  }
  // A glazed hall has a real doorway. Local +Z faces the entrance.
  hall(name,x,z,w,d,h,y,door,angle=0){
    const s=this.add('hall',x,z,{w,d,h,y,angle,name,door})
    this.slab(s,w,d)
    this.roof(s,0,0,w,d,h,3.78)
    for(const sign of [-1,1]){
      this.block(s,sign*(w-.38)/2,0,.38,d,h)
      this.block(s,sign*(w+door-.9)/4,d/2-.13,(w-door+.9)/2,.26,h)
      const deskX=sign*(w/2-3.21)
      this.block(s,deskX,.42,3.72,1.12,.92)
    }
    this.block(s,0,d/2-.13,door,.26,h,3.74)
    this.block(s,0,.18,1.71,1.71,1.26)
    this.block(s,0,-d/2+.18,w,.36,h)
    this.block(s,0,-d/2+.495,w-1.3,.31,2.5)
    if(name==='library')this.readingTables(s)
    this.route(this.point(s,-w/2+1,-2.1),this.point(s,w/2-1,-2.1),4.2,true)
    return s
  }
}

export function installXingqing(data){
  if(data.xingqing)return data.xingqing
  const campus=new Campus(data)
  park(campus)
  northCampus(campus)
  southCampus(campus)
  return data.xingqing=campus
}
