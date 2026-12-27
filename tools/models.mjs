import assert from 'node:assert/strict'
import {localFile} from './content-file.mjs'
import {join} from 'node:path'
import {Box3,Matrix4,Vector3,Quaternion,Raycaster,DoubleSide} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import validator from 'gltf-validator'
import {checkRoute} from './layout.mjs'
export {checkRoute} from './layout.mjs'

export function parseDocument(buffer){
  assert(buffer.length>=28 && buffer.length<=12*1024*1024,'Expected a GLB under 12 MiB')
  assert.equal(buffer.readUInt32LE(0),0x46546c67,'Expected a binary glTF asset')
  assert.equal(buffer.readUInt32LE(4),2,'Only glTF 2 is supported')
  assert.equal(buffer.readUInt32LE(8),buffer.length,'Truncated GLB')
  assert.equal(buffer.readUInt32LE(16),0x4e4f534a,'Expected JSON section')
  const end=20+buffer.readUInt32LE(12)
  assert(end+8<=buffer.length && end<3*1024*1024,'Invalid JSON section size')
  assert.equal(buffer.readUInt32LE(end+4),0x004e4942,'Expected a single binary payload')
  assert.equal(end+8+buffer.readUInt32LE(end),buffer.length,'Unexpected trailing chunks')
  const doc=JSON.parse(buffer.toString('utf8',20,end))
  assert.equal(doc.buffers?.length,1,'Exactly one embedded buffer required')
  for (const entry of [...doc.buffers,...doc.images??[]]) {
    assert(!Object.hasOwn(entry,'uri'),'Pack textures and geometry inside the GLB')
  }
  for(const ext of doc.extensionsUsed??[]) {
    assert(['KHR_materials_unlit','KHR_materials_emissive_strength','KHR_texture_transform',
      'KHR_materials_ior','KHR_materials_specular','KHR_materials_clearcoat'].includes(ext),
    'Unsupported extension '+ext)
  }
  assert(!doc.animations?.length&&!doc.skins?.length,'Use static place geometry')
  assert(doc.nodes?.length>0&&doc.nodes.length<=1400&&doc.scenes?.length===1,'Use one bounded scene')
  assert(doc.meshes?.length && doc.materials?.length<=96,'Provide a PBR material palette with at most 96 entries')
  for (const mesh of doc.meshes) for(const primitive of mesh.primitives){
    assert((primitive.mode??4)===4&&!primitive.targets,'Place geometry must consist of triangles')
  }
  return doc
}

const tidy=x=>Math.round(x*1e5)/1e5
const point=({x,y,z})=>({x:tidy(x),y:tidy(y),z:tidy(z)})
function dimensions(doc,mesh){
  const box=new Box3()
  for(const part of mesh.primitives){
    const accessor=doc.accessors[part.attributes.POSITION]
    box.expandByPoint(new Vector3().fromArray(accessor.min))
    box.expandByPoint(new Vector3().fromArray(accessor.max))
  }
  return box
}
function markerBox(bounds,matrix) {
  const v=bounds.getSize(new Vector3())
  const centre=bounds.getCenter(new Vector3()).applyMatrix4(matrix)
  const right=new Vector3().setFromMatrixColumn(matrix,0)
  const up=new Vector3().setFromMatrixColumn(matrix,1)
  const back=new Vector3().setFromMatrixColumn(matrix,2)
  const width=v.x*right.length(),height=v.y*up.length(),depth=v.z*back.length()
  assert(Math.min(width,height,depth)>.001,'A volume must be a box with positive dimensions')
  assert(up.normalize().y>.999999 && Math.abs(right.normalize().y)<1e-5 &&
    Math.abs(back.normalize().y)<1e-5&&Math.abs(right.dot(back))<1e-5,
    'Keep CITYPATCH_SOLID and CITYPATCH_ZONE boxes upright. Only rotate around Blender Z')
  centre.y-=height*.5
  return {...point(centre),width:tidy(width),height:tidy(height),depth:tidy(depth),yaw:tidy(Math.atan2(right.z,right.x))}
}

