import {Masonry} from '../heritage/mesh.js'
import {pylon,cables} from './lattice.js'
import {reedBed,lotus,egret} from '../chanba/marsh.js'
import {shingle,meadow} from './shallows.js'
import {sign} from './signs.js'
import {letters} from './lettering.js'
import {square,parapet,racks,buoy,planter} from './stone.js'
import {paint} from '../heritage/finishes.js'
import {material,M} from '../chanba/finishes.js'
import {trail,lamp,seat} from '../chanba/paths.js'
import {walkway,oak,post} from '../chanba/timbers.js'
import {bikeOffset,verge} from './routes.js'

const greenway=paint(0xa34a38,.12,34,.16,1)
const track=paint(0x8a6655,.1,0,.07,1)
const trim=paint(0xd4b986,.18,0,.16)
const shoulder=paint(0xb2a08a,.12,1,.18,1)
const border=paint(0x95958c,.17,1,.11)

function surface(f,site){
  const {rows,width,kind,distance,height}=site
  const planks=kind==='planks',bike=kind==='cycle'
  const end=width/2
  function point(a,v,h=0){
    const shift=bike?bikeOffset(v,end,a.l,distance):v
    const x=a.x+a.dx*shift,z=a.z+a.dz*shift
    return [x-site.x,height(x,z)-site.y+h,z-site.z]
  }
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i]
    const shade=a.shade||b.shade?[a.shade??1,a.shade??1,b.shade??1,b.shade??1]:undefined
    const strip=(u,v,p,h=0,k=0)=>{
      const uv=planks?[u,a.l,v,a.l,v,b.l,u,b.l]:[a.l,u,a.l,v,b.l,v,b.l,u]
      f.quad(p,point(a,u,h),point(a,v,k),point(b,v,k),point(b,u,h),uv,shade)
    }
    const edge=end-(bike?.124:planks?.083:.114)
    strip(-edge,edge,bike?greenway:planks?oak:track)
    for(const side of [-1,1]){
      strip(edge*side,end*side,planks?post:bike?border:trim)
      if(f.level<0)continue
      if(side<0||!bike)strip(end*side,end*side,planks?post:M.slate,0,planks?-.29:-.175)
    }
    if(bike){
      const kerb=end+verge
      strip(end,kerb-.125,shoulder)
      strip(kerb-.125,kerb,border)
      if(f.level>=0)strip(kerb,kerb,M.slate,0,-.179)
    }
  }
}

const wetland={shingle,meadow,reed:reedBed,lotus,egret}

export function drawWei(root,data,tile,level,uniforms){
  if(level< -1)return
  const park=data.wei
  const batch=new Masonry(level),paving=[]
  const sites=park.tiles.get(tile.id)
  // From the end of the jetty the river fills the view. Keep the dense
  // pond vegetation behind the viewer out of that draw.
  const beds=level>1&&sites.length>60?new Map():null
  let panels
  for(const site of sites){
    const flora=wetland[site.kind]
    if(flora){
      if(level<0)continue
      let plants=batch
      if(beds){
        const cell=Math.floor(site.x/128)+Math.floor(site.z/128)*8192
        if(!beds.has(cell))beds.set(cell,new Masonry(level))
        plants=beds.get(cell)
      }
      const f=plants.facade(site)
      if(level===1)f.level=0
      flora(f,site)
      continue
    }
    const f=batch.facade(site),start=batch.used
    switch(site.kind){
    case 'marker':
    case 'guide':
    case 'name':
      panels??=new Masonry(level)
      sign(f,panels.facade(site),site)
      continue
    case 'pylon':pylon(f);continue
    case 'cables':cables(f,site,park);continue
    case 'lamp':lamp(f,site);continue
    case 'seat':seat(f,site);continue
    case 'buoy':buoy(f);continue
    case 'planter':planter(f);continue
    case 'racks':racks(f);continue
    case 'parapet':parapet(f,site);continue
    case 'square':square(f,site);break
    case 'trail':trail(f,site);break
    case 'walkway':walkway(f,site);break
    case 'cycle':
    case 'run':
    case 'planks':surface(f,site);break
    }
    if(level>=0&&batch.used>start)paving.push([start,batch.used])
  }
  if(beds)for(const plants of beds.values()){
    const mesh=plants.mesh(material(uniforms))
    mesh.name='Wei River shallows'
    mesh.castShadow=false
    root.add(mesh)
  }
  if(!batch.used)return
  const mesh=batch.mesh(material(uniforms))
  park.lighting.apply(mesh.geometry,paving)
  mesh.name='Wei River greenway'
  root.add(mesh)
  if(panels?.used){
    const signs=panels.mesh(letters(park,uniforms))
    signs.name='Wetland signboards'
    signs.castShadow=false
    root.add(signs)
  }
}
