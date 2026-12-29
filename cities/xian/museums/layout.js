import {contains} from '../../../src/engine/survey/data.js'
import {cover} from './cover.js'
import {District} from '../tang/layout.js'
import {historyMuseum} from './history.js'
import {cityMuseum} from './city.js'

// The first survey vertex distinguishes the two campuses from other places
// with similar names, including the separate Qin and Han museum in Xianyang.
const corner=(x,z)=>x+1048576*z
const shells=new Set([
  [-716.125,2442.125],[-747.5,2362.25],[-727.25,2350.875],[-747.5,2394.25],
  [704.875,3785.75],[687.5,3785.75],[702.625,3831.875],[651.875,3826.625],
  [719,3830.375],[679.25,3831.875],[686.125,3820.125],[712.125,3826.625],
  [666,3830.375],[662.125,3842.375],[706.75,3820.125],[712.625,3994.625],
  [685.75,3999.125],[731.125,3948.125],[664.375,3932.25],[724.75,4040.625],
  [657.125,4035.5],[737.625,3967.875],[656.25,3867.625],[556.25,4044.625],
  [682.375,3938.625],[732.375,3896.375],[618.75,3962.5],
  [656.25,3979.375],[660.625,3967.875]
].map(([x,z])=>corner(x,z)))

export function claimsMuseums(f){
  return shells.has(corner(f.pts[0],f.pts[1]))
}

const {sin,cos,PI,ceil,max,min}=Math
const atGround=(data,x,z)=>data.grade(x,z)+.148

const tallCases={warrior:2.86,archer:2.48,pagoda:3.36,stele:2.97,chimes:2.93}

class Museums extends District{
  rooms=[]
  flights=[]
  water(x,z){
    const p=this.pool
    if(Math.abs(x-p.x)<8.56&&Math.abs(z-p.z)<9.9)return p.y+p.line
  }
  surface(x,z,upTo,y){
    if(this.water(x,z)!=null)return this.pool.y+this.pool.bed
    return super.surface(x,z,upTo,y)
  }
  // Pieces are in metres from the building centre. Positive local Z points
  // out of the front door. Y is the finished floor at each entrance.
  piece(kind,site,u,v,options={},side=0){
    const [x,z]=this.point(site,u,v)
    return this.add(kind,x,z,{y:site.y,angle:site.angle+side*PI/2,...options})
  }
  solid(kind,site,u,v,w,d,h,options={},side=0){
    const part=this.piece(kind,site,u,v,{w,d,h,...options},side)
    this.block(part,0,0,w,d,h)
    return part
  }
  court(x,z,w,d,retained=false){
    const site=this.add('court',x,z,{w,d,retained,height:(x,z)=>atGround(this.data,x,z)})
    if(retained){
      const base=this.block(site,0,0,w,d,.14,-2.8)
      base.roofY=site.height
      base.platform=base.noLens=true
    }
    this.plot(site,w,d,site.height)
    return site
  }
  floor(site,u,v,w,d,finish='marble'){
    const deck=this.piece('floor',site,u,v,{w,d,finish})
    this.plot(deck,w,d,()=>site.y)
    const base=this.block(deck,0,0,w,d,0,-4)
    base.platform=true
  }
  room(site,u,v,w,d,h){
    const ceiling=this.block(site,u,v,w,d,h+.52,h)
    this.rooms.push(ceiling)
  }
  gate(site,u,v,w,h,gap,side=0){
    const door=this.piece('gate',site,u,v,{w,h,gap,building:site.kind,front:v>0},side)
    for(const s of [-1,1]){
      this.block(door,s*(w+gap)*.25,0,(w-gap)*.5,.3,h)
      this.block(door,s*(gap*.5+.57),-1.34,.398,.637,1.07)
    }
    this.block(door,0,0,gap,.3,h,3.32)
  }
  steps(site,u,v,width,count,run,side=0){
    const d=run*count
    const lit=site.kind==='rotunda'
    const posts=ceil(d/1.27),postHeight=lit?1.943:.99
    const step=this.piece('steps',site,u,v,{w:width,d,count,lit,posts,postHeight},side)
    const {x,z,angle,y}=step
    const a=sin(angle),b=cos(angle)
    const [x0,z0]=this.point(step,0,d*.5)
    const rise=step.rise=(y-atGround(this.data,x0,z0))/count
    const slab=this.block(step,0,0,width,d,0,-4)
    slab.noLens=slab.platform=true
    slab.roofY=(p,q)=>y-rise*max(0,min(count-1,ceil((d*.5+(q-z)*b-(p-x)*a)/run)-1))
    this.plot(step,width,d,slab.roofY)
    this.flights.push(slab)
    for(const s of [-1,1]){
      const rail=this.block(step,s*(width*.5-.11),0,.22,d,.91,-4)
      rail.noLens=true
      rail.roofY=(x,z)=>slab.roofY(x,z)+.91
      if(lit)for(let i=0;i<=posts;i++){
        const t=i/posts,base={...step,y:y-t*count*rise}
        const lamp=this.block(base,s*(width*.5-.142),(t-.5)*d,.56,.56,postHeight+.343,postHeight-.238)
        lamp.noLens=true
      }
    }
  }
  stairs(p){
    return this.flights.some(f=>contains(f,p.x,p.z)&&Math.abs(p.y-f.roofY(p.x,p.z))<.55)
  }
  indoors(p){
    return this.rooms.some(f=>p.y>=f.baseY-.3&&p.y<f.baseY+f.bot&&contains(f,p.x,p.z))
  }
  garden(x,z,w,d,h,kind){
    const bed=this.add('garden',x,z,{w,d,y:atGround(this.data,x,z)})
    this.block(bed,0,0,w,d,.56)
    const axis=w>=d,n=ceil(max(w,d)/1.06)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n-.5
      const a=x+(axis?t*w:.35*sin(z+i)),b=z+(axis?.34*sin(x+i):t*d)
      this.trees.push({x:a,z:b,kind:'shrub',h:1.17+.27*sin(i*3.7),y:bed.y+.37})
    }
    if(kind)this.trees.push({x,z,h,kind,y:bed.y+.37})
  }
  display(site,x,z,name,w,d,side=0){
    this.solid('display',site,x,z,w,d,tallCases[name]??2.25,{name},side)
  }
  route(site,u,v,a,b,spacing=5,indoor=true){
    const from=this.point(site,u,v),to=this.point(site,a,b)
    const height=indoor?()=>site.y:(x,z)=>atGround(this.data,x,z)
    this.paths.push({from,to,height,spacing,indoor,kind:'temple',open:8,close:indoor?18:21})
  }
}

export function installMuseums(data){
  if(data.museums)return data.museums
  const district=new Museums(data)
  historyMuseum(district)
  cityMuseum(district)
  for(const part of [...district.tiles.values()].flat())cover(district,part)
  return data.museums=district
}