export function readMarkers(doc,kind){
  const solids=[],lights=[],zones=[],paths=new Map(),glows=new Set()
  const seen=new Set(),names=new Set(),size=new Box3()
  let instances=0
  function walk(index,base,level){
    assert(level<40&&!seen.has(index),'Repeated or deeply nested node')
    seen.add(index)
    const n=doc.nodes[index],name=n.name||''
    const mat=n.matrix ? new Matrix4().fromArray(n.matrix) : new Matrix4().compose(
      new Vector3().fromArray(n.translation??[0,0,0]),
      new Quaternion().fromArray(n.rotation??[0,0,0,1]),
      new Vector3().fromArray(n.scale??[1,1,1]))
    mat.premultiply(base)
    assert(mat.elements.every(Number.isFinite)&&Math.abs(mat.determinant())>1e-10,'Bad transform: '+name)
    const mesh=doc.meshes[n.mesh],box=mesh?dimensions(doc,mesh):null
    const match=/^CITYPATCH_(SOLID|ZONE|PATH|LIGHT|GLOW)_([a-zA-Z0-9_-]{1,48})$/.exec(name)
    if(name.startsWith('CITYPATCH_')){
      assert(match && !names.has(name),'Unknown or duplicate CityPatch marker: '+name)
      names.add(name)
      const [,tag,id]=match
      assert(!n.children?.length,'Place markers must be leaf nodes: '+name)
      if(tag==='SOLID'||tag==='ZONE'){
        assert(box,'Volume marker needs a box mesh: '+name)
        const record=markerBox(box,mat)
        ;(tag==='SOLID'?solids:zones).push({...record,id})
        return
      }
      if(tag==='GLOW'){
        assert(mesh,'Lamp shade requires geometry')
        glows.add(id)
      }else{
        assert(!mesh,'Use an Empty for '+name)
        const anchor=point(new Vector3().setFromMatrixPosition(mat))
        if(tag==='LIGHT')lights.push({...anchor,id})
        if(tag==='PATH'){
          assert(/^\d{2}$/.test(id),'Use CITYPATCH_PATH_00, CITYPATCH_PATH_01, …')
          paths.set(Number(id),anchor)
        }
      }
    }
    if(mesh) {
      size.union(box.applyMatrix4(mat))
      for(const p of mesh.primitives)instances+=doc.accessors[p.indices??p.attributes.POSITION].count/3
    }
    for(const child of n.children??[])walk(child,mat,level+1)
  }
  for(const index of doc.scenes[doc.scene??0].nodes)walk(index,new Matrix4(),0)
  assert(!size.isEmpty()&&instances>=1&&instances<=180000,'Budget is 180,000 visible triangles per place')
  assert(size.min.toArray().every((n,i)=>n>=-180&&size.max.getComponent(i)<=180),'Geometry must be near the origin, in metres')
  assert(solids.length>0&&solids.length<=240,'Provide 1–240 CITYPATCH_SOLID box colliders')
  assert(lights.length<=6,'Use at most six interactive light sockets per place')
  for(const volume of [...solids,...zones]){
    assert(Math.max(volume.width,volume.height,volume.depth)<=250&&Math.max(Math.abs(volume.x),Math.abs(volume.y),Math.abs(volume.z))<180,'Oversized volume: '+volume.id)
  }
  for(const id of glows)assert(lights.some(light=>light.id===id),'Unpaired CITYPATCH_GLOW_'+id)
  const route=Array.from({length:paths.size},(_,i)=>paths.get(i))
  assert(route.every(Boolean),'Number CITYPATCH_PATH markers from 00 without gaps')
  const info={solids,zones,lights,route,triangles:instances,bounds:[point(size.min),point(size.max)]}
  if(kind==='home'){
    assert(zones.length&&route.length>=2,'A home needs a CITYPATCH_ZONE interior and a CITYPATCH_PATH route from the street')
    checkRoute(info)
  }
  return info
}

