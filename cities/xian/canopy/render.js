import * as T from 'three'
import {random,spotSeed,tau} from '../../../src/engine/sampling.js'
import {meshBand} from '../../../src/models/plants/lod.js'
import {species,specimen} from './model.js'
import {materials,textures,overlap} from './material.js'
import {distantMaterial,distantTrees} from './distant.js'

export function canopyReady(){return textures().ready}

const worlds=new WeakMap(),models=new Map()
const refresh=2
const contact=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)
contact.userData.shared=true

function groundShade(ranges){
  return new T.ShaderMaterial({
    uniforms:{ranges},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:`
      uniform vec2 ranges;
      varying vec2 offset;
      varying float strength;
      void main(){
        vec4 pos=instanceMatrix*vec4(position,1.);
        offset=position.xz;
        strength=1.-smoothstep(ranges.y*.46,ranges.y,distance(cameraPosition,instanceMatrix[3].xyz));
        gl_Position=projectionMatrix*modelViewMatrix*pos;
      }`,
    fragmentShader:`
      varying vec2 offset;
      varying float strength;
      void main(){
        float r2=dot(offset,offset);
        float shade=.44*exp(-97.*r2)+.14*exp(-6.4*r2);
        #ifndef USE_SHADOWMAP
          shade+=.24*(1.-smoothstep(.024,.99,r2));
        #endif
        gl_FragColor=vec4(.038,.048,.049,shade*strength);
        #include <colorspace_fragment>
      }`
  })
}

function appearance(p){
  const r=random(spotSeed(p.seed,p.seed+143)),brightness=.79+.38*r()
  const kind=p.kind==='scholar'&&r()<.41?'veteran':p.kind
  const autumn=r()-.5
  const tint=[brightness*(1+autumn*(kind==='ginkgo'?.81:.52)),brightness,brightness*(1.1-.52*autumn)]
  if(p.tint)for(let i=0;i<3;i++)tint[i]*=p.tint[i]
  const width=(p.width??1)*(.91+.17*r())*p.h*.1
  return {p,kind,tint,width,angle:r()*tau}
}

function shadows(root,records,material){
  const mesh=new T.InstancedMesh(contact,material,records.length)
  mesh.name='Xi’an • root shade'
  const m=new T.Matrix4()
  records.forEach(({p,width,kind},i)=>{
    const r=width*species[kind].spread*1.08
    m.makeScale(r,1,r);m.setPosition(p.x,p.y+.018,p.z)
    m.elements[1]=(p.dx??0)*r
    m.elements[9]=(p.dz??0)*r
    mesh.setMatrixAt(i,m)
  })
  root.add(mesh)
}

function batch(root,kind,count,surface,near){
  const key=kind+(near?2:1)
  if(!models.has(key))models.set(key,specimen(kind,near))
  const mesh=new T.InstancedMesh(models.get(key),surface.material,count)
  mesh.name='Xi’an • '+kind+(near?'':' • mid')
  mesh.customDepthMaterial=surface.depth
  mesh.castShadow=mesh.receiveShadow=true
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.count=0;mesh.visible=false
  root.add(mesh)
  return mesh
}

const matrix=new T.Matrix4(),scale=new T.Vector3(),color=new T.Color()
function put(mesh,{p,tint,angle,width}){
  matrix.makeRotationY(angle).scale(scale.set(width,p.h*.1,width)).setPosition(p.x,p.y,p.z)
  mesh.setMatrixAt(mesh.count,matrix)
  mesh.setColorAt(mesh.count,color.setRGB(...tint))
  mesh.count++
}

// Three runs LOD.update before collecting the colour and shadow passes.
// Compact the two pools only after a move. The extra two metres at each
// edge keep every branch in both pools throughout the shader transition.
function localPlants(root,records,world){
  const stand=new T.LOD(),groups=new Map()
  for(const record of records){
    if(!groups.has(record.kind))groups.set(record.kind,[])
    groups.get(record.kind).push(record)
  }
  const pools=[]
  for(const [kind,list] of groups){
    const near=batch(stand,kind,list.length,world.near,true)
    const mid=batch(stand,kind,list.length,world.mid,false)
    pools.push({list,near,mid})
  }
  const last=new T.Vector3(1e6,0,1e6)
  const frustum=new T.Frustum()
  const lens=new T.Matrix4(),clip=new T.Matrix4(),sphere=new T.Sphere()
  const direction=new T.Quaternion(),rotation=new T.Quaternion()
  let previous
  stand.update=camera=>{
    const compact=world.mode.value
    if(previous!==compact){
      world.ranges.value.set(compact?23:39,compact?66:116)
      last.setScalar(1e6);previous=compact
    }
    const {x:close,y:middle}=world.ranges.value
    const eye=world.eye.value.setFromMatrixPosition(camera.matrixWorld)
    const nearby=eye.distanceToSquared(last)<refresh*refresh
    if(compact){
      // Only the software tier can omit trees outside the view. In the
      // shadow pass those trees may still shade the street ahead.
      rotation.setFromRotationMatrix(camera.matrixWorld)
      if(nearby&&lens.equals(camera.projectionMatrix)&&Math.abs(rotation.dot(direction))>.998)return
      direction.copy(rotation);lens.copy(camera.projectionMatrix)
      frustum.setFromProjectionMatrix(clip.multiplyMatrices(lens,camera.matrixWorldInverse))
    }else if(nearby)return
    last.copy(eye)
    for(const {list,near,mid} of pools){
      near.count=mid.count=0
      for(const record of list){
        const d=eye.distanceToSquared(record.p)
        if(d>(middle+overlap+refresh)**2)continue
        if(compact){
          sphere.center.copy(record.p);sphere.center.y+=record.p.h*.5
          // Pad the crown for the two metres and ~7 degrees between updates.
          sphere.radius=Math.max(record.p.h,record.width*12)+refresh+.14*Math.sqrt(d)
          if(!frustum.intersectsSphere(sphere))continue
        }
        if(d<(close+meshBand+refresh)**2)put(near,record)
        if(d>(close-meshBand-refresh)**2)put(mid,record)
      }
      for(const mesh of [near,mid]){
        mesh.visible=mesh.count>0
        if(!mesh.visible)continue
        mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
        mesh.computeBoundingSphere()
      }
    }
  }
  root.add(stand)
  shadows(root,records,world.shade)
}

// x,y,z at the soil in metres, height h, optional horizontal multiplier
// width and local grades dx,dz. A tile owns its instance buffers and the
// distant mesh. Dispose each InstancedMesh even for shared geometry.
export function drawCanopy(root,plants,level,uniforms){
  if(!plants.length)return
  if(!worlds.has(uniforms)){
    const eye={value:new T.Vector3()}
    const compact=uniforms.compact?.value
    const ranges={value:compact?new T.Vector2(23,66):new T.Vector2(39,116)}
    worlds.set(uniforms,{eye,ranges,mode:uniforms.compact??{value:false},near:materials(uniforms,eye,ranges,true),mid:materials(uniforms,eye,ranges,false),
      distant:distantMaterial(uniforms,ranges),shade:groundShade(ranges)})
  }
  const world=worlds.get(uniforms),records=plants.map(appearance)
  if(level===2)localPlants(root,records,world)
  distantTrees(root,records,world.distant,level===2)
}
