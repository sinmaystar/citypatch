import {edgeOf} from '../blocks/bays.js'
import {placement,outline,installSite} from './sites.js'
import sites from './sites.json' with {type:'json'}

export function installCourtyards(data){
  if(data.courtyards)return data.courtyards
  const courts=new Map()
  for(const [index,x8,z8,side,cm,kind,lift] of sites){
    const f=data.buildings[index]
    if(!f||f.pts[0]*8!==x8||f.pts[1]*8!==z8)continue
    if(!data.tile(f.x,f.z).buildings.includes(f))continue
    const p=f.pts,j=2*(Math.abs(side)-1)
    if(j>=p.length)continue
    const edge=edgeOf(p,side<0,j?j-2:p.length-2,j)
    if(!edge||cm>edge.w*100)continue
    const item=placement(data,edge,cm,kind,lift)
    installSite(data,item,outline(item))
    if(!courts.has(f))courts.set(f,[])
    courts.get(f).push(item)
  }
  return data.courtyards=courts
}
