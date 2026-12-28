// The apron, landing surfaces, boarding arms, control tower, passenger
// aircraft and their simplified collision shells share Jewel's local frame.
import * as T from 'three'
import {airSigns} from './jewel-signs.js'
import {geometry,palette,volumes,fleet,coats,signs} from '../../art/sg-resort/airside.js'
import {sections} from './model.js'
import {placeSurvey} from './garden.js'
import {aids,tyreShadows} from './airside-lights.js'
import {levelAirside} from './airside-ground.js'
import {apronFinish} from './airside-finish.js'
import {traffic} from './airside-motion.js'

const installed=new WeakSet()
const {cos,sin,hypot,abs}=Math
export function surveyAirside(root,sg){
 const {x:X,z:Z}=root.position,c=cos(root.rotation.y),s=sin(-root.rotation.y)
 const world=(x,z)=>[X+x*c-z*s,Z+x*s+z*c]
 const ground=(x,z)=>sg.land(X+x*c-z*s,Z+x*s+z*c)
 if(installed.has(sg))return ground
 installed.add(sg)
 levelAirside(sg)
 placeSurvey(root,sg,f=>f.name==='Changi Control Tower'||((f.flags&2)&&abs(f.x-11945.02)<.34&&abs(f.z+9306.88)<.65),238,[])
 for(const [low,top,ring] of volumes){
   const base=low-.005
   const f=sg.obstacle(ring.flatMap(([x,z])=>world(x,z)),base,top-base,.005)
   f.platform=true
 }
 for(const f of sg.ways){
   if(f.type!==21||abs(f.x-X)>2860||abs(f.z-Z)>4120)continue
   const u=(f.x-X)*c+(f.z-Z)*s,v=-(f.x-X)*s+(f.z-Z)*c
   if(u>-1139&&u<1113&&v>-3170&&v<3650)f.civic='Changi airside'
 }
 return ground
}

function aircraft(root,source,mat,ground){
 const contacts=tyreShadows(root)
 const paint=coats.map(n=>new T.Color(n))
 const pool=new Map()
 const matrix=new T.Matrix4(),turn=new T.Object3D()
 for(const m of source){
   const [part,kind,lod]=m.name.split(' / ')
   const key=kind+lod,bucket=pool.get(key)||{}
   const g=new T.BufferGeometry()
   g.index=m.geometry.index
   for(const [n,a] of Object.entries(m.geometry.attributes))g.setAttribute(n,a)
   g.boundingSphere=m.geometry.boundingSphere
   g.boundingBox=m.geometry.boundingBox
   g.setAttribute('flightSpin',new T.InstancedBufferAttribute(new Float32Array((fleet.length+10)*2),2).setUsage(T.DynamicDrawUsage))
   const inst=new T.InstancedMesh(g,mat,fleet.length+10)
   inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
   inst.name=m.name;inst.frustumCulled=false;inst.receiveShadow=true;inst.castShadow=m.castShadow
   inst.count=0
   bucket[part]=inst;root.add(inst)
   pool.set(key,bucket)
 }
 function store(mesh,q,color,spin,wide){
   const n=mesh.count++
   mesh.setMatrixAt(n,q)
   mesh.setColorAt(n,color)
   mesh.geometry.attributes.flightSpin.setXY(n,spin,wide)
 }
 function station(kind,x,y,z,a,colour){
   turn.rotation.set(0,-a,0)
   turn.position.set(x,y,z);turn.updateMatrix()
   return {kind,x,y,z,a,colour,mtx:turn.matrix.clone(),level:-1}
 }
 const parked=fleet.map(([ref,kind,[x,z],a,colour])=>station(kind,x,ground(x,z)+.066,z,a,colour))
 const flights=traffic(ground)
 function draw(p,player,moving){
    const L=p.kind==='regional'?17:30
    const d=hypot(player.x-p.x+L*sin(p.a),player.z-p.z-L*cos(p.a),player.y-p.y)
    if(d>4620)return
    const lod=d<(p.level===2?217:202)?2:d<(p.level>0?643:611)?1:0
    p.level=lod
    const group=pool.get(p.kind+lod)
    if(!group)return
    let M=p.mtx
    if(moving){
       const wheel=p.kind==='regional'?17.875:32.987
       turn.position.set(p.x,p.y,p.z)
       turn.rotation.set(p.pitch,-p.a,p.bank,'YXZ')
       turn.updateMatrix()
       M=matrix.makeTranslation(0,0,-wheel).premultiply(turn.matrix)
    }
    const wide=p.kind==='longhaul'?1:0
    if(!moving)contacts.plane(M,wide,d)
    store(group.Jet,M,paint[p.colour],moving?1:-1,wide)
    if(!moving||p.gear>.036)
       store(group.Axles,M,paint[p.colour],moving?1+p.gear+.001:-1,wide)
 }
 const meshes=Array.from(pool.values()).flatMap(q=>Object.values(q))
 return (player,t)=>{
    contacts.begin()
    for(const m of meshes)m.count=0
    for(const p of parked)draw(p,player,false)
    for(const p of flights(t))draw(p,player,true)
    contacts.done(player)
    for(const m of meshes){
       m.visible=m.count>0
       if(!m.visible)continue
       m.geometry.attributes.flightSpin.needsUpdate=true
       m.instanceColor.needsUpdate=m.instanceMatrix.needsUpdate=true
    }
 }
}
export function airside(root,sg){
 const ground=surveyAirside(root,sg)
 const props=new T.Group(),jets=new T.Group(),airfield=new T.Group(),apron=new T.Group()
 const body=apronFinish(sg,'aircraft'),building=apronFinish(sg,'structure')
 const paving=apronFinish(sg,'base'),markings=apronFinish(sg,'paint')
 const stationary=sections(airfield,sg,geometry.filter(q=>!/^(Jet|Axles|Support) /.test(q[0])),palette)
 sections(jets,sg,geometry.filter(q=>/^(Jet|Axles) /.test(q[0])),palette)
 sections(props,sg,geometry.filter(q=>q[0].startsWith('Support / ')),palette)
 const support=aids(apron,sg,props.children,building)
 const planes=aircraft(apron,jets.children,body,ground)
 for(const {mesh} of stationary){
    mesh.material=mesh.name.startsWith('Paving / ')?paving:mesh.name.startsWith('Inlay / ')?markings:building
 }
 apron.name='Changi Airport / airside';airfield.name='Changi Airport / stands'
 apron.add(airfield);root.add(apron)
 const numbers=airSigns(apron,signs)
 if(numbers)numbers.name='Changi Airport / stand boards'
 return (p,t,d)=>{
   // The T1 block and seven floors of galleries screen the entire
   // apron from the centre of the indoor valley. Keep it visible again
   // on the glazed perimeter, over the lip and in the passenger link.
   const enclosed=p.y<31.7&&p.y>-8.3&&p.x*p.x/6241+(p.z+9.2)**2/3654<1
   apron.visible=d<6170&&!enclosed
   if(!apron.visible)return
   for(const {mesh,span} of stationary)
     mesh.visible=mesh.geometry.boundingBox.distanceToPoint(p)<span+(mesh.visible?36:0)
   support(p)
   planes(p,t)
 }
}