// Check the *rendered* triangles too. A visible door with a missing collider
// must not pass the path test. Exclude only non-rendering authoring markers.
// Strip materials in this in-memory copy to avoid fetching or decoding images.
export async function checkMeshRoute(doc,bytes,route) {
  const plain=structuredClone(doc)
  delete plain.images
  delete plain.textures
  delete plain.materials
  delete plain.extensions
  for(const mesh of plain.meshes)for(const part of mesh.primitives)delete part.material
  const encoded=Buffer.from(JSON.stringify(plain))
  const padding=Buffer.alloc((4-encoded.length%4)%4,32)
  const copy=Buffer.concat([bytes.subarray(0,20),encoded,padding,bytes.subarray(20+bytes.readUInt32LE(12))])
  copy.writeUInt32LE(copy.length,8)
  copy.writeUInt32LE(encoded.length+padding.length,12)
  const {scene}=await new GLTFLoader().parseAsync(copy.buffer.slice(copy.byteOffset,copy.byteOffset+copy.length),'')
  scene.updateMatrixWorld(true)
  const visible=[]
  function collect(node){
    if(/^CITYPATCH_(SOLID|ZONE|PATH|LIGHT)_/.test(node.name))return
    if(node.isMesh){
      node.material.side=DoubleSide
      visible.push(node)
    }
    node.children.forEach(collect)
  }
  collect(scene)
  const ray=new Raycaster()
  for(let i=1;i<route.length;i++){
    const from=route[i-1],to=route[i]
    const dir=new Vector3(to.x-from.x,0,to.z-from.z)
    ray.far=dir.length()
    assert(ray.far>.02,'Use distinct walk-up markers')
    dir.normalize()
    for(const height of [.21,.72,1.2,1.7])for(const offset of [-.26,0,.26]){
      ray.set(new Vector3(from.x-dir.z*offset,from.y+height,from.z+dir.x*offset),dir)
      const [hit]=ray.intersectObjects(visible,false)
      if(hit) throw Error('Visible geometry '+hit.object.name+' blocks the route to CITYPATCH_PATH_'+String(i).padStart(2,'0'))
    }
  }
}

export async function inspectGlb(bytes,kind) {
  const data=parseDocument(bytes)
  const audit=await validator.validateBytes(bytes,{format:'glb',maxIssues:100})
  const messages=audit.issues.messages.filter(m=>m.severity===0)
  assert.equal(audit.issues.numErrors,0,'Invalid GLB: '+JSON.stringify(messages.slice(0,3)))
  assert(!audit.issues.truncated,'Too many glTF issues')
  assert(audit.info.drawCallCount<=400,'Merge by material before exporting')
  let pixels=0
  for(const {image} of audit.info.resources??[]){
    if(image) pixels+=image.width*image.height
  }
  assert(pixels<=24*1024*1024,'Texture budget exceeded')
  const result=readMarkers(data,kind)
  if(kind==='home')await checkMeshRoute(data,bytes,result.route)
  return {...result,materials:audit.info.materialCount,palette:data.materials.map(m=>m.name).filter(Boolean),
    bytes:bytes.length,warnings:audit.issues.numWarnings}
}

if(import.meta.main) {
  const path=process.argv[2]||'models/tide-house'
  const spec=JSON.parse(localFile(join(path,'model.json')))
  assert.equal(spec.asset,'model.glb')
  const {triangles,solids,lights,route,bytes,warnings}=await inspectGlb(
    localFile(join(path,'model.glb'),12*1024*1024),spec.kind)
  console.log(spec.id,JSON.stringify({triangles,solids:solids.length,lights:lights.length,route:route.length,bytes,warnings}))
}
