// Blender and runtime use identical wall segments and OSM-referenced
// pivots. Only these exact parcels are removed from the extrusion layer.
import * as T from 'three'
import * as central from '../../art/sg-resort/finance.js'
import {sections} from '../resort/model.js'
import {placeSurvey} from '../resort/garden.js'
import {airSigns} from '../resort/jewel-signs.js'
import {towerFinish} from './finance-coat.js'
import {noise,tau} from '../landmarks/model.js'
import {contains} from '../../map/data.js'

function filterAtrium(sg,ids){
 const rooms=ids.map(k=>sg.buildings[k]).filter(f=>f?.resortIcon)
 const previous=sg.underCanopy
 const x0=Math.min(...rooms.map(f=>f.left)),x1=Math.max(...rooms.map(f=>f.right))
 const z0=Math.min(...rooms.map(f=>f.top)),z1=Math.max(...rooms.map(f=>f.bottom))
 sg.underCanopy=(x,z)=>{
   if(x>=x0&&x<=x1&&z>=z0&&z<=z1)for(const f of rooms)if(contains(f,x,z))return true
   return previous?.(x,z)??false
 }
}
function parcels(root,sg,footprints,volumes,installed,gardens){
 if(installed.has(sg))return
 const owned=new Set()
 for(const [id,x,z] of footprints){
    const f=sg.buildings[id]
    if(f&&Math.abs(f.x-x)+Math.abs(f.z-z)<.275)owned.add(f)
    else {
      // Source order can change on rebake. A coordinate match is still
      // required so an unrelated building is never removed by index.
      const match=sg.tile(x,z).buildings.find(a=>Math.abs(a.x-x)+Math.abs(a.z-z)<.011)
      if(match)owned.add(match)
    }
 }
 placeSurvey(root,sg,f=>owned.has(f),1520,volumes)
 filterAtrium(sg,gardens)
 installed.add(sg)
}
function rises(g,courses){
 if(g.hasAttribute('riser'))return
 const {position,surface}=g.attributes
 const buffer=new Float32Array(position.count)
 for(let j=0;j<position.count;j++){
   const index=surface.array[j]-72,y=position.array[j*3+1]
   if(index<0)buffer[j]=y*.2467
   else {
      const [key,bottom,units]=courses[index]
      buffer[j]=(y-bottom)*units
      surface.array[j]=key
   }
 }
 g.setAttribute('riser',new T.BufferAttribute(buffer,1))
}
// Remove subpixel trim beyond 2.9 km. The proxy shares the actual
// outline, elevations, window courses and buffers. A single Mesh switches
// index sets, so two copies can never depth-fight at the LOD boundary.
const distant=new WeakMap()
function silhouette(g){
 if(distant.has(g))return distant.get(g)
 const p=g.attributes.position.array,slots=g.attributes.surface.array
 const indices=g.index.array,kept=[]
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 for(let j=0;j<indices.length;j+=3){
   const i=indices[j],k=indices[j+1],l=indices[j+2],s=slots[i]
   if(s>59||s<47){
     a.fromArray(p,3*i);b.fromArray(p,3*k).sub(a);c.fromArray(p,3*l).sub(a)
     const maxEdge=Math.max(b.lengthSq(),c.lengthSq(),b.distanceToSquared(c))
     if(maxEdge<3.7||b.cross(c).lengthSq()<.657*maxEdge)continue
   }
   kept.push(i,k,l)
 }
 const low=new T.BufferGeometry()
 for(const [name,attr] of Object.entries(g.attributes))low.setAttribute(name,attr)
 low.setIndex(kept)
 low.name=g.name+' / flight'
 low.boundingBox=g.boundingBox;low.boundingSphere=g.boundingSphere
 distant.set(g,low)
 return low
}
function planted(root,sg,lods,trees){
 if(!trees.length||typeof document==='undefined')return
 import('../plants/flora-model.js').then(({plant,materials})=>{
    const {material,depth}=materials(sg)
    const chunks=new Map()
    for(let j=0;j<trees.length;j++){
       const [x,,z,k]=trees[j]
       const key=[Math.floor((x+176)/375),Math.floor((z+12)/395),k].join('/')
       const group=chunks.get(key)||[]
       group.push(j);chunks.set(key,group)
    }
    const m=new T.Matrix4(),s=new T.Vector3(),c=new T.Color()
    for(const [key,list] of chunks){
       const kind=trees[list[0]][3]
       const mesh=new T.InstancedMesh(plant(kind,false),material,list.length)
       for(let i=0;i<list.length;i++){
         const j=list[i],[x,y,z,k,w,h]=trees[j]
         m.makeRotationY(noise(j+k*293)*tau).scale(s.set(w,h,w*(.85+.24*noise(j+81))))
         mesh.setMatrixAt(i,m.setPosition(x,y,z))
         const d=.693+.296*noise(j*11+29)
         mesh.setColorAt(i,c.setRGB(d*(.902+.13*noise(j+42)),d,d*(.887+.2*noise(j+33))))
       }
       mesh.name='Planted terraces / '+key
       mesh.castShadow=false;mesh.receiveShadow=true
       mesh.customDepthMaterial=depth
       mesh.computeBoundingBox();root.add(mesh)
       const tall=kind===1||kind===2||kind===3||kind===13||kind===16
       lods.push({mesh,box:mesh.boundingBox.expandByScalar(1.65),span:tall?957:283})
    }
 })
}
export function district(data,gardens,label){
 const installed=new WeakSet()
 const {geometry,palette,volumes,signs,trees,footprints,origin,courses}=data
 const install=(root,sg)=>parcels(root,sg,footprints,volumes,installed,gardens)
 function build(root,sg){
 install(root,sg)
 const material=towerFinish(sg)
 const lods=sections(root,sg,geometry,palette)
 for(const section of lods){
   const {mesh}=section
   rises(mesh.geometry,courses)
   mesh.material=material
   section.box=mesh.geometry.boundingBox
   if(mesh.name.endsWith(' / silhouette')&&section.span>=4800){
     section.near=mesh.geometry
     section.far=silhouette(mesh.geometry)
     section.span=7080
   }else if(mesh.name.endsWith(' / articulated facade')){
     section.span=Math.min(section.span,976)
   }
 }
 const plates=airSigns(root,signs)
 if(plates)plates.name=label+' / architectural lettering'
 planted(root,sg,lods,trees)
 const at=new T.Vector3(),center=new T.Vector3(...origin)
 return (distance,time,p)=>{
    at.copy(p).sub(center)
    for(const {mesh,box,span,near,far} of lods){
       const range=box.distanceToPoint(at)
       mesh.visible=range<span+(mesh.visible?26:0)
       if(far&&mesh.visible)mesh.geometry=range<(mesh.geometry===far?2810:2940)?near:far
    }
    if(plates)plates.visible=distance<3280
 }
 }
 return Object.assign(build,{install})
}
export const financialDistrict=district(central,[144493,145740],'Raffles Place')

