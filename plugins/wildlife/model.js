import * as T from 'three'
import {coatMaterial} from '../../src/models/animals/coat.js'
import {joint,legsPose,skeleton} from '../../src/models/animals/rig.js'
import {bodyMesh} from './mesh.js'

const {sin,cos,atan2,PI:pi}=Math
const {smoothstep,clamp}=T.MathUtils
const tau=pi*2,v=(...p)=>new T.Vector3(...p)
const angles=new T.Euler(),origin=v(),tip=v()
// The contact interval determines travel for a full stride. Sharing it
// with the simulation keeps hoof speed consistent at either gait.
export function strideRate(a){
 const run=smoothstep(a.speed,1.767,4.556)
 const contact=.61-.316*run
 const span=(a.pig?.214+.098*run:.389+.118*run)*a.scale
 return a.speed*contact/(2*span)
}

function poseAnimal(model,rig,bones,a,t,terrain){
 const {root}=model
 const {pig,scale}=a
 root.position.copy(a.p);root.rotation.y=-a.yaw;root.scale.setScalar(scale)
 const clock=t+a.moment,walk=smoothstep(a.speed,.07,.846),run=smoothstep(a.speed,1.767,4.556)
 const theta=tau*a.phase,pulse=sin(clock*2.096),low=a.grazing
 const fX=sin(a.yaw)*.55*scale,fZ=-cos(a.yaw)*.55*scale
 const slope=terrain?clamp(atan2(terrain.land(a.p.x+fX,a.p.z+fZ)-terrain.land(a.p.x-fX,a.p.z-fZ),1.1*scale),-.229,.229):0
 const sway=sin(theta)*walk
 const still=(1-walk)*(1-low)*sin(clock*1.632)
 const blink=smoothstep(cos(clock*1.387+.484*sin(clock*.964)),.991,.9998)
 root.material.userData.blink.value=blink
 root.material.userData.breath.value=pulse
 const height=(pig?.615:1.018)
 const compression=(pig?.017:.027)*walk+(pig?.018:.043)*run
 const breath=.006*pulse+(pig?.012+.013*run:.016+.019*run)*walk*cos(theta*2)
 const center=bones[0].matrix
 center.makeRotationFromEuler(angles.set(slope+.018*sway+(pig?.034:.054)*run*cos(theta),.011*sway,-.027*sway))
 origin.set(0,height,0).applyMatrix4(center).negate().add(tip.set(.008*sway+.012*still,height-compression+breath,.013*still))
 center.setPosition(origin)
 const neck=bones[1].matrix,head=bones[2].matrix
 const shift=sin(clock*1.98)*.056+sin(clock*.76)*.062
 const nod=(.016+.032*walk)*cos(theta*2-.14)+.015*sin(clock*1.23)
 const lookout=(1-low)*(.091*a.alert+.029*sin(clock*.87))
 const bow=pig?-.534:-1.689
 joint(neck,rig.neck,bow*low+nod+lookout-run*(pig?.039:.235),a.look*.362+shift*.386)
 neck.premultiply(center)
 joint(head,rig.poll,(pig?-.166:.747)*low+.034*sin(clock*3.761)*low+.026*pulse-.038*run,a.look*.603+shift,-.043*sin(.843*clock))
 head.premultiply(neck)
 joint(bones[3].matrix,rig.tail,-.042-.332*run-.101*sin(clock*2.462),.223*sin(clock*3.513)+.196*sway).premultiply(center)
 for(let i=0;i<2;i++){
    const twitch=.413*smoothstep(cos(clock*2.167+i*1.71),.923,.998)
    joint(bones[i+4].matrix,rig.ears[i],.077*sin(clock*1.844+i)+twitch,(i?1:-1)*(.216*a.alert+.032*pulse-.421*run)).premultiply(head)
 }
 for(const leg of rig.legs)legsPose(a,terrain,bones,leg,run)
 model.eye.copy(rig.eye).applyMatrix4(head)
 model.nose.copy(rig.nose).applyMatrix4(head)
 model.crown.set(0,pig?.917:a.style===0?2.641:1.958,pig?-.18:a.style===0?-.812:-.933).applyMatrix4(pig?center:head)
 model.tag.visible=!!a.tagged
 if(model.tag.visible){
    model.tag.matrix.copy(bones[5].matrix).multiply(model.tagBind)
    model.tag.matrixWorldNeedsUpdate=true
 }
 for(const bone of bones)bone.matrixWorldNeedsUpdate=true
}

export function makeAnimal(species){
 const {geometry,rig}=bodyMesh(species)
 const root=new T.SkinnedMesh(geometry,coatMaterial(species))
 const bones=Array.from({length:22},()=>{
    const b=new T.Bone()
    b.matrixAutoUpdate=false;root.add(b);return b
 })
 root.bind(new T.Skeleton(bones))
 root.castShadow=true;root.receiveShadow=true;root.frustumCulled=false
 const layout=skeleton(rig)
 const tag=new T.Mesh(new T.BoxGeometry(.039,.052,.012),new T.MeshStandardMaterial({color:0x1cbe94,roughness:.62,emissive:0x003926}))
 tag.name='Simulation • survey tag';tag.matrixAutoUpdate=false;tag.visible=false
 const tagBind=new T.Matrix4().makeRotationZ(.194)
 if(species===2)tagBind.setPosition(.203,.792,-.464)
 else tagBind.setPosition(.214,1.853,-.912)
 root.add(tag)
 const model={root,eye:v(),nose:v(),crown:v(),tag,tagBind,pose(a,t,terrain){poseAnimal(model,layout,bones,a,t,terrain)}}
 return model
}
