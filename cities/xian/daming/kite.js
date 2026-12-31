import {Euler,Matrix4,Vector3,MathUtils,DynamicDrawUsage} from 'three'
import {Masonry} from '../heritage/mesh.js'
import {M} from './finishes.js'

const {sin,cos,max,hypot}=Math
const {smoothstep,clamp}=MathUtils

// A full-length retrieval takes six seconds even when changing the
// weather in the menu. Keep the line length through detail changes.
function deployment(s,u,t){
  const night=smoothstep(u.sgNight.value,.03,.17)
  const rain=smoothstep(u.sgRain.value,.005,.045)
  const wet=smoothstep(u.sgWet.value,.03,.23)
  const goal=1-max(night,rain,wet)
  const delta=(t-(s.time??t))/6
  s.time=t
  s.out=s.out===undefined||delta<0?goal:clamp(goal,s.out-delta,s.out+delta)
  return s.out
}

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
  // The rig curls its fingers around a vertical shaft. The winding
  // drum stays above the knuckles when the two control lines bank.
  const moving=batch.used
  const pivot=.147
  f.rod([0,-pivot-.069,0],[0,-.048,0],.015,M.iron,8)
  f.rod([0,-.066,0],[0,-.007,0],.039,M.linen,10)
  for(const y of [-.073,-.011])f.rod([0,y,0],[0,y+.011,0],.054,M.rust,10)
  const mesh=batch.mesh(material)
  mesh.name='Imperial Way • sport kite'
  mesh.castShadow=mesh.receiveShadow=false
  mesh.position.set(s.x,s.y+1.34+pivot,s.z)
  const g=mesh.geometry
  g.computeBoundingSphere()
  g.boundingSphere.center.set(0,0,0)
  g.boundingSphere.radius=length+1
  const {position,inlay}=g.attributes
  const flat=position.clone({}),turn=new Euler(),rotation=new Matrix4(),point=new Vector3()
  position.data.setUsage(DynamicDrawUsage)
  let previous=-1,coverage=0
  function update(eye){
    const range=hypot(s.x-eye.x,s.z-eye.z)
    const now=u.sgTime.value
    const out=deployment(s,u,now)
    const opacity=(1-smoothstep(range,82,142))*smoothstep(out,0,.19)
    const count=opacity?g.index.count:0
    g.setDrawRange(0,count)
    if(!count)return 0
    const fade=opacity>=1?0:32+Math.round(opacity*223)
    if(coverage!==fade){
      coverage=fade
      for(let i=0;i<inlay.count;i++)inlay.setW(i,fade)
      inlay.needsUpdate=true
    }
    if(previous===now)return opacity
    previous=now
    const t=now-1,span=smoothstep(out,.12,1)
    const a=-.633+span*(.286*sin(t*.37)+.067*sin(t*.71))
    const elevation=.185+span*(.291*(1-cos(t*.31))+.039*sin(t*.63))
    rotation.makeRotationFromEuler(turn.set(-elevation,a,span*(1.08*cos(t*.29)+.136*sin(t*.71)),'YXZ'))
    // Wind in the lines without scaling the drum or stretching the sail.
    const slack=(length-1.24)*(1-span),fold=.23+.77*smoothstep(out,.1,.38)
    for(let i=0;i<moving;i++){
      point.fromBufferAttribute(flat,i)
      if(point.z>length/2){
        point.z-=slack
        point.x*=fold
      }
      point.applyMatrix4(rotation)
      position.setXYZ(i,point.x,point.y,point.z)
    }
    position.needsUpdate=true
    return opacity
  }
  g.setDrawRange(0,0)
  s.update=update
  g.addEventListener('dispose',()=>{if(s.update===update)delete s.update})
  root.add(mesh)
  mesh.updateMatrixWorld()
}
