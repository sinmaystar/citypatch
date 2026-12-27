import * as T from 'three'
import {surveyNormals,surveyBounds} from '../src/models/structures/buffer.js'
import {strict as assert} from 'node:assert'

let seed=1011
const random=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
let xyz=0,tris=0,t0=0,t1=0
for(const ArrayType of [Float32Array,Int16Array]){
 for(const n of [0,8,511,1088,8230,65535,65536,211373]){
   const geo=new T.BufferGeometry()
   const vertices=new ArrayType(3*n)
   for(let i=0;i<n;i++){
     vertices[i*3]=800+random()*31e3;vertices[i*3+1]=random()*185-22;vertices[i*3+2]=random()*221-9290
   }
   const Index=n<65536?Uint16Array:Uint32Array
   const list=new Index(6*n)
   for(let i=0;i<list.length;i++)list[i]=Math.floor(random()*n)
   geo.setAttribute('position',new T.BufferAttribute(vertices,3))
   geo.setIndex(new T.BufferAttribute(list,1))
   const reference=geo.clone()
   let time=performance.now()
   reference.computeVertexNormals()
   reference.computeBoundingBox();reference.computeBoundingSphere()
   t0+=performance.now()-time
   time=performance.now()
   surveyNormals(geo);surveyBounds(geo)
   t1+=performance.now()-time
   assert.deepEqual(geo.boundingBox,reference.boundingBox)
   assert.deepEqual(geo.boundingSphere,reference.boundingSphere)
   assert.deepEqual(geo.attributes.normal.array,reference.attributes.normal.array)
   xyz+=n;tris+=list.length/3
 }
}
console.log({xyz,tris,referenceMs:t0.toFixed(1),tileMs:t1.toFixed(1)})
