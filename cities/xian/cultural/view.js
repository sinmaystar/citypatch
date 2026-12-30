import {templeHouse} from './xiangzi.js'
import {furniture} from './alley.js'
import {squareFurniture} from './booth.js'
import {museumGate} from './museum-gate.js'
import {academyArt,academyGate} from './academy.js'
import {tricycle,display} from './market.js'
import {contacts} from './shade.js'
import {furnish} from './objects.js'
import {sculpture} from './figures.js'
import {stone,hitchingPost} from './stone.js'
import {hall,pavilion} from './halls.js'
import {LOD,Group} from 'three'
import {Masonry} from '../heritage/mesh.js'
import {material} from './material.js'
import {arch,pagoda} from './timber.js'
import {shop,annex,shopDetail} from './shops.js'
import {paving,boundary,lanternPost,planter} from './streetscape.js'

function draw(batch,s,data){
  const {level}=batch
  switch(s.kind){
    case 'stringLights':case 'kerbPost':case 'parasol':case 'sconce':case 'pail':case 'railPlanter':
      if(level>=1)furniture(batch,s)
      break
    case 'templeHouse':return templeHouse(batch,s)
    case 'museumGate':return museumGate(batch,s)
    case 'hall':return hall(batch,s)
    case 'pavilion':return pavilion(batch,s)
    case 'hitchingPost':if(level>=1)hitchingPost(batch,s);break
    case 'tablet':case 'turtle':case 'filial':case 'huabiao':case 'pool':if(level>=1||s.kind==='pool'||s.kind==='filial')stone(batch,s);break
    case 'well':case 'rock':case 'censer':case 'desk':if(level>=1)furnish(batch,s);break
    case 'bell':case 'horse':case 'backdrop':case 'buddha':case 'altar':if(level>=1)sculpture(batch,s);break
    case 'sealBooth':case 'curbstone':case 'bins':case 'cone':if(level>=1)squareFurniture(batch,s);break
    case 'cycle':if(level>=1)tricycle(batch,s);break
    case 'chair':case 'cart':case 'easel':case 'tea':if(level>=1)display(batch,s);break
    case 'noParking':case 'manhole':case 'pot':
    case 'lion':case 'founder':case 'bollard':case 'marker':if(level>=1)academyArt(batch,s);break
    case 'arch':return s.gate==='academy'?academyGate(batch,s):arch(batch,s)
    case 'pagoda':return pagoda(batch,s)
    case 'shop':return shop(batch,s)
    case 'annex':return annex(batch,s)
    case 'wall':return boundary(batch,s)
    case 'paving':if(level>=0)paving(batch,s,data);break
    case 'pit':case 'bed':if(level>0)planter(batch,s);break
    case 'lamp':case 'sign':if(level>0)lanternPost(batch,s);break
  }
}

function mesh(batch,u){
  const node=batch.mesh(material(u))
  node.name='Shuyuanmen and the Forest of Steles'
  return node
}

function cell(root,items,level,data,u,x,z){
  if(level<2){
    const batch=new Masonry(level===1?0:-1)
    for(const s of items){
      if(level===0&&s.kind==='paving')paving(batch,s,data)
      else draw(batch,s,data)
    }
    if(batch.used)root.add(mesh(batch,u))
    return
  }
  const detail=new Masonry(2),props=new Masonry(2),outline=new Masonry(0)
  for(const s of items){
    draw(detail,s,data)
    draw(outline,s,data)
    if(s.kind==='shop')shopDetail(props,s)
  }
  // The vector tile is 256 m. Subdivide for close viewing so crossing
  // the street does not submit all the ornaments on the next three blocks.
  const lod=new LOD(),near=new Group(),far=new Group()
  if(detail.used)near.add(mesh(detail,u))
  if(props.used){
    const fine=mesh(props,u)
    fine.castShadow=false
    near.add(fine)
  }
  if(outline.used)far.add(mesh(outline,u))
  lod.position.set(x,data.land(x,z),z)
  for(const child of [near,far])child.position.copy(lod.position).multiplyScalar(-1)
  lod.addLevel(near,0)
  lod.addLevel(far,116,.091)
  root.add(lod)
}

export function drawCultural(root,data,tile,level,u){
  const sites=data.cultural?.tiles.get(tile.id)
  if(!sites)return
  if(level===2)contacts(root,data,sites)
  const lights=root.userData.emitters??=[]
  const groups=new Map(),size=level===2?64:256
  for(const s of sites){
    const i=Math.floor(s.x/size),j=Math.floor(s.z/size),id=i+4096*j
    if(!groups.has(id))groups.set(id,{x:(i+.5)*size,z:(j+.5)*size,items:[]})
    groups.get(id).items.push(s)
    if(level===2&&s.kind==='sconce')lights.push({x:s.x,z:s.z,y:s.y,r:8.31,k:1,gain:.729})
    if(level===2&&s.defu&&!s.shut){
      lights.push({x:s.x-Math.sin(s.angle)*(s.d+.731),z:s.z+Math.cos(s.angle)*(s.d+.731),y:s.y,r:4.83,k:2,gain:.451})
    }
    if(level===2&&(s.kind==='arch'||s.kind==='lamp'||s.kind==='hall'&&s.sign)){
      lights.push({x:s.x,z:s.z,y:s.y,r:s.kind==='lamp'?3.84:6.34,k:0,gain:.69})
    }
  }
  for(const {x,z,items} of groups.values())cell(root,items,level,data,u,x,z)
}
