import * as T from 'three'
import {bumboat,launch,ferry,buoy} from '../../../src/models/vehicles/marine/craft.js'
import {cargo,crane,yard} from './marine-port.js'
import {swellVertex} from '../render/waves.js'
import {wakes} from '../../../src/models/vehicles/marine/wake.js'
import {shipPaint,riggedDepth} from '../../../src/models/vehicles/marine/mesh.js'

const labels=[
   // Native vessel liveries and registration marks.
   ['CP  183','#f5db8e'],['S I N G A P O R E','#f8d982'],['STRAITS','#f5eee1'],['SP 2173 C','#fff0ca'],
   ['SOUTHERN  ISLANDS','#244663'],['HARBOUR','#ecf7f4'],['SN 8261','#1a3440'],['TIDAL  STAR','#edebdf'],
   ['SINGAPORE','#e0e4db'],['PACIFIC  JADE','#e6e5d8'],['PILOT','#e8dfce'],['SG  026','#10302f'],
   ['BH  41','#253338'],['BUOY','#162429'],['WATER  TAXI','#ffddd0'],['M.V. LAZARUS','#edeee6']
 ]
 for(let j=1;j<10;j++)labels.push(['CP  '+(187+j*43),'#f5db8e'])
 for(const name of ['FLOATING CLOUD','ORIENT','RHAPSODY','GOLDEN HARBOUR','PACIFIC SKY','STRAITS DAWN','SEA ORCHID'])labels.push([name,'#e5e6db'])

const builders={bumboat,launch,ferry,buoy,ship:cargo,tanker:high=>cargo(high,true),crane,raised:high=>crane(high,true)}
const detail={yard:279,buoy:72,launch:109,ferry:174,bumboat:123,ship:543,tanker:506,crane:651,raised:651}
const capacities={yard:520,buoy:55,launch:25,ferry:5,bumboat:12,ship:154,tanker:123,crane:198,raised:113}
export function marineModels(scene,stacks,cranes){
 const trail=wakes(scene,swellVertex)
 const batches=new Map(),paint=shipPaint({labels}),tint=new T.Color(),shadow=riggedDepth()
 const transform=new T.Object3D(),selected=new WeakMap()
 let clock=0
 function add(v,y,d){
   const kind=v.kind
   const high=d<detail[kind]*(selected.get(v)?1.11:1)
   selected.set(v,high)
   const key=kind+(high?1:0)+(kind==='yard'?v.id:'')
   let mesh=batches.get(key)
   if(!mesh){
     mesh=new T.InstancedMesh(kind==='yard'?yard(high,v.id):builders[kind](high),paint,capacities[kind]);mesh.count=0
     mesh.name='Singapore • '+kind+(high?' • deck':' • outer harbour')
     mesh.frustumCulled=false;mesh.receiveShadow=true
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
     mesh.castShadow=high;mesh.customDepthMaterial=shadow
     scene.add(mesh);batches.set(key,mesh)
   }
   if(mesh.count>=mesh.instanceMatrix.count)return
   transform.position.set(v.x,y,v.z);transform.rotation.set(v.pitch||0,-v.yaw,v.roll||0,'YXZ')
   transform.scale.setScalar(v.scale);transform.updateMatrix()
   let trolley=0,lift=0
   if(kind==='crane'){
     const a=Math.cos(clock*(.059+v.id%7*.0038)+v.id*1.893)
     trolley=T.MathUtils.smoothstep(a,-.937,.874)*53.184
     lift=6.004-T.MathUtils.smoothstep(a,.879,1)*34.248-T.MathUtils.smoothstep(-a,.821,1)*6
   }else if(kind==='bumboat'){
     trolley=clock*5.66+v.id*1.115
   }else if(kind==='ferry')trolley=v.door
   mesh.setColorAt(mesh.count,tint.setRGB(v.id/100,trolley,lift))
   mesh.setMatrixAt(mesh.count++,transform.matrix)
 }
 function render(vessels,view){
   const {observer,time}=view
   clock=time;trail(vessels,view)
   for(const b of batches.values())b.count=0
   for(const v of vessels)add(v,v.y,v.distance)
   for(const block of stacks){
     const d2=(observer.x-block.x)**2+(observer.z-block.z)**2
     if(d2<3580**2)add(block,block.y,Math.sqrt(d2))
   }
   for(const c of cranes){
     const d2=(observer.x-c.x)**2+(observer.z-c.z)**2
     if(d2<4615**2)add(c,c.y,Math.sqrt(d2))
   }
   for(const b of batches.values())if((b.visible=b.count>0)){
     for(const attr of [b.instanceMatrix,b.instanceColor]){
       attr.clearUpdateRanges();attr.addUpdateRange(0,b.count*attr.itemSize);attr.needsUpdate=true
     }
   }
 }
 render.dispose=()=>{
   trail.dispose()
   for(const b of batches.values()){
     scene.remove(b)
     b.geometry.dispose()
     b.dispose()
   }
   shadow.dispose()
   paint.dispose()
 }
 return render
}
