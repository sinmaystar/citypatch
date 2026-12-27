import {spotSeed,tideRandom} from '../../../src/engine/sampling.js'
import {waterScene} from '../../../src/models/angling/angling-reef.js'
import {waterStep} from '../../../src/models/angling/fish-water.js'
import {school} from '../../../src/models/angling/fish-shoal.js'
import {groundAtlas,material,BedKit,post,stone,shell} from '../../../src/models/angling/fish-bed.js'

const {abs,cos,floor,max,min,sin}=Math

// The hook camera works in metres relative to the strike point. The
// compressed water column keeps the bottom and the air interface visible.
export function reef(){
 const {scene,camera,uniforms}=waterScene(false)
 const swim=school(scene,uniforms,false)
 let seafloor,location
 return {scene,camera,uniforms,update(t,ratio,depth,pixels,habitat='reef',f={}){
   const pilings=!!f.pilings
   const seed=spotSeed((f.from?.x||0)/20,(f.from?.z||0)/20)
   const area=habitat+pilings+seed
   if(location!==area){
     if(seafloor){
       scene.remove(seafloor)
       seafloor.geometry.dispose();seafloor.material.dispose();seafloor.userData.release()
     }
     seafloor=hookGround(uniforms,habitat,pilings,seed)
     scene.add(seafloor)
     location=area
   }
   camera.aspect=ratio
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   const level=1.02+min(1.84,.147*depth)
   uniforms.bottomY.value=-.412
   waterStep(uniforms,t,camera,level,habitat,pixels)
   swim(t,habitat)
 }}
}

// A real-scale macro lens on the bait. Only the depth between the entry
// plane and hook is compressed, preserving the headroom of the 3-D fish.
export function hookGround(uniforms,habitat,jetty,seed){
 const random=tideRandom(seed^1299411)
 const fresh=habitat==='fresh'||habitat==='estuary'
 const deep=habitat==='pelagic'
 const base=(x,z)=> (deep?-1.39:-.417)+.027*cos(x*2.69-z)+.029*sin(x*1.78+z*2.67)
  +.027*sin(x*4.34+z*2.63)+min(.311,x*x*.026)+min(.07,max(.0,-z*.027))-max(0,-z-1.4)*.058
 const B=new BedKit(random,base,habitat,true)
 for(let j=0;j<46;j++){
   const z=-1.67-random()*9.41,x=(random()-.5)*(6.92-z)
   const side=abs(x)>.95
   const w=.197+random()**1.47*(side?.928:.493)
   if(habitat==='reef'&&j%2===1)B.thicket(x,z,w,z> -4.36)
   else B.stone(x,z,w,w*(.319+.67*random()),w*.91,z> -4.36)
 }
 for(let j=0;j<241;j++){
   const x=(random()-.5)*4.66,z=.89-random()*5.481
   const w=.004+(random()**3)*.029
   if(j%13===7)B.shells(x,z,.014+w*.923)
   else B.stone(x,z,w,w*(.43+.4*random()),w*.66,false,base(x,z)+w*.06,j%4===1?shell:stone)
 }
 for(const s of [-1,1]){
   const primary=.921+random()*.199
   B.thicket(s*primary,-.127,.31+random()*.108)
   B.thicket(s*(primary+.332),-.765,.619)
   B.thicket(s*1.88,-2.215,.791)
   for(let j=0;j<24;j++){
     const x=s*(.793+random()*1.688),z=.51-3.772*random()
     const k=fresh?.815:habitat==='reef'?.363:.419
     B.leaves(x,z,.136+k*(.24+random()*.94),10+floor(6*random()))
   }
   for(let j=0;j<8;j++){
     const x=s*(.575+random()*.341),z=.52-.49*random()
     if(!deep)B.leaves(x,z,.095+.194*random(),10)
   }
 }
 if(jetty){
   for(const [x,z,r] of [[-1.738,-2.917,.258],[1.68,-3.669,.228],[-3.4,-7.3,.319],[3.8,-8.7,.341]]){
     post(B,x,z,base(x,z),4.1,r)
   }
 }else if(fresh){
   B.timber(1.54,-.924,1.704,4.)
   B.timber(-1.716,-.86,1.434,5.08)
   B.timber(.54,-2.816,2.467,3.66)
 }else if(habitat==='reef'){
   B.tables(-1.11,-.197,-.19,.497,4)
   B.fan(-.932,-.174,-.21,.384,.267)
   B.vase(.826,-.337,.191,.068,.198)
   B.fingers(.913,-.139,-.191,.397,19)
   B.fingers(-.81,-.316,.17,.235,16)
 }
 for(let j=0;j<(fresh?33:17);j++){
   B.leaves((random()-.5)*6,-.86-random()*4,.118+random()*.24,6)
 }
 const shade=groundAtlas(512,1)
 // At 9:20 the camera can retreat nearly 5.8 metres for a long
 // catch. The old three-metre apron exposed a hard edge below the lure.
 B.ground(-12,-15,24,22,116,116,shade)
 const mesh=B.build(material(uniforms,shade))
 mesh.userData.release=()=>shade.texture.dispose()
 return mesh
}
