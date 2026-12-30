import * as T from 'three'
import {submit} from './instances.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {dress,garment,paletteSize,silhouette} from './wardrobe.js'
import {fabric} from './surface.js'
import {distantFigure} from './distant.js'
import {layersFor} from './outerwear.js'
import {companions} from './paired.js'
import {pose} from './pose.js'
import {groundContact} from './contact.js'

export {figure} from './wardrobe.js'

const {sin,cos,min,hypot}=Math
const {smoothstep}=T.MathUtils
const transform=new T.Object3D()
const stride=224+paletteSize

// Free and wrapped right palms sit at opposite ends of the index
// buffer. A mixed group draws both and the shader picks per person.
function handRanges(pattern,style){
  const index=pattern.index.array
  const {jointID,swatch}=pattern.attributes
  const end=index.length
  let gripStart=0,dryEnd=end
  function swap(a,b){
    for(let j=0;j<3;j++){
      const save=index[a+j]
      index[a+j]=index[b+j]
      index[b+j]=save
    }
  }
  if(style!==5&&style!==7&&style!==8&&style!==23){
    for(let i=0;i<dryEnd;){
      const v=index[i],joint=jointID.getX(v)
      if(swatch.getX(v)===1){
        if(joint===13){dryEnd-=3;swap(i,dryEnd);continue}
        if(joint===11){swap(i,gripStart);gripStart+=3}
      }
      i+=3
    }
  }
  return {gripStart,dryEnd,end,hands:0}
}

function showHands(body){
  const {gripStart,dryEnd,end,hands}=body.userData
  const start=hands===2?gripStart:0
  body.geometry.setDrawRange(start,(hands===1?dryEnd:end)-start)
}

function outfit(scene,limit,style,middle,layer,season,cloth,shadow){
  const pattern=style===5?distantFigure(season):garment(style,middle,season)
  let geometry
  const spans=handRanges(pattern,style)
  const {end}=spans
  const casts=style!==5&&layer===0
  if(casts){
    const shade=silhouette(style,season)
    if(!middle)shade.setAttribute('comb',new T.BufferAttribute(new Float32Array(shade.attributes.position.count*2),2))
    geometry=mergeGeometries([pattern,shade])
    geometry.setDrawRange(0,end)
  }else geometry=pattern
  geometry.setAttribute('rigRow',new T.InstancedBufferAttribute(new Float32Array(limit),1))
  const body=new T.InstancedMesh(geometry,cloth,limit)
  body.userData=spans
  body.name='Residents / '+style
  body.customDepthMaterial=shadow
  if(casts){
    body.onBeforeShadow=()=>geometry.setDrawRange(end,geometry.index.count-end)
    body.onAfterShadow=()=>showHands(body)
  }
  body.instanceMatrix.setUsage(T.DynamicDrawUsage)
  body.frustumCulled=false
  body.layers.set(layer)
  body.castShadow=casts
  body.receiveShadow=layer===0
  body.count=0
  scene.add(body)
  return body
}

