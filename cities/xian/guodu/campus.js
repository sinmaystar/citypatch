import {spotSeed} from '../../../src/engine/sampling.js'
import {District} from '../tang/layout.js'

const {cos,sin,min,max}=Math

export function offset(s,u,v,angle=0){
  const c=cos(s.angle),a=sin(s.angle)
  return {x:s.x+c*u-a*v,z:s.z+a*u+c*v,angle:s.angle+angle}
}

export class Campus extends District{
  staff=[]
  get vendorLimit(){return this.staff.length}
  attendant(s,u,v,start,end,style=7){
    const [x,z]=this.point(s,u,v)
    this.staff.push({x,z,y:s.y,yaw:s.angle+Math.PI,start,end,role:'vendor',style,seed:spotSeed(x,z)})
  }
  vendors(list,eye,hour){
    for(const person of this.staff){
      if(hour<person.start||hour>=person.end)continue
      const range=(person.x-eye.x)**2+(person.z-eye.z)**2+(person.y-eye.y)**2
      if(range<35**2)list.push(person)
    }
  }
  grade=(x,z)=>this.data.grade(x,z)+.128

  place(kind,at,w,d,options={}){
    const site=this.add(kind,at.x,at.z,{...at,w,d,blocks:[],...options})
    this.plot(site,w,d)
    return site
  }
  solid(site,x,y,z,w,h,d,finish,indoor=false){
    site.blocks.push([x,y,z,w,h,d,finish])
    const f=this.block(site,x,z,w,d,y+h,y)
    if(indoor)this.shelter(f)
    return f
  }
  pad(at,w,d,finish='paving',lift=0){
    const s=this.add('pad',at.x,at.z,{...at,w,d,finish,height:(x,z)=>this.grade(x,z)+lift})
    this.plot(s,w,d,s.height)
    return s
  }
  deck(at,w,d,y,finish='granite'){
    const s=this.add('deck',at.x,at.z,{...at,w,d,y,finish})
    this.block(s,0,0,w,d,0,-10).platform=true
    this.plot(s,w,d,()=>y)
    return s
  }
  // Run from the terrace to the plaza in local +Z. The last tread
  // follows the surveyed cross slope, even on a very wide staircase.
  flight(at,w,d,y,flights,steps,landing=1.5,bottom=this.grade){
    const count=flights*steps,tread=(d-landing*(flights-1))/count
    const treads=[]
    let edge=-d/2
    for(let j=0;j<count;j++){
      const start=edge
      edge+=tread+((j+1)%steps===0&&j<count-1?landing:0)
      treads.push({start,edge,t:j/count})
    }
    const s=this.add('step',at.x,at.z,{...at,w,d,y,treads})
    const c=cos(s.angle),a=sin(s.angle)
    s.rise=u=>bottom(...this.point(s,max(-w/2,min(w/2,u)),d/2))-y
    const block=this.block(s,0,0,w,d,0,-10)
    block.noLens=block.platform=true
    block.roofY=(x,z)=>{
      const dx=x-s.x,dz=z-s.z,v=dz*c-dx*a
      const t=v>=d/2?1:treads.find(p=>v<=p.edge)?.t??1
      return y+t*s.rise(dx*c+dz*a)
    }
    for(const sign of [-1,1]){
      const edge=sign*(w/2+.265),drop=s.rise(edge)
      const rail=this.block(s,edge,0,.53,d,.32,-10)
      rail.roofY=(x,z)=>s.levelSides?y:y+.32+(drop+.06)*max(0,min(1,.5+((z-s.z)*c-(x-s.x)*a)/d))
    }
    this.plot(s,w,d,block.roofY)
    return s
  }
  path(from,to,spacing=7,indoor=false){
    const route={from,to,kind:'college',spacing,indoor,open:6.5,close:22.5,
      height:(x,z)=>this.data.surface(x,z)}
    this.paths.push(route)
    return route
  }
  plant(at,h,kind,y=this.data.land(at.x,at.z),tint){
    this.trees.push({x:at.x,z:at.z,h,kind,y,tint})
  }
  lamp(at,y=this.grade(at.x,at.z)){
    const s=this.place('lamp',at,.27,.27,{y})
    this.block(s,0,0,.23,.23,4.13)
  }
  hedge(at,w,d,h,y=this.grade(at.x,at.z)){
    const s=this.place('hedge',at,w,d,{h,y})
    this.block(s,0,0,w,d,h)
  }
}
