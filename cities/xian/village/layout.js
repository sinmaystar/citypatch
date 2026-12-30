import {spotSeed} from '../../../src/engine/sampling.js'
import {District} from '../tang/layout.js'
import blocks from './blocks.json' with {type:'json'}
import {eaves,point,turn} from './plan.js'
import {yards} from './yards.js'
import {rows} from './rows.js'
import {market} from './market.js'

const index=(x,z)=>x+z*8192
const plots=new Map(blocks.map(row=>[index(row[1],row[2]),row]))
export function claimsVillage(f){
  return f.left> -3900&&f.right< -3200&&f.top>3800&&f.bottom<4510&&
    plots.has(index(f.pts[0],f.pts[1]))
}

class Village extends District{
  staff=[]
  get vendorLimit(){return this.staff.length}
  vendors(list,eye,hour){
    for(const person of this.staff){
      if(hour<person.start||hour>=person.end)continue
      const d=(eye.x-person.x)**2+(eye.y-person.y)**2+(eye.z-person.z)**2
      if(d<35**2)list.push(person)
    }
  }
  attendant(site,u,v,start,end,style){
    const [x,z]=this.point(site,u,v)
    const y=site.kind==='cart'?this.grade(x,z):site.y
    this.staff.push({x,z,y,yaw:site.angle+Math.PI,role:'vendor',
      style,seed:spotSeed(x,z),start,end})
  }
  grade=(x,z)=>this.data.grade(x,z)+.136
  site(kind,u,v,w,d,angle=0,options={}){
    const [x,z]=point(u,v)
    return this.add(kind,x,z,{w,d,angle:turn+angle,y:this.grade(x,z),...options})
  }
  strip(u1,v1,u2,v2,kind='walk'){
    const s=this.site(kind,(u1+u2)/2,(v1+v2)/2,u2-u1,v2-v1,0,{grade:this.grade})
    this.plot(s,s.w,s.d,this.grade)
  }
  route(u,v,a,b,spacing=6.4,kind='market'){
    const from=point(u,v),to=point(a,b)
    this.paths.push({from,to,y:this.grade(...from),height:this.grade,kind,spacing,open:5.5,close:23.5})
  }
}

// A substantial share of the source buildings represent adjoining houses.
// Retain those outlines outside the more finely subdivided market streets.
function neighbourhood(area){
  for(const f of area.data.buildings){
    if(!claimsVillage(f))continue
    const [id,x,z,n,edge]=plots.get(index(f.pts[0],f.pts[1]))
    if(edge==='market')continue
    const pts=edge?edge.map((value,i)=>(i%2?z:x)+value*.01):Array.from(f.pts)
    const h=eaves(n)
    const s=area.add('block',f.x,f.z,{id,n,h,pts,roof:f.profile>>>20&31})
    area.data.obstacle(pts,s.y,h+.34)
  }
}

export function installVillage(data){
  if(data.village)return data.village
  const area=new Village(data)
  neighbourhood(area)
  rows(area)
  yards(area)
  market(area)
  return data.village=area
}
