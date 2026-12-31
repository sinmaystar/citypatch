import {shoulder} from './climbs.js'
import {District} from '../tang/layout.js'
import {contains,index,key} from '../../../src/engine/survey/data.js'
import {blend} from '../geo/grade.js'

const {abs,atan2,cos,floor,hypot,max,min,round,sin,tan}=Math
const direction=([x,z],[u,v])=>atan2(v-z,u-x)

// Each side ends at the bisector of the next turn. Keeping the cuts on
// the path gives both meshes and both walls a common seam across tiles.
export function station(run,t,v){
  return [run.w*(t-.5)+v*(run.start*(1-t)+run.end*t),v]
}
function outlines(run,v1,v2){
  return [station(run,0,v1),station(run,1,v1),station(run,1,v2),station(run,0,v2)]
}

export class TrailSystem extends District{
  cuts=new Map()
  land(x,z,y){
    if(x>5395&&x<5586&&z>30722&&z<30913)y=shoulder(x,z,y)
    const list=this.cuts.get(key(floor(x/64),floor(z/64)))
    if(!list)return y
    let grade=Infinity,fill=y
    for(const p of list){
      const a=x-p.x,b=z-p.z,u=a*p.c+b*p.s,v=b*p.c-a*p.s
      const margin=max(abs(v)-p.d*.5,abs(u)-p.w*.5)
      if(margin>9)continue
      const deck=p.y+p.rise*max(0,min(1,u/p.w+.5))
      if(p.style==='ridge'||p.style==='track'){
        const lip=deck-.78
        fill=max(fill,blend(lip-1.43*max(0,margin),y,margin/6))
        grade=min(grade,blend(lip+.43*max(0,margin-1.54),y,(margin-2)/6))
      }else grade=min(grade,blend(deck-.48,y,(margin-3.25)/5.75))
    }
    return min(fill,grade)
  }
  path(points,d,style,guard=0,spacing=0){
    const runs=[]
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],angle=direction(a,b)
      const start=i===1?0:tan((angle-direction(points[i-2],a))*.5)
      const end=i===points.length-1?0:tan((angle-direction(b,points[i+1]))*.5)
      const w=hypot(b[0]-a[0],b[1]-a[1]),rise=b[2]-a[2]
      const n=b[3]??(abs(rise)>.24?round(abs(rise)/.176):0)
      const run=this.add(n?'stair':'deck',(a[0]+b[0])*.5,(a[1]+b[1])*.5,
        {angle,w,d,start,end,y:a[2],c:cos(angle),s:sin(angle),rise,n,style,guard:b[4]??guard})
      if(style==='ridge'){
        run.afterTurn=i>1&&runs.at(-1).guard&&runs.at(-1).w>.78
        run.last=i===points.length-1||points[i+1][4]===0
      }
      this.register(run)
      if(!rise&&spacing&&w>=7){
        this.paths.push({kind:'park',from:this.point(run,1-w*.5,0),to:this.point(run,w*.5-1,0),
          y:run.y,spacing,open:8,close:18.5})
      }
      runs.push(run)
    }
    return runs
  }
  register(run){
    const {x,z,y,w,d,c,s,rise,n,start,end,guard,style}=run
    const side=d*.5
    const profile=(a,b)=>{
      const u=(a-x)*c+(b-z)*s,v=(b-z)*c-(a-x)*s
      const t=(u+w*.5-v*start)/(w+v*(end-start))
      // The footprint of a climbing foot extends across the previous
      // landing. Beyond the exit, the two adjoining slabs share a level.
      return n?rise*min(n,max(0,floor(t*n)))/n:rise*max(0,min(1,t))
    }
    const at=(a,b)=>y+profile(a,b)
    const slab=(v1,v2,lift)=>{
      const ring=outlines(run,v1,v2).flatMap(([u,v])=>this.point(run,u,v))
      const h=max(0,rise)+lift
      const wall=style==='span'?this.data.obstacle(ring,y-4,h+4,3.36+min(0,rise)):
        this.data.obstacle(ring,y,h)
      if(style==='span'&&!lift)this.shelter(wall)
      wall.roofY=lift?(x,z)=>at(x,z)+lift:at
      // A projecting toe on the upper landing can otherwise stop a
      // hiker two treads early. Guard rails still use the full radius.
      if((style==='ridge'||style==='track'||style==='steps'||style==='patio')&&!lift)wall.roofY=(x,z)=>contains(wall,x,z)?at(x,z):-Infinity
      wall.noLens=lift>0||n>0
      wall.platform=!lift
      return wall
    }
    const deck=slab(-side,side,0)
    const extension=d*max(abs(start),abs(end))
    this.plot(run,w+extension,d,(a,b)=>{
      const u=(a-x)*c+(b-z)*s,v=(b-z)*c-(a-x)*s
      return u< -w*.5+v*start-.001||u>w*.5+v*end+.001?-Infinity:at(a,b)
    })
    // On the downhill side a full pine crown can cross the stair even
    // when its trunk clears the rails. Reserve the open cut as well.
    const clearing=style==='steps'?11:style==='ridge'?8.6:5.8
    this.plot(run,w+extension+clearing*.67,d+clearing)
    if(style!=='pontoon'&&style!=='plunge')index(this.cuts,{...deck,x,z,w,d,c,s,y,rise,style},10)
    for(const k of [-1,1]){
      if(guard!==2&&guard!==k)continue
      const v=k*(side-.125)
      slab(v-.068,v+.068,1.03)
    }
  }
  tree(x,z,h,kind){
    const tint=kind==='willow'?[.69,.9,1.08]:undefined
    this.trees.push({x,z,y:this.soil(x,z)-.065,kind,h,tint})
  }
  // Once the last path has cut the terrain, neighbouring plantings
  // and boulders can share heights. Discard the grid after placement.
  landscape(...layers){
    this.beds=new Map()
    for(const layer of layers)layer(this)
    this.beds=null
  }
  bed(x,z){
    const cell=key(x/4,z/4)
    let y=this.beds?.get(cell)
    if(y===undefined){
      y=this.land(x,z,this.data.shore.land(x,z))
      this.beds?.set(cell,y)
    }
    return y
  }
  // Roots and scree sit on the same pair of triangles as the 4 m
  // mountain grid. The raw DEM can differ by metres beside the cut.
  soil(x,z){
    const a=4*floor(x/4),b=4*floor(z/4),u=(x-a)/4,v=(z-b)/4
    const p=this.bed(a+4,b),q=this.bed(a,b+4)
    return u+v<1?p*u+q*v+this.bed(a,b)*(1-u-v):p*(1-v)+q*(1-u)+this.bed(a+4,b+4)*(u+v-1)
  }
  clear(x,z,r){
    const list=this.plots.get(key(floor(x/64),floor(z/64)))
    if(list)for(const p of list){
      if(!p.height)continue
      const a=x-p.x,b=z-p.z
      if(abs(a*p.c+b*p.s)<p.rx+r&&abs(b*p.c-a*p.s)<p.rz+r)return false
    }
    return true
  }
}
