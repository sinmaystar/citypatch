import * as T from 'three'
import {surveyBounds} from '../../../src/models/structures/buffer.js'

// Only static, world-space survey geometry is eligible for coalescing.
// Tile ownership and LOD transitions still occur at the original resolution.
// A replacement has to be built before the source is hidden. During rapid
// flights individual tiles keep rendering while batches await a time slice.
function union(records){
 const first=records[0].geometry,geo=new T.BufferGeometry()
 const names=Object.keys(first.attributes)
 let vertices=0,indices=0
 for(const m of records){
   vertices+=m.geometry.attributes.position.count;indices+=m.geometry.index.count
 }
 for(const name of names){
   const a=first.attributes[name],size=a.itemSize
   const stream=new a.array.constructor(vertices*size)
   let k=0
   for(const m of records){
     const data=m.geometry.attributes[name].array
     stream.set(data,k);k+=data.length
   }
   geo.setAttribute(name,new T.BufferAttribute(stream,size,a.normalized))
 }
 const index=vertices>65535?new Uint32Array(indices):new Uint16Array(indices)
 let at=0,base=0
 for(const m of records){
   const tri=m.geometry.index.array
   for(let i=0;i<tri.length;i++)index[at++]=tri[i]+base
   base+=m.geometry.attributes.position.count
 }
 geo.setIndex(new T.BufferAttribute(index,1))
 surveyBounds(geo)
 return geo
}
export class Districts{
 parent=new T.Group()
 regions=new Map()
 pending=new Set()
 constructor(root){this.parent.name='Singapore • survey groups';root.add(this.parent)}
 change(key,remove,add){
  const entry=this.regions.get(key)??{key,objects:new Set(),mesh:null}
  if(!this.regions.has(key))this.regions.set(key,entry)
  if(entry.mesh){
    this.parent.remove(entry.mesh)
    entry.mesh.geometry.dispose();entry.mesh=null
    for(const m of entry.objects)m.visible=true
  }
  if(remove)entry.objects.delete(remove)
  if(add)entry.objects.add(add)
  if(!entry.objects.size){this.regions.delete(key);this.pending.delete(entry)}
  else this.pending.add(entry)
 }
 detach(root){
  const m=root.userData.groupedSurface
  if(m){this.change(m.userData.regionKey,m,null);delete root.userData.groupedSurface}
 }
 attach(root,x,z){
  const m=(root.userData.buildings??root).children.find(a=>a.layers.mask===1&&a.geometry?.index&&a.name.startsWith('Singapore • ')&&
     (a.name.endsWith('built fabric 0')||a.name.startsWith('Singapore • surface ')&&a.name!=='Singapore • surface 8'))
  if(!m)return
  const built=m.geometry.attributes.trade!==undefined
  const shift=built?10:11
  const key=(x>>shift)+4096*(z>>shift)+(built?1000000:0)
  root.userData.groupedSurface=m
  m.userData.regionKey=key
  this.change(key,null,m)
 }
 flush(force){
  if(!this.pending.size)return
  const t=performance.now()
  for(const entry of this.pending){
    this.pending.delete(entry)
    if(entry.objects.size<2)continue
    const members=[...entry.objects]
    const first=members[0],geo=union(members)
    const m=new T.Mesh(geo,first.material)
    m.name=first.geometry.attributes.trade?'Singapore • built fabric 0':'Singapore • ground surface group'
    entry.mesh=m
    this.parent.add(m)
    for(const obj of members)obj.visible=false
    if(!force&&performance.now()-t>1.4)break
  }
 }
}
