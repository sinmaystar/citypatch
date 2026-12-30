import {Group} from 'three'
import {siteDetail} from '../render/site-detail.js'
import {Masonry} from '../heritage/mesh.js'
import {P,material} from './finish.js'
import {building,podium,plant} from './buildings.js'
import {skylight,portal,arcade,column} from './canopy.js'
import {parking} from '../fangzhi/household.js'
import {bank,rotunda,schoolGate,shelter,stationRoom} from './civic.js'
import {contacts} from '../cultural/shade.js'
import * as streetscape from './streetscape.js'
import * as furniture from './furniture.js'
import {placard,shop} from './shops.js'

function pavement(batch,s){
  const g=batch.facade(s),nx=Math.ceil(s.w/6),nz=Math.ceil(s.d/6)
  const offset=s.finish==='court'?.014:0
  const mirror=(x,w)=>Math.min(x,w-x)
  function point(i,j){
    const x=s.w*(i/nx-.5),z=s.d*(j/nz-.5)
    return [x,s.height(s.x+x,s.z+z)-s.y+offset,z]
  }
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const u=i*s.w/nx,v=j*s.d/nz
    g.quad(P[s.finish],point(i,j+1),point(i+1,j+1),point(i+1,j),point(i,j),
      [mirror(u,s.w),mirror(v+s.d/nz,s.d),mirror(u+s.w/nx,s.w),mirror(v,s.d)])
  }
}

const render={...furniture,...streetscape,parking,bank,rotunda,schoolGate,shelter,stationRoom,
  pavement,building,podium,plant,skylight,portal,arcade,column,placard,shop}
const skyline=new Set(['building','podium','portal','skylight','plant','arcade','column','rotunda','schoolGate','shelter','stationRoom'])

function build(sites,level,uniforms){
  const batch=new Masonry(level)
  for(const site of sites){
    if(level<0&&!skyline.has(site.kind))continue
    if(level<1&&site.kind==='parking')continue
    if(level<1&&furniture[site.kind]&&site.kind!=='booth')continue
    render[site.kind](batch,site)
  }
  if(!batch.used)return
  const mesh=batch.mesh(material(uniforms))
  mesh.name='Nanshaomen'
  return mesh
}

export function drawNanshaomen(root,data,tile,level,uniforms){
  const sites=data.nanshaomen.tiles.get(tile.id)
  if(!sites)return
  const groups=new Map()
  if(level===2){
    const shade=[]
    for(const s of sites){
      if(s.kind==='parking'||furniture[s.kind])shade.push({...s,kind:'bed',w:s.w*.54,d:s.d*.55})
      if(s.kind==='shop')shade.push({...s,kind:'bed',w:s.w*.46,d:.87})
      if(s.kind==='portal')for(const side of [-1,1])shade.push({...s,kind:'bed',x:s.x+5.48,z:s.z+side*7.48,w:.51,d:.47})
      if(s.kind==='arcade')for(const x of s.columns)for(const side of [-1,1]){
        shade.push({...s,kind:'bed',x:s.x+x,z:s.z+side*7.52,w:.74,d:.68})
      }
    }
    contacts(root,data,shade)
  }
  for(const site of sites){
    const key=level===2?Math.floor(site.x/64)+4096*Math.floor(site.z/64):0
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(site)
    if(level===2&&site.kind==='booth'){
      const lamps=root.userData.emitters??=[]
      lamps.push({x:site.x,z:site.z+Math.cos(site.angle),y:site.y,k:1,r:3.98,gain:.76})
    }
    if(level===2&&site.kind==='portal'){
      const lamps=root.userData.emitters??=[]
      lamps.push({x:site.x+5,z:site.z,y:site.y,k:2,r:8.4,gain:.94})
    }
  }
  for(const sites of groups.values()){
    const mesh=build(sites,level,uniforms)
    if(!mesh)continue
    if(level<2)root.add(mesh)
    else root.add(siteDetail(mesh,build(sites,0,uniforms)??new Group(),uniforms.xaRaster,.153))
  }
}
