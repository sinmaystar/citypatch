import {hanyao} from './hanyao.js'
import {vanzhong} from './vanzhong.js'
import {northPool} from './northpool.js'
import {southBank} from './yuesite.js'
import {westBank} from './westbank.js'
import {contains,index,key} from '../../../src/engine/survey/data.js'
import {rectangle,at,frame} from '../modern/plan.js'
import {island} from './island.js'
import {furong} from './furong.js'
import {northCourts} from './northcourt.js'
import {northSquare} from './dayan.js'
import {boulevard} from './avenue.js'

export {claimsTang} from './parcels.js'

const {floor,max,abs,ceil,hypot}=Math
const cell=(x,z)=>key(floor(x/64),floor(z/64))

// Tiles own renderable objects. The smaller survey bins span tile boundaries
// so unloading a mesh never removes a floor or reopens a planting site.
export class District{
  tiles=new Map()
  trees=[]
  paths=[]
  plots=new Map()
  roofs=new Map()
  constructor(data){
    this.data=data
  }
  add(kind,x,z,options={}){
    const site={kind,x,z,angle:0,y:options.y??this.data.grade(x,z)+.135,...options}
    const {id}=this.data.tile(x,z)
    if(!this.tiles.has(id))this.tiles.set(id,[])
    this.tiles.get(id).push(site)
    return site
  }
  point(site,u,v){
    return at(frame(site.x,site.z,site.angle),u,v)
  }
  block(site,u,v,w,d,top,bottom=0){
    const [x,z]=this.point(site,u,v)
    const ring=rectangle(x,z,w,d,site.angle)
    return this.data.obstacle(ring.flat(),site.y,top,bottom)
  }
  roof(site,u,v,w,d,top,ceiling){
    this.shelter(this.block(site,u,v,w,d,top,ceiling))
  }
  shelter(piece){
    index(this.roofs,piece,0)
  }
  indoors({x,y,z}){
    const list=this.roofs.get(cell(x,z))
    if(list)for(const f of list){
      if(y>f.baseY-1&&y<f.baseY+f.bot&&contains(f,x,z))return true
    }
    return false
  }
  stairs({x,y,z}){
    const list=this.plots.get(cell(x,z))
    if(list)for(const p of list){
      if(!p.steps||!p.height)continue
      const a=x-p.x,b=z-p.z
      if(abs(a*p.c+b*p.s)<=p.rx&&abs(b*p.c-a*p.s)<=p.rz&&abs(y-p.height(x,z))<.58)return true
    }
    return false
  }
  plot(site,w,d,height){
    const {x,z,c,s}=frame(site.x,site.z,site.angle)
    const dx=(abs(w*c)+abs(d*s))*.5,dz=(abs(w*s)+abs(d*c))*.5
    const steps=site.kind==='stair'||site.kind==='step'
    index(this.plots,{x,z,c,s,rx:w*.5,rz:d*.5,height,steps,
      left:x-dx,right:x+dx,top:z-dz,bottom:z+dz},6)
  }
  reserve(x,z,r=0){
    const list=this.plots.get(cell(x,z))
    if(list)for(const p of list){
      const a=x-p.x,b=z-p.z
      if(abs(a*p.c+b*p.s)<=p.rx+r&&abs(b*p.c-a*p.s)<=p.rz+r)return true
    }
    return false
  }
  surface(x,z,upTo,y){
    const list=this.plots.get(cell(x,z))
    if(!list)return y
    for(const p of list){
      if(!p.height)continue
      const a=x-p.x,b=z-p.z
      // Adjacent rotated decks must agree at their common floating-point seam.
      if(abs(a*p.c+b*p.s)>p.rx+.00001||abs(b*p.c-a*p.s)>p.rz+.00001)continue
      const top=p.height(x,z)
      if(top<=upTo)y=max(y,top)
    }
    return y
  }
  walk([x,z],[u,v],height,spacing,kind='qujiang'){
    // Each crowd segment has a fixed reference height and a 17 cm tolerance.
    const n=max(1,ceil(hypot(u-x,v-z)/19))
    const point=t=>[x+(u-x)*t,z+(v-z)*t]
    for(let j=0;j<n;j++){
      const from=point(j/n),to=point((j+1)/n)
      this.paths.push({from,to,y:height(...point((j+.5)/n)),spacing,kind,open:6,close:23.5})
    }
  }
}

export function installTang(data){
  if(data.tang)return data.tang
  const district=new District(data)
  boulevard(district)
  district.water=northSquare(district)
  northCourts(district)
  furong(district)
  island(district)
  westBank(district)
  southBank(district)
  northPool(district)
  vanzhong(district)
  hanyao(district)
  return data.tang=district
}
