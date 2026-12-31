import {Masonry} from '../heritage/mesh.js'
import {M} from './finishes.js'

const {sin,cos}=Math

// Seen edge-on against the north gallery in the June photograph. The
// control lines share one pivot, so the kite follows a fixed-radius arc.
export function deltaKite(root,s,material,u){
  const batch=new Masonry(1)
  const f=batch.facade({x:0,y:0,z:0,angle:0})
  const length=26.16
  for(const k of [-1,1]){
    const point=(a,b)=>[k*a*1.39,.605-.724*a-b*(.951-.56*a),length-.252*a+.136*sin(3.14*b)]
    const main=k>0?M.rust:M.black
    const trim=k>0?M.tile:M.paper
    for(const [l,r,m] of [[0,.08,M.iron],[.08,.46,main],[.46,.51,trim],[.51,.76,main],[.76,1,trim]]){
      f.quad(m,point(l,0),point(r,0),point(r,.58),point(l,.58))
      f.quad(m,point(l,.58),point(r,.58),point(r,1),point(l,1))
    }
    f.rod(point(.03,.49),point(.9,.49),.014,M.linen,4,.011,false)
    f.rod(point(0,0),point(1,0),.016,M.iron,5,.012,false)
    f.rod([0,0,0],point(.28,.47),.0024,M.ash,3,.003,false)
  }
  f.rod([-.053,0,0],[.053,0,0],.042,M.linen,8)
  for(const k of [-1,1])f.rod([.047*k,0,0],[.059*k,0,0],.074,M.rust,8)
  const mesh=batch.mesh(material)
  mesh.name='Imperial Way • sport kite'
  mesh.castShadow=mesh.receiveShadow=false
  mesh.position.set(s.x,s.y+1.34,s.z)
  mesh.geometry.computeBoundingSphere()
  mesh.geometry.boundingSphere.center.set(0,0,0)
  mesh.geometry.boundingSphere.radius=length+1
  s.flying=()=>(u.sgNight?.value??0)<.15&&(u.sgWet?.value??0)<.191&&(u.sgRain?.value??0)<.02
  mesh.onBeforeRender=()=>{
    const t=(u.sgTime?.value??0)-1
    const a=-.633+.286*sin(t*.37)+.067*sin(t*.71)
    const elevation=.191+.291*(1-cos(t*.31))+.039*sin(t*.63)
    mesh.rotation.set(-elevation,a,1.08*cos(t*.29)+.136*sin(t*.71),'YXZ')
    mesh.updateMatrixWorld()
    mesh.geometry.setDrawRange(0,s.flying()?mesh.geometry.index.count:0)
  }
  root.add(mesh)
  mesh.onBeforeRender()
}
