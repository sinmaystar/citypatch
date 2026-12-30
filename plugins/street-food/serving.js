import * as T from 'three'
import {closedPalm} from '../../src/models/mounts/grip.js'
import {aroma} from '../../src/models/structures/cook.js'
import {plate} from './dishes.js'

const {sin,cos,PI,exp}=Math
const {smoothstep,lerp}=T.MathUtils

function rightHand(parent){
  const grip=closedPalm(1)
  grip.translate(0,.319,0)
  grip.rotateX(PI/2)
  const skin=new T.MeshStandardMaterial({color:0xd79869,roughness:.8})
  const palm=new T.Mesh(grip,skin)
  const joint=new T.Mesh(new T.SphereGeometry(.032,16,10),skin)
  joint.scale.set(1,.86,1.43)
  joint.position.set(.003,.002,.047)
  palm.add(joint)
  const forearm=new T.Mesh(new T.CylinderGeometry(.029,.079,1,20),skin)
  const axis=new T.Vector3(),up=new T.Vector3(0,1,0)
  const wrist=new T.Vector3(),elbow=new T.Vector3(.341,-.136,.779)
  parent.add(palm,forearm)
  return function reach(dish,amount){
    forearm.visible=palm.visible=amount>.004
    if(!palm.visible)return
    const {cup,deep,bite,base}=dish
    const spoon=dish.spoon
    const x=cup?.052:deep?spoon?.088:.144:.068
    const y=cup?.077:deep?spoon?.123:.148:.048
    const z=cup?.009:deep?spoon?.048:.055:.019
    palm.position.set(x,y,z).multiplyScalar(base.scale.x).add(bite.position)
    palm.position.x+=.209*(1-amount)
    palm.position.z+=.457*(1-amount)
    palm.position.y+=.068*sin(amount*PI)
    palm.rotation.set(-.19,deep?-.795:.21,deep?1.146:.184,'YXZ')
    wrist.set(.004,.002,.049).applyQuaternion(palm.quaternion).add(palm.position)
    axis.subVectors(wrist,elbow)
    forearm.position.copy(wrist).lerp(elbow,.5)
    forearm.scale.y=axis.length()
    forearm.quaternion.setFromUnitVectors(up,axis.normalize())
  }
}

// Cooking materials are shared between tables. Give this visit its own
// lamp uniform and keep the cook's texture and roughness adjustments.
function servingLamp(weather){
  const lamp={value:weather().night}
  const materials=new Map()
  function fit(mesh){
    const source=mesh.material
    if(!source?.isMeshStandardMaterial||source.transparent)return
    if(!materials.has(source)){
      const lit=source.clone()
      lit.customProgramCacheKey=()=>source.customProgramCacheKey()+' / serving lamp'
      lit.onBeforeCompile=shader=>{
        source.onBeforeCompile(shader)
        shader.uniforms.counterLamp=lamp
        shader.fragmentShader='uniform float counterLamp;\n'+shader.fragmentShader
          .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
            float upward=inverseTransformDirection(normal,viewMatrix).y;
            float apron=.42+.51*smoothstep(-.73,.87,upward);
            totalEmissiveRadiance+=counterLamp*apron*diffuseColor.rgb*vec3(.91,.686,.482);`)
      }
      materials.set(source,lit)
    }
    mesh.material=materials.get(source)
  }
  return {fit,materials,update(){lamp.value=weather().night}}
}

export function placeSetting(stage,vendor,yaw,reduced,weather){
  const root=new T.Group(),steam=new T.Group()
  stage.add(root)
  // The worktop is 93 cm high, with a clear spot 89 cm in front of
  // the seller. Keep every movement relative to the same spot.
  root.position.set(vendor.x-.89*sin(yaw),vendor.y+.932,vendor.z+.89*cos(yaw))
  root.rotation.y=-yaw
  root.add(steam)
  const stain=new T.Mesh(new T.PlaneGeometry(.327,.327),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v;void main(){
      v=uv-.5;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`varying vec2 v;void main(){
      gl_FragColor=vec4(.044,.021,.003,.69*(1.-smoothstep(.181,.394,length(v))));
    }`
  }))
  stain.rotation.x=-PI/2
  stain.position.set(.001,-.001,.002)
  root.add(stain)
  const vapour=aroma(steam),reach=rightHand(root)
  const spotlight=servingLamp(weather)
  root.traverse(spotlight.fit)
  const eyeLocal=new T.Vector3()
  let dish,close=0
  function release(){
    if(!dish)return
    dish.base.removeFromParent()
    dish.base.traverse(o=>o.geometry?.dispose())
    dish=undefined
  }
  function show(item){
    release()
    dish=plate(item)
    dish.base.traverse(spotlight.fit)
    dish.spoon=item.shape==='rice-soup'
    root.add(dish.base)
    stain.scale.setScalar(dish.deep?.8:1)
    reach(dish,0)
    steam.visible=item.hot
    vapour(0,1)
  }

  function eye(camera){
    const portrait=camera.aspect<.92
    eyeLocal.set(portrait?0:-.049,lerp(portrait?.55:.462,.394,close),lerp(portrait?.885:.708,.451,close))
    camera.position.copy(eyeLocal).applyQuaternion(root.quaternion).add(root.position)
    camera.rotation.set(lerp(portrait?-.225:-.309,-.673,close),-yaw,0,'YXZ')
    camera.near=.029
    camera.fov=portrait?lerp(77,66,close):lerp(59,45,close)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
    return true
  }

  function pose(v,dt){
    spotlight.update()
    const eating=v.phase==='finished'
    const target=v.phase==='menu'?0:1
    close=reduced?target:lerp(close,target,1-exp(-dt*7.1))
    const time=eating?reduced?2:v.age:0
    const lift=smoothstep(time,.32,1.017)
    const grasp=smoothstep(time,0,.346)*(1-smoothstep(time,1.072,1.57))
    const {base,bite,cup,deep}=dish
    const size=v.sample?.806:1
    base.scale.setScalar(size)
    stain.scale.setScalar(size*(deep?.8:1))
    bite.visible=time<1.08
    bite.position.set(-.031*lift,(cup?.147:deep?.215:.26)*lift,.339*lift)
    bite.rotation.x=lift*(cup?.13:deep?.214:.376)
    reach(dish,grasp)
    if(v.item.hot)vapour(eating?time>1?-1:2+time:v.age+.3,deep?1:2)
  }

  function dispose(){
    release()
    stage.remove(root)
    const materials=new Set(spotlight.materials.values())
    root.traverse(o=>{
      if(o.material)materials.add(o.material)
      o.geometry?.dispose()
    })
    for(const m of materials)m.dispose()
  }
  return {show,pose,eye,dispose}
}
