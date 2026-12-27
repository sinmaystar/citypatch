/* global qa, window */
// The renderer's positions, indices, face finishes and instance transforms
// are shared across the game and the editable Blender survey. Binary
// records are streamed in bounded packets, with a directory per mesh.
export async function exportThree({name,station,fast}){
 const {g}=qa
 const scene=g.scene
 const [px,py,pz,x1,y1,z1,mm]=station
 const country=name==='island'
 const F=Math.hypot(x1-px,z1-pz),fx=(x1-px)/F,fz=(z1-pz)/F
 const rotor=new Set(),matids=new Map(),images=new Map(),summary={}
 const parts=[]
 let bytes=0,count=0,objects=0,triangles=0
 const enc=new TextEncoder()
 const push=async()=>{
   if(!bytes)return
   // Without the Blob registry, a large district never falls back to a
   // temporary disk file or holds an outstanding FileReader after a jump.
   const capacity=1572864
   const bytesOut=new Uint8Array(Math.min(bytes,capacity))
   let i=0
   const flush=async()=>{
      const v=bytesOut.subarray(0,i)
      if(v.toBase64)await window.pour(v.toBase64())
      else{
         let raw=''
         for(let j=0;j<i;j+=8192)raw+=String.fromCharCode(...v.subarray(j,j+8192))
         await window.pour(btoa(raw))
      }
      i=0
   }
   for(const a of parts){
      const x=new Uint8Array(a.buffer,a.byteOffset,a.byteLength)
      for(let j=0;j<x.length;){
         const n=Math.min(bytesOut.length-i,x.length-j)
         bytesOut.set(x.subarray(j,j+n),i);j+=n;i+=n
         if(i===bytesOut.length)await flush()
      }
   }
   if(i)await flush()
   parts.length=0;bytes=0

 }
 const packet=(record,data={})=>{
   record.fields=[]
   for(const [key,ar] of Object.entries(data))if(ar){
    record.fields.push([key,ar.constructor.name,ar.length])
   }
   const line=enc.encode(JSON.stringify(record))
   parts.push(new Uint32Array([line.length]),line)
   bytes+=4+line.length
   for(const ar of Object.values(data))if(ar){parts.push(ar);bytes+=ar.byteLength}
 }
 const src=tex=>{
  if(!tex?.image)return -1
  if(images.has(tex.id))return images.get(tex.id)
  const frame=tex.image
  if(!frame.width||!frame.height||frame.width>4096||frame.height>4096||frame.data)return -1
  if(!frame.toDataURL&&!frame.src?.startsWith('data:'))return -1
  const i=images.size;images.set(tex.id,i)
  const png=frame.toDataURL?frame.toDataURL('image/png'):frame.src
  const raw=atob(png.slice(png.indexOf(',')+1)),img=new Uint8Array(raw.length)
  for(let j=0;j<raw.length;j++)img[j]=raw.charCodeAt(j)
  packet({tag:'image',id:i,name:tex.name||'Display '+i,encoding:png.substring(11,png.indexOf(';')),flip:tex.flipY},{img})
  return i
 }
 const mat=(m,a)=>{
   let t=Array.isArray(m)?m[0]:m
   if(matids.has(t.id))return matids.get(t.id)
   const id=matids.size;matids.set(t.id,id)
   const image=a.growth||a.trade||a.coverClass||a.finish||a.roadData?-1:src(t.map)
   packet({tag:'mat',id,name:t.name||'Surface '+id,r:t.roughness??.666,m:t.metalness||0,
     alpha:t.alphaTest||0,opacity:t.opacity??1,colour:t.color?.toArray()||[1,1,1],
     light:t.emissive?.toArray().map(x=>x*(t.emissiveIntensity||1))||[0,0,0],image})
   if(a.trade){
     const s={uniforms:{},vertexShader:'',fragmentShader:''};t.onBeforeCompile(s,g.renderer)
     const {data,width,height,depth}=s.uniforms.bays.value.image
     packet({tag:'layers',width,height,depth},{data})
   }
   return id
 }
 const ok=(x,z,r,dist)=>{
   if(country)return true
   const vx=x-px,vz=z-pz,d=Math.hypot(vx,vz)-r
   if(d>dist)return false
   if(d<84||py>210&&d<744)return true
   const ahead=vx*fx+vz*fz
   if(ahead+r<0&&d>224)return false
   return Math.abs(vx*fz-vz*fx)<(Math.max(0,ahead)+r)*(Math.min(1.91,24/mm))+.93*r+128
 }
 const vec=g.p.clone()
 // Resolve the crowd's GPU palette skinning into a pose snapshot. The
 // perspective, bone weights, wardrobe and position match the current frame.
 function pose(m,a){
   if(!m.count)return
   const sh={vertexShader:'',fragmentShader:'',uniforms:{}}
   m.material.onBeforeCompile(sh,g.renderer)
   if(!sh.uniforms.districtRigs)return
   const {data,width}=sh.uniforms.districtRigs.value.image
   const matrix=m.matrixWorld.clone(),skin=m.matrixWorld.clone()
   const link=a.link.array,joint=a.jointID.array,source=a.position.array,colour=a.color.array,wardrobe=a.swatch.array
   const n=a.position.count,position=new Float32Array(n*3),c=new Float32Array(n*3)
   const second=g.p.clone(),offset=width*4-32
   const kind='Street life'
   for(let i=0;i<m.count;i++){
     m.getMatrixAt(i,matrix);matrix.premultiply(m.matrixWorld)
     vec.setFromMatrixPosition(matrix)
     if(!ok(vec.x,vec.z,2,142)||vec.y<-.15||Math.hypot(vec.x-px,vec.z-pz)<.56)continue
     const base=i*width*4,palette=base+offset
     for(let j=0;j<n;j++){
       const s=j*3,id=joint[2*j],idx=palette+4*wardrobe[j]
       vec.fromArray(source,s)
       if(id===1){
         let fade=Math.min(1,Math.max(0,(.116-Math.abs(vec.y))/.026))
         fade*=fade*(3-2*fade)
         vec.x*=1+.067*data[palette+7]*fade
         vec.y*=1+.046*data[palette+11]*fade
       }
       const f=link[j*4+3]
       if(f>0){
         second.set(vec.x+link[4*j],vec.y+link[4*j+1],vec.z+link[4*j+2])
         second.applyMatrix4(skin.fromArray(data,base+joint[j*2+1]*16))
       }
       vec.applyMatrix4(skin.fromArray(data,base+id*16))
       if(f>0)vec.lerp(second,f)
       vec.toArray(position,s)
       for(let ch=0;ch<3;ch++)c[s+ch]=colour[s+ch]*data[idx+ch]
     }
     const id=mat(m.material,a),index=m.geometry.index?.array
     const faceN=Math.floor((index?.length??n)/3)
     packet({tag:'mesh',key:m.name,kind,id,normalised:false,slots:3,faceN,instances:1,N:n},{
       p:position.slice(),c:c.slice(),i:index,matrices:new Float32Array(matrix.elements),swatch:wardrobe})
     if(!summary[kind])summary[kind]={instances:0,faces:0,count:0}
     const k=summary[kind];k.instances++;k.count++;k.faces+=faceN
     count++;objects++;triangles+=faceN
   }
 }
 function put(m,allow=false){
   const coat=Array.isArray(m.material)?m.material[0]:m.material
   if(!m.isMesh||!m.geometry.attributes.position||!coat?.visible)return
   const geom=m.geometry,a=geom.attributes,key=m.name||m.parent?.name||'Scene object'
   if(!country&&a.jointID&&a.swatch)return pose(m,a)
   if(geom.isInstancedBufferGeometry&&!m.isInstancedMesh||m.isSkinnedMesh||a.jointID||a.track||a.crownSize||a.power||a.props)return
   if(coat.name==='Lagoon'||!coat.depthTest||coat.opacity<.19||/shadow|contact|foam|reticle|sea •|contrail|sunlight|sky dome|seabed|underwater|helper/i.test(key))return
   if(m.isInstancedMesh&&!m.count)return
   if(!geom.boundingSphere)geom.computeBoundingSphere()
   const bound=geom.boundingSphere
   if(!bound||!Number.isFinite(bound.radius)||bound.radius*m.matrixWorld.getMaxScaleOnAxis()>8933)return
   const tr=m.matrixWorld
   const inst=m.isInstancedMesh,matrix=tr.clone()
   const dist=a.growth?(key.includes(' • mid')?207:127):a.roadData?fast?475:1120:a.coverClass?fast?757:py>222?4580:1670:
     a.trade?(fast?795:py>224?3550:2090):a.railBed?661:a.finish?2130:a.surface?2811:inst?855:fast?559:1487
   const N=a.position.count
   const matrices=[],tints=[]
   for(let i=0;i<(inst?m.count:1);i++){
    if(inst){
      m.getMatrixAt(i,matrix);matrix.premultiply(tr)
    }else matrix.copy(tr)
    vec.copy(bound.center).applyMatrix4(matrix)
    const radius=bound.radius*matrix.getMaxScaleOnAxis()
    if(!allow&&!ok(vec.x,vec.z,radius,dist))continue
    if(!allow&&vec.y+radius<-.46&&!(a.coverClass||a.roadData))continue
    if(!country&&Math.hypot(vec.x,vec.z)<341&&Math.hypot(px,pz)>1290&&radius<1531)continue
    const el=matrix.elements
    if(el.some(n=>!Number.isFinite(n)))continue
    if(a.finish&&a.position.array instanceof Int16Array){
      for(let n=0;n<16;n++)matrices.push(n<12?el[n]*100:el[n])
    }else matrices.push(...el)
    if(m.instanceColor)tints.push(...m.instanceColor.array.subarray(i*3,i*3+3))
   }
   const instances=matrices.length/16
   if(!instances)return
   let index=geom.index?.array
   if(geom.drawRange.count<Infinity&&index){
     index=index.subarray(geom.drawRange.start,geom.drawRange.start+geom.drawRange.count)
   }
   const faceN=Math.floor((index?.length??N)/3)
   if(!faceN)return
   const fields={p:a.position.array,i:index,matrices:new Float32Array(matrices),tints:tints.length?new Float32Array(tints):null}
   if(a.finish&&a.position.array instanceof Int16Array)fields.p=Float32Array.from(fields.p,v=>v*.01)
   if(a.normal&&!country)fields.n=a.normal.normalized&&a.normal.array instanceof Int8Array?Float32Array.from(a.normal.array,v=>v/127):a.normal.array
   if(a.uv&&!a.growth||a.growth)fields.uv=a.uv?.array
   for(let attr of ['finish','trade','growth','surface','coverClass','roadData','treatment','railInfo','emboss','duxton']){
     if(a[attr])fields[attr]=a[attr].array
   }
   if(a.station?.itemSize===4&&a.section?.itemSize===4&&key.startsWith('Henderson Waves')){
     fields.station=a.station.array;fields.section=a.section.array
   }
   if(a.color)fields.c=a.color.array
   let kind=fields.station?'Henderson':fields.duxton?'Duxton':a.trade?'Built fabric':a.growth?'Trees and gardens':a.roadData?'Roads':a.coverClass?'Terrain':
      a.surface?'Resort':a.finish?'Architecture':a.railInfo||a.railBed?'Rail':a.treatment?'Transport':
      a.emboss?'River traffic':key.includes('MRT')?'Rail':'Street furniture'
   if(a.finish&&inst)kind='Terraced shophouses'
   const id=mat(m.material,a)
   if(!summary[kind])summary[kind]={count:0,faces:0,instances:0}
   const k=summary[kind];k.count++;k.faces+=faceN*instances;k.instances+=instances
   packet({tag:'mesh',key,kind,id,normalised:!!a.color?.normalized,slots:a.color?.itemSize||3,faceN,instances,N},fields)
   count++;objects+=instances;triangles+=faceN*instances
 }
 packet({tag:'survey',name,station,fast,version:3})
 if(!country){
   const q=[]
   scene.traverseVisible(m=>{
     if(m.isMesh)q.push(m)
     if(m.userData.capturePavers&&Math.hypot(px+4169,pz+916)<226)q.push(...m.userData.capturePavers())
   })
   for(const m of q){
     put(m)
     if(bytes>2870016)await push()
   }
 }else{
   // National base: include every compiled district. Smaller structures
   // suppressed only in the interactive far renderer are passed separately.
   const all=new Map(),sg=g.sg
   for(const f of sg.buildings){
    const i=Math.floor(f.x/1536),j=Math.floor(f.z/1536),tile=i+j*4096
    if(!all.has(tile))all.set(tile,{i,j,list:[]})
    all.get(tile).list.push(f)
   }
   const group=new qa.Group()
   let n=0
   for(const {i,j,list} of all.values()){
     group.clear()
     if(!list.length)continue
     qa.buildBlock(group,sg,list,0,true)
     for(const m of group.children){
       m.name='District '+i+'  '+(-j-1);put(m,true)
       m.geometry.dispose()
     }
     if(bytes>2015586)await push()
     if(++n%80===0)console.log('Captured',n,'of',all.size,'Singapore blocks')
   }
   // Keep the high-resolution originals of the thirteen imported sites.
   // Their source matrices are appended by the Blender assembler. Rendering
   // both the compressed copy and the originals causes moiré on glass.
   const native=new Set(['Marina Bay Sands','Singapore Flyer','ArtScience Museum','Raffles Place and Marina Bay',
      'South Beach and Bras Basah','Crystal Pavilion North','Apple Marina Bay Sands','Supertree Grove',
      'Flower Dome and Cloud Forest','Jewel Changi Airport','The Helix','NS Square • November 2026'])
   const allowed=new Set()
   scene.traverse(m=>{
     if(!m.isMesh)return
     const a=m.geometry.attributes
     if(m.userData.captureTerraces){allowed.add(m.userData.captureTerraces());return}
     let part=m.parent,icon=false
     while(part){
       if(native.has(part.name)||part.name==='Marina Bay / after dusk')return
       if(/^(Esplanade – Theatres on the Bay|National Stadium|Merlion Park|Marina South Pier|Clifford Square|Marina Bay \/ Event Plaza|The Pinnacle @ Duxton)$/.test(part.name))icon=true
       part=part.parent
     }
     if((a.finish&&m.material.name?.startsWith('Heritage')&&
        (m.parent?.name==='Perimeter block'||!m.isInstancedMesh&&/detail [01]$/.test(m.name))||
         icon&&!a.growth||a.surface)&&!/lod|imposter|glow|spray|sunshades \+ sash|Duxton distance/i.test(m.name))allowed.add(m)
   })
   group.clear()
   qa.hendersonTile(group,sg,{id:sg.henderson.tile},2)
   for(const m of group.children)if(m.name.startsWith('Henderson Waves'))allowed.add(m)
   for(const m of allowed){
     m.updateWorldMatrix(true,false);put(m,true)
     if(bytes>2256587)await push()
   }
   const skip=[]
   for(let i=0;i<sg.buildings.length;i++)if(sg.customBuildings?.has(sg.buildings[i]))skip.push(i)
   const replaced=[]
   for(let i=0;i<sg.buildings.length;i++)if(sg.buildings[i].resortIcon)replaced.push(i)
   packet({tag:'country',native:[...native],replaced,skip,rows:sg.buildings.length,ways:sg.ways.length})
 }
 await push()
 return {name,count,objects,triangles,summary,materials:matids.size,images:images.size}
}
