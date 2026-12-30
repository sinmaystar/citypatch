import * as T from 'three'
import {random,spotSeed,tau} from '../../../src/engine/sampling.js'
import {meshBand} from '../../../src/models/plants/lod.js'
import {harvest} from './year.js'
import {species,specimen} from './model.js'
import {materials,textures,overlap,depthRadius} from './material.js'
import {distantMaterial,distantTrees} from './distant.js'

export function canopyReady(){return textures().ready}

const worlds=new WeakMap(),models=new Map()
const refresh=1.4,turn=.058
const heading=Math.cos(turn/2)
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
  const tint=[brightness*(1+autumn*(kind==='ginkgo'?.48:.43)),brightness,brightness*(1.1-.52*autumn)]
  if(p.tint)for(let i=0;i<3;i++)tint[i]*=p.tint[i]
  const width=(p.width??1)*(.91+.17*r())*p.h*.1
  // Extend exposed trunks down to the visible soil. Keep the crown tip,
  // width and the physical root used by the movement query unchanged.
  if(p.foot!=null)p={...p,y:p.foot,h:p.h+(p.origin==='brush'?0:p.y-p.foot)}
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
  mesh.onBeforeShadow=()=>{mesh.count=mesh.shadowCount}
  mesh.onAfterShadow=()=>{mesh.count=mesh.screenCount}
  root.add(mesh)
  return mesh
}

const matrix=new T.Matrix4(),scale=new T.Vector3(),color=new T.Color()
function put(mesh,{p,tint,angle,width}){
  matrix.makeRotationY(angle).scale(scale.set(width,p.h*.1,width)).setPosition(p.x,p.y,p.z)
  mesh.setMatrixAt(mesh.count,matrix)
  // Tint is positive. The sign distinguishes avenue trunks in the
  // colour pass without another instance buffer for every species.
  color.setRGB(...tint)
  if(p.origin==='avenue')color.g=-color.g
  mesh.setColorAt(mesh.count,color)
  mesh.count++
}

function reach(mesh){
  const {center,radius}=mesh.geometry.boundingSphere
  return radius+Math.hypot(center.x,center.y-5,center.z)
}

function publish(mesh){
  mesh.visible=mesh.count>0
  mesh.castShadow=mesh.shadowCount>0
  if(!mesh.visible)return
  for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
    attr.clearUpdateRanges()
    attr.addUpdateRange(0,attr.itemSize*mesh.count)
    attr.needsUpdate=true
  }
  mesh.computeBoundingSphere()
  mesh.count=mesh.screenCount
}

// Three runs LOD.update before collecting the colour and shadow passes.
// Share the front of each instance buffer between passes. The close mesh
// gets extra visible crowns, the middle mesh gets offscreen shadow casters.
function localPlants(root,records,world){
  const stand=new T.LOD(),groups=new Map()
  for(const record of records){
    if(!groups.has(record.kind))groups.set(record.kind,[])
    groups.get(record.kind).push(record)
  }
  const pools=[]
  let crop
  for(const [kind,list] of groups){
    const near=batch(stand,kind,list.length,world.near,true)
    const mid=batch(stand,kind,list.length,world.mid,false)
    if(kind==='fruit')crop=near.geometry
    pools.push({list,near,mid,radius:Math.max(reach(near),reach(mid))})
  }
  const last=new T.Vector3(1e6,0,1e6)
  const frustum=new T.Frustum()
  const lens=new T.Matrix4(),clip=new T.Matrix4(),sphere=new T.Sphere()
  const direction=new T.Quaternion(),rotation=new T.Quaternion()
  let previous
  const beyond=[],hidden=[]
  stand.update=camera=>{
    const compact=world.mode.value
    if(previous!==compact){
      world.ranges.value.set(compact?23:39,compact?66:116)
      last.setScalar(1e6);previous=compact
    }
    const {x:close,y:middle}=world.ranges.value
    const eye=world.eye.value.setFromMatrixPosition(camera.matrixWorld)
    // Fruit indices follow the branches. Skip them in both passes
    // outside the harvest area, even if only the calendar changed.
    if(crop)crop.setDrawRange(0,harvest(eye,world.month?.value)?Infinity:crop.userData.leafCount)
    const nearby=eye.distanceToSquared(last)<refresh*refresh
    rotation.setFromRotationMatrix(camera.matrixWorld)
    if(nearby&&lens.equals(camera.projectionMatrix)&&Math.abs(rotation.dot(direction))>heading)return
    direction.copy(rotation);lens.copy(camera.projectionMatrix)
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(lens,camera.matrixWorldInverse))
    last.copy(eye)
    // Use the original radius on the street. For the second test, a
    // vertical camera move can change the weighted range by √2 times as much.
    const outer=middle+overlap
    const limit=(outer+refresh)**2,flight=(outer+Math.SQRT2*refresh)**2
    for(const {list,near,mid,radius} of pools){
      beyond.length=hidden.length=0
      near.count=mid.count=0
      for(const record of list){
        const d=eye.distanceToSquared(record.p)
        if(d>limit||d+(eye.y-record.p.y)**2>flight)continue
        sphere.center.copy(record.p);sphere.center.y+=record.p.h*.5
        // Pad for translation and rotation until the next upload.
        sphere.radius=radius*Math.max(record.width,record.p.h*.1)+refresh+turn*eye.distanceTo(sphere.center)
        const visible=frustum.intersectsSphere(sphere)
        if(!compact&&d<(depthRadius+meshBand+refresh)**2)put(near,record)
        else if(visible&&d<(close+meshBand+refresh)**2)beyond.push(record)
        if(visible&&d>(close-meshBand-refresh)**2)put(mid,record)
        else if(!compact&&d>(depthRadius-meshBand-refresh)**2)hidden.push(record)
      }
      near.shadowCount=near.count
      mid.screenCount=mid.count
      for(const record of beyond)put(near,record)
      for(const record of hidden)put(mid,record)
      near.screenCount=near.count
      mid.shadowCount=mid.count
      publish(near);publish(mid)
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
    worlds.set(uniforms,{eye,ranges,month:uniforms.xaMonth,mode:uniforms.compact??{value:false},
      near:materials(uniforms,eye,ranges,true),mid:materials(uniforms,eye,ranges,false),
      distant:distantMaterial(uniforms,ranges),shade:groundShade(ranges)})
  }
  const world=worlds.get(uniforms),records=plants.map(appearance)
  if(level===2)localPlants(root,records,world)
  distantTrees(root,records,world.distant,level===2)
}
