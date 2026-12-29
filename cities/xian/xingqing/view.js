import {Group} from 'three'
import {contacts} from '../cultural/shade.js'
import {siteDetail} from '../render/site-detail.js'
import {tongyang,parkName,bench} from './tongyang.js'
import {Masonry} from '../heritage/mesh.js'
import {material} from './finish.js'
import {gate,shop,fence} from './entrance.js'
import {court,terrace,porch,hedge,bikes,lamp,step,deck} from './grounds.js'
import {classroom,portico} from './teaching.js'
import {hall,lobby} from './hall.js'
import {library,academic} from './library.js'
import {centenary,pole,siyuan,tengfei,invention,alumni} from './monuments.js'
import {main} from './main.js'

const draw={
  parkName,bench,gate,shop,booth:shop,post:shop,fence,court,terrace,porch,hedge,bikes,lamp,step,deck,
  class:classroom,portico,hall,library,wing:academic,archive:academic,stacks:academic,
  faculty:academic,link:academic,north:academic,centenary,pole,siyuan,tengfei,invention,alumni,main
}
const foreground=new Set(['bench','fence','bikes','lamp','hedge','invention','pole','siyuan'])

function cell(data,sites,level,uniforms){
  const b=new Masonry(level)
  b.data=data
  for(const s of sites){
    if(level<1&&foreground.has(s.kind)||level<2&&s.kind==='bikes')continue
    if(level<0&&s.kind==='court')continue
    draw[s.kind](b,s)
  }
  if(!b.used)return
  const mesh=b.mesh(material(uniforms))
  mesh.name='Xingqing Campus'
  return mesh
}

export function drawXingqing(root,data,tile,level,uniforms){
  const all=data.xingqing.tiles.get(tile.id)
  if(!all)return
  const sites=all.filter(s=>s.kind!=='park')
  if(sites.length!==all.length)tongyang(root,all,level,uniforms)
  if(level<2){
    const mesh=cell(data,sites,level,uniforms)
    if(mesh)root.add(mesh)
    return
  }
  const emitters=root.userData.emitters??=[]
  const groups=new Map(),shade=[]
  for(const s of sites){
    const i=Math.floor(s.x/64),j=Math.floor(s.z/64),id=i+4096*j
    if(!groups.has(id))groups.set(id,[])
    groups.get(id).push(s)
    if(s.kind==='hall'){
      const room=detail=>{
        const b=new Masonry(detail)
        lobby(b,s)
        const mesh=b.mesh(material(uniforms))
        mesh.name='Xingqing Campus'
        return mesh
      }
      root.add(siteDetail(room(2),room(0),uniforms.xaRaster,.082))
    }
    if(s.kind==='parkName'){
      for(const sign of [-1,1])emitters.push({x:s.x+sign*5.91,z:s.z+5.84,y:s.y,k:0,r:7.5,gain:.66})
    }
    if(s.kind==='gate')shade.push({...s,kind:'arch',posts:[0]})
    if(s.kind==='lamp')shade.push(s)
    if(s.kind==='bikes'){
      const {x,z,angle,n}=s
      for(let j=0;j<n;j++){
        const a=(j-(n-1)*.5)*.76
        shade.push({kind:'cycle',x:x+a*Math.cos(angle),z:z+a*Math.sin(angle),angle,w:.28,d:.636})
      }
    }
    if(s.kind==='lamp'||s.kind==='gate'||s.kind==='hall'){
      emitters.push({x:s.x,z:s.z,y:s.y,k:s.kind==='hall'?2:1,r:s.kind==='lamp'?5.82:8.22,gain:.69})
    }
  }
  contacts(root,data,shade)
  for(const items of groups.values()){
    const close=cell(data,items,2,uniforms)
    if(!close)continue
    const far=cell(data,items,0,uniforms)??new Group()
    root.add(siteDetail(close,far,uniforms.xaRaster,.218))
  }
}
