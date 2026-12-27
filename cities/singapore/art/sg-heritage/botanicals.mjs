// Save a frozen copy of the playable flower stall for the Cycles work file.
// Prototype arrays and instance poses remain separate.
import * as T from 'three'
import {writeFileSync,mkdirSync} from 'node:fs'
import {garlandBench} from '../../../../plugins/garlands/malai-bench.js'
import {stallStock} from '../../../../plugins/garlands/malai-flower.js'
import {layer} from '../../layers/flower-stall.js'
const path='test/output/sg-heritage/'
mkdirSync(path,{recursive:true})
const scene=new T.Scene(),group=new T.Group()
scene.add(group)
const {petals}=stallStock(group)
const bench=garlandBench(scene,group,petals,layer())
bench.refresh()
group.updateMatrixWorld(true)
const prototypes=new Map(),rows=[]
const round=value=>+value.toFixed(6)
let polys=0
group.traverseVisible(o=>{
 if(!o.isMesh||o.material.isShaderMaterial)return
 const {geometry:geo,material:m}=o
 const id=geo.id+'.'+m.id
 const mat=new T.Matrix4()
 if(!prototypes.has(id)){
   const pos=geo.attributes.position,colors=geo.attributes.color
   const part={name:o.name||m.name||'Table fittings',r:m.roughness,b:m.metalness,base:m.color.toArray(),
      p:Array.from(pos.array,round),c:colors?Array.from(colors.array,round):null,index:geo.index?Array.from(geo.index.array):Array.from({length:pos.count},(_,i)=>i),transforms:[]}
   rows.push(part)
   prototypes.set(id,part)
 }
 const part=prototypes.get(id)
 for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
   if(o.isInstancedMesh){
      o.getMatrixAt(i,mat)
      mat.premultiply(o.matrixWorld)
   }else mat.copy(o.matrixWorld)
   const color=new T.Color()
   if(o.instanceColor)o.getColorAt(i,color)
   part.transforms.push([mat.elements.map(round),color.toArray().map(round)])
   polys+=part.index.length/3
 }
})
writeFileSync(path+'florist.json',JSON.stringify(rows))
console.log(rows.length,'meshes',polys,'petal & worktop triangles')