// Standing and seated rail passengers share this renderer with the street.
// A separate batch owns each scene layer, its texture and its draw limit.
export function crowdBatch(scene,limit,u,layer=0){
  const batches=new Map(),states=new WeakMap()
  const owners=[]
  const contact=layer===0?groundContact(scene,limit,u):null
  const rows=new Float32Array(limit*stride)
  const pairs=layer===0?companions(states,rows):null
  const texture=new T.DataTexture(rows,stride/4,limit,T.RGBAFormat,T.FloatType)
  const mask={}
  const clothes=[false,true].map(detail=>[fabric(texture,u,layer,detail,false,mask),fabric(texture,u,layer,detail,true,mask)])
  let season=0
  function clearMeshes(){
    for(const mesh of batches.values()){
      mesh.removeFromParent()
      mesh.geometry.dispose()
      mesh.dispose()
    }
    batches.clear()
  }
  function draw(actors,t,eye){
    const active=layer===0?layersFor(u?.xaMonth?.value):0
    if(season!==active){
      clearMeshes()
      season=active
    }
    contact?.start()
    for(const mesh of batches.values()){
      mesh.count=0
      mesh.userData.hands=0
    }
    // At 900 px and a 60° vertical field of view, the iris radius
    // projects to about one pixel at 4.6 m. Give both transitions a
    // small margin so a swaying camera does not switch back every step.
    const portrait=layer===5?3.4:u?.compact?.value?3.9:4.6
    const horizon=u?.compact?.value?19:23
    const count=min(actors.length,limit)
    for(let i=0;i<count;i++){
      const actor=actors[i]
      let state=states.get(actor)
      if(!state||actor.seed!==state.seed||actor.style!==state.style){
        state=dress(actor,season)
        states.set(actor,state)
      }else if(state.season!==season){
        // Changing the calendar should not restart a stride or gesture.
        state.palette=dress(actor,season).palette
        state.season=season
      }
      const {x,y,z,yaw,seed,chatUntil}=actor
      const {height,width,rhythm,palette}=state
      const distance=hypot(eye.x-x,eye.z-z,eye.y-y-1)
      const detail=state.detail=actor.style!==5&&distance<portrait+(state.detail?.36:0)
      state.far=distance>horizon+(state.far?0:1)
      const style=state.far?5:actor.style
      const key=style+(detail?0:32)
      let mesh=batches.get(key)
      if(!mesh){
        mesh=outfit(scene,limit,style,!detail,layer,season,...clothes[+detail])
        batches.set(key,mesh)
      }
      transform.position.set(x,y,z)
      transform.rotation.set(actor.pitch??0,-yaw,actor.bank??0,'YXZ')
      transform.scale.set(width,height,width)
      transform.updateMatrix()
      const index=mesh.count++
      mesh.setMatrixAt(index,transform.matrix)
      mesh.geometry.attributes.rigRow.setX(index,i)
      // At 90 m, 10 cm of arm swing covers about one pixel in a 900 px
      // view at 60 degrees. Translation and facing still run every
      // frame. A change of row owner always needs a fresh set of joints.
      const sample=Math.floor(t*(distance>90?20:32)+rhythm)
      if(!state.far||distance<49||owners[i]!==actor||state.sample!==sample){
        pose(actor,state,t,rows,i*stride)
        state.sample=sample
        owners[i]=actor
      }
      if(pairs&&!state.far&&(actor.partner!=null||state.hand)){
        pairs.see(actor,state,i*stride,distance<horizon-2)
      }
      contact?.shadePerson(actor,state,distance)
      palette[3]=1-smoothstep(Math.abs((t*(.237+.04*sin(seed))+rhythm)%1-.5),.001,.023)
      palette[15]=chatUntil>t?.36+.24*sin(20*t+rhythm)+.17*cos(27*t):0
      palette[31]=actor.opacity??1
      palette[39]=rhythm+t*3
      const glance=sin(t*1.9+rhythm)
      palette[44]=state.gazeX===undefined?.0011*glance:state.gazeX+.00074*glance
      palette[45]=state.gazeY??-.00096
      palette[52]=style!==5&&(actor.umbrella||actor.grip||style===23)?1:0
      palette[55]=state.far?actor.style:-1
      mesh.userData.hands|=palette[52]?2:1
      rows.set(palette,i*stride+224)
    }
    pairs?.finish(t)
    contact?.finish()
    owners.length=count
    if(count)texture.needsUpdate=true
    for(const mesh of batches.values()){
      showHands(mesh)
      submit(mesh,mesh.geometry.attributes.rigRow)
    }
  }
  function dispose(){
    contact?.dispose()
    clearMeshes()
    for(const m of clothes.flat())m.dispose()
    texture.dispose()
    mask.ink?.dispose()
  }
  return {draw,dispose,sizeOf:a=>states.get(a)}
}
