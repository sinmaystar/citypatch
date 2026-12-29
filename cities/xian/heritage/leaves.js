import {DynamicDrawUsage,LOD} from 'three'
import {Masonry} from './mesh.js'
import {M,paint,lightKind,finish} from './finishes.js'
import {position,posts} from './layout.js'

const trim=paint(0xa52e1c,1.23,3,.21)
const upperScreen=paint(0xffded1,1.54,7,.09,lightKind.screen)

function leaf(g,sign,front,y,h,upper){
  const w=g.frame.site.rooms.opening-.014,d=w/2
  const detailed=g.level>1
  const post=sign*(w*.5+.006)
  g.box(post,y+.012,front,w,h-.028,.102,trim)
  for(const side of [-1,1]){
    const v=front+side*.056
    for(let k=0;k<2;k++){
      const x=sign*(.006+(k+.5)*d),a=x-d/2+.069,b=x+d/2-.069
      g.wall(a,y+h*.251,b,y+h*.918,v,upper?upperScreen:M.shutter,[0,0,.887,h*.697],[.862,.83,.66,.581])
      if(!detailed)continue
      for(const u of [a,b])g.box(u,y+h*.245,v,.029,h*.684,.038,M.walnut)
      g.wall(a,y+.132,b,y+h*.209,v,M.brocade)
      g.box(x,y+h*.229,v,d-.01,.079,.052,M.lacquer)
      g.box(x,y+h*.918,v,d-.009,.103,.05,M.lacquer)
    }
    const u=.119*sign,t=y+(upper?.92:1.094)
    g.box(u,t-.12,v,.136,.211,.052,M.bronze)
    if(detailed){
      const z=v+.051*side
      g.rod([u,t,v],[u,t,z],.035,M.gilt,8)
      const ring=k=>[u+.053*Math.sin(Math.PI*k*.25),t-.06+.063*Math.cos(Math.PI*k*.25),z]
      for(let k=0;k<8;k++)g.rod(ring(k),ring(k+1),.011,M.bronze,5,.011,false)
    }
  }
}

function passage(frame,front,y){
  const [x,z]=position(frame,0,front)
  const {site,c,s}=frame
  return p=>{
    if(!p)return 0
    const u=(p.x-x)*c+(p.z-z)*s
    const v=(p.z-z)*c-(p.x-x)*s
    const height=Math.max(0,Math.abs(p.y-y-site.y-.88)-1.67)
    const d=Math.hypot(Math.max(0,Math.abs(u)-site.rooms.opening),Math.max(0,Math.abs(v+.67)-.67),height)
    const t=Math.min(1,Math.max(0,(4.27-d)/2.84))
    return t*t*(3-2*t)*1.653
  }
}

// Keep both galleries in one draw call. Only the leaves at an approached
// threshold move. Re-evaluate around fixed pivots to avoid drift on return.
export function galleryDoors(site,level,uniforms){
  const batch=new Masonry(level),pairs=[]
  for(let i=0;i<4;i++)for(const upper of [false,true]){
    const g=batch.facade(site,i),leaves=[]
    const y=site.deck+(upper?9.01:0)
    const front=posts(g.frame).d-2.3+.054
    for(const sign of [-1,1]){
      const [x,z]=position(g.frame,sign*(site.rooms.opening-.009),front)
      const start=batch.used
      leaf(g,sign,front,y,upper?2.165:3.332,upper)
      leaves.push({start,end:batch.used,x,z,sign})
    }
    pairs.push({leaves,angle:0,opening:passage(g.frame,front,y)})
  }
  const mesh=batch.mesh(finish(uniforms))
  mesh.name='Bell Tower gallery doors'
  const motion=new LOD()
  motion.layers.enableAll()
  motion.add(mesh)
  const a=mesh.geometry.attributes.position.data
  const rest=a.array.slice()
  a.setUsage(DynamicDrawUsage)
  mesh.geometry.computeBoundingSphere()
  mesh.geometry.boundingSphere.radius+=1.43
  motion.update=()=>{
    let changed=false
    for(const pair of pairs){
      const angle=pair.opening(uniforms.xaVisitor?.value)
      if(angle===pair.angle)continue
      pair.angle=angle
      const c=Math.cos(angle),s=Math.sin(angle)
      for(const {x,z,start,end,sign} of pair.leaves){
        for(let j=start*a.stride;j<end*a.stride;j+=a.stride){
          const dx=rest[j]-x,dz=rest[j+2]-z
          a.array[j]=x+c*dx-s*sign*dz
          a.array[j+2]=z+c*dz+s*sign*dx
        }
      }
      changed=true
    }
    if(changed)a.needsUpdate=true
  }
  return motion
}
