import {Masonry} from '../heritage/mesh.js'
import {paint} from '../heritage/finishes.js'
import {material,M} from '../chanba/finishes.js'
import {trail} from '../chanba/paths.js'
import {walkway,oak,post} from '../chanba/timbers.js'
import {taper} from './routes.js'

const greenway=paint(0xa34a38,.12,34,.16,1)
const track=paint(0x8a6655,.1,0,.07,1)
const trim=paint(0xd4b986,.18,0,.16)
const border=paint(0x95958c,.17,1,.11)

function surface(f,site){
  const {rows,width,kind,distance,height}=site
  const planks=kind==='planks',bike=kind==='cycle'
  const end=width/2
  function point(a,v,h=0){
    const scale=bike?.5+.5*taper(a,distance):1
    const x=a.x+a.dx*v*scale,z=a.z+a.dz*v*scale
    return [x-site.x,height(x,z)-site.y+h,z-site.z]
  }
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i]
    const strip=(u,v,p,h=0,k=0)=>{
      const uv=planks?[u,a.l,v,a.l,v,b.l,u,b.l]:[a.l,u,a.l,v,b.l,v,b.l,u]
      f.quad(p,point(a,u,h),point(a,v,k),point(b,v,k),point(b,u,h),uv)
    }
    const edge=end-(bike?.124:planks?.083:.114)
    strip(-edge,edge,bike?greenway:planks?oak:track)
    for(const side of [-1,1]){
      strip(edge*side,end*side,planks?post:bike?border:trim)
      if(f.level<0)continue
      strip(end*side,end*side,planks?post:M.slate,0,planks?-.29:-.175)
    }
  }
}

export function drawWei(root,data,tile,level,uniforms){
  if(level< -1)return
  const park=data.wei
  const batch=new Masonry(level),paving=[]
  for(const site of park.tiles.get(tile.id)){
    const f=batch.facade(site),start=batch.used
    switch(site.kind){
    case 'trail':trail(f,site);break
    case 'walkway':walkway(f,site);break
    case 'cycle':
    case 'run':
    case 'planks':surface(f,site);break
    }
    if(level>=0&&batch.used>start)paving.push([start,batch.used])
  }
  if(!batch.used)return
  const mesh=batch.mesh(material(uniforms))
  park.lighting.apply(mesh.geometry,paving)
  mesh.name='Wei River greenway'
  root.add(mesh)
}
