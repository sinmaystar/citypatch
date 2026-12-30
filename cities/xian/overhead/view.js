import {Float16BufferAttribute,DataUtils,MeshPhongMaterial,DoubleSide} from 'three'
import {Fabric} from '../stations/mesh.js'
import {finish} from './material.js'
import {entries} from './entries.js'
import {mouth} from '../railway/mouth.js'
import {box} from '../railway/box.js'
import {railSigns} from '../railway/signs.js'
import {mountScreens} from './screens.js'
import {station} from './station.js'
import {drawAprons} from './markings.js'
import {plaza} from './toll.js'
import {CAST,PIER,STRIPE,DECK} from './finish.js'

const {toHalfFloat}=DataUtils
const {abs}=Math
const clear=new MeshPhongMaterial({color:0x516573,specular:0x8599a3,shininess:117,side:DoubleSide,
  depthWrite:false,transparent:true,opacity:.046,forceSinglePass:true})

// All dimensions are in the local frame of a survey rectangle. Keep a
// second pair of surface coordinates for continuous finish across panels.
class Works extends Fabric{
  axes=[]
  metres=[]
  vertex(x,y,z,nx,ny,nz,kind,color,u,v){
    super.vertex(x,y,z,nx,ny,nz,kind,color,u,v)
    this.axes.push(toHalfFloat(x),toHalfFloat(y),toHalfFloat(z),toHalfFloat(y-this.site.underside))
    const flat=abs(ny)>.62
    this.metres.push(toHalfFloat(flat||abs(nz)>abs(nx)?x:z),toHalfFloat(flat?z:y))
  }
  pane(x,z,w,lo,hi,side){
    this.clear??=new Fabric(this.site,this.level)
    this.clear.site=this.site
    this.clear.facing(x,z,w,lo,hi,side,0xffffff)
  }
  screen(x,z,dir){
    this.screens??=[]
    const m=new Works(this.site,this.level)
    this.screens.push({x,z,dir,m})
    return m
  }
  mount(root,u){
    if(this.screens)mountScreens(this.screens,root,u)
    if(this.clear){
      const pane=this.clear.put(root,clear,-1)
      pane.name='SkyShuttle platform glass'
    }
    const mesh=this.put(root,finish(u),this.level)
    if(!mesh)return
    mesh.name='Xi’an elevated station and toll structures'
    mesh.geometry.setAttribute('axes',new Float16BufferAttribute(this.axes,4))
    mesh.geometry.setAttribute('wall',new Float16BufferAttribute(this.metres,2))
  }
}

function supports(m,q){
  const {posts}=q,y=q.gallery??q.underside
  const toll=q.line<0
  for(const {u,v,foot,r,cap} of posts){
    const top=toll?y-.96:y-2.48
    const head=toll?y-.29:y-.89
    m.post(u,v,foot,top,r,toll?0xe2e1d8:0xc9c2ad,PIER)
    m.post(u,v,top,head,r,toll?0xc0c5c4:0xbab49f,PIER,toll?.65:1.041)
    if(cap){
      m.slab(u,v,2.15,2.15,y-.945,y+.057,0xaba99c,CAST)
      if(m.detail)m.slab(u,v,2.24,2.24,y-.228,y-.099,0x72726d)
    }
    if(!m.detail)continue
    m.post(u,v,foot+.48,foot+1.18,r+.011,0xeeb72c,STRIPE)
    for(const h of [.44,1.18])m.post(u,v,foot+h,foot+h+.042,r+.014,0x3e4442)
    if(!toll&&m.close){
      m.post(u,v,foot+.32,foot+.66,r+.067,0x727370,CAST,r+.012)
      m.post(u,v,top-.28,top-.11,r+.013,0x93948c,PIER)
    }
  }
  if(toll)return
  for(const {u,lo,hi} of q.beams){
    m.slab(u,(lo+hi)*.5,2.26,hi-lo,y-.96,y,0xb1ad9f,CAST)
    if(!m.detail)continue
    m.slab(u,(lo+hi)*.5,2.34,hi-lo-.16,y-.25,y-.09,0x858379,DECK)
    for(const p of posts){
      if(p.u!==u)continue
      for(const side of [-1,1]){
        const end=p.v+side*(q.line?3.22:2.57)
        if(end>hi||end<lo)continue
        m.beam([u,y-2.16,p.v],[u,y-.67,end],1.57,0xb3ab98,CAST,.7)
      }
    }
  }
}

export function drawOverhead(root,data,tile,level,u){
  const sites=data.overhead.tiles.get(tile.id)
  if(!sites)return
  const m=new Works(null,level)
  for(const q of sites){
    if(q.panels){box(m,q);continue}
    if(q.road){railSigns(m,q);continue}
    m.site=q
    if(q.portal){mouth(m,q);continue}
    supports(m,q)
    if(q.line<0)plaza(m,q)
    else{
      station(m,q)
      if(q.links&&m.level>=0)entries(m,q,data)
    }
  }
  if(level>=0&&sites.some(s=>s.line<0))drawAprons(root,data,sites,level,u)
  m.mount(root,u)
}
